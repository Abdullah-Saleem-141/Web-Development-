const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const requireAdmin = require("../middlewares/requireAdmin");
const router = express.Router();

router.use((req, res, next) => {
    res.locals.isAdmin = req.session.isAdmin === true;
    next();
});

router.get("/login", (req, res) => {
    res.render("admin/login", { error: req.flash("error")[0] });
});

router.post("/login", (req, res, next) => {
    if (req.body?.password !== process.env.ADMIN_PASSWORD) {
        return res.status(401).render("admin/login", { error: "Incorrect password" });
    }

    req.session.regenerate(error => {
        if (error) return next(error);
        req.session.isAdmin = true;
        res.redirect("/admin/products");
    });
});

router.use(requireAdmin);

router.post("/logout", (req, res, next) => {
    req.session.destroy(error => {
        if (error) return next(error);
        res.clearCookie("connect.sid");
        res.redirect("/admin/login");
    });
});

router.get("/products", async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1, _id: -1 });
    res.render("admin/products", { products, message: req.flash("success")[0] });
});

const categories = Product.schema.path("category").enumValues;

router.get("/products/new", (req, res) => {
    res.render("admin/form", { product: { stock: 10 }, categories, errors: [] });
});

function productFields(body = {}) {
    return {
        name: body.name || "",
        category: body.category || "",
        price: String(body.price ?? "").trim() || null,
        stock: String(body.stock ?? "").trim() || "10",
        image: body.image || "",
        description: body.description || ""
    };
}

function showErrors(res, error, product) {
    if (error.name !== "ValidationError") throw error;
    const errors = Object.values(error.errors).map(item => item.message);
    res.status(422).render("admin/form", { product, categories, errors });
}

router.post("/products", async (req, res) => {
    try {
        await Product.create(productFields(req.body));
        req.flash("success", "Product created");
        res.redirect("/admin/products");
    } catch (error) {
        showErrors(res, error, { ...req.body, _id: null });
    }
});

router.param("id", async (req, res, next, id) => {
    if (mongoose.isObjectIdOrHexString(id)) {
        req.product = await Product.findById(id);
    }
    if (!req.product) {
        return res.status(404).render("error", { status: 404, message: "Product not found" });
    }
    next();
});

router.get("/products/:id/edit", (req, res) => {
    res.render("admin/form", { product: req.product, categories, errors: [] });
});

router.post("/products/:id", async (req, res) => {
    try {
        const fields = productFields(req.body);
        // Validate all fields together so the form can show every error at once.
        await new Product(fields).validate();
        await Product.findByIdAndUpdate(req.params.id, fields, {
            runValidators: true
        });
        res.redirect("/admin/products");
    } catch (error) {
        showErrors(res, error, { ...req.body, _id: req.params.id });
    }
});

router.post("/products/:id/delete", async (req, res) => {
    await Product.findByIdAndDelete(req.params.id);
    res.redirect("/admin/products");
});

module.exports = router;
