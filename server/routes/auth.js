const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db'); // 👈 ประกาศแค่ครั้งเดียว

const router = express.Router();

// ล็อกอิน
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await pool.query('SELECT * FROM users WHERE username = $1', [username]);

    if (user.rows.length === 0) {
      return res.status(400).json({ message: 'ชื่อผู้ใช้ไม่ถูกต้อง' });
    }

    const validPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!validPassword) {
      return res.status(400).json({ message: 'รหัสผ่านไม่ถูกต้อง' });
    }

    const token = jwt.sign(
      { id: user.rows[0].user_id, role: user.rows[0].role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: user.rows[0].user_id,
        username: user.rows[0].username,
        full_name: user.rows[0].full_name,
        role: user.rows[0].role,
      },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// สมัครสมาชิก
router.post('/register', async (req, res) => {
  const { username, password, full_name, role, phone } = req.body;

  try {
    console.log('✅ ได้รับข้อมูลสมัครสมาชิก:', req.body);

    // ตรวจสอบว่า username ซ้ำไหม
    const existingUser = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'ชื่อผู้ใช้นี้มีอยู่แล้ว' });
    }

    // เข้ารหัสรหัสผ่าน
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // ✅ แก้ไขแล้ว: จำนวนคอลัมน์ = จำนวน VALUES
    const newUser = await pool.query(
      `INSERT INTO users (username, password, full_name, role, phone, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING user_id, username, full_name, role`,
      [username, hashedPassword, full_name, role, phone] // 👈 5 ตัวแปร — NOW() คือค่าที่ 6
    );

    console.log('✅ บันทึกผู้ใช้ใหม่สำเร็จ:', newUser.rows[0]);

    res.status(201).json({
      message: 'สมัครสมาชิกสำเร็จ',
      user: newUser.rows[0],
    });
  } catch (err) {
    console.error('❌ ข้อผิดพลาดฐานข้อมูล:', err.message);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' });
  }
});

module.exports = router;