const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const { getDb } = require('./database');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3001;

const excelUpload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use((req, res, next) => {
  if (req.path.startsWith('/api/products/upload-excel')) {
    excelUpload.single('file')(req, res, next);
  } else {
    next();
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/settings', async (req, res) => {
  const db = await getDb();
  const result = db.exec("SELECT key, value FROM settings");
  const settings = {};
  if (result.length > 0) {
    result[0].values.forEach(v => { settings[v[0]] = v[1]; });
  }
  res.json(settings);
});

app.get('/api/cutoff-status', async (req, res) => {
  const db = await getDb();
  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const cutoffRow = db.exec("SELECT value FROM settings WHERE key = 'cutoff_time'");
  const cutoffTime = cutoffRow.length > 0 ? cutoffRow[0].values[0][0] : '21:00';
  const [cutH, cutM] = cutoffTime.split(':').map(Number);
  const isClosed = hour > cutH || (hour === cutH && minute >= cutM);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateStr = tomorrow.toISOString().slice(0, 10);
  res.json({
    is_closed: isClosed,
    cutoff_time: cutoffTime,
    message: isClosed
      ? `Pemesanan untuk pengiriman hari ini ditutup. Pesanan akan diproses untuk ${dateStr} dengan harga terbaru.`
      : `Pemesanan dibuka hingga pukul ${cutoffTime} WIB`,
    delivery_date: dateStr
  });
});

app.use(express.static(path.join(__dirname, '../frontend/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  await getDb();
  app.listen(PORT, () => {
    console.log(`Pasar Induk API running on http://localhost:${PORT}`);
  });
}

start();
