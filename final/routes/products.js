const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const router = express.Router();

router.get("/", async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const category = typeof req.query.category === "string" ? req.query.category : "";
    const sort = ["price_asc", "price_desc"].includes(req.query.sort) ? req.query.sort : "newest";
    const filter = {};

    if (q) {
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.name = new RegExp(escaped, "i");
    }
    if (category) filter.category = category;

    let order = { createdAt: -1, _id: -1 };
    if (sort === "price_asc") order = { price: 1, _id: 1 };
    if (sort === "price_desc") order = { price: -1, _id: 1 };

    const categories = await Product.distinct("category");
    const total = await Product.countDocuments(filter);
    const pageSize = 5;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    let page = Number(req.query.page);
    if (!Number.isSafeInteger(page) || page < 1) page = 1;
    if (page > pages) page = pages;

    const products = await Product.find(filter)
        .sort(order)
        .skip((page - 1) * pageSize)
        .limit(pageSize);

    const query = new URLSearchParams({ q, category, sort }).toString();
    res.render("index", { products, categories, q, category, sort, page, pages, total, query });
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
