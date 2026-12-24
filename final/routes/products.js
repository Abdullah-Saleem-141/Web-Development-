const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const router = express.Router();

router.get("/", async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1, _id: -1 });
    res.render("index", { products });
});

router.get("/products/:id", async (req, res) => {
    const id = req.params.id;
    const product = mongoose.isObjectIdOrHexString(id) ? await Product.findById(id) : null;
    if (!product) {
        return res.status(404).render("error", { status: 404, message: "Product not found" });
    }
    res.render("product", { product });
});

module.exports = router;
