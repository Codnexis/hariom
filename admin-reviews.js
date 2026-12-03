const loginView = document.getElementById('adminLoginView');
const loginForm = document.getElementById('adminLoginForm');
const loginStatus = document.getElementById('adminLoginStatus');
const managerView = document.getElementById('reviewManagerView');
const managerStatus = document.getElementById('managerStatus');
const reviewList = document.getElementById('adminReviewList');
const logoutButton = document.getElementById('adminLogoutButton');

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'The request could not be completed.');
  }
  return data;
}

function showLogin() {
  loginView.hidden = false;
  managerView.hidden = true;
}

function showManager() {
  loginView.hidden = true;
  managerView.hidden = false;
}

function formatReviewDate(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';

  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

function createReviewRow(review) {
  const row = document.createElement('article');
  row.className = 'admin-review';

  const top = document.createElement('div');
  top.className = 'review-top';

  const name = document.createElement('strong');
  name.textContent = review.name;

  const rating = document.createElement('span');
  rating.className = 'review-rating';
  rating.textContent = `${'\u2605'.repeat(review.rating)}${'\u2606'.repeat(5 - review.rating)}`;
  rating.setAttribute('aria-label', `${review.rating} out of 5 stars`);

  const message = document.createElement('p');
  message.className = 'review-message';
  message.textContent = review.message;

  const date = document.createElement('small');
  date.className = 'review-date';
  date.textContent = formatReviewDate(review.created_at);

  const deleteButton = document.createElement('button');
  deleteButton.className = 'delete-review';
  deleteButton.type = 'button';
  deleteButton.dataset.reviewId = String(review.id);
  deleteButton.setAttribute('aria-label', `Delete review by ${review.name}`);
  deleteButton.textContent = 'Delete review';

  top.append(name, rating);
  row.append(top, message, date, deleteButton);
  return row;
}

async function loadReviews() {
  managerStatus.textContent = 'Loading reviews...';
  reviewList.replaceChildren();

  try {
    const data = await requestJson('/api/admin/reviews');
    if (data.reviews.length === 0) {
      const emptyState = document.createElement('p');
      emptyState.className = 'empty-state';
      emptyState.textContent = 'There are no customer reviews to manage yet.';
      reviewList.append(emptyState);
    } else {
      data.reviews.forEach(review => reviewList.append(createReviewRow(review)));
    }
    managerStatus.textContent = `${data.reviews.length} review${data.reviews.length === 1 ? '' : 's'}`;
  } catch (error) {
    managerStatus.textContent = error instanceof Error
      ? error.message
      : 'Reviews could not be loaded.';
    if (error instanceof Error && error.message === 'Admin login required.') {
      showLogin();
    }
  }
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  const submitButton = loginForm.querySelector('button[type="submit"]');
  const password = new FormData(loginForm).get('password');
  submitButton.disabled = true;
  loginStatus.textContent = 'Signing in...';

  try {
    await requestJson('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    loginForm.reset();
    loginStatus.textContent = '';
    showManager();
    await loadReviews();
  } catch (error) {
    loginStatus.textContent = error instanceof Error
      ? error.message
      : 'Sign in failed. Please try again.';
  } finally {
    submitButton.disabled = false;
  }
});

logoutButton.addEventListener('click', async () => {
  logoutButton.disabled = true;
  try {
    await requestJson('/api/admin/logout', { method: 'POST' });
    showLogin();
    loginStatus.textContent = 'You have signed out.';
    reviewList.replaceChildren();
    managerStatus.textContent = '';
  } catch (error) {
    managerStatus.textContent = error instanceof Error
      ? error.message
      : 'Sign out failed. Please try again.';
  } finally {
    logoutButton.disabled = false;
  }
});

reviewList.addEventListener('click', async event => {
  if (!(event.target instanceof Element)) return;
  const deleteButton = event.target.closest('button[data-review-id]');
  if (!deleteButton || !window.confirm('Delete this review? This cannot be undone.')) return;

  deleteButton.disabled = true;
  managerStatus.textContent = 'Deleting review...';
  try {
    await requestJson(`/api/admin/reviews/${encodeURIComponent(deleteButton.dataset.reviewId)}`, {
      method: 'DELETE'
    });
    await loadReviews();
  } catch (error) {
    managerStatus.textContent = error instanceof Error
      ? error.message
      : 'Review could not be deleted.';
    deleteButton.disabled = false;
  }
});

requestJson('/api/admin/session')
  .then(session => {
    if (!session.authenticated) {
      showLogin();
      return;
    }
    showManager();
    return loadReviews();
  })
  .catch(error => {
    showLogin();
    loginStatus.textContent = error instanceof Error
      ? error.message
      : 'Admin sign in is unavailable.';
  });
