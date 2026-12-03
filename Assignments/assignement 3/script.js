// Assignment 3 (Part 1): In-memory cart, DOM manipulation, and Add to Cart events
// Follows CSC336 Lectures 11-13 (ES6+, Array methods, DOM & Events)

// In-memory cart array
let cart = [];

// Select DOM elements
const cartCountEl = document.querySelector('#cart-count');
const cartMessageEl = document.querySelector('#cart-message');
const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
const productCartForm = document.querySelector('#product-cart-form');

// Update visible cart item count in the header using reduce()
const updateCartBadge = () => {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (cartCountEl) {
    cartCountEl.textContent = totalItems;
  }
  return totalItems;
};

// Add item to the in-memory cart array
const addToCart = (id, name, price, quantity = 1) => {
  const existingItem = cart.find((item) => item.id === id);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      id,
      name,
      price,
      quantity
    });
  }

  const totalItems = updateCartBadge();

  if (cartMessageEl) {
    const itemWord = totalItems === 1 ? 'item' : 'items';
    cartMessageEl.textContent = `${name} added to cart! (${totalItems} ${itemWord} in cart)`;
  }
};

// Handle "Add to Cart" button clicks on index.html
addToCartButtons.forEach((button) => {
  button.addEventListener('click', (event) => {
    event.preventDefault();

    const id = Number(button.dataset.id);
    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    addToCart(id, name, price, 1);
  });
});

// Handle "Add to Cart" form submission on product.html
if (productCartForm) {
  productCartForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const quantityInput = document.querySelector('#quantity');
    const quantity = parseInt(quantityInput.value, 10) || 1;

    const id = Number(productCartForm.dataset.id);
    const name = productCartForm.dataset.name;
    const price = Number(productCartForm.dataset.price);

    addToCart(id, name, price, quantity);
  });
}
