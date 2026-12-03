# Assignment 3 — Welly WebStore (Interactive Cart, Validation & Live Data)

## 1. Reference Website
- **Same reference site as Assignment 2:** [GetWelly](https://www.getwelly.com/)

## 2. Technologies Used
- HTML5
- CSS3
- Bootstrap 5
- Plain JavaScript (ES6+, Array Methods, DOM & Events, Regular Expressions, JSON, Fetch API)

## 3. Pages Implemented
- `index.html` — Homepage with dynamically fetched product grid and live search filtering
- `product.html` — Product detail page with dynamic product loading (`?id=`) and quantity Add to Cart form
- `cart.html` — Shopping cart page with quantity controls, item removal, running total, and checkout form validation

## 4. Features Implemented
- **Dynamic Product Loading (`products.json` + Fetch API):** Product cards on `index.html` and product details on `product.html` are loaded asynchronously at page load using `fetch('products.json')` and `async/await`.
- **Add to Cart & Header Counter:** Clicking **Add to Cart** on any product updates the cart item count badge (`#cart-count`) in the header and adds the item to the cart array.
- **Interactive Cart (`cart.html`):** Cart items, item subtotals, quantity updates (`+` / `-`), item removal, and the running total are computed and re-rendered using `map()`, `filter()`, and `reduce()`.
- **Client-Side Checkout Validation:** Validates customer name, email, phone number, and shipping address using JavaScript Regular Expressions (`RegExp.prototype.test()`), displaying inline errors and blocking submission on invalid input or an empty cart.

## 5. Project Structure
- `index.html` — Homepage structure
- `product.html` — Product page structure
- `cart.html` — Shopping cart and checkout page
- `script.js` — Client-side JavaScript for Fetch API, cart state, DOM updates, and RegEx validation
- `products.json` — Product catalog data
- `css/style.css` — Website styling
- `assets/` — Icons and product images
- `README.md` — Project documentation
- `completion.pdf` — Project screenshots and browser console verification

## 6. How to Run
Serve the `assignement 3` folder through a local development server (such as VS Code Live Server or `python -m http.server`) so `fetch('products.json')` loads cleanly without browser `file://` CORS restrictions.
