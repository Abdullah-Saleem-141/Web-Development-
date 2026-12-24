require("dotenv").config({ quiet: true });
const express = require("express");
const path = require("node:path");
const productRoutes = require("./routes/products");

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use("/", productRoutes);

app.listen(port, () => {
    console.log(`Welly is running at http://localhost:${port}`);
});
