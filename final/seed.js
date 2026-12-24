require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const connectDatabase = require("./config/database");
const Product = require("./models/Product");

const products = [
    {
        name: "Waterproof Bravery Badges", price: 8.99, category: "Bandages",
        image: "/assets/images/cat-bandages.jpg", stock: 7,
        description: "Waterproof strips for small cuts during swimming and outdoor play."
    },
    {
        name: "Travel Care Pack", price: 14.99, category: "First Aid Kits",
        image: "/assets/images/prod-doggies.jpg", stock: 2,
        description: "A compact first aid tin with bandages and wipes for day trips."
    },
    {
        name: "Face Saver Patches", price: 11.99, category: "Hydrocolloid Patches",
        image: "/assets/images/cat-patches.jpg", stock: 12,
        description: "Clear hydrocolloid spots that cover small blemishes overnight."
    },
    {
        name: "First Aid Wipes", price: 6.99, category: "First Aid Wipes",
        image: "/assets/images/cat-wipes.jpg", stock: 0,
        description: "Individually wrapped antiseptic wipes for cleaning minor scrapes."
    },
    {
        name: "Bravery Badges", price: 10.99, category: "Bandages",
        image: "/assets/images/cat-bandages.jpg", stock: 6,
        description: "Assorted fabric strips in different sizes for everyday bumps and scrapes."
    },
    {
        name: "Flutter", price: 9.99, category: "Bandages",
        image: "/assets/images/prod-flutter.jpg", stock: 14,
        description: "Flexible fabric bandages with colourful butterfly patterns."
    },
    {
        name: "First Aid Kit 130CT", price: 26.99, category: "First Aid Kits",
        image: "/assets/images/prod-firstaid.jpg", stock: 0,
        description: "A large family kit with 130 first aid supplies in one reusable case."
    },
    {
        name: "Blemish Patch - 36CT", price: 9.99, category: "Hydrocolloid Patches",
        image: "/assets/images/prod-blemish.jpg", stock: 1,
        description: "A pack of 36 hydrocolloid patches that absorb fluid and protect blemishes."
    },
    {
        name: "Doggies", price: 7.99, category: "Bandages",
        image: "/assets/images/prod-doggies.jpg", stock: 18,
        description: "Flex fabric bandages with playful dog patterns in a reusable tin."
    }
];

async function seed() {
    try {
        await connectDatabase();
        await Product.deleteMany({});
        await Product.insertMany(products);
        console.log("Seeded 9 products");
    } catch (error) {
        console.error("Could not seed products:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seed();
