const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const session = require("express-session");
const http = require("http");
const WebSocket = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.json());

app.use(
    session({
        secret: "battleship-secret",
        resave: false,
        saveUninitialized: false
    })
);

app.use(express.static("public"));

const db = new sqlite3.Database("./database.db");

db.serialize(() => {

    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT,
            fleetTheme TEXT,
            wins INTEGER DEFAULT 0,
            losses INTEGER DEFAULT 0,
            currency INTEGER DEFAULT 0
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId INTEGER,
            itemName TEXT,
            active INTEGER DEFAULT 0
        )
    `);

});

server.listen(3000, () => {
    console.log("Server running on port 3000");
});
