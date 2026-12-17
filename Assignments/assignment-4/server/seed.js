const mongoose = require("mongoose");
const connectDatabase = require("./config/database");
const Product = require("./models/Product");
const products = require("./public/products.json");

async function seedProducts() {
    try {
        await Promise.all(products.map((product) => new Product(product).validate()));
        await connectDatabase();
        await Product.init();

        let inserted = 0;
        for (const { id, ...fields } of products) {
            const result = await Product.updateOne(
                { id },
                { $setOnInsert: fields },
                { upsert: true, runValidators: true }
            );
            inserted += result.upsertedCount;
        }

        console.log(`Catalog seed complete. Inserted ${inserted}, kept ${products.length - inserted} existing.`);
    } catch (error) {
        console.error(`Catalog seed failed (${error.code || error.name}). Check the catalog and MongoDB settings.`);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedProducts();
