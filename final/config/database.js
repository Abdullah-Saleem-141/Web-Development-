const mongoose = require("mongoose");

async function connectDatabase() {
    const uri = process.env.MONGO_URI;
    if (!uri || new URL(uri).pathname !== "/welly_final_141") {
        throw new Error("Use the welly_final_141 database in MONGO_URI.");
    }

    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB");
}

module.exports = connectDatabase;
