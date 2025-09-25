// routes/repair.js
const express = require('express');
const pool = require('../config/db');
const router = express.Router();

// ✅ GET /api/repair-requests
router.get('/repair-requests', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        r.repair_id,
        r.room_id,
        rm.room_number,  -- 👈 ดึงจากตาราง rooms
        r.description,
        r.status,
        r.created_at
      FROM repairs r
      LEFT JOIN rooms rm ON r.room_id = rm.room_id
      WHERE r.status != 'เสร็จสิ้น'
      ORDER BY r.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ GET repair-requests error:', err);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลงานซ่อมได้' });
  }
});

// ✅ POST /api/repair-requests/:id/complete
router.post('/repair-requests/:id/complete', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `UPDATE repairs 
       SET status = 'เสร็จสิ้น', completed_at = NOW() 
       WHERE repair_id = $1 
       RETURNING repair_id`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'ไม่พบงานซ่อมนี้' });
    }

    res.json({ success: true, message: 'อัปเดตสถานะงานซ่อมเรียบร้อย' });
  } catch (err) {
    console.error('❌ Complete repair error:', err);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตงานซ่อมได้' });
  }
});

module.exports = router;