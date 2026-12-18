# Assignment 4 requirements

Source: [CSC336 Fall 2026 assignments and labs](https://usmanlive.com/fa26-web-tech-course/). The course page gives the deliverables and functional criteria. Point weights are unpublished and deployment is outside the published requirements.

## Phase 1 — Setup and database

- [x] Keep the existing coursework intact and put the new submission in `Assignments/assignment-4/`.
- [x] Put backend code in `server/` and document how to run it and which database it expects.
- [x] Configure Express and a real MongoDB database and model products, users, and orders.
- [x] Migrate the eight Assignment 3 products with the same IDs and catalog fields. Verify that running the seed twice preserves existing records.
- [x] Bring over the existing storefront and assets. Verify Express serves them and Git excludes local settings and dependencies.

## Phase 2 — REST API

- [x] `GET /api/products` lists every product from MongoDB.
- [x] `GET /api/products/:id` returns one product's details.
- [x] `POST /api/auth/register` and `POST /api/auth/login` create and authenticate real accounts. Store password hashes and use session- or token-based authentication.
- [x] Protect at least one route. `POST /api/orders` accepts the current cart, uses database prices, and stores an order linked to the logged-in user.
- [x] Validate requests and use appropriate status codes, including `200`, `201`, `400`, `401`, and `404` where applicable. Add at least one custom middleware.
- [x] Test each endpoint against MongoDB and provide a Postman collection.

## Phase 3 — Frontend and submission

- [ ] Update the Assignment 3 storefront to use `fetch` for the real product API and remove the browser's dependency on the local `products.json`.
- [ ] Add simple login and registration pages and connect checkout to the protected order API.
- [ ] Preserve Welly as the design reference and state “same reference site as Assignment 2” in `README.md`.
- [ ] Test product pages, search, cart, authentication, checkout, and navigation on desktop and mobile.
- [ ] Put the completion PDF directly inside `assignment-4/`. Include the student's full name and roll number, the assignment statement, screenshots of the finished website running, and readable code as text, in that order. Include a successful API call in the browser Network tab, Postman, or Thunder Client.
- [ ] Prepare the working code and completion PDF in the existing public coursework repository for manual submission using the previously submitted repository link.

The graded brief specifies a `fetch` frontend and leaves the allowed backend stack to the course instructor. This project uses Express and MongoDB with Mongoose, following the instructor's demo. The order API accepts numeric product IDs, quantities, and the existing checkout form's shipping fields.

## Phase 1 verification

- Git started with a clean index and worktree on `main` at `3e221ad6d2addf4bcd56ae376b1e8d5026f41745`, matching the local `origin/main` reference. The final Git check found changes only inside `Assignments/assignment-4/`.
- `npm install` resolved Express `5.3.0`, Mongoose `9.13.6`, and `config` `4.4.2` on Node.js `26.13.1`. Installing again from the lockfile with `npm ci` and the JavaScript syntax checks passed. npm reported zero known vulnerabilities at install time.
- An isolated MongoDB `8.0.34` instance returned all eight catalog records with every source field preserved. A rerun inserted zero products and kept an edited record and an unrelated record. A direct duplicate insert was rejected. Two concurrent seeds against an empty test database produced exactly eight records.
- The three Mongoose models loaded. User validation required a password hash, and order validation rejected an empty list of items.
- All 16 copied files matched Assignment 3 by SHA-256. Express returned matching bytes for 17 HTTP requests covering the pages and assets, including all eight images. A database connection failure exited with status `1`. Private paths returned `404`, and Git ignored `.env`, local config overrides, and dependencies.
- The temporary Git staging preview found three inherited whitespace issues in `public/css/style.css`. The copied CSS retains the same bytes as Assignment 3.
- The linked standalone React tutorial index was unavailable. The [CSC336 React lectures](https://cuinotes.com/web-technologies/lecture-26-introduction-to-react/) and the demo's React source were accessible. The Phase 1 storefront runs the same Vanilla JavaScript as Assignment 3.

## Phase 2 verification — 19 December 2026

Git started clean on `main` at `db68e1a34b8599de2a3ae858c805e0073fb3b561`. The official brief was reconfirmed and the instructor's customer API, product routes, authentication middleware, order/user models and Postman collection were reviewed. The lecture-slide index could not be reopened directly, and course Lectures 19, 21 and 25 were available through their indexed text.

The two added dependencies were `bcryptjs` 3.0.3 and `jsonwebtoken` 9.0.3. npm reported zero known vulnerabilities at installation. An existing local `.env` received a random JWT secret while preserving its original settings.

Twenty-one verification groups passed using real HTTP requests and a temporary MongoDB 8.0.34 instance. The normal `welly_assignment_4` database was queried read-only before and after testing.

| Test group | Actual result |
| --- | --- |
| Products | Both GET routes returned original catalog data (`200`); seven malformed ID forms returned `400`; an absent product returned `404`. |
| Registration | Valid account returned `201`; bcrypt cost 10 and password verification checked in MongoDB; password hashes omitted from normal reads and API responses; duplicate and concurrent registrations returned `409`; nine invalid inputs returned `400`. |
| Login | Valid account returned `200` and a one-hour JWT; incorrect password and absent account returned `401` with the same message; malformed fields returned `400`. |
| Authorization | Missing, malformed, tampered, expired, orphaned and wrong-algorithm JWTs returned `401`; no orders were written. |
| Invalid orders | Empty carts, invalid IDs/quantities, duplicate items and invalid shipping data returned `400`; a nonexistent product returned `404`; no invalid order was saved. |
| Valid order | Client-supplied user ID, names, prices and total were ignored. Two units of product 1 and one of product 2 produced a persisted order at 25.97 with the authenticated user's ID (`201`). |
| Persistence and errors | Login and order storage survived an Express restart. Malformed JSON returned `400`, an unknown API route returned `404`, a weak JWT secret prevented startup, and a database outage returned a generic `500`. |
| Preservation | All eight products in the test database and all eight original documents in the development database remained identical. The copied storefront was served and private settings were inaccessible over HTTP. |

Testing used Node's Fetch API and MongoDB queries. `npm ci`, JavaScript syntax checks, and the Postman collection's JSON and script syntax checks passed. The five-request collection has empty password and token variables for manual testing. All 16 public files still match Assignment 3 by SHA-256. Git shows changes only inside Assignment 4, with no staged changes and the real `.env` ignored. Frontend API integration and the completion PDF are Phase 3 tasks.
