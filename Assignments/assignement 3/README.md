# Assignment 3 — Welly WebStore (Progress: ~25–33%)

## 1. Reference Website
- Same reference site as Assignment 2: **GetWelly** (`https://www.getwelly.com/`)

## 2. Technologies Used
- HTML5
- CSS3
- Bootstrap 5
- Plain JavaScript (ES6+, Lectures 11–13)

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
- `index.html` — Homepage with interactive Add to Cart buttons
- `product.html` — Product detail page with quantity Add to Cart form
- `script.js` — In-memory cart and DOM event handling
- `css/style.css` — Website styling
- `assets/` — Icons and product images
- `README.md` — Project documentation
