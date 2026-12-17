const config = require("config");
const mongoose = require("mongoose");

function connectDatabase() {
    if (!config.has("mongoURI")) {
        throw new Error("Set WELLY_MONGO_URI in server/.env.");
    }

    return mongoose.connect(config.get("mongoURI"), {
        serverSelectionTimeoutMS: 5000
    });
}

module.exports = connectDatabase;
