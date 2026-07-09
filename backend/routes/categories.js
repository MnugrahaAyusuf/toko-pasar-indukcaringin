const express = require('express');
const { getDb, saveOnChange } = require('../database');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  const db = await getDb();
  const result = db.exec("SELECT * FROM categories ORDER BY name");
  const cats = result.map(r => {
    const obj = {};
    r.columns.forEach((c, i) => obj[c] = r.values[0][i]);
    return obj;
  });
  const rows = result[0] ? result[0].values.map(v => {
    const obj = {};
    result[0].columns.forEach((c, i) => obj[c] = v[i]);
    return obj;
  }) : [];
  res.json(rows);
});

router.post('/', authenticate, adminOnly, async (req, res) => {
  const { name, slug, icon } = req.body;
  if (!name || !slug) return res.status(400).json({ error: 'Name and slug required' });
  const db = await getDb();
  db.run("INSERT INTO categories (name, slug, icon) VALUES (?,?,?)", [name, slug, icon || null]);
  saveOnChange();
  res.json({ success: true });
});

module.exports = router;
