// const express = require("express");

// const app = express();

// app.get("/", (req, res) => {
//     res.send("Welcome to Welly");
// });

// app.listen(3000, () => {
//     console.log("Server is running");
// });



const express = require ("express")
const app = express ();

app.get ("/" , (req , res) => {
    res.send ("welcome welly")
});

app.get ("/products" , (req , res) => {
    res.send ("welly product")
});

app.get ("/cart" , (req , res) => {
    res.send ("welly cart")
});

app.listen(3000, () => {
    console.log("Server is running");
});