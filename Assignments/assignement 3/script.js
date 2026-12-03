// Assignment 3: Interactive Cart, Validation, and Live Data
// Follows CSC336 Lectures 11-15 (ES6+, Array Methods, DOM & Events, RegEx & JSON, Async Fetch)

const CART_STORAGE_KEY = 'welly_cart';

// Load saved cart items into the in-memory cart array
const loadCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
};

// Save in-memory cart array as JSON
const saveCart = () => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    // Ignore storage errors in restricted environments
  }
};

// In-memory cart array
let cart = loadCart();
let allProducts = [];

// Shared DOM elements
const cartCountEl = document.querySelector('#cart-count');
const cartMessageEl = document.querySelector('#cart-message');

// Update visible cart item count in the header using reduce()
const updateCartBadge = () => {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (cartCountEl) {
    cartCountEl.textContent = totalItems;
  }
  return totalItems;
};

// Add item to the in-memory cart array
const addToCart = (product, quantity = 1) => {
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      quantity
    });
  }

  saveCart();
  const totalItems = updateCartBadge();

  if (cartMessageEl) {
    const itemWord = totalItems === 1 ? 'item' : 'items';
    cartMessageEl.textContent = `${product.name} added to cart! (${totalItems} ${itemWord} in cart)`;
  }
};

// Fetch products from products.json (Lecture 15: Async/Await + Fetch API)
const fetchProducts = async () => {
  const response = await fetch('products.json');
  if (!response.ok) {
    throw new Error(`Failed to load products (${response.status})`);
  }
  return response.json();
};

// Render product grid on index.html using map()
const renderProducts = (products) => {
  const productGrid = document.querySelector('#product-grid');
  if (!productGrid) return;

  if (products.length === 0) {
    productGrid.innerHTML = '<div class="col-12 text-center py-4"><p class="fw-bold mb-0">No matching products found.</p></div>';
    return;
  }

  productGrid.innerHTML = products
    .map(
      (product) => `
      <div class="col-6 col-md-4 col-lg-3">
        <div class="card product-card h-100">
          <a href="product.html?id=${product.id}">
            <img src="${product.image}" class="card-img-top" alt="${product.alt}">
          </a>
          <div class="card-body text-center">
            <h3 class="card-title">${product.name}</h3>
            <p class="card-text">${product.subtitle}</p>
            <div class="price-row">
              <span class="product-price">$${product.price.toFixed(2)}</span>
              <button
                type="button"
                class="btn btn-welly-coral add-to-cart-btn"
                data-id="${product.id}">
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>`
    )
    .join('');
};

// Initialize homepage products & search filtering
const initHomePage = async () => {
  const productGrid = document.querySelector('#product-grid');
  if (!productGrid) return;

  try {
    allProducts = await fetchProducts();
    renderProducts(allProducts);
  } catch (error) {
    productGrid.innerHTML =
      '<div class="col-12 text-center py-4"><p class="text-danger fw-bold mb-0">Unable to load products. Please open this site with a local server.</p></div>';
  }

  // Event delegation for dynamically rendered "Add to Cart" buttons
  productGrid.addEventListener('click', (event) => {
    const button = event.target.closest('.add-to-cart-btn');
    if (!button) return;

    const productId = Number(button.dataset.id);
    const selectedProduct = allProducts.find((item) => item.id === productId);
    if (selectedProduct) {
      addToCart(selectedProduct, 1);
    }
  });

  // Live search filter using filter()
  const searchInput = document.querySelector('#search');
  const searchForm = document.querySelector('#search-form');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();
      const filtered = allProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.subtitle.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query)
      );
      renderProducts(filtered);
    });
  }

  if (searchForm) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
    });
  }
};

