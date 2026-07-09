const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb, saveOnChange } = require('../database');
const { generateToken, authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password, phone, store_name } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nama, email, dan password wajib diisi' });
  }
  const db = await getDb();
  const existing = db.exec("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length > 0 && existing[0].values.length > 0) {
    return res.status(400).json({ error: 'Email sudah terdaftar' });
  }
  const hashed = bcrypt.hashSync(password, 10);
  db.run(
    "INSERT INTO users (name, email, password, phone, store_name) VALUES (?,?,?,?,?)",
    [name, email, hashed, phone || null, store_name || null]
  );
  saveOnChange();
  const user = db.exec("SELECT * FROM users WHERE email = ?", [email]);
  const u = user[0].values[0];
  const token = generateToken({ id: u[0], email: u[2], role: u[5] });
  res.json({ token, user: { id: u[0], name: u[1], email: u[2], role: u[5], phone: u[4], store_name: u[6] } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan password wajib diisi' });
  }
  const db = await getDb();
  const result = db.exec("SELECT * FROM users WHERE email = ?", [email]);
  if (!result.length || !result[0].values.length) {
    return res.status(401).json({ error: 'Email atau password salah' });
  }
  const u = result[0].values[0];
  const cols = result[0].columns;
  const user = {};
  cols.forEach((c, i) => user[c] = u[i]);

  if (!bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Email atau password salah' });
  }
  const token = generateToken({ id: user.id, email: user.email, role: user.role });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, store_name: user.store_name, deposit: user.deposit }
  });
});

router.get('/me', authenticate, async (req, res) => {
  const db = await getDb();
  const result = db.exec("SELECT * FROM users WHERE id = ?", [req.user.id]);
  if (!result.length || !result[0].values.length) {
    return res.status(404).json({ error: 'User not found' });
  }
  const u = result[0].values[0];
  const cols = result[0].columns;
  const user = {};
  cols.forEach((c, i) => user[c] = u[i]);
  delete user.password;
  res.json(user);
});

router.get('/admin/check', authenticate, async (req, res) => {
  const db = await getDb();
  const result = db.exec("SELECT role FROM users WHERE id = ?", [req.user.id]);
  if (!result.length || !result[0].values.length) {
    return res.status(404).json({ error: 'Not found' });
  }
  const role = result[0].values[0][0];
  res.json({ isAdmin: role === 'admin' });
});

module.exports = router;
