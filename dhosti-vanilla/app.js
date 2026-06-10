// Mock Data
const products = [
  {
    id: 'p1',
    name: 'Premium Silk Dhoti',
    price: 120,
    category: 'Traditional',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=800',
    description: 'A luxurious hand-woven silk dhoti, perfect for grand occasions.',
    sizes: ['M', 'L', 'XL']
  },
  {
    id: 'p2',
    name: 'Classic Cotton Kurta',
    price: 80,
    category: 'Everyday',
    image: 'https://images.unsplash.com/photo-1604928141064-207cea6f5722?auto=format&fit=crop&q=80&w=800',
    description: 'Comfortable and breathable classic cotton kurta with intricate embroidery.',
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 'p3',
    name: 'Royal Velvet Sherwani',
    price: 450,
    category: 'Wedding',
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&q=80&w=800',
    description: 'A majestic velvet sherwani tailored for the royal groom.',
    sizes: ['L', 'XL']
  },
  {
    id: 'p4',
    name: 'Embroidered Linen Stole',
    price: 45,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&q=80&w=800',
    description: 'A beautifully crafted linen stole to complement any traditional outfit.',
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 'p5',
    name: 'Modern Bandhgala Jacket',
    price: 250,
    category: 'Modern',
    image: 'https://images.unsplash.com/photo-1593030761757-71fae46af504?auto=format&fit=crop&q=80&w=800',
    description: 'A sharp and sophisticated Bandhgala jacket for modern festivities.',
    sizes: ['M', 'L']
  },
  {
    id: 'p6',
    name: 'Handwoven Zari Dupatta',
    price: 60,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    description: 'An elegant handwoven dupatta featuring intricate zari work.',
    sizes: ['S', 'M', 'L', 'XL']
  }
];

// State
let cartItems = [];
let wishlistItems = [];
let selectedSizes = [];
let sortOrder = 'featured';
let selectedPayment = 'card';
let tempSelectedSize = {}; // Track selected size for each product card: { productId: size }

// DOM Elements
const productContainer = document.getElementById('product-container');
const overlay = document.getElementById('overlay');
const cartDrawer = document.getElementById('cart-drawer');
const wishlistDrawer = document.getElementById('wishlist-drawer');
const cartContent = document.getElementById('cart-content');
const wishlistContent = document.getElementById('wishlist-content');
const cartFooter = document.getElementById('cart-footer');
const cartTotalEl = document.getElementById('cart-total');
const cartBadge = document.getElementById('cart-badge');
const wishlistBadge = document.getElementById('wishlist-badge');
const checkoutBtn = document.getElementById('checkout-btn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Initialize default selected sizes for product cards
  products.forEach(p => {
    tempSelectedSize[p.id] = p.sizes[0];
  });
  
  renderProducts();
  setupEventListeners();
});

// Rendering Functions
function renderProducts() {
  let filtered = [...products];
  
  if (selectedSizes.length > 0) {
    filtered = filtered.filter(p => p.sizes.some(s => selectedSizes.includes(s)));
  }
  
  if (sortOrder === 'low-high') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortOrder === 'high-low') {
    filtered.sort((a, b) => b.price - a.price);
  }

  if (filtered.length === 0) {
    productContainer.innerHTML = `
      <div class="empty-state">
        <h2>No products found</h2>
        <p>Try adjusting your size filters.</p>
      </div>`;
    return;
  }

  productContainer.innerHTML = filtered.map(product => {
    const isWishlisted = wishlistItems.some(i => i.id === product.id);
    const currentSize = tempSelectedSize[product.id];
    
    return `
      <div class="product-card">
        <div class="product-image-container">
          <img src="${product.image}" alt="${product.name}" class="product-image" />
          <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${product.id}">
            ${isWishlisted ? '♥' : '♡'}
          </button>
        </div>
        <div class="product-info">
          <div class="product-header">
            <h3 class="product-title">${product.name}</h3>
            <span class="product-price">$${product.price}</span>
          </div>
          <p class="product-category">${product.category}</p>
          <div class="product-actions">
            <div class="size-selector">
              ${product.sizes.map(size => `
                <button class="size-select-btn ${currentSize === size ? 'active' : ''}" 
                  data-id="${product.id}" data-size="${size}">
                  ${size}
                </button>
              `).join('')}
            </div>
            <button class="btn-primary add-to-cart-btn" data-id="${product.id}">
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderCart() {
  const cartItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  if (cartItemCount > 0) {
    cartBadge.textContent = cartItemCount;
    cartBadge.style.display = 'flex';
  } else {
    cartBadge.style.display = 'none';
  }

  if (cartItems.length === 0) {
    cartContent.innerHTML = `
      <div class="empty-state">
        <p>Your cart is empty.</p>
      </div>`;
    cartFooter.style.display = 'none';
    return;
  }

  cartContent.innerHTML = `<div class="cart-items">` + cartItems.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-item-image" />
      <div class="cart-item-details">
        <h4>${item.name}</h4>
        <p>Size: ${item.size}</p>
        <p class="price">$${item.price}</p>
        <div class="quantity-controls">
          <button class="qty-btn" data-id="${item.id}" data-size="${item.size}" data-change="-1">-</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" data-id="${item.id}" data-size="${item.size}" data-change="1">+</button>
        </div>
      </div>
      <button class="remove-btn" data-id="${item.id}" data-size="${item.size}">×</button>
    </div>
  `).join('') + `</div>`;

  cartFooter.style.display = 'block';
  const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  cartTotalEl.textContent = `$${total.toFixed(2)}`;
  
  if(!checkoutBtn.classList.contains('processing')) {
    checkoutBtn.textContent = `Pay $${total.toFixed(2)}`;
  }
}

