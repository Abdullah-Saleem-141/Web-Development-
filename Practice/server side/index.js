const express = require("express");

const app = express();

app.get("/", (req, res) => {
    res.send("Welcome to Welly");
});

app.listen(3000, () => {
    console.log("Server is running");
});



const express = require("express");
const app = express ();
app.get ("/" , (req , res) =>{
    res.send ("hello welly");
});

app.listen (3000)
