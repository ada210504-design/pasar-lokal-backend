const { DatabaseSync } = require("node:sqlite");
const path = require("path");

const db = new DatabaseSync(path.join(__dirname, "pasar-lokal.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    stall TEXT NOT NULL,
    price INTEGER NOT NULL,
    icon TEXT,
    tag TEXT,
    stock INTEGER DEFAULT 100
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    nama_penerima TEXT NOT NULL,
    alamat TEXT NOT NULL,
    metode_pembayaran TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    ongkir INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT DEFAULT 'menunggu_konfirmasi',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    qty INTEGER NOT NULL,
    price_at_purchase INTEGER NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );
`);

// Seed produk jika tabel masih kosong
const count = db.prepare("SELECT COUNT(*) as c FROM products").get().c;
if (count === 0) {
  const insert = db.prepare(
    "INSERT INTO products (name, stall, price, icon, tag) VALUES (?, ?, ?, ?, ?)"
  );
  const seed = [
    ["Kopi Gayo 250g", "Kedai Gunung", 45000, "☕", "Best seller"],
    ["Batik Tulis Kawung", "Rumah Batik Sri", 285000, "🧵", "Handmade"],
    ["Tas Anyaman Rotan", "Anyam Kriya", 120000, "🧺", null],
    ["Sandal Kulit Asli", "Kulit Nusantara", 175000, "👡", "Baru"],
    ["Keramik Kasongan", "Tanah Liat Jaya", 95000, "🏺", null],
    ["Madu Hutan Sumbawa", "Lebah Liar", 68000, "🍯", "Best seller"],
    ["Kain Tenun Lombok", "Tenun Sasak", 210000, "🪢", null],
    ["Gula Aren Cetak", "Manis Alami", 22000, "🍬", null],
  ];
  db.exec("BEGIN");
  for (const r of seed) insert.run(...r);
  db.exec("COMMIT");
}

// Helper transaksi sederhana (pengganti db.transaction() milik better-sqlite3)
function withTransaction(fn) {
  db.exec("BEGIN");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

module.exports = db;
module.exports.withTransaction = withTransaction;
