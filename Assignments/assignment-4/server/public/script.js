// Assignment 4: Product APIs, authentication and checkout

const CART_STORAGE_KEY = 'welly_cart';
const TOKEN_STORAGE_KEY = 'welly_token';

// Load saved cart items into the in-memory cart array
const loadCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    const items = saved ? JSON.parse(saved) : [];
    return Array.isArray(items) ? items.filter((item) => item &&
      Number.isSafeInteger(item.id) && item.id > 0 && typeof item.name === 'string' &&
      typeof item.image === 'string' && Number.isFinite(item.price) && item.price >= 0 &&
      Number.isSafeInteger(item.quantity) && item.quantity > 0) : [];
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
  if ((existingItem?.quantity || 0) + quantity > 99) {
    if (cartMessageEl) cartMessageEl.textContent = 'You can order up to 99 of each product.';
    return;
  }

  if (existingItem) {
    existingItem.name = product.name;
    existingItem.price = Number(product.price);
    existingItem.image = product.image;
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

// Read JSON from the Express API, including useful error messages.
const requestApi = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed. Please try again.');
    error.status = response.status;
    throw error;
  }
  return data;
};

// Render product grid on index.html using map()
const renderProducts = (products) => {
  const productGrid = document.querySelector('#product-grid');
  if (!productGrid) return;

  if (products.length === 0) {
    productGrid.innerHTML = '<div class="col-12 text-center py-4"><p class="fw-bold mb-0">No matching products found.</p></div>';
    return;
  }

  productGrid.innerHTML = '';
  products.forEach((product) => {
    const card = document.createElement('div');
    card.className = 'col-6 col-md-4 col-lg-3';
    card.innerHTML = `
        <div class="card product-card h-100">
          <a>
            <img class="card-img-top" alt="">
          </a>
          <div class="card-body text-center">
            <h3 class="card-title"></h3>
            <p class="card-text"></p>
            <div class="price-row">
              <span class="product-price"></span>
              <button type="button" class="btn btn-welly-coral add-to-cart-btn">Add to Cart</button>
            </div>
          </div>
        </div>`;
    card.querySelector('a').href = `product.html?id=${encodeURIComponent(product.id)}`;
    const image = card.querySelector('img');
    image.src = product.image;
    image.alt = product.alt;
    card.querySelector('.card-title').textContent = product.name;
    card.querySelector('.card-text').textContent = product.subtitle;
    card.querySelector('.product-price').textContent = `$${product.price.toFixed(2)}`;
    card.querySelector('.add-to-cart-btn').dataset.id = product.id;
    productGrid.appendChild(card);
  });
};

// Initialize homepage products & search filtering
const initHomePage = async () => {
  const productGrid = document.querySelector('#product-grid');
  if (!productGrid) return;

  productGrid.innerHTML = '<p class="text-center py-4" role="status">Loading products...</p>';
  try {
    allProducts = await requestApi('/api/products');
  } catch (error) {
    productGrid.innerHTML =
      '<div class="col-12 text-center py-4"><p class="text-danger fw-bold mb-0">Unable to load products. Please try again.</p></div>';
    return;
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

  const filterProducts = () => {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = allProducts.filter((product) =>
      product.name.toLowerCase().includes(query) ||
      product.subtitle.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    );
    renderProducts(filtered);
  };
  if (searchInput) {
    searchInput.value = new URLSearchParams(window.location.search).get('q') || searchInput.value;
    filterProducts();
    searchInput.addEventListener('input', filterProducts);
  } else {
    renderProducts(allProducts);
  }

  if (searchForm) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      document.querySelector('#products').scrollIntoView();
    });
  }
  if (searchInput?.value) document.querySelector('#products').scrollIntoView();
};

