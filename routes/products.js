const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/", (req, res) => {
  const { q } = req.query;
  const products = q
    ? db.prepare("SELECT * FROM products WHERE name LIKE ?").all(`%${q}%`)
    : db.prepare("SELECT * FROM products").all();
  res.json(products);
});

module.exports = router;