// Initialize product.html detail view & form submission
const initProductPage = async () => {
  const productCartForm = document.querySelector('#product-cart-form');
  if (!productCartForm) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = Number(params.get('id')) || 1;

  try {
    const products = await fetchProducts();
    const product = products.find((item) => item.id === requestedId) || products[0];

    if (product) {
      const detailImage = document.querySelector('#detail-image');
      const detailTitle = document.querySelector('#detail-title');
      const detailSubtitle = document.querySelector('#detail-subtitle');
      const detailPrice = document.querySelector('#detail-price');
      const detailDescription = document.querySelector('#detail-description');
      const detailFeatures = document.querySelector('#detail-features');

      if (detailImage) {
        detailImage.src = product.image;
        detailImage.alt = product.alt;
      }
      if (detailTitle) detailTitle.textContent = product.name;
      if (detailSubtitle) detailSubtitle.textContent = product.subtitle;
      if (detailPrice) detailPrice.textContent = `$${product.price.toFixed(2)}`;
      if (detailDescription) detailDescription.textContent = product.description;
      if (detailFeatures && Array.isArray(product.features)) {
        detailFeatures.innerHTML = product.features.map((feat) => `<li>${feat}</li>`).join('');
      }

      productCartForm.dataset.id = product.id;
      productCartForm.dataset.name = product.name;
      productCartForm.dataset.price = product.price;
      productCartForm.dataset.image = product.image;
    }
  } catch (error) {
    // Keep default Doggies fallback markup if fetch is unavailable
  }

  productCartForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const quantityInput = document.querySelector('#quantity');
    const quantity = Math.max(1, parseInt(quantityInput.value, 10) || 1);

    const product = {
      id: Number(productCartForm.dataset.id),
      name: productCartForm.dataset.name,
      price: Number(productCartForm.dataset.price),
      image: productCartForm.dataset.image || 'assets/images/prod-doggies.jpg'
    };

    addToCart(product, quantity);
  });
};