function renderWishlist() {
  if (wishlistItems.length > 0) {
    wishlistBadge.textContent = wishlistItems.length;
    wishlistBadge.style.display = 'flex';
  } else {
    wishlistBadge.style.display = 'none';
  }

  if (wishlistItems.length === 0) {
    wishlistContent.innerHTML = `
      <div class="empty-state">
        <p>Your wishlist is empty.</p>
      </div>`;
    return;
  }

  wishlistContent.innerHTML = wishlistItems.map(product => `
    <div class="product-card">
      <div class="product-image-container">
        <img src="${product.image}" alt="${product.name}" class="product-image" />
        <button class="wishlist-btn active" data-id="${product.id}">♥</button>
      </div>
      <div class="product-info">
        <div class="product-header">
          <h3 class="product-title">${product.name}</h3>
          <span class="product-price">$${product.price}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// Actions
function toggleWishlist(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  const index = wishlistItems.findIndex(i => i.id === id);
  if (index > -1) {
    wishlistItems.splice(index, 1);
  } else {
    wishlistItems.push(product);
  }
  renderProducts();
  renderWishlist();
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  const size = tempSelectedSize[id];
  
  const existing = cartItems.find(i => i.id === id && i.size === size);
  if (existing) {
    existing.quantity++;
  } else {
    cartItems.push({ ...product, size, quantity: 1 });
  }
  renderCart();
  
  // Show cart drawer
  overlay.classList.add('active');
  cartDrawer.classList.add('open');
}

function updateQuantity(id, size, change) {
  const item = cartItems.find(i => i.id === id && i.size === size);
  if (item) {
    item.quantity += change;
    if (item.quantity < 1) {
      cartItems = cartItems.filter(i => !(i.id === id && i.size === size));
    }
  }
  renderCart();
}

function removeCartItem(id, size) {
  cartItems = cartItems.filter(i => !(i.id === id && i.size === size));
  renderCart();
}

// Event Listeners
function setupEventListeners() {
  // Sort
  document.getElementById('sort-select').addEventListener('change', (e) => {
    sortOrder = e.target.value;
    renderProducts();
  });

  // Filter
  document.getElementById('size-filters').addEventListener('click', (e) => {
    if (e.target.classList.contains('size-btn')) {
      const size = e.target.dataset.size;
      if (selectedSizes.includes(size)) {
        selectedSizes = selectedSizes.filter(s => s !== size);
        e.target.classList.remove('active');
      } else {
        selectedSizes.push(size);
        e.target.classList.add('active');
      }
      renderProducts();
    }
  });

  // Product Grid interactions
  productContainer.addEventListener('click', (e) => {
    const wishlistBtn = e.target.closest('.wishlist-btn');
    if (wishlistBtn) {
      toggleWishlist(wishlistBtn.dataset.id);
      return;
    }

    const sizeBtn = e.target.closest('.size-select-btn');
    if (sizeBtn) {
      const { id, size } = sizeBtn.dataset;
      tempSelectedSize[id] = size;
      renderProducts();
      return;
    }

    const addBtn = e.target.closest('.add-to-cart-btn');
    if (addBtn) {
      addToCart(addBtn.dataset.id);
      return;
    }
  });

  // Wishlist Grid interactions
  wishlistContent.addEventListener('click', (e) => {
    const wishlistBtn = e.target.closest('.wishlist-btn');
    if (wishlistBtn) {
      toggleWishlist(wishlistBtn.dataset.id);
    }
  });

  // Cart Interactions
  cartContent.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('.qty-btn');
    if (qtyBtn) {
      updateQuantity(qtyBtn.dataset.id, qtyBtn.dataset.size, parseInt(qtyBtn.dataset.change));
      return;
    }
    
    const removeBtn = e.target.closest('.remove-btn');
    if (removeBtn) {
      removeCartItem(removeBtn.dataset.id, removeBtn.dataset.size);
      return;
    }
  });

  // Payment Selection
  document.getElementById('payment-options').addEventListener('click', (e) => {
    const btn = e.target.closest('.payment-option');
    if (btn) {
      document.querySelectorAll('.payment-option').forEach(el => el.classList.remove('selected'));
      btn.classList.add('selected');
      selectedPayment = btn.dataset.method;
    }
  });

  // Checkout
  checkoutBtn.addEventListener('click', () => {
    if (cartItems.length === 0 || checkoutBtn.classList.contains('processing')) return;
    
    checkoutBtn.classList.add('processing');
    checkoutBtn.textContent = 'Processing...';
    
    setTimeout(() => {
      checkoutBtn.classList.remove('processing');
      cartContent.innerHTML = `
        <div class="success-message">
          <h3>Payment Successful!</h3>
          <p>Thank you for shopping with Dhosti.</p>
        </div>`;
      cartFooter.style.display = 'none';
      cartItems = [];
      cartBadge.style.display = 'none';
      
      setTimeout(() => {
        cartDrawer.classList.remove('open');
        overlay.classList.remove('active');
        renderCart(); // Reset
      }, 3000);
    }, 1500);
  });

  // Drawers
  const closeDrawers = () => {
    cartDrawer.classList.remove('open');
    wishlistDrawer.classList.remove('open');
    overlay.classList.remove('active');
  };

  document.getElementById('open-cart-btn').addEventListener('click', () => {
    overlay.classList.add('active');
    cartDrawer.classList.add('open');
    renderCart();
  });

  document.getElementById('open-wishlist-btn').addEventListener('click', () => {
    overlay.classList.add('active');
    wishlistDrawer.classList.add('open');
    renderWishlist();
  });

  document.getElementById('close-cart-btn').addEventListener('click', closeDrawers);
  document.getElementById('close-wishlist-btn').addEventListener('click', closeDrawers);
  overlay.addEventListener('click', closeDrawers);
}
