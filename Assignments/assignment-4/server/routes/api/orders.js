const express = require("express");
const Product = require("../../models/Product");
const Order = require("../../models/Order");
const userAuth = require("../../middlewares/userAuth");
const router = express.Router();

router.post("/", userAuth, async (req, res) => {
    const { items, shippingInfo } = req.body || {};
    if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
        return res.status(400).json({ message: "An order must contain 1 to 100 different products." });
    }

    const { name, email, phone, address } = shippingInfo || {};
    if (![name, email, phone, address].every((value) => typeof value === "string")) {
        return res.status(400).json({ message: "Name, email, phone and address are required." });
    }

    const shipping = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        address: address.trim()
    };

    const nameRegex = /^[A-Za-z ]{2,50}$/;
    const emailRegex = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
    const phoneRegex = /^(\+?\d{1,3}[\s-]?)?\(?\d{3,4}\)?[\s-]?\d{3,4}[\s-]?\d{4}$/;
    const addressRegex = /^[A-Za-z0-9\s,.\-#/]{10,150}$/;
    if (!nameRegex.test(shipping.name) || shipping.email.length > 254 || !emailRegex.test(shipping.email) ||
        !phoneRegex.test(shipping.phone) || !addressRegex.test(shipping.address)) {
        return res.status(400).json({ message: "Enter valid shipping information." });
    }

    const productIds = new Set();
    for (const item of items) {
        if (!item || !Number.isSafeInteger(item.productId) || item.productId < 1) {
            return res.status(400).json({ message: "Each product ID must be a positive integer." });
        }
        if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
            return res.status(400).json({ message: "Quantity must be a whole number from 1 to 99." });
        }
        if (productIds.has(item.productId)) {
            return res.status(400).json({ message: "Each product can appear only once in the cart." });
        }
        productIds.add(item.productId);
    }

    const products = await Product.find({ id: { $in: [...productIds] } });
    const orderItems = [];
    let totalCents = 0;
    for (const item of items) {
        const product = products.find((product) => product.id === item.productId);
        if (!product) {
            return res.status(404).json({ message: `Product ${item.productId} not found.` });
        }

        // Use database prices and integer cents to calculate the total.
        const priceCents = Math.round(product.price * 100);
        if (!Number.isSafeInteger(priceCents) || priceCents < 0) {
            throw new Error("Invalid price in database.");
        }
        orderItems.push({ product: product._id, name: product.name, price: priceCents / 100, quantity: item.quantity });
        totalCents += priceCents * item.quantity;
    }
    if (!Number.isSafeInteger(totalCents)) {
        throw new Error("Invalid order total.");
    }

    const order = await Order.create({ user: req.user.id, items: orderItems, shippingInfo: shipping, total: totalCents / 100 });
    res.set("Cache-Control", "no-store").status(201).json({ message: "Order placed successfully.", order });
});

module.exports = router;
