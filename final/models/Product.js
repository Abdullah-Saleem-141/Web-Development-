const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: {
        type: String,
        required: true,
        enum: ["Bandages", "First Aid Kits", "First Aid Wipes", "Hydrocolloid Patches"]
    },
    image: String,
    description: String,
    stock: { type: Number, min: 0, default: 10 }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
