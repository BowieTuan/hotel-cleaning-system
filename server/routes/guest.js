// server/routes/guest.js
const express = require('express');
const pool = require('../config/db');
const router = express.Router();

// POST /api/guest/cleaning
router.post('/cleaning', async (req, res) => {
  const { room_number } = req.body;

  try {
    const roomCheck = await pool.query(
      `SELECT room_id FROM rooms WHERE room_number = $1 AND status = 'เช็คอิน'`,
      [room_number]
    );

    if (roomCheck.rows.length === 0) {
      return res.status(400).json({ error: 'ห้องนี้ไม่ได้เข้าพักอยู่' });
    }

    const roomId = roomCheck.rows[0].room_id;
    await pool.query(
      `UPDATE rooms SET status = 'ต้องทำความสะอาด' WHERE room_id = $1`,
      [roomId]
    );

    res.json({ success: true, message: 'ส่งคำขอทำความสะอาดเรียบร้อย' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'ไม่สามารถส่งคำขอได้' });
  }
});

// POST /api/guest/repairs
router.post('/repairs', async (req, res) => {
  const { room_number, description } = req.body;

  try {
    const roomCheck = await pool.query(
      `SELECT room_id FROM rooms WHERE room_number = $1 AND status = 'เช็คอิน'`,
      [room_number]
    );

    if (roomCheck.rows.length === 0) {
      return res.status(400).json({ error: 'ห้องนี้ไม่ได้เข้าพักอยู่' });
    }

    const roomId = roomCheck.rows[0].room_id;
    await pool.query(
      `INSERT INTO repairs (room_id, room_number, description, status)
       VALUES ($1, $2, $3, 'รอดำเนินการ')`,
      [roomId, room_number, description]
    );

    res.json({ success: true, message: 'ส่งแจ้งซ่อมเรียบร้อย' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'ไม่สามารถส่งแจ้งซ่อมได้' });
  }
});

// GET /api/rooms/by-number/:number
router.get('/rooms/by-number/:number', async (req, res) => {
  const { number } = req.params;
  try {
    const result = await pool.query(
      `SELECT room_id, room_number, status 
       FROM rooms 
       WHERE room_number = $1 AND status = 'เช็คอิน'`,
      [number]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'ไม่พบห้องที่เข้าพักอยู่' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
  }
});

module.exports = router;