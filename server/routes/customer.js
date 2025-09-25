const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const pool = require('../config/db'); // ✅ ใช้ค่าจาก .env

// GET /api/customers
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM customers ORDER BY customer_id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลได้' });
  }
});

// POST /api/customers
router.post('/', async (req, res) => {
  const { name, phone, check_in, status } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO customers (name, phone, check_in, status)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, phone, check_in || null, status || 'รอเช็คอิน']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('❌ POST Error:', err.message);
    res.status(500).json({ error: 'ไม่สามารถเพิ่มลูกค้าได้', details: err.message });
  }
});

// PUT /api/customers/:id
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, phone, check_in, status } = req.body;

  try {
    const result = await pool.query(
      `UPDATE customers
       SET name = $1, phone = $2, check_in = $3, status = $4
       WHERE customer_id = $5
       RETURNING *`,
      [name, phone, check_in || null, status || 'รอเช็คอิน', id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'ไม่พบลูกค้า' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(`❌ PUT Error for ID ${id}:`, err.message);
    res.status(500).json({ error: 'ไม่สามารถแก้ไขลูกค้าได้', details: err.message });
  }
});

// DELETE /api/customers/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM customers WHERE customer_id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'ไม่พบลูกค้า' });
    }

    res.json({ message: 'ลบลูกค้าสำเร็จ' });
  } catch (err) {
    console.error('❌ DELETE Error:', err.message);
    res.status(500).json({ error: 'ไม่สามารถลบลูกค้าได้' });
  }
});

module.exports = router; // 👈 บรรทัดสุดท้าย — ห้ามมีอะไรต่อ!