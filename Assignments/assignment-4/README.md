# Assignment 4 — Welly WebStore

Same reference site as Assignment 2. This assignment continues the Welly storefront from Assignment 3 with Express, MongoDB, and Mongoose.

## Run locally

Use Node.js 22.9 or newer, npm, and MongoDB. In PowerShell, run these commands from the coursework repository root. Use `npm.cmd` if PowerShell blocks the `npm.ps1` launcher.

```powershell
Set-Location 'Assignments/assignment-4/server'
npm.cmd ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

The example `.env` connects to the local `welly_assignment_4` database on port `27017`. If MongoDB is installed as a Windows service and is stopped, run `Start-Service MongoDB` from an administrator PowerShell. [MongoDB on Windows](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/)

To use Atlas, allow your IP address in Atlas and replace `WELLY_MONGO_URI` in `.env` with the cluster connection string for your MongoDB user. Set the database name in the URI to `welly_assignment_4` or another database reserved for this project. Keep `.env` local. [Connect to Atlas](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)

Set a random `WELLY_JWT_SECRET` in `.env` for authentication. The following command generates a 64-character secret locally if the variable is missing or empty. It preserves an existing secret and does not print the generated value.

```powershell
node -e 'const fs = require("node:fs"); const file = fs.readFileSync(".env", "utf8"); if (!require("node:util").parseEnv(file).WELLY_JWT_SECRET) fs.appendFileSync(".env", "\nWELLY_JWT_SECRET=" + require("node:crypto").randomBytes(32).toString("hex") + "\n");'
```

```powershell
npm.cmd run seed
npm.cmd start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Express starts serving the site after MongoDB connects. The seed inserts missing products by their Assignment 3 IDs and keeps any existing documents. A separate test database can be selected with `WELLY_MONGO_URI` before running the seed.

## Storefront

The existing homepage, product page, cart, checkout form, styles and images are in `server/public/`. The homepage and product detail page use Fetch to read product information from MongoDB through the REST API. The existing search filters by name, subtitle or category, and the cart is saved in browser local storage. `server/products.json` contains the original seed catalog, outside the public directory. Express serves only the frontend and the five APIs.

| Page | URL |
| --- | --- |
| Homepage | `/` |
| Product detail | `/product.html?id=1` |
| Cart and checkout | `/cart.html` |
| Login | `/login.html` |
| Registration | `/register.html` |

Registration and login use the existing account APIs. The JWT is kept in local storage and cleared on logout or expiry. Checkout redirects guests to login, retains the cart through authentication, and sends numeric IDs, quantities and shipping information to the protected orders API. The confirmation uses the saved order's total and clears the cart after success. Failed orders keep the cart, and the submit button is disabled during the pending request.

The original storefront's Bootstrap 5 CSS and icon CDN links are retained. The added frontend behavior uses HTML, CSS, Vanilla JavaScript and Fetch. Loading those original styles and icons requires access to the CDN. See the [requirement checklist](REQUIREMENTS.md) for verified tests.

| MongoDB collection | Model | Data |
| --- | --- | --- |
| `products` | `Product` | Unique numeric `id`, name, subtitle, category, price, image, alt text, description, and features |
| `users` | `User` | Name, unique email, and password hash excluded from query results by default |
| `orders` | `Order` | User reference, cart item snapshots with references to products, shipping information, and total |

## REST API

| Method | Path | Successful response | Access |
| --- | --- | --- | --- |
| GET | `/api/products` | `200`, array of catalog products | Public |
| GET | `/api/products/:id` | `200`, one product by numeric ID | Public |
| POST | `/api/auth/register` | `201`, token and public user fields | Public |
| POST | `/api/auth/login` | `200`, token and public user fields | Public |
| POST | `/api/orders` | `201`, confirmation and saved order | JWT required |

Register with a JSON body containing `name`, `email`, and `password`. Use an email address and password of at least 8 characters and at most 72 UTF-8 bytes. Login accepts `email` and `password`. Both return `{ "token": "...", "user": { "id": "...", "name": "...", "email": "..." } }`. Passwords are hashed with bcrypt (cost 10). The one-hour JWT is sent to protected routes in the `x-auth-token` header.

For `POST /api/orders`, send the token and the cart as JSON using this structure. IDs and quantities must be numbers. Each product may appear once, with a quantity from 1 to 99.

```json
{
  "items": [{ "productId": 1, "quantity": 2 }, { "productId": 2, "quantity": 1 }],
  "shippingInfo": {
    "name": "Test Buyer",
    "email": "buyer@example.test",
    "phone": "0300-1234567",
    "address": "House 10, Test Street, Lahore"
  }
}
```

