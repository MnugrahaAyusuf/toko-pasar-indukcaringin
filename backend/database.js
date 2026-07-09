const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.db');

let db = null;

async function getDb() {
  if (db) return db;

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA journal_mode=WAL');
  db.run('PRAGMA foreign_keys=ON');

  createTables();
  seedIfEmpty();

  return db;
}

function createTables() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT,
      role TEXT DEFAULT 'customer',
      store_name TEXT,
      address TEXT,
      deposit REAL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      icon TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      unit TEXT DEFAULT 'kg',
      price REAL NOT NULL,
      wholesale_qty INTEGER DEFAULT 10,
      wholesale_price REAL,
      stock_status TEXT DEFAULT 'tersedia',
      image TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS price_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER,
      price REAL NOT NULL,
      date TEXT DEFAULT (date('now','localtime')),
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_phone TEXT,
      customer_email TEXT,
      notes TEXT,
      substitution_option TEXT DEFAULT 'wa',
      delivery_slot TEXT,
      delivery_date TEXT,
      subtotal REAL NOT NULL,
      discount REAL DEFAULT 0,
      total REAL NOT NULL,
      payment_method TEXT,
      payment_status TEXT DEFAULT 'pending',
      order_status TEXT DEFAULT 'menunggu',
      paid_at TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      product_id INTEGER,
      product_name TEXT,
      unit TEXT,
      qty REAL NOT NULL,
      price REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);
}

