# Assignment 3 — Welly WebStore (Progress: ~25–33%)

## 1. Reference Website
- **Same reference site as Assignment 2:** [GetWelly](https://www.getwelly.com/)

## 2. Technologies Used
- HTML5
- CSS3
- Bootstrap 5
- Plain JavaScript (ES6+, Array Methods, DOM & Events, Regular Expressions, JSON, Fetch API)

## 3. Completed Portion (~25–33%)
- Carried over the Assignment 2 static layout (`index.html`, `product.html`, `css/style.css`, and `assets/`).
- Added `script.js` with an in-memory `cart` array.
- Implemented working **Add to Cart** buttons on `index.html` and the quantity form on `product.html` using `document.querySelector`, `document.querySelectorAll`, `addEventListener`, `find()`, and `reduce()`.
- Clicking **Add to Cart** updates the visible `.cart-badge` count (`#cart-count`) in the header and shows an inline confirmation message (`#cart-message`).

## 4. Remaining Work (Not Yet Implemented)
- `cart.html` page with quantity updates, item removal, and running total using `map`/`filter`/`reduce`.
- Checkout form (`name`, `email`, `phone`, `address`) with regular expression validation (Lecture 14).
- Moving products into `products.json` and loading them dynamically with the Fetch API (Lecture 15).
- Completion PDF with browser console screenshot.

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
