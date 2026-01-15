
const express = require("express");
const db = require("../database");
const auth = require("./authMiddleware");
const router = express.Router();

router.get("/orders", auth, (req, res) => {
  if (req.user.role !== "admin")
    return res.json({ error: "Admin only" });

  db.all("SELECT * FROM orders", [], (e, rows) => res.json(rows));
});

module.exports = router;
