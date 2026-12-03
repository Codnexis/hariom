import {
  escapeHtml,
  filterProductsByCategory,
  products,
  renderProducts,
  searchProducts,
  showAllProducts
} from './products.js';

let cartCount = 0;
let cart = [];
let toastTimeout;
let previouslyFocusedElement = null;

const cartModal = document.getElementById('cartModal');
const cartCountElement = document.getElementById('cartCount');

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.setAttribute('aria-hidden', 'false');
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
    toast.setAttribute('aria-hidden', 'true');
  }, 2200);
}

function openCart() {
  renderCart();
  previouslyFocusedElement = document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null;
  cartModal.classList.add('open');
  cartModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  cartModal.querySelector('.modal-close').focus();
}

function closeCart() {
  if (!cartModal.classList.contains('open')) return;
  cartModal.classList.remove('open');
  cartModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (previouslyFocusedElement && previouslyFocusedElement.isConnected) {
    previouslyFocusedElement.focus();
  }
  previouslyFocusedElement = null;
}

function renderCart() {
  const cartItems = document.getElementById('cartItems');

  if (cart.length === 0) {
    cartItems.innerHTML = '<p style="color:#6d7d76;text-align:center">Aapki cart empty hai.</p>';
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-row">
        <div>
          <strong>${escapeHtml(item.name)}</strong>
          <small>₹${item.price} × ${item.qty}</small>
        </div>
        <strong>₹${item.price * item.qty}</strong>
        <button type="button" data-remove-item="${item.id}">Remove</button>
      </div>
    `).join('');
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  document.getElementById('cartTotal').textContent = `₹${total}`;
}

function addToCart(productId, button) {
  const product = products.find(item => item.id === Number(productId));
  if (!product) return;

  const cartItem = cart.find(item => item.id === product.id);
  if (cartItem) {
    cartItem.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  cartCount += 1;
  cartCountElement.textContent = cartCount;
  button.textContent = '✓';
  button.style.background = '#ff7a45';
  setTimeout(() => {
    button.textContent = '+';
    button.style.background = '';
  }, 900);
  showToast('Product cart mein add ho gaya');
}

function removeCartItem(productId) {
  cart = cart.filter(item => item.id !== Number(productId));
  cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountElement.textContent = cartCount;
  renderCart();
}

function placeOrder() {
  if (cart.length === 0) {
    showToast('Pehle cart mein product add karein');
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const orderId = `HP${Date.now().toString().slice(-7)}`;
  const items = cart
    .map(item => `${item.name} (${item.qty} × ₹${item.price})`)
    .join(', ');
  const message = [
    'Namaste Hariom Pharmacy,',
    'Mujhe naya order place karna hai.',
    '',
    `Order ID: ${orderId}`,
    `Items: ${items}`,
    `Total: ₹${total}`,
    '',
    total >= 499
      ? 'Delivery: free for this order (₹499+).'
      : 'Please confirm delivery charges for this order below ₹499.',
    'Please confirm availability and reply with my delivery address and contact number.',
    'Prescription medicines will be supplied only after a valid prescription is checked.'
  ].join('\n');

  const orderWindow = window.open(
    `https://wa.me/919839824050?text=${encodeURIComponent(message)}`,
    '_blank'
  );
  if (!orderWindow) {
    showToast('WhatsApp nahi khula. Pop-ups allow karein; aapki cart safe hai.');
    return;
  }
  orderWindow.opener = null;

  cart = [];
  cartCount = 0;
  cartCountElement.textContent = '0';
  closeCart();
  showToast('Order WhatsApp par bheja ja raha hai');
}

function toggleMobileMenu() {
  const nav = document.getElementById('siteNav');
  const button = document.getElementById('mobileMenuButton');
  const isOpen = nav.classList.toggle('open');

  button.setAttribute('aria-expanded', String(isOpen));
  button.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  button.textContent = isOpen ? '×' : '☰';
}

function closeMobileMenu() {
  const nav = document.getElementById('siteNav');
  const button = document.getElementById('mobileMenuButton');

  nav.classList.remove('open');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-label', 'Open menu');
  button.textContent = '☰';
}

function handleClick(event) {
  if (event.target === cartModal) {
    closeCart();
    return;
  }

  if (!(event.target instanceof Element)) return;

  const control = event.target.closest(
    '[data-action], [data-close-menu], [data-category], [data-product-id], [data-remove-item]'
  );
  if (!control) return;

  if (control.hasAttribute('data-close-menu')) {
    closeMobileMenu();
    return;
  }

  if (control.dataset.category) {
    filterProductsByCategory(control.dataset.category);
    showToast(`${control.dataset.category} category selected`);
    return;
  }

  if (control.dataset.productId) {
    addToCart(control.dataset.productId, control);
    return;
  }

  if (control.dataset.removeItem) {
    removeCartItem(control.dataset.removeItem);
    return;
  }

  switch (control.dataset.action) {
    case 'focus-search':
      document.getElementById('medicine-search').focus();
      break;
    case 'open-cart':
      openCart();
      break;
    case 'toggle-menu':
      toggleMobileMenu();
      break;
    case 'close-cart':
      closeCart();
      break;
    case 'place-order':
      placeOrder();
      break;
    case 'show-all-products':
      showAllProducts();
      break;
  }
}

function handleKeydown(event) {
  if (cartModal.classList.contains('open')) {
    if (event.key === 'Escape') {
      closeCart();
      return;
    }

    if (event.key === 'Tab') {
      const focusableElements = Array.from(cartModal.querySelectorAll(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
      )).filter(element => element.getClientRects().length > 0);
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (firstElement && !cartModal.contains(document.activeElement)) {
        event.preventDefault();
        firstElement.focus();
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
      return;
    }
  }

  if (event.key === 'Escape') {
    const nav = document.getElementById('siteNav');
    if (nav.classList.contains('open')) {
      closeMobileMenu();
      document.getElementById('mobileMenuButton').focus();
    }
  }
}

document.addEventListener('click', handleClick);
document.addEventListener('keydown', handleKeydown);
document.getElementById('medicineSearchForm').addEventListener('submit', event => {
  event.preventDefault();

  const query = document.getElementById('medicine-search').value.trim();
  searchProducts(query);
  showToast(
    query
      ? `"${query}" ke liye search kiya ja raha hai`
      : 'Medicine ka naam enter karein'
  );
});

renderProducts();
