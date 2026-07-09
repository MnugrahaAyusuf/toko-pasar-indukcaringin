const express = require('express');
const path = require('path');
const multer = require('multer');
const { getDb, saveOnChange } = require('../database');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `product-${Date.now()}-${Math.round(Math.random() * 1E9)}${ext}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    cb(null, allowed.includes(path.extname(file.originalname).toLowerCase()));
  }
});

router.get('/', async (req, res) => {
  const db = await getDb();
  const { category } = req.query;
  let sql = `
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1
  `;
  const params = [];
  if (category) {
    sql += " AND c.slug = ?";
    params.push(category);
  }
  sql += " ORDER BY c.name, p.name";
  const result = db.exec(sql, params);
  const rows = result.length > 0 ? result[0].values.map(v => {
    const obj = {};
    result[0].columns.forEach((c, i) => obj[c] = v[i]);
    return obj;
  }) : [];
  res.json(rows);
});

router.get('/admin', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();
  const result = db.exec(`
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY p.name
  `);
  const rows = result.length > 0 ? result[0].values.map(v => {
    const obj = {};
    result[0].columns.forEach((c, i) => obj[c] = v[i]);
    return obj;
  }) : [];
  res.json(rows);
});

router.get('/:slug', async (req, res) => {
  const db = await getDb();
  const result = db.exec(`
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.slug = ?
  `, [req.params.slug]);
  if (!result.length || !result[0].values.length) {
    return res.status(404).json({ error: 'Product not found' });
  }
  const v = result[0].values[0];
  const obj = {};
  result[0].columns.forEach((c, i) => obj[c] = v[i]);
  res.json(obj);
});

router.post('/', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();
  const { category_id, name, slug, description, unit, price, wholesale_qty, wholesale_price, stock_status, image } = req.body;
  if (!name || !slug || !price) return res.status(400).json({ error: 'Name, slug, and price required' });
  db.run(
    `INSERT INTO products (category_id, name, slug, description, unit, price, wholesale_qty, wholesale_price, stock_status, image)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [category_id || null, name, slug, description || null, unit || 'kg', price, wholesale_qty || 10, wholesale_price || null, stock_status || 'tersedia', image || null]
  );
  db.run("INSERT INTO price_history (product_id, price) VALUES ((SELECT id FROM products WHERE slug = ?), ?)", [slug, price]);
  saveOnChange();
  res.json({ success: true });
});

router.put('/:id', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();
  const { price, wholesale_price, stock_status, is_active, image } = req.body;
  const id = req.params.id;

  const existing = db.exec("SELECT price FROM products WHERE id = ?", [id]);
  if (!existing.length || !existing[0].values.length) return res.status(404).json({ error: 'Not found' });

  const oldPrice = existing[0].values[0][0];
  const updates = [];
  const params = [];

  if (price !== undefined) {
    updates.push("price = ?");
    params.push(price);
    if (oldPrice !== price) {
      db.run("INSERT INTO price_history (product_id, price) VALUES (?, ?)", [id, price]);
    }
  }
  if (wholesale_price !== undefined) { updates.push("wholesale_price = ?"); params.push(wholesale_price); }
  if (stock_status !== undefined) { updates.push("stock_status = ?"); params.push(stock_status); }
  if (is_active !== undefined) { updates.push("is_active = ?"); params.push(is_active); }
  if (image !== undefined) { updates.push("image = ?"); params.push(image); }

  if (updates.length === 0) return res.json({ success: true });

  updates.push("updated_at = datetime('now','localtime')");
  params.push(id);
  db.run(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`, params);
  saveOnChange();
  res.json({ success: true });
});

router.post('/bulk-update', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();
  const { products: updates } = req.body;
  if (!Array.isArray(updates) || !updates.length) {
    return res.status(400).json({ error: 'Products array required' });
  }
  let count = 0;
  for (const p of updates) {
    if (!p.id || p.price === undefined) continue;
    const existing = db.exec("SELECT price FROM products WHERE id = ?", [p.id]);
    if (!existing.length || !existing[0].values.length) continue;
    const oldPrice = existing[0].values[0][0];
    db.run("UPDATE products SET price = ?, wholesale_price = ?, stock_status = ?, updated_at = datetime('now','localtime') WHERE id = ?",
      [p.price, p.wholesale_price ?? null, p.stock_status || 'tersedia', p.id]);
    if (oldPrice !== p.price) {
      db.run("INSERT INTO price_history (product_id, price) VALUES (?, ?)", [p.id, p.price]);
    }
    count++;
  }
  saveOnChange();
  res.json({ success: true, updated: count });
});

router.post('/upload-excel', authenticate, adminOnly, async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File required' });
  try {
    const XLSX = require('xlsx');
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);
    const db = await getDb();
    let count = 0;
    for (const row of data) {
      const name = row.Nama || row.nama || row.name || row.NAME;
      const price = row.Harga || row.harga || row.price || row.PRICE;
      if (!name || !price) continue;
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const existing = db.exec("SELECT id, price FROM products WHERE slug = ?", [slug]);
      if (existing.length > 0 && existing[0].values.length > 0) {
        const pid = existing[0].values[0][0];
        const oldPrice = existing[0].values[0][1];
        db.run("UPDATE products SET price = ?, updated_at = datetime('now','localtime') WHERE id = ?", [price, pid]);
        if (oldPrice !== price) {
          db.run("INSERT INTO price_history (product_id, price) VALUES (?, ?)", [pid, price]);
        }
        count++;
      }
    }
    saveOnChange();
    res.json({ success: true, updated: count });
  } catch (e) {
    res.status(400).json({ error: 'Gagal membaca file: ' + e.message });
  }
});

router.post('/upload-image', authenticate, adminOnly, imageUpload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File gambar diperlukan' });
  const url = `/uploads/${req.file.filename}`;
  if (req.body.product_id) {
    const db = await getDb();
    db.run("UPDATE products SET image = ?, updated_at = datetime('now','localtime') WHERE id = ?",
      [url, req.body.product_id]);
    saveOnChange();
  }
  res.json({ success: true, url, filename: req.file.filename });
});

router.delete('/:id', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();
  const id = req.params.id;
  const existing = db.exec("SELECT id FROM products WHERE id = ?", [id]);
  if (!existing.length || !existing[0].values.length) return res.status(404).json({ error: 'Not found' });
  db.run("UPDATE products SET is_active = 0, updated_at = datetime('now','localtime') WHERE id = ?", [id]);
  saveOnChange();
  res.json({ success: true, message: 'Produk dinonaktifkan' });
});

router.get('/:id/history', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();
  const result = db.exec(
    "SELECT * FROM price_history WHERE product_id = ? ORDER BY created_at DESC LIMIT 30",
    [req.params.id]
  );
  const rows = result.length > 0 ? result[0].values.map(v => {
    const obj = {};
    result[0].columns.forEach((c, i) => obj[c] = v[i]);
    return obj;
  }) : [];
  res.json(rows);
});

module.exports = router;
