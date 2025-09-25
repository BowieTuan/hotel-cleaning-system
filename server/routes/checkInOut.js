const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/checkInOut/pending-customers
router.get('/pending-customers', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*
       FROM customers c
       WHERE c.status = 'รอเช็คอิน'
       ORDER BY c.check_in ASC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('❌ pending-customers Error:', err.message);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลได้' });
  }
});

// GET /api/checkInOut/checked-in-customers
router.get('/checked-in-customers', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, r.room_number, r.room_id
       FROM customers c
       JOIN rooms r ON c.room_id = r.room_id
       WHERE c.status = 'กำลังเข้าพัก'
       ORDER BY c.check_in DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('❌ checked-in-customers Error:', err.message);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลได้' });
  }
});

// GET /api/checkInOut/available-rooms
router.get('/available-rooms', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM rooms
       WHERE status = 'ว่าง'
       ORDER BY floor, room_number ASC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('❌ available-rooms Error:', err.message);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลได้' });
  }
});

// POST /api/checkInOut/check-in
router.post('/check-in', async (req, res) => {
  const { customer_id, room_id } = req.body;

  if (!customer_id || !room_id) {
    return res.status(400).json({ message: 'กรุณาระบุ customer_id และ room_id' });
  }

  try {
    // อัปเดตสถานะห้อง → เป็น 'เช็คอิน'
    await pool.query(
      `UPDATE rooms SET status = 'เช็คอิน' WHERE room_id = $1`,
      [room_id]
    );

    // อัปเดตสถานะลูกค้า + ผูกกับห้อง
    await pool.query(
      `UPDATE customers
       SET status = 'กำลังเข้าพัก', room_id = $1, check_in = COALESCE(check_in, NOW())
       WHERE customer_id = $2`,
      [room_id, customer_id]
    );

    // บันทึกใน bookings
    await pool.query(
      `INSERT INTO bookings (customer_id, room_id, check_in, status)
       VALUES ($1, $2, NOW(), 'checked_in')`,
      [customer_id, room_id]
    );

    res.json({ message: 'เช็คอินสำเร็จ' });
  } catch (err) {
    console.error('❌ check-in Error:', err.message);
    res.status(500).json({ message: 'ไม่สามารถเช็คอินได้' });
  }
});

// POST /api/checkInOut/check-out
router.post('/check-out', async (req, res) => {
  const { customer_id, room_id } = req.body;

  if (!customer_id || !room_id) {
    return res.status(400).json({ message: 'กรุณาระบุ customer_id และ room_id' });
  }

  try {
    // อัปเดตสถานะห้อง → เป็น 'ต้องทำความสะอาด'
    await pool.query(
      `UPDATE rooms SET status = 'ต้องทำความสะอาด' WHERE room_id = $1`,
      [room_id]
    );

    // อัปเดตสถานะลูกค้า
    await pool.query(
      `UPDATE customers
       SET status = 'เช็คเอาท์แล้ว', check_out = NOW()
       WHERE customer_id = $1`,
      [customer_id]
    );

    // อัปเดตใน bookings
    await pool.query(
      `UPDATE bookings
       SET status = 'checked_out', check_out = NOW()
       WHERE customer_id = $1 AND room_id = $2 AND status = 'checked_in'`,
      [customer_id, room_id]
    );

    res.json({ message: 'เช็คเอาท์สำเร็จ' });
  } catch (err) {
    console.error('❌ check-out Error:', err.message);
    res.status(500).json({ message: 'ไม่สามารถเช็คเอาท์ได้' });
  }
});

module.exports = router; // 👈 บรรทัดสุดท้าย — ไม่มีอะไรต่อจากนี้!