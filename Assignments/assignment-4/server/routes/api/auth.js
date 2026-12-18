const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("config");
const User = require("../../models/User");
const router = express.Router();

const emailRegex = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
const nameRegex = /^[A-Za-z ]{2,50}$/;

function accountResponse(user) {
    const token = jwt.sign({ user: { id: user.id } }, config.get("jwtSecret"), {
        algorithm: "HS256",
        expiresIn: "1h"
    });

    return { token, user: { id: user.id, name: user.name, email: user.email } };
}

router.post("/register", async (req, res) => {
    const { name, email, password } = req.body || {};
    if (typeof name !== "string" || !nameRegex.test(name.trim())) {
        return res.status(400).json({ message: "Enter a valid name (2 to 50 letters and spaces)." });
    }
    if (typeof email !== "string" || !emailRegex.test(email.trim()) || email.trim().length > 254) {
        return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (typeof password !== "string" || password.length < 8 || bcrypt.truncates(password)) {
        return res.status(400).json({ message: "Password must have at least 8 characters and at most 72 UTF-8 bytes." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
        return res.status(409).json({ message: "This email is already registered." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    try {
        const user = await User.create({ name, email: normalizedEmail, passwordHash });
        res.set("Cache-Control", "no-store").status(201).json(accountResponse(user));
    } catch (error) {
        // The unique email index also protects against simultaneous registrations.
        if (error.code === 11000) {
            return res.status(409).json({ message: "This email is already registered." });
        }
        throw error;
    }
});

router.post("/login", async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || !emailRegex.test(email.trim()) || email.trim().length > 254 ||
        typeof password !== "string" || !password || bcrypt.truncates(password)) {
        return res.status(400).json({ message: "Enter a valid email and password." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ message: "Incorrect email or password." });
    }

    res.set("Cache-Control", "no-store").status(200).json(accountResponse(user));
});

module.exports = router;
