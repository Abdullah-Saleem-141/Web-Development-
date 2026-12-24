require("dotenv").config({ quiet: true });
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const adminRoutes = require("./routes/admin");
const path = require("node:path");
const connectDatabase = require("./config/database");
const productRoutes = require("./routes/products");

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use("/", productRoutes);

if (!process.env.SESSION_SECRET || !process.env.ADMIN_PASSWORD) {
    console.error("Set SESSION_SECRET and ADMIN_PASSWORD in .env");
    process.exit(1);
}

app.use("/admin", express.urlencoded({ extended: false }));
app.use("/admin", session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax" }
}));
app.use("/admin", flash(), adminRoutes);

app.use((req, res) => {
    res.status(404).render("error", { status: 404, message: "Page not found" });
});

app.use((error, req, res, next) => {
    console.error(error);
    if (res.headersSent) return next(error);
    res.status(500).render("error", { status: 500, message: "Something went wrong" });
});

async function startServer() {
    try {
        await connectDatabase();
        app.listen(port, () => {
            console.log(`Welly is running at http://localhost:${port}`);
        });
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
}

startServer();
