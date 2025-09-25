const express = require('express');
const pool = require('../config/db');
const router = express.Router();

// ✅ ดึงข้อมูลห้องทั้งหมด
router.get('/', async (req, res) => {
  try {
    const rooms = await pool.query(`
      SELECT 
        r.room_id,
        r.room_number,
        r.floor,
        r.status,
        c.name as customer_name
      FROM rooms r
      LEFT JOIN customers c ON r.room_id = c.room_id
    `);
    res.json(rooms.rows);
  } catch (err) {
    console.error('❌ Error ดึงข้อมูลห้อง:', err.message);
    res.status(500).json({ message: 'ไม่สามารถดึงข้อมูลห้องได้' });
  }
});

module.exports = router;