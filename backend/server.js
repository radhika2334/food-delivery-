const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const db = require("./database");

const app = express();
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// --- REGISTRATION ---
app.post('/api/register', (req, res) => {
    const { username, email, password, role } = req.body;
    const query = "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)";
    
    db.run(query, [username, email, password, role || 'user'], function(err) {
        if (err) {
            console.error("Registration Error:", err.message);
            return res.status(500).json({ error: "Registration failed" });
        }
        res.json({ message: "User registered successfully!" });
    });
});

// --- LOGIN ---
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    // We look for email AND password together for a direct match
    const query = "SELECT * FROM users WHERE email = ? AND password = ?";
    
    db.get(query, [email, password], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (user) {
            res.json({ message: "Login successful!", user: { username: user.username, role: user.role } });
        } else {
            res.status(401).json({ error: "Invalid email or password" });
        }
    });
});

// --- ORDERS ---
app.get('/api/orders', (req, res) => {
    db.all("SELECT * FROM orders ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Inside server.js
app.post('/api/orders', (req, res) => {
    const { items, paymentMethod } = req.body; // Matches cart.html
    const totalPrice = items.reduce((sum, item) => sum + (item.price || 0), 0);
    const itemsString = JSON.stringify(items);

    const query = "INSERT INTO orders (items, total_price, payment_method, status) VALUES (?, ?, ?, ?)";
    db.run(query, [itemsString, totalPrice, paymentMethod, 'Pending'], function(err) {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ error: "Database error" });
        }
        res.json({ message: "Order placed!", orderId: this.lastID });
    });
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));