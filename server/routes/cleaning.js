// server/routes/cleaning.js
const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// GET /api/cleaning-tasks
router.get('/cleaning-tasks', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT room_id, room_number, floor, status
      FROM rooms
      WHERE status = 'ต้องทำความสะอาด'
      ORDER BY room_number
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('GET cleaning-tasks error:', err);
    res.status(500).json({ error: 'ดึงข้อมูลงานทำความสะอาดล้มเหลว' });
  }
});

// POST /api/cleaning-tasks/:id/complete
router.post('/cleaning-tasks/:id/complete', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `UPDATE rooms SET status = 'พร้อมใช้งาน' WHERE room_id = $1 RETURNING room_number`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'ไม่พบห้องนี้' });
    }

    res.json({ success: true, message: 'อัปเดตสถานะห้องเรียบร้อย' });
  } catch (err) {
    console.error('POST complete cleaning error:', err);
    res.status(500).json({ error: 'อัปเดตสถานะล้มเหลว' });
  }
});

module.exports = router;