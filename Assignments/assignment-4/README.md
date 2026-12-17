# Assignment 4 — Welly WebStore

Same reference site as Assignment 2. This assignment continues the Welly storefront from Assignment 3 with Express, MongoDB, and Mongoose.

## Run locally

Use Node.js 22.9 or newer, npm, and MongoDB. In PowerShell, run these commands from the coursework repository root. Use `npm.cmd` if PowerShell blocks the `npm.ps1` launcher.

```powershell
Set-Location 'Assignments/assignment-4/server'
npm.cmd ci
Copy-Item .env.example .env
```

The example `.env` connects to the local `welly_assignment_4` database on port `27017`. If MongoDB is installed as a Windows service and is stopped, run `Start-Service MongoDB` from an administrator PowerShell. [MongoDB on Windows](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/)

To use Atlas, allow your IP address in Atlas and replace `WELLY_MONGO_URI` in `.env` with the cluster connection string for your MongoDB user. Set the database name in the URI to `welly_assignment_4` or another database reserved for this project. Keep `.env` local. [Connect to Atlas](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)

```powershell
npm.cmd run seed
npm.cmd start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Express starts serving the site after MongoDB connects. The seed inserts missing products by their Assignment 3 IDs and keeps any existing documents. A separate test database can be selected with `WELLY_MONGO_URI` before running the seed.

## Phase 1 scope

`server/public/` contains the homepage with search, product detail page, browser cart, checkout form, styles, and images from Assignment 3. In Phase 1, `public/products.json` still supplies the copied storefront and also provides the seed data. The product APIs, account and order routes, and browser integration are tracked in [the requirement checklist](REQUIREMENTS.md).

| MongoDB collection | Model | Data |
| --- | --- | --- |
| `products` | `Product` | Unique numeric `id`, name, subtitle, category, price, image, alt text, description, and features |
| `users` | `User` | Name, unique email, and password hash excluded from query results by default |
| `orders` | `Order` | User reference, cart item snapshots with references to products, shipping information, and total |

## Course references

- [CSC336 course site](https://cuinotes.com/web-technologies/), [lecture slides](https://cuinotes.com/lecture-slides/csc336/), and [Express tutorial](https://cuinotes.com/tutorials/express/express-server-crud/).
- [Instructor’s demo server](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/server.js), [configuration mapping](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/config/custom-environment-variables.json), [Product model](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/models/Product.js), and [seed script](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/blob/main/web-app/seed.js) guided the Express setup, environment settings, model layout, and seed workflow. The Welly code and seed data are specific to this assignment.
