const express = require("express");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const ONGKIR = 12000;

router.post("/", requireAuth, (req, res) => {
  const { items, namaPenerima, alamat, metodePembayaran } = req.body;

  if (!items || !items.length) {
    return res.status(400).json({ error: "Keranjang masih kosong." });
  }
  if (!namaPenerima || !alamat || !metodePembayaran) {
    return res.status(400).json({ error: "Nama penerima, alamat, dan metode pembayaran wajib diisi." });
  }

  const products = db.prepare("SELECT * FROM products").all();
  const productMap = Object.fromEntries(products.map((p) => [p.id, p]));

  let subtotal = 0;
  for (const item of items) {
    const product = productMap[item.productId];
    if (!product) return res.status(400).json({ error: `Produk ${item.productId} tidak ditemukan.` });
    subtotal += product.price * item.qty;
  }
  const total = subtotal + ONGKIR;

  const insertOrder = db.prepare(`
    INSERT INTO orders (user_id, nama_penerima, alamat, metode_pembayaran, subtotal, ongkir, total)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, qty, price_at_purchase)
    VALUES (?, ?, ?, ?)
  `);

  const orderId = db.withTransaction(() => {
    const result = insertOrder.run(req.userId, namaPenerima, alamat, metodePembayaran, subtotal, ONGKIR, total);
    for (const item of items) {
      insertItem.run(result.lastInsertRowid, item.productId, item.qty, productMap[item.productId].price);
    }
    return result.lastInsertRowid;
  });

  res.status(201).json({ orderId, subtotal, ongkir: ONGKIR, total, status: "menunggu_konfirmasi" });
});

router.get("/", requireAuth, (req, res) => {
  const orders = db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC").all(req.userId);
  const itemsStmt = db.prepare(`
    SELECT oi.qty, oi.price_at_purchase, p.name, p.icon
    FROM order_items oi JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = ?
  `);
  const withItems = orders.map((o) => ({ ...o, items: itemsStmt.all(o.id) }));
  res.json(withItems);
});

module.exports = router;
