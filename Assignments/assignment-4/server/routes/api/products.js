const express = require("express");
const Product = require("../../models/Product");
const router = express.Router();

router.get("/", async (req, res) => {
    const products = await Product.find().select("-_id -__v").sort({ id: 1 });
    res.status(200).json(products);
});

router.get("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(id)) {
        return res.status(400).json({ message: "Product ID must be a positive integer." });
    }

    const product = await Product.findOne({ id }).select("-_id -__v");
    if (!product) {
        return res.status(404).json({ message: "Product not found." });
    }

    res.status(200).json(product);
});

module.exports = router;
