
const express = require("express");
const session = require("express-session");
const fs = require("fs");
const path = require("path");
const http = require("http");
const WebSocket = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(
    session({
        secret: process.env.SESSION_SECRET || "battleship-secret",
        resave: false,
        saveUninitialized: false
    })
);

app.use(express.static(path.join(__dirname, "public")));

const dataDirectory = path.join(__dirname, "data");
const usersFile = path.join(dataDirectory, "users.json");

// Ensure the data directory and users file exist.
fs.mkdirSync(dataDirectory, { recursive: true });

if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, "[]", "utf8");
}

function readUsers() {
    try {
        const data = fs.readFileSync(usersFile, "utf8");

        if (data.trim() === "") {
            return [];
        }

        const users = JSON.parse(data);
        return Array.isArray(users) ? users : [];
    } catch (error) {
        console.error("Error reading users:", error.message);
        return [];
    }
}

function saveUsers(users) {
    fs.writeFileSync(
        usersFile,
        JSON.stringify(users, null, 2),
        "utf8"
    );
}

// -------------------- ACCOUNTS --------------------

app.post("/createAccount", (req, res) => {
    const { username, password, fleetTheme } = req.body;

    if (!username || !password || !fleetTheme) {
        return res.json({
            success: false,
            message: "All fields are required"
        });
    }

    const users = readUsers();

    const existingUser = users.find(
        user => user.username === username
    );

    if (existingUser) {
        return res.json({
            success: false,
            message: "Username already exists"
        });
    }

    const newUser = {
        username,
        password,
        fleetTheme,
        wins: 0,
        losses: 0,
        currency: 0,
        inventory: [],
        activeCosmetics: [],
        createdAt: Date.now()
    };

    users.push(newUser);
    saveUsers(users);

    req.session.username = username;

    res.json({ success: true });
});

app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const users = readUsers();

    const user = users.find(
        account =>
            account.username === username &&
            account.password === password
    );

    if (!user) {
        return res.json({
            success: false,
            message: "Invalid login"
        });
    }

    req.session.username = username;

    res.json({ success: true });
});

app.post("/logout", (req, res) => {
    req.session.destroy(error => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Could not log out"
            });
        }

        res.json({ success: true });
    });
});

app.get("/account", (req, res) => {
    if (!req.session.username) {
        return res.status(401).json({
            success: false
        });
    }

    const users = readUsers();

    const account = users.find(
        user => user.username === req.session.username
    );

    if (!account) {
        return res.status(404).json({
            success: false
        });
    }

    // Never send the stored password to the client.
    const { password, ...publicAccount } = account;

    res.json(publicAccount);
});

app.get("/leaderboard", (req, res) => {
    const users = readUsers();

    const sortedUsers = [...users].sort(
        (a, b) => b.wins - a.wins
    );

    const rankings = sortedUsers.map((user, index) => ({
        rank: index + 1,
        username: user.username,
        wins: user.wins
    }));

    res.json(rankings);
});

const storeItems = [
    { name: "Blue Theme", price: 100 },
    { name: "Red Theme", price: 100 },
    { name: "Golden Fleet", price: 150 }
];

app.get("/storeItems", (req, res) => {
    res.json(storeItems);
});

app.get("/session", (req, res) => {
    if (!req.session.username) {
        return res.json({ loggedIn: false });
    }

    res.json({
        loggedIn: true,
        username: req.session.username
    });
});

// -------------------- MULTIPLAYER --------------------

let waitingPlayer = null;

