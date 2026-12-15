const express = require("express");
const path = require("path");
const app = express();

const products = [
    { id: 1, name: "Doggies", price: 7.99 },
    { id: 2, name: "Blemish Patch - 36CT", price: 9.99 },
    { id: 3, name: "First Aid Kit 130CT", price: 26.99 },
    { id: 4, name: "Flutter", price: 9.99 },
    { id: 5, name: "Bravery Badges", price: 10.99 }
];

app.get("/api/products", (req, res) => {
    res.status(200).json(products);
});

app.use(express.static(path.join(__dirname, "public")));

app.listen(3000, () => {
    console.log("Server is running at http://localhost:3000");
});
