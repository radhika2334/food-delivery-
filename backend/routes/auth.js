
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../database");

const router = express.Router();
const SECRET = "secret123";

router.post("/register", (req, res) => {
  const { name, email, password, role } = req.body;
  const hash = bcrypt.hashSync(password, 8);

  db.run(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
    [name, email, hash, role],
    err => {
      if (err) return res.json({ error: "User exists" });
      res.json({ message: "Registered successfully" });
    }
  );
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.get("SELECT * FROM users WHERE email=?", [email], (err, user) => {
    if (!user) return res.json({ error: "User not found" });
    if (!bcrypt.compareSync(password, user.password))
      return res.json({ error: "Wrong password" });

    const token = jwt.sign({ id: user.id, role: user.role }, SECRET);
    res.json({ token, role: user.role });
  });
});

module.exports = router;
