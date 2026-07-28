require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://admin:secret@localhost:5432/shegokar' });

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/menu', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name, description, price, available, category FROM menu_items LIMIT 100');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'db error' });
  }
});

app.post('/api/orders', async (req, res) => {
  // Minimal placeholder: expects { customer: {...}, items: [{menu_item_id, quantity}], total }
  const { customer, items, total } = req.body;
  if (!customer || !items) return res.status(400).json({ error: 'missing fields' });
  try {
    // Simplified: create customer then order and order_items
    await pool.query('BEGIN');
    const custRes = await pool.query(
      'INSERT INTO customers(name, phone, email, address) VALUES($1,$2,$3,$4) RETURNING id',
      [customer.name, customer.phone, customer.email, customer.address]
    );
    const customerId = custRes.rows[0].id;
    const orderRes = await pool.query(
      'INSERT INTO orders(customer_id, total, status, payment_status) VALUES($1,$2,$3,$4) RETURNING id',
      [customerId, total || 0, 'pending', 'pending']
    );
    const orderId = orderRes.rows[0].id;
    for (const it of items) {
      await pool.query('INSERT INTO order_items(order_id, menu_item_id, quantity, unit_price) VALUES($1,$2,$3,$4)',
        [orderId, it.menu_item_id, it.quantity, it.unit_price || 0]
      );
    }
    await pool.query('COMMIT');
    res.status(201).json({ order_id: orderId });
  } catch (err) {
    await pool.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'create failed' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));