wss.on("connection", ws => {
    console.log("Player connected");

    if (waitingPlayer === null) {
        waitingPlayer = ws;

        ws.send(JSON.stringify({
            type: "status",
            players: 1
        }));
    } else {
        const player1 = waitingPlayer;
        const player2 = ws;

        waitingPlayer = null;

        player1.opponent = player2;
        player2.opponent = player1;

        player1.send(JSON.stringify({
            type: "status",
            players: 2,
            first: true
        }));

        player2.send(JSON.stringify({
            type: "status",
            players: 2,
            first: false
        }));
    }

    // Handle incoming messages.
    ws.on("message", message => {
        console.log("Server received:", message.toString());

        let data;

        try {
            data = JSON.parse(message.toString());
        } catch (error) {
            console.error("Invalid WebSocket JSON:", error.message);

            ws.send(JSON.stringify({
                type: "error",
                message: "Invalid message format"
            }));

            return;
        }

        if (data.type === "forfeit") {
            if (
                ws.opponent &&
                ws.opponent.readyState === WebSocket.OPEN
            ) {
                ws.opponent.send(JSON.stringify({
                    type: "forfeit"
                }));
            }

            return;
        }

        if (
            ws.opponent &&
            ws.opponent.readyState === WebSocket.OPEN
        ) {
            console.log("Forwarding to opponent");

            ws.opponent.send(message.toString());
        }
    });

    // Handle disconnections.
    ws.on("close", () => {
        console.log("Player disconnected");

        if (waitingPlayer === ws) {
            waitingPlayer = null;
        }

        const opponent = ws.opponent;

        if (opponent) {
            ws.opponent = null;
            opponent.opponent = null;

            if (opponent.readyState === WebSocket.OPEN) {
                opponent.send(JSON.stringify({
                    type: "disconnect"
                }));
            }
        }
    });

    ws.on("error", error => {
        console.error("WebSocket error:", error.message);
    });
});

// -------------------- MATCH RESULTS --------------------

app.post("/recordWin", (req, res) => {
    if (!req.session.username) {
        return res.status(401).json({ success: false });
    }

    const users = readUsers();

    const user = users.find(
        account => account.username === req.session.username
    );

    if (!user) {
        return res.json({ success: false });
    }

    user.wins += 1;
    user.currency += 50;

    saveUsers(users);

    res.json({ success: true });
});

app.post("/recordLoss", (req, res) => {
    if (!req.session.username) {
        return res.status(401).json({ success: false });
    }

    const users = readUsers();

    const user = users.find(
        account => account.username === req.session.username
    );

    if (!user) {
        return res.json({ success: false });
    }

    user.losses += 1;

    saveUsers(users);

    res.json({ success: true });
});

app.post("/recordForfeit", (req, res) => {
    if (!req.session.username) {
        return res.status(401).json({ success: false });
    }

    const users = readUsers();

    const user = users.find(
        account => account.username === req.session.username
    );

    if (!user) {
        return res.json({ success: false });
    }

    user.losses += 1;

    saveUsers(users);

    res.json({ success: true });
});

// -------------------- STORE --------------------

app.post("/buyItem", (req, res) => {
    if (!req.session.username) {
        return res.status(401).json({ success: false });
    }

    const { itemName } = req.body;
    const users = readUsers();

    const user = users.find(
        account => account.username === req.session.username
    );

    if (!user) {
        return res.json({ success: false });
    }

    const item = storeItems.find(
        item => item.name === itemName
    );

    if (!item) {
        return res.json({
            success: false,
            message: "Item not found"
        });
    }

    if (user.currency < item.price) {
        return res.json({
            success: false,
            message: "Not enough currency"
        });
    }

    // Prevent purchasing the same item repeatedly.
    if (user.inventory.some(inv => inv.name === itemName)) {
        return res.json({
            success: false,
            message: "Item already owned"
        });
    }

    user.currency -= item.price;

    user.inventory.push({
        name: item.name,
        active: false
    });

    saveUsers(users);

    res.json({ success: true });
});

app.post("/toggleItem", (req, res) => {
    if (!req.session.username) {
        return res.status(401).json({ success: false });
    }

    const { itemName } = req.body;
    const users = readUsers();

    const user = users.find(
        account => account.username === req.session.username
    );

    if (!user) {
        return res.json({ success: false });
    }

    const item = user.inventory.find(
        inv => inv.name === itemName
    );

    if (!item) {
        return res.json({ success: false });
    }

    item.active = !item.active;

    saveUsers(users);

    res.json({ success: true });
});

// -------------------- START SERVER --------------------

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