With the original prices, the response has `message: "Order placed successfully."` and an `order` object containing `_id`, `user`, `items`, `shippingInfo`, `total` (25.97), and timestamps. Prices and the account ID come from the server. Errors use `{ "message": "..." }` with `400` for invalid data, `401` for invalid credentials or tokens, `404` for missing products, `409` for duplicate accounts, and `500` for server failures.

## Test with Postman and MongoDB Compass

1. From `server/`, with MongoDB running, use a separate test database on the local service.

   ```powershell
   $env:WELLY_MONGO_URI = 'mongodb://127.0.0.1:27017/welly_assignment_4_manual_test'
   npm.cmd run seed
   npm.cmd start
   ```

2. Import `server/postman_collection.json` into Postman. Set the collection's `test_email` to a new test email, set `test_password` to a disposable test password, and check `base_url` matches the server port. The register and login requests save the returned token into `jwt_token` automatically.
3. Run **Get All Products**, **Get One Product**, **Register & Get Token**, **Login & Get Token**, and **Place Order**. Expect `200`, `200`, `201`, `200`, and `201` respectively. For negative tests, try product IDs `abc` and `999`, repeat registration, change the login password, disable the token header, and send empty or invalid cart items. For the original catalog, adding a client's fake `price` or `total` to the example order still produces 25.97. Use a successful login to refresh an expired or cleared token.
4. In Compass, connect to `mongodb://127.0.0.1:27017`, refresh the database list, and open `welly_assignment_4_manual_test`. Confirm `products` has eight catalog entries, `users` has the test account with a `passwordHash`, and `orders` has the saved order with its user reference, quantities, database prices and total. Keep the actual token and test password local.
5. Stop Express with Ctrl+C. Run `Remove-Item Env:WELLY_MONGO_URI` to return to the project configuration in `.env` for the next run.

## Test in the browser

With the server and MongoDB running (the separate manual test database above can be used), open `http://127.0.0.1:3000`.

1. Search for a product, open its detail page, add two Doggies and one Blemish Patch to the cart, and check the total is $25.97. Change or remove quantities to verify the cart controls.
2. Click **Place Order** while logged out. Register a disposable test account or log in to the account created in Postman. The website returns to the cart with its contents intact.
3. Fill in the checkout fields and submit. The order confirmation shows the server-calculated total and order ID, and the cart becomes empty. Refresh Compass to verify the order in the selected database.
4. Try duplicate registration, an incorrect password, invalid shipping fields and logout. Open Chrome DevTools (**F12**) and its Network tab, reload the homepage, and inspect `GET /api/products`. Use the device toolbar to test the mobile layout.

## Completion evidence

The full browser flow was exercised in Chrome against a temporary MongoDB instance, including rejected requests, successful checkout, persistence and responsive layouts at 375, 768 and 1440 pixels. The earlier backend and seed regression checks were repeated against isolated data. See [REQUIREMENTS.md](REQUIREMENTS.md) for the results and [the completion PDF](FA24-BCS-141-Assignment4.pdf) for genuine screenshots and selectable source code.

## Course references

- [CSC336 course site](https://cuinotes.com/web-technologies/), [lecture slides](https://cuinotes.com/lecture-slides/csc336/), and [Express tutorial](https://cuinotes.com/tutorials/express/express-server-crud/).
- [Instructor’s demo server](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/server.js), [configuration mapping](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/config/custom-environment-variables.json), [Product model](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/models/Product.js), and [seed script](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/seed.js) guided the Express setup, environment settings, model layout, and seed workflow. The Welly code and seed data are specific to this assignment.
- [Lecture 19 — Status codes](https://cuinotes.com/web-technologies/lecture-19-http-status-codes-and-headers/), [Lecture 21 — Middleware](https://cuinotes.com/web-technologies/lecture-21-middleware/), and [Lecture 25 — REST and authentication](https://cuinotes.com/web-technologies/lecture-25-rest-api-development-and-authentication/) guided the API behavior. The demo's [customer API](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/routes/api/shop.js) and [authentication middleware](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/middlewares/userAuth.js) provided the routing, hashing, JWT and trusted-order-price patterns.
- [Lecture 15 — Fetch API](https://cuinotes.com/web-technologies/lecture-15-async-javascript-promises-fetch/) and the demo's [authentication flow](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/react-app/src/context/AuthContext.jsx) and [API integration](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/react-app/src/services/api.js) guided the frontend requests and token handling.
