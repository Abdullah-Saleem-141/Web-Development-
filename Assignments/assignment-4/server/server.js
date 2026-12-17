const config = require("config");
const express = require("express");
const mongoose = require("mongoose");
const path = require("node:path");
const connectDatabase = require("./config/database");

const app = express();
app.disable("x-powered-by");
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function startServer() {
    const port = config.get("port");
    if (!Number.isInteger(port) || port < 0 || port > 65535) {
        console.error("WELLY_PORT must be an integer from 0 to 65535.");
        process.exitCode = 1;
        return;
    }

    try {
        await connectDatabase();
    } catch {
        console.error("MongoDB connection failed. Check WELLY_MONGO_URI and make sure MongoDB is running.");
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
