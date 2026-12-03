'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

function loadLocalEnvironment() {
  const filePath = path.join(__dirname, '.env.local');
  if (!fs.existsSync(filePath)) return;

  const contents = fs.readFileSync(filePath, 'utf8');
  for (const line of contents.split(/\r?\n/)) {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith('#')) continue;

    const separator = trimmedLine.indexOf('=');
    if (separator < 1) continue;

    const name = trimmedLine.slice(0, separator).trim();
    let value = trimmedLine.slice(separator + 1).trim();
    if (!/^[A-Z_][A-Z0-9_]*$/.test(name) || process.env[name] !== undefined) continue;
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    process.env[name] = value;
  }
}

loadLocalEnvironment();

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const adminPassword = process.env.ADMIN_PASSWORD || '';
const sessionLifetimeMs = 12 * 60 * 60 * 1000;
const loginWindowMs = 15 * 60 * 1000;
const maximumLoginAttempts = 5;
const maximumRequestBytes = 8192;
const adminSessions = new Map();
const loginAttempts = new Map();
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"
};

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port');
}

if (!adminPassword) {
  console.warn('Review moderation is disabled until ADMIN_PASSWORD is configured.');
}

const dataDirectory = path.join(__dirname, 'data');
fs.mkdirSync(dataDirectory, { recursive: true });

const database = new DatabaseSync(path.join(dataDirectory, 'reviews.sqlite'));
database.exec(`
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 50),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    message TEXT NOT NULL CHECK (length(trim(message)) BETWEEN 5 AND 500),
    created_at TEXT NOT NULL
  )
`);

const publicReviewsQuery = database.prepare(
  'SELECT id, name, rating, message, created_at FROM reviews ORDER BY id DESC LIMIT 100'
);
const allReviewsQuery = database.prepare(
  'SELECT id, name, rating, message, created_at FROM reviews ORDER BY id DESC'
);
const reviewByIdQuery = database.prepare(
  'SELECT id, name, rating, message, created_at FROM reviews WHERE id = ?'
);
const reviewSummaryQuery = database.prepare(
  'SELECT COUNT(*) AS total, COALESCE(AVG(rating), 0) AS average FROM reviews'
);
const insertReviewQuery = database.prepare(
  'INSERT INTO reviews (name, rating, message, created_at) VALUES (?, ?, ?, ?)'
);
const deleteReviewQuery = database.prepare('DELETE FROM reviews WHERE id = ?');

const staticFiles = new Map([
  [
    '/',
    {
      path: path.join(__dirname, 'index.html'),
      contentType: 'text/html; charset=utf-8'
    }
  ],
  [
    '/index.html',
    {
      path: path.join(__dirname, 'index.html'),
      contentType: 'text/html; charset=utf-8'
    }
  ],
  [
    '/admin-reviews',
    {
      path: path.join(__dirname, 'admin-reviews.html'),
      contentType: 'text/html; charset=utf-8'
    }
  ],
  [
    '/admin-reviews.html',
    {
      path: path.join(__dirname, 'admin-reviews.html'),
      contentType: 'text/html; charset=utf-8'
    }
  ],
  [
    '/app.js',
    {
      path: path.join(__dirname, 'app.js'),
      contentType: 'text/javascript; charset=utf-8'
    }
  ],
  [
    '/reviews.js',
    {
      path: path.join(__dirname, 'reviews.js'),
      contentType: 'text/javascript; charset=utf-8'
    }
  ],
  [
    '/admin-reviews.js',
    {
      path: path.join(__dirname, 'admin-reviews.js'),
      contentType: 'text/javascript; charset=utf-8'
    }
  ],
  [
    '/products.js',
    {
      path: path.join(__dirname, 'products.js'),
      contentType: 'text/javascript; charset=utf-8'
    }
  ],
  [
    '/assets/hariom-logo.svg',
    {
      path: path.join(__dirname, 'assets', 'hariom-logo.svg'),
      contentType: 'image/svg+xml'
    }
  ]
]);

