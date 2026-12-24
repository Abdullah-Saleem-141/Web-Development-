const express = require("express");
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

router.get("/products", (req, res) => {
    res.render("admin/products");
});

module.exports = router;
