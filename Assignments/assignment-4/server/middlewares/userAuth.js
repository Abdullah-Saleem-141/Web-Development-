const jwt = require("jsonwebtoken");
const config = require("config");
const mongoose = require("mongoose");
const User = require("../models/User");

async function userAuth(req, res, next) {
    const token = req.header("x-auth-token");
    if (!token) {
        return res.status(401).json({ message: "Please log in first." });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, config.get("jwtSecret"), { algorithms: ["HS256"] });
    } catch {
        return res.status(401).json({ message: "Invalid or expired token. Please log in again." });
    }

    const userId = decoded?.user?.id;
    if (!mongoose.isObjectIdOrHexString(userId) || !(await User.exists({ _id: userId }))) {
        return res.status(401).json({ message: "Invalid account. Please log in again." });
    }

    req.user = { id: userId };
    next();
}

module.exports = userAuth;
