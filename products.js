'use strict';

const defaultProducts = [
  {
    id: 1,
    name: 'HealthVit Multivitamin',
    category: 'Nutrition',
    size: '60 Tablets',
    price: 425,
    oldPrice: 500,
    stock: 80,
    icon: 'VITA'
  },
  {
    id: 2,
    name: 'Himalaya LiverCare',
    category: 'Wellness',
    size: '200 ml Syrup',
    price: 180,
    oldPrice: 225,
    stock: 65,
    icon: 'AYUR'
  },
  {
    id: 3,
    name: 'Rapid Relief Tablets',
    category: 'Medicines',
    size: '10 Tablets',
    price: 72,
    oldPrice: 80,
    stock: 120,
    icon: 'COLD'
  },
  {
    id: 4,
    name: 'Baby Gentle Lotion',
    category: 'Baby Care',
    size: '100 ml Bottle',
    price: 135,
    oldPrice: 180,
    stock: 45,
    icon: 'PURE'
  },
  {
    id: 5,
    name: 'Dolo 650 Tablets',
    category: 'Medicines',
    size: '15 Tablets',
    price: 34,
    oldPrice: 38,
    stock: 150,
    icon: 'DOLO'
  },
  {
    id: 6,
    name: 'Cetirizine Tablets',
    category: 'Medicines',
    size: '10 Tablets',
    price: 48,
    oldPrice: 55,
    stock: 90,
    icon: 'ALLER'
  },
  {
    id: 7,
    name: 'ORS Hydration Pack',
    category: 'Nutrition',
    size: '21 g Sachet',
    price: 24,
    oldPrice: 30,
    stock: 200,
    icon: 'ORS'
  },
  {
    id: 8,
    name: 'Digital Thermometer',
    category: 'Health Devices',
    size: '1 Piece',
    price: 299,
    oldPrice: 350,
    stock: 34,
    icon: 'TEMP'
  },
  {
    id: 9,
    name: 'Adult Diapers Large',
    category: 'Personal Care',
    size: '10 Pieces',
    price: 380,
    oldPrice: 450,
    stock: 28,
    icon: 'CARE'
  },
  {
    id: 10,
    name: 'Zinc Vitamin C',
    category: 'Nutrition',
    size: '30 Tablets',
    price: 210,
    oldPrice: 250,
    stock: 70,
    icon: 'ZINC'
  },
  {
    id: 11,
    name: 'Moisturising Lotion',
    category: 'Personal Care',
    size: '200 ml',
    price: 265,
    oldPrice: 310,
    stock: 55,
    icon: 'SOFT'
  },
  {
    id: 12,
    name: 'Hand Sanitizer',
    category: 'Personal Care',
    size: '500 ml',
    price: 190,
    oldPrice: 220,
    stock: 100,
    icon: 'PURE'
  },
  {
    id: 13,
    name: 'Ashwagandha Capsules',
    category: 'Wellness',
    size: '60 Capsules',
    price: 340,
    oldPrice: 420,
    stock: 42,
    icon: 'AYUR'
  },
  {
    id: 14,
    name: 'Blood Pressure Monitor',
    category: 'Health Devices',
    size: '1 Unit',
    price: 1499,
    oldPrice: 1799,
    stock: 18,
    icon: 'BP'
  },
  {
    id: 15,
    name: 'Baby Wipes',
    category: 'Baby Care',
    size: '80 Pieces',
    price: 145,
    oldPrice: 175,
    stock: 75,
    icon: 'BABY'
  },
  {
    id: 16,
    name: 'Glucometer Test Kit',
    category: 'Health Devices',
    size: '25 Strips',
    price: 699,
    oldPrice: 799,
    stock: 25,
    icon: 'SUGAR'
  },
  {
    id: 17,
    name: 'Paracetamol 650',
    category: 'Medicines',
    size: '15 Tablets',
    price: 31,
    oldPrice: 36,
    stock: 180,
    icon: 'PCM'
  },
  {
    id: 18,
    name: 'Azithromycin 500',
    category: 'Medicines',
    size: '3 Tablets',
    price: 96,
    oldPrice: 110,
    stock: 60,
    icon: 'AZI'
  },
  {
    id: 19,
    name: 'Pantoprazole 40',
    category: 'Medicines',
    size: '10 Tablets',
    price: 118,
    oldPrice: 135,
    stock: 80,
    icon: 'PANTO'
  },
  {
    id: 20,
    name: 'Amoxicillin Capsule',
    category: 'Medicines',
    size: '10 Capsules',
    price: 82,
    oldPrice: 95,
    stock: 55,
    icon: 'AMOX'
  },
  {
    id: 21,
    name: 'Ibuprofen Tablets',
    category: 'Medicines',
    size: '10 Tablets',
    price: 42,
    oldPrice: 48,
    stock: 95,
    icon: 'IBU'
  },
  {
    id: 22,
    name: 'Diclofenac Gel',
    category: 'Medicines',
    size: '30 g Tube',
    price: 74,
    oldPrice: 85,
    stock: 65,
    icon: 'PAIN'
  },
  {
    id: 23,
    name: 'Calamine Lotion',
    category: 'Personal Care',
    size: '60 ml',
    price: 86,
    oldPrice: 105,
    stock: 70,
    icon: 'CAL'
  },
  {
    id: 24,
    name: 'Antiseptic Liquid',
    category: 'Personal Care',
    size: '500 ml',
    price: 188,
    oldPrice: 225,
    stock: 50,
    icon: 'DETOL'
  },
  {
    id: 25,
    name: 'Protein Powder',
    category: 'Nutrition',
    size: '400 g',
    price: 899,
    oldPrice: 1050,
    stock: 30,
    icon: 'PRO'
  },
  {
    id: 26,
    name: 'Omega 3 Capsules',
    category: 'Nutrition',
    size: '60 Capsules',
    price: 445,
    oldPrice: 520,
    stock: 48,
    icon: 'OMEGA'
  },
  {
    id: 27,
    name: 'Calcium + Vitamin D',
    category: 'Nutrition',
    size: '30 Tablets',
    price: 198,
    oldPrice: 235,
    stock: 85,
    icon: 'CALC'
  },
  {
    id: 28,
    name: 'Iron & Folic Acid',
    category: 'Nutrition',
    size: '30 Tablets',
    price: 125,
    oldPrice: 150,
    stock: 90,
    icon: 'IRON'
  },
  {
    id: 29,
    name: 'Electral Powder',
    category: 'Nutrition',
    size: '21.8 g Sachet',
    price: 22,
    oldPrice: 28,
    stock: 160,
    icon: 'ORS'
  },
  {
    id: 30,
    name: 'Cough Syrup',
    category: 'Medicines',
    size: '100 ml',
    price: 112,
    oldPrice: 130,
    stock: 72,
    icon: 'COUGH'
  },
  {
    id: 31,
    name: 'Antacid Gel',
    category: 'Medicines',
    size: '200 ml',
    price: 145,
    oldPrice: 170,
    stock: 58,
    icon: 'GEL'
  },
  {
    id: 32,
    name: 'Bandage Roll',
    category: 'Personal Care',
    size: '10 cm x 4 m',
    price: 55,
    oldPrice: 65,
    stock: 120,
    icon: 'BAND'
  },
  {
    id: 33,
    name: 'Cotton Bandage Pack',
    category: 'Personal Care',
    size: '100 g',
    price: 68,
    oldPrice: 80,
    stock: 110,
    icon: 'COT'
  },
  {
    id: 34,
    name: 'Baby Shampoo',
    category: 'Baby Care',
    size: '200 ml',
    price: 175,
    oldPrice: 210,
    stock: 64,
    icon: 'BABY'
  },
  {
    id: 35,
    name: 'Baby Feeding Bottle',
    category: 'Baby Care',
    size: '1 Piece',
    price: 220,
    oldPrice: 275,
    stock: 38,
    icon: 'FEED'
  },
  {
    id: 36,
    name: 'Nebulizer Machine',
    category: 'Health Devices',
    size: '1 Unit',
    price: 1299,
    oldPrice: 1599,
    stock: 20,
    icon: 'NEB'
  },
  {
    id: 37,
    name: 'Pulse Oximeter',
    category: 'Health Devices',
    size: '1 Piece',
    price: 899,
    oldPrice: 1099,
    stock: 32,
    icon: 'SpO2'
  },
  {
    id: 38,
    name: 'Steam Inhaler',
    category: 'Health Devices',
    size: '1 Unit',
    price: 499,
    oldPrice: 599,
    stock: 44,
    icon: 'STEAM'
  },
  {
    id: 39,
    name: 'Tulsi Drops',
    category: 'Wellness',
    size: '30 ml',
    price: 165,
    oldPrice: 195,
    stock: 68,
    icon: 'HERB'
  },
  {
    id: 40,
    name: 'Honey Jar',
    category: 'Wellness',
    size: '500 g',
    price: 320,
    oldPrice: 380,
    stock: 52,
    icon: 'HONEY'
  }
];