// Initialize product.html detail view & form submission
const initProductPage = async () => {
  const productCartForm = document.querySelector('#product-cart-form');
  if (!productCartForm) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') ?? '1';
  let product;

  try {
    if (!requestedId) throw new Error('Product ID must be a positive integer.');
    product = await requestApi(`/api/products/${encodeURIComponent(requestedId)}`);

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
        detailImage.hidden = false;
      }
      if (detailTitle) detailTitle.textContent = product.name;
      if (detailSubtitle) detailSubtitle.textContent = product.subtitle;
      if (detailPrice) detailPrice.textContent = `$${product.price.toFixed(2)}`;
      if (detailDescription) detailDescription.textContent = product.description;
      if (detailFeatures && Array.isArray(product.features)) {
        detailFeatures.innerHTML = '';
        product.features.forEach((feature) => {
          const li = document.createElement('li');
          li.textContent = feature;
          detailFeatures.appendChild(li);
        });
      }

      productCartForm.hidden = false;
    }
  } catch (error) {
    document.querySelector('#detail-title').textContent = 'Product unavailable';
    document.querySelector('#detail-description').textContent = error.status === 400 || error.status === 404
      ? error.message : 'Unable to load this product. Please try again.';
    return;
  }

  productCartForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const quantityInput = document.querySelector('#quantity');
    const quantity = Number(quantityInput.value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return;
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

  cartItemsEl.innerHTML = '';
  cart.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'cart-item-card d-flex flex-wrap align-items-center justify-content-between gap-3';
    row.innerHTML = `
        <div class="d-flex align-items-center gap-3">
          <img alt="" class="cart-item-img">
          <div>
            <h3 class="fs-6 fw-bold mb-1"></h3>
            <p class="text-secondary small mb-0 item-price"></p>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2">
          <button type="button" class="qty-control-btn qty-decrease" aria-label="Decrease quantity">-</button>
          <span class="fw-bold px-2 item-quantity"></span>
          <button type="button" class="qty-control-btn qty-increase" aria-label="Increase quantity">+</button>
        </div>

        <div class="d-flex align-items-center gap-3">
          <span class="product-price"></span>
          <button type="button" class="btn btn-sm btn-outline-danger remove-item-btn">Remove</button>
        </div>`;
    const image = row.querySelector('img');
    image.src = item.image;
    image.alt = item.name;
    row.querySelector('h3').textContent = item.name;
    row.querySelector('.item-price').textContent = `$${item.price.toFixed(2)} each`;
    row.querySelector('.item-quantity').textContent = item.quantity;
    row.querySelector('.product-price').textContent = `$${(item.price * item.quantity).toFixed(2)}`;
    row.querySelectorAll('button').forEach((button) => { button.dataset.id = item.id; });
    row.querySelector('.qty-increase').disabled = item.quantity >= 99;
    cartItemsEl.appendChild(row);
  });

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
      item.id === productId && (delta < 0 || item.quantity < 99)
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

// Decode the JWT expiry for navigation. Express verifies the signature.
const readStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

const clearStoredToken = () => {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Storage can be disabled by the browser.
  }
};

const getToken = () => {
  const token = readStoredToken();
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token');
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.user?.id && Number.isFinite(payload.exp) && payload.exp * 1000 > Date.now()) {
      return token;
    }
  } catch (error) {
    // Malformed tokens are cleared along with expired tokens.
  }
  clearStoredToken();
  return null;
};

const updateAccountLinks = () => {
  const loginLink = document.querySelector('#login-link');
  const logoutButton = document.querySelector('#logout-button');
  const signedIn = Boolean(getToken());
  if (loginLink) loginLink.hidden = signedIn;
  if (logoutButton) logoutButton.hidden = !signedIn;
  const checkoutStatus = document.querySelector('#checkout-auth-message');
  if (checkoutStatus) checkoutStatus.textContent = signedIn
    ? 'You are logged in and ready to check out.' : 'Log in to place your order.';
};

