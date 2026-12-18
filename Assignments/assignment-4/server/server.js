const config = require("config");
const express = require("express");
const mongoose = require("mongoose");
const path = require("node:path");
const connectDatabase = require("./config/database");
const User = require("./models/User");
const productRoutes = require("./routes/api/products");
const authRoutes = require("./routes/api/auth");
const orderRoutes = require("./routes/api/orders");

const app = express();
app.disable("x-powered-by");
app.use(express.json());
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api", (req, res) => {
    res.status(404).json({ message: "API route not found." });
});
app.use(express.static(path.join(__dirname, "public")));

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.status >= 400 && error.status < 500) {
        return res.status(error.status).json({ message: "Invalid request body." });
    }
    console.error("Request failed:", error.name);
    res.status(500).json({ message: "Server error." });
});

async function startServer() {
    const port = config.get("port");
    if (!Number.isInteger(port) || port < 0 || port > 65535) {
        console.error("WELLY_PORT must be an integer from 0 to 65535.");
        process.exitCode = 1;
        return;
    }
    if (!config.has("jwtSecret") || typeof config.get("jwtSecret") !== "string" ||
        config.get("jwtSecret").trim().length < 32) {
        console.error("Set a random WELLY_JWT_SECRET of at least 32 characters in server/.env.");
        process.exitCode = 1;
        return;
    }

    try {
        await connectDatabase();
        await User.init();
    } catch {
        console.error("MongoDB setup failed. Check WELLY_MONGO_URI, MongoDB service, and user indexes.");
        await mongoose.disconnect();
        process.exitCode = 1;
        return;
    }

    console.log("MongoDB connected.");
    const server = app.listen(port, "127.0.0.1", () => {
        console.log(`Welly is running at http://127.0.0.1:${server.address().port}`);
    });

    server.on("error", async (error) => {
        console.error(`Could not start Express (${error.code}). Check WELLY_PORT.`);
        process.exitCode = 1;
        await mongoose.disconnect();
    });
}

startServer();
