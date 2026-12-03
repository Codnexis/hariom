const form = document.getElementById('reviewForm');
const reviewList = document.getElementById('reviewList');
const reviewSummary = document.getElementById('reviewSummary');
const reviewStatus = document.getElementById('reviewStatus');

function createEmptyState(message) {
  const emptyState = document.createElement('p');
  emptyState.className = 'review-empty';
  emptyState.textContent = message;
  return emptyState;
}

function formatReviewDate(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function createReviewCard(review) {
  const card = document.createElement('article');
  card.className = 'review-card';

  const header = document.createElement('div');
  header.className = 'review-card-head';

  const name = document.createElement('strong');
  name.className = 'review-card-name';
  name.textContent = review.name;

  const rating = document.createElement('span');
  rating.className = 'review-rating';
  rating.textContent = `${'\u2605'.repeat(review.rating)}${'\u2606'.repeat(5 - review.rating)}`;
  rating.setAttribute('aria-label', `${review.rating} out of 5 stars`);

  const message = document.createElement('p');
  message.className = 'review-card-message';
  message.textContent = review.message;

  const date = document.createElement('small');
  date.className = 'review-card-date';
  date.textContent = formatReviewDate(review.created_at);

  header.append(name, rating);
  card.append(header, message, date);
  return card;
}

function renderReviews(data) {
  reviewSummary.textContent = data.total
    ? `${data.total} review${data.total === 1 ? '' : 's'} · Average ${Number(data.average).toFixed(1)} / 5`
    : 'No reviews yet. Be the first to share your experience.';

  reviewList.replaceChildren();
  if (data.reviews.length === 0) {
    reviewList.append(createEmptyState('Your review can be the first one.'));
    return;
  }

  data.reviews.forEach(review => reviewList.append(createReviewCard(review)));
}

async function loadReviews() {
  const response = await fetch('/api/reviews', {
    headers: { Accept: 'application/json' }
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Reviews could not be loaded.');
  }

  renderReviews(data);
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const submitButton = form.querySelector('button[type="submit"]');
  const formData = new FormData(form);
  const review = {
    name: String(formData.get('name')).trim(),
    rating: Number(formData.get('rating')),
    message: String(formData.get('message')).trim()
  };

  submitButton.disabled = true;
  reviewStatus.textContent = 'Submitting your review...';

  try {
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(review)
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Your review could not be submitted.');
    }

    form.reset();
    reviewStatus.textContent = 'Thank you. Your review is now visible.';
    await loadReviews();
  } catch (error) {
    reviewStatus.textContent = error instanceof Error
      ? error.message
      : 'Your review could not be submitted. Please try again.';
  } finally {
    submitButton.disabled = false;
  }
});

loadReviews().catch(error => {
  reviewSummary.textContent = 'Reviews are temporarily unavailable.';
  reviewList.replaceChildren(createEmptyState(
    error instanceof Error ? error.message : 'Reviews could not be loaded.'
  ));
});