// Render cart items and running total on cart.html using map(), filter(), and reduce()
const renderCart = () => {
  const cartItemsEl = document.querySelector('#cart-items');
  const cartSummaryEl = document.querySelector('#cart-summary');
  if (!cartItemsEl || !cartSummaryEl) return;

  updateCartBadge();

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-item-card text-center py-5">
        <p class="fw-bold fs-5 mb-2">Your cart is empty.</p>
        <p class="text-secondary mb-3">Add some colorful Welly bandages or first aid kits to get started.</p>
        <a href="index.html#products" class="btn btn-welly-coral px-4 py-2">Browse Products</a>
      </div>`;

    cartSummaryEl.innerHTML = `
      <div class="d-flex justify-content-between align-items-center">
        <span class="fw-bold">Running Total (0 items)</span>
        <span class="product-price fs-5">$0.00</span>
      </div>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item-card d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div class="d-flex align-items-center gap-3">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div>
            <h3 class="fs-6 fw-bold mb-1">${item.name}</h3>
            <p class="text-secondary small mb-0">$${item.price.toFixed(2)} each</p>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2">
          <button type="button" class="qty-control-btn qty-decrease" data-id="${item.id}" aria-label="Decrease quantity">-</button>
          <span class="fw-bold px-2">${item.quantity}</span>
          <button type="button" class="qty-control-btn qty-increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>

        <div class="d-flex align-items-center gap-3">
          <span class="product-price">$${(item.price * item.quantity).toFixed(2)}</span>
          <button type="button" class="btn btn-sm btn-outline-danger remove-item-btn" data-id="${item.id}">Remove</button>
        </div>
      </div>`
    )
    .join('');

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const runningTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartSummaryEl.innerHTML = `
    <div class="d-flex justify-content-between mb-2">
      <span>Items (${totalItems})</span>
      <span class="fw-bold">$${runningTotal.toFixed(2)}</span>
    </div>
    <div class="d-flex justify-content-between mb-3">
      <span>Shipping</span>
      <span class="fw-bold text-success">Free</span>
    </div>
    <div class="d-flex justify-content-between align-items-center pt-3 border-top">
      <span class="fs-5 fw-bold">Running Total</span>
      <span class="product-price fs-4">$${runningTotal.toFixed(2)}</span>
    </div>`;
};

// Update item quantity using map() and filter()
const changeCartQuantity = (productId, delta) => {
  cart = cart
    .map((item) =>
      item.id === productId
        ? { ...item, quantity: item.quantity + delta }
        : item
    )
    .filter((item) => item.quantity > 0);

  saveCart();
  renderCart();
};

// Remove item from cart using filter()
const removeCartItem = (productId) => {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
};

// Validate checkout form with Regular Expressions (Lecture 14)
const validateCheckoutForm = () => {
  const nameInput = document.querySelector('#customer-name');
  const emailInput = document.querySelector('#customer-email');
  const phoneInput = document.querySelector('#customer-phone');
  const addressInput = document.querySelector('#customer-address');

  const nameError = document.querySelector('#name-error');
  const emailError = document.querySelector('#email-error');
  const phoneError = document.querySelector('#phone-error');
  const addressError = document.querySelector('#address-error');
  const checkoutError = document.querySelector('#checkout-error');

  const nameRegex = /^[A-Za-z\s]{2,50}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^(\+?\d{1,3}[\s-]?)?\(?\d{3,4}\)?[\s-]?\d{3,4}[\s-]?\d{4}$/;
  const addressRegex = /^[A-Za-z0-9\s,.\-#/]{10,150}$/;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();
  const address = addressInput.value.trim();

  let isValid = true;

  // Reset previous errors
  [nameInput, emailInput, phoneInput, addressInput].forEach((input) =>
    input.classList.remove('is-invalid')
  );
  nameError.textContent = '';
  emailError.textContent = '';
  phoneError.textContent = '';
  addressError.textContent = '';
  checkoutError.textContent = '';

  if (!nameRegex.test(name)) {
    nameError.textContent = 'Enter a valid full name (letters only, at least 2 characters).';
    nameInput.classList.add('is-invalid');
    isValid = false;
  }

  if (!emailRegex.test(email)) {
    emailError.textContent = 'Enter a valid email address (e.g. name@example.com).';
    emailInput.classList.add('is-invalid');
    isValid = false;
  }

  if (!phoneRegex.test(phone)) {
    phoneError.textContent = 'Enter a valid phone number (10 to 15 digits, e.g. 0300-1234567).';
    phoneInput.classList.add('is-invalid');
    isValid = false;
  }

  if (!addressRegex.test(address)) {
    addressError.textContent = 'Enter a complete shipping address (at least 10 characters).';
    addressInput.classList.add('is-invalid');
    isValid = false;
  }

  if (cart.length === 0) {
    checkoutError.textContent = 'Your cart is empty. Please add at least one product before placing an order.';
    isValid = false;
  }

  return { isValid, name, email };
};

// Initialize cart.html events and checkout form
const initCartPage = () => {
  const cartItemsEl = document.querySelector('#cart-items');
  const checkoutForm = document.querySelector('#checkout-form');
  if (!cartItemsEl || !checkoutForm) return;

  renderCart();

  cartItemsEl.addEventListener('click', (event) => {
    const decreaseBtn = event.target.closest('.qty-decrease');
    const increaseBtn = event.target.closest('.qty-increase');
    const removeBtn = event.target.closest('.remove-item-btn');

    if (decreaseBtn) {
      changeCartQuantity(Number(decreaseBtn.dataset.id), -1);
    } else if (increaseBtn) {
      changeCartQuantity(Number(increaseBtn.dataset.id), 1);
    } else if (removeBtn) {
      removeCartItem(Number(removeBtn.dataset.id));
    }
  });

  checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const successBox = document.querySelector('#checkout-success');
    successBox.classList.add('d-none');

    const { isValid, name, email } = validateCheckoutForm();
    if (!isValid) return;

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    successBox.innerHTML = `
      <h3 class="fs-6 fw-bold mb-1">Order Confirmed!</h3>
      <p class="small mb-0">Thank you, <strong>${name}</strong>. Your order of <strong>${totalItems}</strong> item(s) totaling <strong>$${totalAmount.toFixed(2)}</strong> has been placed. Confirmation sent to <strong>${email}</strong>.</p>`;
    successBox.classList.remove('d-none');

    cart = [];
    saveCart();
    renderCart();
    checkoutForm.reset();
  });
};

// Run page initializers once DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  initHomePage();
  initProductPage();
  initCartPage();
});