function seedIfEmpty() {
  const row = db.exec("SELECT COUNT(*) as c FROM categories");
  if (row.length > 0 && row[0].values[0][0] > 0) return;

  const categories = [
    { name: 'Sayur Daun', slug: 'sayur-daun', icon: 'leaf' },
    { name: 'Sayur Buah', slug: 'sayur-buah', icon: 'apple' },
    { name: 'Sayur Umbi', slug: 'sayur-umbi', icon: 'carrot' },
    { name: 'Bumbu Dapur', slug: 'bumbu-dapur', icon: 'spice' },
    { name: 'Cabai & Polong', slug: 'cabai-polong', icon: 'flame' },
    { name: 'Sayur Lainnya', slug: 'sayur-lainnya', icon: 'salad' },
  ];

  categories.forEach(c => {
    db.run("INSERT INTO categories (name, slug, icon) VALUES (?, ?, ?)", [c.name, c.slug, c.icon]);
  });

  const products = [
    { cat: 1, name: 'Bayam Hijau', slug: 'bayam-hijau', unit: 'kg', price: 8000, wq: 10, wp: 7200 },
    { cat: 1, name: 'Kangkung', slug: 'kangkung', unit: 'kg', price: 7000, wq: 10, wp: 6300 },
    { cat: 1, name: 'Sawi Hijau', slug: 'sawi-hijau', unit: 'kg', price: 9000, wq: 10, wp: 8100 },
    { cat: 1, name: 'Bayam Merah', slug: 'bayam-merah', unit: 'kg', price: 10000, wq: 10, wp: 9000 },
    { cat: 1, name: 'Selada Keriting', slug: 'selada-keriting', unit: 'kg', price: 15000, wq: 5, wp: 13500 },
    { cat: 1, name: 'Pokcoy', slug: 'pokcoy', unit: 'kg', price: 12000, wq: 10, wp: 10800 },
    { cat: 2, name: 'Tomat Merah', slug: 'tomat-merah', unit: 'kg', price: 12000, wq: 10, wp: 10800 },
    { cat: 2, name: 'Terung Ungu', slug: 'terung-ungu', unit: 'kg', price: 10000, wq: 10, wp: 9000 },
    { cat: 2, name: 'Mentimun', slug: 'mentimun', unit: 'kg', price: 8000, wq: 10, wp: 7200 },
    { cat: 2, name: 'Labu Siam', slug: 'labu-siam', unit: 'kg', price: 7000, wq: 10, wp: 6300 },
    { cat: 2, name: 'Pare', slug: 'pare', unit: 'kg', price: 11000, wq: 10, wp: 9900 },
    { cat: 3, name: 'Kentang', slug: 'kentang', unit: 'kg', price: 18000, wq: 10, wp: 16200 },
    { cat: 3, name: 'Wortel', slug: 'wortel', unit: 'kg', price: 15000, wq: 10, wp: 13500 },
    { cat: 3, name: 'Bawang Merah', slug: 'bawang-merah', unit: 'kg', price: 35000, wq: 10, wp: 31500 },
    { cat: 3, name: 'Bawang Putih', slug: 'bawang-putih', unit: 'kg', price: 40000, wq: 10, wp: 36000 },
    { cat: 3, name: 'Jahe', slug: 'jahe', unit: 'kg', price: 25000, wq: 5, wp: 22500 },
    { cat: 4, name: 'Cabai Merah Besar', slug: 'cabai-merah-besar', unit: 'kg', price: 55000, wq: 5, wp: 49500 },
    { cat: 4, name: 'Cabai Rawit', slug: 'cabai-rawit', unit: 'kg', price: 65000, wq: 5, wp: 58500 },
    { cat: 4, name: 'Cabai Keriting', slug: 'cabai-keriting', unit: 'kg', price: 50000, wq: 5, wp: 45000 },
    { cat: 4, name: 'Cabai Hijau', slug: 'cabai-hijau', unit: 'kg', price: 40000, wq: 5, wp: 36000 },
    { cat: 5, name: 'Buncis', slug: 'buncis', unit: 'kg', price: 13000, wq: 10, wp: 11700 },
    { cat: 5, name: 'Kacang Panjang', slug: 'kacang-panjang', unit: 'kg', price: 11000, wq: 10, wp: 9900 },
    { cat: 5, name: 'Kapri', slug: 'kapri', unit: 'kg', price: 25000, wq: 5, wp: 22500 },
    { cat: 6, name: 'Daun Bawang', slug: 'daun-bawang', unit: 'kg', price: 12000, wq: 5, wp: 10800 },
    { cat: 6, name: 'Seledri', slug: 'seledri', unit: 'kg', price: 10000, wq: 5, wp: 9000 },
    { cat: 6, name: 'Tauge', slug: 'tauge', unit: 'kg', price: 8000, wq: 10, wp: 7200 },
    { cat: 6, name: 'Kemangi', slug: 'kemangi', unit: 'kg', price: 12000, wq: 5, wp: 10800 },
    { cat: 6, name: 'Kol Putih', slug: 'kol-putih', unit: 'kg', price: 8000, wq: 10, wp: 7200 },
    { cat: 6, name: 'Brokoli', slug: 'brokoli', unit: 'kg', price: 25000, wq: 5, wp: 22500 },
    { cat: 6, name: 'Kembang Kol', slug: 'kembang-kol', unit: 'kg', price: 22000, wq: 5, wp: 19800 },
  ];

  products.forEach(p => {
    db.run(
      "INSERT INTO products (category_id, name, slug, unit, price, wholesale_qty, wholesale_price) VALUES (?,?,?,?,?,?,?)",
      [p.cat, p.name, p.slug, p.unit, p.price, p.wq, p.wp]
    );
    const prod = db.exec("SELECT id FROM products WHERE slug = ?", [p.slug]);
    if (prod.length > 0 && prod[0].values.length > 0) {
      const pid = prod[0].values[0][0];
      db.run("INSERT INTO price_history (product_id, price) VALUES (?, ?)", [pid, p.price]);
    }
  });

  db.run("INSERT OR IGNORE INTO settings (key, value) VALUES ('moq', '300000')");
  db.run("INSERT OR IGNORE INTO settings (key, value) VALUES ('cutoff_time', '21:00')");

  saveDb();
}

function saveDb() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

function saveOnChange() {
  saveDb();
}

module.exports = { getDb, saveOnChange };
