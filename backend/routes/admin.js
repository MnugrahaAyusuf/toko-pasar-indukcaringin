const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb, saveOnChange } = require('../database');
const { generateToken, authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/seed-admin', async (req, res) => {
  const db = await getDb();
  const existing = db.exec("SELECT id FROM users WHERE email = 'admin@pasarmaya.com'");
  if (existing.length > 0 && existing[0].values.length > 0) {
    return res.json({ message: 'Admin already exists', email: 'admin@pasarmaya.com' });
  }
  const hashed = bcrypt.hashSync('admin123', 10);
  db.run(
    "INSERT INTO users (name, email, password, phone, role) VALUES (?,?,?,?,?)",
    ['Admin Pasar', 'admin@pasarmaya.com', hashed, '08123456789', 'admin']
  );
  saveOnChange();
  res.json({ message: 'Admin created', email: 'admin@pasarmaya.com', password: 'admin123' });
});

router.get('/dashboard', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();

  const totalProducts = db.exec("SELECT COUNT(*) as c FROM products WHERE is_active = 1");
  const totalOrders = db.exec("SELECT COUNT(*) as c FROM orders");
  const pendingOrders = db.exec("SELECT COUNT(*) as c FROM orders WHERE order_status = 'menunggu'");
  const totalRevenue = db.exec("SELECT COALESCE(SUM(total), 0) as c FROM orders WHERE payment_status = 'paid'");
  const totalUsers = db.exec("SELECT COUNT(*) as c FROM users WHERE role = 'customer'");
  const todayOrders = db.exec("SELECT COUNT(*) as c FROM orders WHERE date(created_at) = date('now','localtime')");

  const recentOrders = db.exec("SELECT * FROM orders ORDER BY created_at DESC LIMIT 10");

  const lowStock = db.exec("SELECT COUNT(*) as c FROM products WHERE stock_status = 'terbatas'");

  const orderByStatus = db.exec("SELECT order_status, COUNT(*) as c FROM orders GROUP BY order_status");

  res.json({
    totalProducts: totalProducts[0].values[0][0],
    totalOrders: totalOrders[0].values[0][0],
    pendingOrders: pendingOrders[0].values[0][0],
    totalRevenue: totalRevenue[0].values[0][0],
    totalUsers: totalUsers[0].values[0][0],
    todayOrders: todayOrders[0].values[0][0],
    lowStock: lowStock[0].values[0][0],
    recentOrders: recentOrders.length > 0 ? recentOrders[0].values.slice(0, 5).map(v => {
      const obj = {};
      recentOrders[0].columns.forEach((c, i) => obj[c] = v[i]);
      return obj;
    }) : [],
    orderByStatus: orderByStatus.length > 0 ? orderByStatus[0].values.map(v => ({
      status: v[0],
      count: v[1]
    })) : []
  });
});

router.get('/settings', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();
  const result = db.exec("SELECT key, value FROM settings");
  const settings = {};
  if (result.length > 0) {
    result[0].values.forEach(v => {
      settings[v[0]] = v[1];
    });
  }
  res.json(settings);
});

router.put('/settings', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();
  const { moq, cutoff_time } = req.body;
  if (moq) db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('moq', ?)", [String(moq)]);
  if (cutoff_time) db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('cutoff_time', ?)", [cutoff_time]);
  saveOnChange();
  res.json({ success: true });
});

router.get('/users', authenticate, adminOnly, async (req, res) => {
  const db = await getDb();
  const result = db.exec("SELECT id, name, email, phone, role, store_name, deposit, created_at FROM users ORDER BY created_at DESC");
  const rows = result.length > 0 ? result[0].values.map(v => {
    const obj = {};
    result[0].columns.forEach((c, i) => obj[c] = v[i]);
    return obj;
  }) : [];
  res.json(rows);
});

router.post('/login-as', authenticate, adminOnly, async (req, res) => {
  const { user_id } = req.body;
  const db = await getDb();
  const result = db.exec("SELECT * FROM users WHERE id = ?", [user_id]);
  if (!result.length || !result[0].values.length) return res.status(404).json({ error: 'User not found' });
  const u = result[0].values[0];
  const cols = result[0].columns;
  const user = {};
  cols.forEach((c, i) => user[c] = u[i]);
  const token = generateToken({ id: user.id, email: user.email, role: user.role });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

module.exports = router;