const productImages = {
  Medicines: '/assets/products/illustrations/medicines.svg',
  Nutrition: '/assets/products/illustrations/nutrition.svg',
  'Baby Care': '/assets/products/illustrations/baby-care.svg',
  'Personal Care': '/assets/products/illustrations/personal-care.svg',
  Wellness: '/assets/products/illustrations/wellness.svg',
  'Health Devices': '/assets/products/illustrations/health-devices.svg'
};
export const products = defaultProducts;
const productGrid = document.getElementById('productGrid');
const htmlEntities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;'
};

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => htmlEntities[character]);
}

function renderProduct(product) {
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;
  const image = productImages[product.category] || productImages.Medicines;

  return `
    <article class="product-card" data-category="${escapeHtml(product.category)}">
      <div class="product-image">
        ${discount > 0 ? `<span class="badge">${discount}% OFF</span>` : ''}
        <img
          class="product-photo"
          src="${image}"
          alt="${escapeHtml(`${product.category} illustration`)}"
          loading="lazy"
          decoding="async"
        >
      </div>
      <h3>${escapeHtml(product.name)}</h3>
      <span class="size">${escapeHtml(product.size)}</span>
      <div class="product-bottom">
        <div class="price">
          <strong>₹${product.price}</strong>
          ${product.oldPrice ? `<del>₹${product.oldPrice}</del>` : ''}
        </div>
        <button
          class="add-btn"
          type="button"
          data-product-id="${product.id}"
          aria-label="Add ${escapeHtml(product.name)} to cart"
        >+</button>
      </div>
    </article>
  `;
}

export function renderProducts() {
  productGrid.innerHTML = products.map(renderProduct).join('');
  updateEmptyState();
}

function updateEmptyState() {
  const hasVisibleProduct = Array.from(productGrid.querySelectorAll('.product-card'))
    .some(card => card.style.display !== 'none');
  document.getElementById('productEmptyState').hidden = hasVisibleProduct;
}

export function searchProducts(query) {
  const searchTerm = query.trim().toLowerCase();
  if (searchTerm) document.getElementById('products').scrollIntoView();
  document.querySelectorAll('.product-card').forEach(card => {
    card.style.display = !searchTerm || card.textContent.toLowerCase().includes(searchTerm) ? '' : 'none';
  });
  updateEmptyState();
}

export function filterProductsByCategory(name) {
  document.getElementById('products').scrollIntoView();
  document.querySelectorAll('.product-card').forEach(card => {
    card.style.display = card.dataset.category === name ? '' : 'none';
  });
  updateEmptyState();
}

export function showAllProducts() {
  document.getElementById('products').scrollIntoView();
  document.querySelectorAll('.product-card').forEach(card => {
    card.style.display = '';
  });
  updateEmptyState();
}
