const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true, min: 1, validate: Number.isSafeInteger },
    name: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    alt: { type: String, required: true },
    description: { type: String, required: true },
    features: [{ type: String, required: true }]
}, { id: false });

module.exports = mongoose.model("Product", productSchema);