const initAuthPage = () => {
  const form = document.querySelector('#auth-form');
  if (!form) return;
  const params = new URLSearchParams(window.location.search);
  const returnToCart = params.get('next') === 'cart';
  const switchLink = document.querySelector('#auth-switch');
  if (returnToCart) switchLink.href += '?next=cart';
  const message = document.querySelector('#auth-message');
  if (params.get('reason') === 'session') {
    message.textContent = 'Your session has expired or is invalid. Please log in again.';
  } else if (returnToCart) {
    message.textContent = 'Log in or register to complete your order. Your cart is saved.';
  }

  const submitButton = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;
    submitButton.disabled = true;
    message.textContent = '';
    const body = Object.fromEntries(new FormData(form));
    try {
      const data = await requestApi(`/api/auth/${form.dataset.mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      window.location.href = returnToCart ? 'cart.html' : 'index.html';
    } catch (error) {
      message.textContent = error.status ? error.message : 'Unable to sign in. Please try again.';
      submitButton.disabled = false;
    }
  });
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

  const nameRegex = /^[A-Za-z ]{2,50}$/;
  const emailRegex = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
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

  if (email.length > 254 || !emailRegex.test(email)) {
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

  return { isValid, shippingInfo: { name, email, phone, address } };
};

// Initialize cart.html events and checkout form
const initCartPage = () => {
  const cartItemsEl = document.querySelector('#cart-items');
  const checkoutForm = document.querySelector('#checkout-form');
  if (!cartItemsEl || !checkoutForm) return;

  let placingOrder = false;
  const submitButton = checkoutForm.querySelector('button[type="submit"]');
  const checkoutError = document.querySelector('#checkout-error');
  renderCart();

  cartItemsEl.addEventListener('click', (event) => {
    if (placingOrder) return;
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

  checkoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (placingOrder) return;

    const successBox = document.querySelector('#checkout-success');
    successBox.classList.add('d-none');

    const hadToken = Boolean(readStoredToken());
    const token = getToken();
    if (!token) {
      window.location.href = 'login.html?next=cart' + (hadToken ? '&reason=session' : '');
      return;
    }

    const { isValid, shippingInfo } = validateCheckoutForm();
    if (!isValid) return;

    placingOrder = true;
    submitButton.disabled = true;
    submitButton.textContent = 'Placing order...';
    cartItemsEl.querySelectorAll('button').forEach((button) => { button.disabled = true; });
    try {
      const data = await requestApi('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
        body: JSON.stringify({
          items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
          shippingInfo
        })
      });
      successBox.innerHTML = '<h3 class="fs-6 fw-bold mb-1">Order Confirmed!</h3><p class="small mb-0"></p>';
      successBox.querySelector('p').textContent = `Thank you, ${data.order.shippingInfo.name}. Your order totaling $${data.order.total.toFixed(2)} has been placed. Order ID: ${data.order._id}.`;
      successBox.classList.remove('d-none');
      cart = [];
      saveCart();
      checkoutForm.reset();
    } catch (error) {
      if (error.status === 401) {
        clearStoredToken();
        window.location.href = 'login.html?next=cart&reason=session';
      } else {
        checkoutError.textContent = error.status ? error.message : 'Unable to confirm your order. Your cart is saved.';
      }
    } finally {
      placingOrder = false;
      submitButton.disabled = false;
      submitButton.textContent = 'Place Order';
      renderCart();
      if (!successBox.classList.contains('d-none')) {
        successBox.scrollIntoView({ block: 'center' });
      }
    }
  });
};

// Run page initializers once DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const hadToken = Boolean(readStoredToken());
  updateAccountLinks();
  if (hadToken && !getToken()) {
    const checkoutStatus = document.querySelector('#checkout-auth-message');
    if (checkoutStatus) checkoutStatus.textContent = 'Your session has expired. Please log in again.';
  }
  document.querySelector('#logout-button')?.addEventListener('click', () => {
    clearStoredToken();
    updateAccountLinks();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === TOKEN_STORAGE_KEY) updateAccountLinks();
  });
  updateCartBadge();
  initHomePage();
  initProductPage();
  initCartPage();
  initAuthPage();
});
