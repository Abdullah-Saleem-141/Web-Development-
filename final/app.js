require("dotenv").config({ quiet: true });
const express = require("express");
const path = require("node:path");
const connectDatabase = require("./config/database");
const productRoutes = require("./routes/products");

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use("/", productRoutes);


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