for (const imageName of [
  'baby-care.svg',
  'health-devices.svg',
  'medicines.svg',
  'nutrition.svg',
  'personal-care.svg',
  'wellness.svg'
]) {
  staticFiles.set(`/assets/products/illustrations/${imageName}`, {
    path: path.join(__dirname, 'assets', 'products', 'illustrations', imageName),
    contentType: 'image/svg+xml'
  });
}

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sendJson(response, statusCode, data, headers = {}) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...securityHeaders,
    ...headers
  });
  response.end(JSON.stringify(data));
}

async function readJsonBody(request) {
  const contentType = (request.headers['content-type'] || '').split(';')[0].trim();
  if (contentType !== 'application/json') {
    throw new HttpError(415, 'Send review data as JSON.');
  }

  const chunks = [];
  let totalBytes = 0;
  let tooLarge = false;

  for await (const chunk of request) {
    totalBytes += chunk.length;
    if (totalBytes > maximumRequestBytes) {
      tooLarge = true;
    } else {
      chunks.push(chunk);
    }
  }

  if (tooLarge) throw new HttpError(413, 'Request is too large.');

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'Request body must be valid JSON.');
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isSameOrigin(request) {
  const origin = request.headers.origin;
  if (typeof origin !== 'string' || typeof request.headers.host !== 'string') return false;

  try {
    const parsedOrigin = new URL(origin);
    return ['http:', 'https:'].includes(parsedOrigin.protocol)
      && parsedOrigin.host === request.headers.host;
  } catch {
    return false;
  }
}

function getCookie(request, name) {
  const cookieHeader = request.headers.cookie || '';
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    return part.slice(separator + 1).trim();
  }
  return '';
}

function hasAdminSession(request) {
  const token = getCookie(request, 'hariom_admin');
  if (!token) return false;

  const expiresAt = adminSessions.get(token);
  if (!expiresAt || expiresAt <= Date.now()) {
    adminSessions.delete(token);
    return false;
  }
  return true;
}

function getLoginAttemptState(clientAddress) {
  const now = Date.now();
  let state = loginAttempts.get(clientAddress);
  if (!state || state.resetAt <= now) {
    state = { count: 0, resetAt: now + loginWindowMs };
    loginAttempts.set(clientAddress, state);
  }
  return state;
}

function passwordsMatch(candidate) {
  const candidateHash = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const expectedHash = crypto.createHash('sha256').update(adminPassword, 'utf8').digest();
  return crypto.timingSafeEqual(candidateHash, expectedHash);
}

function requireSameOrigin(request) {
  if (!isSameOrigin(request)) {
    throw new HttpError(403, 'Request origin is not allowed.');
  }
}

function requireAdmin(request) {
  if (!hasAdminSession(request)) {
    throw new HttpError(401, 'Admin login required.');
  }
}

