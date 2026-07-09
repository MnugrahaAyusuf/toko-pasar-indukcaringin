const express = require('express');
const { getDb, saveOnChange } = require('../database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

function generateOrderNumber() {
  const date = new Date();
  const d = date.toISOString().slice(0,10).replace(/-/g, '');
  const r = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `INV-${d}-${r}`;
}

router.post('/', authenticate, async (req, res) => {
  const db = await getDb();
  const { items, notes, substitution_option, delivery_slot, payment_method } = req.body;

  if (!items || !items.length) {
    return res.status(400).json({ error: 'Keranjang belanja kosong' });
  }

  const moqRow = db.exec("SELECT value FROM settings WHERE key = 'moq'");
  const moq = moqRow.length > 0 ? parseFloat(moqRow[0].values[0][0]) : 300000;

  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const result = db.exec("SELECT * FROM products WHERE id = ? AND is_active = 1", [item.product_id]);
    if (!result.length || !result[0].values.length) {
      return res.status(400).json({ error: `Produk ID ${item.product_id} tidak ditemukan` });
    }
    const v = result[0].values[0];
    const cols = result[0].columns;
    const prod = {};
    cols.forEach((c, i) => prod[c] = v[i]);

    const qty = parseFloat(item.qty) || 1;
    const useWholesale = prod.wholesale_price && qty >= (prod.wholesale_qty || 10);
    const price = useWholesale ? prod.wholesale_price : prod.price;
    const lineTotal = price * qty;
    subtotal += lineTotal;

    orderItems.push({
      product_id: prod.id,
      product_name: prod.name,
      unit: prod.unit,
      qty,
      price,
      subtotal: lineTotal
    });
  }

  if (subtotal < moq) {
    return res.status(400).json({ error: `Minimal pesanan Rp ${moq.toLocaleString('id-ID')}` });
  }

  const orderNumber = generateOrderNumber();

  const userResult = db.exec("SELECT name, phone, email FROM users WHERE id = ?", [req.user.id]);
  let customerName = 'Customer';
  let customerPhone = null;
  let customerEmail = null;
  if (userResult.length > 0 && userResult[0].values.length > 0) {
    const u = userResult[0].values[0];
    customerName = u[0] || 'Customer';
    customerPhone = u[1] || null;
    customerEmail = u[2] || null;
  }

  const today = new Date().toISOString().slice(0,10);
  db.run(
    `INSERT INTO orders (order_number, user_id, customer_name, customer_phone, customer_email, notes, substitution_option, delivery_slot, delivery_date, subtotal, total, payment_method)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [orderNumber, req.user.id, customerName, customerPhone, customerEmail, notes || null, substitution_option || 'wa', delivery_slot || null, today, subtotal, subtotal, payment_method || 'transfer']
  );

  const orderResult = db.exec("SELECT id FROM orders WHERE order_number = ?", [orderNumber]);
  const orderId = orderResult[0].values[0][0];

  for (const oi of orderItems) {
    db.run(
      "INSERT INTO order_items (order_id, product_id, product_name, unit, qty, price, subtotal) VALUES (?,?,?,?,?,?,?)",
      [orderId, oi.product_id, oi.product_name, oi.unit, oi.qty, oi.price, oi.subtotal]
    );
  }

  saveOnChange();
  res.json({ order_number: orderNumber, total: subtotal, message: 'Pesanan berhasil dibuat' });
});

router.get('/', authenticate, async (req, res) => {
  const db = await getDb();
  let sql, params;
  if (req.user.role === 'admin') {
    sql = "SELECT * FROM orders ORDER BY created_at DESC";
    params = [];
  } else {
    sql = "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC";
    params = [req.user.id];
  }
  const result = db.exec(sql, params);
  const orders = result.length > 0 ? result[0].values.map(v => {
    const obj = {};
    result[0].columns.forEach((c, i) => obj[c] = v[i]);
    return obj;
  }) : [];
  res.json(orders);
});

router.get('/:id', authenticate, async (req, res) => {
  const db = await getDb();
  let sql = "SELECT * FROM orders WHERE id = ?";
  const params = [req.params.id];
  if (req.user.role !== 'admin') {
    sql += " AND user_id = ?";
    params.push(req.user.id);
  }
  const result = db.exec(sql, params);
  if (!result.length || !result[0].values.length) return res.status(404).json({ error: 'Order not found' });
  const v = result[0].values[0];
  const order = {};
  result[0].columns.forEach((c, i) => order[c] = v[i]);

  const itemsResult = db.exec("SELECT * FROM order_items WHERE order_id = ?", [order.id]);
  order.items = itemsResult.length > 0 ? itemsResult[0].values.map(vi => {
    const oi = {};
    itemsResult[0].columns.forEach((c, i) => oi[c] = vi[i]);
    return oi;
  }) : [];

  res.json(order);
});

router.put('/:id/status', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  const db = await getDb();
  const { order_status, payment_status } = req.body;
  const id = req.params.id;

  if (order_status) {
    db.run("UPDATE orders SET order_status = ? WHERE id = ?", [order_status, id]);
  }
  if (payment_status) {
    db.run("UPDATE orders SET payment_status = ?, paid_at = CASE WHEN ? = 'paid' THEN datetime('now','localtime') ELSE paid_at END WHERE id = ?",
      [payment_status, payment_status, id]);
  }
  saveOnChange();
  res.json({ success: true });
});

module.exports = router;
