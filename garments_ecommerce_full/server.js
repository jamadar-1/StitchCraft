// Simple Express server with SQLite to store orders and a payment simulator
const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();
const PORT = process.env.PORT || 4000;

// DB setup
const dataDir = path.join(__dirname, 'data');
const dbPath = path.join(dataDir, 'store.db');
const fs = require('fs');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const db = new sqlite3.Database(dbPath);
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    payload TEXT,
    status TEXT,
    total INTEGER,
    date TEXT
  )`);
});

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// API: products
app.get('/api/products', (req, res) => {
  // serve a static products list matching the frontend 'products' file
  const products = require('./data/products.json');
  res.json(products);
});

// API: checkout — simulate payment; returns {order_id, status}
app.post('/api/checkout', (req, res) => {
  const { customer, items, total, payment_method } = req.body;
  const orderId = 'SC' + Date.now();
  // Payment simulator logic:
  // card/upi => 80% success, 10% pending, 10% failed
  // cod => always pending
  let status = 'failed';
  if(payment_method === 'cod') status = 'pending';
  else {
    const r = Math.random();
    if(r < 0.80) status = 'paid';
    else if(r < 0.90) status = 'pending';
    else status = 'failed';
  }
  const payload = { customer, items, payment_method };
  db.run('INSERT INTO orders (id,payload,status,total,date) VALUES (?,?,?,?,?)',
    [orderId, JSON.stringify(payload), status, total, new Date().toISOString()],
    (err) => {
      if(err) {
        console.error(err);
        return res.status(500).json({error:'db_error'});
      }
      res.json({ order_id: orderId, status });
    });
});

// Admin API: list orders (protected by simple header 'x-admin-pwd' equals 'admin123')
app.get('/api/admin/orders', (req, res) => {
  const pwd = req.headers['x-admin-pwd'] || '';
  if(pwd !== 'admin123') return res.status(401).send('Unauthorized');
  db.all('SELECT id, payload, status, total, date FROM orders ORDER BY date DESC', [], (err, rows) => {
    if(err) return res.status(500).json([]);
    const mapped = rows.map(r => ({
      id: r.id,
      customer: JSON.parse(r.payload).customer,
      items: JSON.parse(r.payload).items,
      status: r.status,
      total: r.total,
      date: r.date
    }));
    res.json(mapped);
  });
});

// Fallback to index
app.get('*', (req,res)=> { res.sendFile(path.join(__dirname, 'public','index.html')); });

app.listen(PORT, ()=> console.log('Server listening on', PORT));