async function handleApiRequest(request, response, url) {
  const { pathname } = url;

  if (pathname === '/api/reviews' && request.method === 'GET') {
    const summary = reviewSummaryQuery.get();
    sendJson(response, 200, {
      reviews: publicReviewsQuery.all(),
      total: Number(summary.total),
      average: Number(summary.average)
    });
    return true;
  }

  if (pathname === '/api/reviews' && request.method === 'POST') {
    requireSameOrigin(request);
    const body = await readJsonBody(request);
    if (!isObject(body)) throw new HttpError(400, 'Review data is required.');

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const rating = body.rating;

    if (name.length < 2 || name.length > 50) {
      throw new HttpError(422, 'Name must be between 2 and 50 characters.');
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new HttpError(422, 'Choose a rating from 1 to 5 stars.');
    }
    if (message.length < 5 || message.length > 500) {
      throw new HttpError(422, 'Review must be between 5 and 500 characters.');
    }

    const result = insertReviewQuery.run(name, rating, message, new Date().toISOString());
    const review = reviewByIdQuery.get(Number(result.lastInsertRowid));
    sendJson(response, 201, { review });
    return true;
  }

  if (pathname === '/api/admin/session' && request.method === 'GET') {
    sendJson(response, 200, { authenticated: hasAdminSession(request) });
    return true;
  }

  if (pathname === '/api/admin/login' && request.method === 'POST') {
    requireSameOrigin(request);
    if (!adminPassword) {
      throw new HttpError(503, 'Review moderation is not configured on this server.');
    }

    const clientAddress = request.socket.remoteAddress || 'unknown';
    const attemptState = getLoginAttemptState(clientAddress);
    if (attemptState.count >= maximumLoginAttempts) {
      throw new HttpError(429, 'Too many login attempts. Try again in 15 minutes.');
    }

    const body = await readJsonBody(request);
    if (!isObject(body) || typeof body.password !== 'string' || body.password.length > 256) {
      throw new HttpError(400, 'Enter the admin password.');
    }
    if (!passwordsMatch(body.password)) {
      attemptState.count += 1;
      throw new HttpError(401, 'Password is incorrect.');
    }

    loginAttempts.delete(clientAddress);
    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, Date.now() + sessionLifetimeMs);
    const secureCookie = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    sendJson(response, 200, { authenticated: true }, {
      'Set-Cookie': `hariom_admin=${token}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${sessionLifetimeMs / 1000}${secureCookie}`
    });
    return true;
  }

  if (pathname === '/api/admin/logout' && request.method === 'POST') {
    requireSameOrigin(request);
    const token = getCookie(request, 'hariom_admin');
    adminSessions.delete(token);
    const secureCookie = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    sendJson(response, 200, { authenticated: false }, {
      'Set-Cookie': `hariom_admin=; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=0${secureCookie}`
    });
    return true;
  }

  if (pathname === '/api/admin/reviews' && request.method === 'GET') {
    requireAdmin(request);
    sendJson(response, 200, { reviews: allReviewsQuery.all() });
    return true;
  }

  const deleteReviewMatch = /^\/api\/admin\/reviews\/(\d+)$/.exec(pathname);
  if (deleteReviewMatch && request.method === 'DELETE') {
    requireSameOrigin(request);
    requireAdmin(request);

    const reviewId = Number(deleteReviewMatch[1]);
    if (!Number.isSafeInteger(reviewId) || reviewId < 1) {
      throw new HttpError(400, 'Review ID is invalid.');
    }

    const result = deleteReviewQuery.run(reviewId);
    if (Number(result.changes) === 0) throw new HttpError(404, 'Review not found.');
    sendJson(response, 200, { deleted: true });
    return true;
  }

  if (pathname.startsWith('/api/')) {
    sendJson(response, 404, { error: 'API route not found.' });
    return true;
  }

  return false;
}

async function handleRequest(request, response) {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (await handleApiRequest(request, response, url)) return;

    const file = staticFiles.get(url.pathname);
    if (!file) {
      response.writeHead(404, {
        ...securityHeaders,
        'Cache-Control': 'no-store',
        'Content-Type': 'text/plain; charset=utf-8'
      });
      response.end('Not found');
      return;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, {
        ...securityHeaders,
        'Allow': 'GET, HEAD',
        'Cache-Control': 'no-store'
      });
      response.end();
      return;
    }

    fs.readFile(file.path, (error, content) => {
      if (error) {
        console.error('Unable to read static file:', error.message);
        response.writeHead(500, {
          ...securityHeaders,
          'Cache-Control': 'no-store',
          'Content-Type': 'text/plain; charset=utf-8'
        });
        response.end('Unable to load file');
        return;
      }

      response.writeHead(200, {
        'Content-Type': file.contentType,
        'Cache-Control': 'no-store',
        ...securityHeaders
      });
      response.end(request.method === 'HEAD' ? undefined : content);
    });
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(response, error.statusCode, { error: error.message });
      return;
    }

    console.error('Unable to handle request:', error.message);
    sendJson(response, 500, { error: 'Unable to process request.' });
  }
}

const server = http.createServer((request, response) => {
  void handleRequest(request, response);
});

server.listen(port, host, () => {
  console.log(`Hariom Pharmacy running at http://${host}:${port}`);
});
