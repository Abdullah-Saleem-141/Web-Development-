N=41, P=9, S=5, L=7

# Welly | CSC336 Lab Final

Abdullah Saleem | FA24-BCS-141 | BCS-B

Instructor Muhammad Usman Akram

## Run locally

1. Start MongoDB and open the `final/` directory in a terminal with Node.js and npm.
2. Run `npm install`.
3. Copy `.env.example` to `.env`. Set the following values and keep this file private.

| Variable | Purpose |
| --- | --- |
| `PORT` | Local HTTP port. Defaults to 3000. |
| `MONGO_URI` | MongoDB connection string ending in `/welly_final_141`. The example uses local port 27017. |
| `SESSION_SECRET` | A long random secret for signing session cookies. |
| `ADMIN_PASSWORD` | A private password for the admin login. |

4. Run `npm run seed` to replace the products in the exam database with nine products.
5. Run `npm start` and open http://localhost:3000/ or http://localhost:3000/admin/login.

Bootstrap and Bootstrap Icons load from the original Assignment 2 CDN links. The cart controls retain their Assignment 2 display role. Admin sessions last until logout or a server restart.

## Routes

| Method and path | Purpose |
| --- | --- |
| `GET /` | Browse five products per page using q, category, sort and page. |
| `GET /products/:id` | View a product and its stock status. |
| `GET /admin/login` | Show the password form. |
| `POST /admin/login` | Check the password and start an admin session. |
| `POST /admin/logout` | Destroy the admin session. |
| `GET /admin/products` | List products and management controls. |
| `GET /admin/products/new` | Display the creation form. |
| `POST /admin/products` | Validate and save a new product. |
| `GET /admin/products/:id/edit` | Load a product into the edit form. |
| `POST /admin/products/:id` | Validate and update the product. |
| `POST /admin/products/:id/delete` | Delete the selected product. |

All admin routes except login require a valid admin session.

## Files added or changed

- `app.js`, `package.json`, `package-lock.json`, `.gitignore`, `.env.example`
- `config/database.js`, `models/Product.js`, `seed.js`
- `routes/products.js`, `routes/admin.js`, `middlewares/requireAdmin.js`
- `views/partials/header.ejs`, `views/partials/footer.ejs`
- `views/index.ejs` and `views/product.ejs` replace `index.html` and `product.html`.
- `views/error.ejs`, `views/admin/login.ejs`, `views/admin/products.ejs`, `views/admin/form.ejs`
- `README.md` replaces `Readme.md`. The submission is `FA24-BCS-141-final.pdf`. The old `screenshots of my web store.docx` was removed from the baseline copy.

These Assignment 2 files moved unchanged into the public folder.

- `public/css/style.css`
- `public/assets/icons/logo.svg`, `public/assets/icons/wingdings.svg`
- `public/assets/images/hero-desktop.jpg`, `public/assets/images/cat-bandages.jpg`, `public/assets/images/cat-patches.jpg`, `public/assets/images/cat-wipes.jpg`
- `public/assets/images/prod-blemish.jpg`, `public/assets/images/prod-doggies.jpg`, `public/assets/images/prod-firstaid.jpg`, `public/assets/images/prod-flutter.jpg`

## AI tools used

OpenAI Codex implemented the six tasks from my Assignment 2 layout, ran the local tests, captured browser evidence, prepared this README and the PDF, and handled the requested Git commits and pushes.
