
const mysql = require("mysql2");

const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, "../.env")
});

const db = mysql.createConnection({

    host: process.env.DB_HOST,

    user: process.env.DB_USER,

    password: process.env.DB_PASSWORD,

    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true
});

db.connect((error) => {

    if (error) {

        console.log("Database connection failed:", error.message);

    } else {

        console.log("Connected to MySQL database!");

    }

});

module.exports = db;
