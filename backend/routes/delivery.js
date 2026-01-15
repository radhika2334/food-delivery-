
const express = require("express");
const db = require("../database");
const auth = require("./authMiddleware");
const router = express.Router();

router.get("/my", auth, (req, res) => {
  if (req.user.role !== "delivery")
    return res.json({ error: "Delivery only" });

  db.all("SELECT * FROM delivery WHERE delivery_person_id=?",
    [req.user.id], (e, rows) => res.json(rows));
});

module.exports = router;
