const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// สร้างงานทำความสะอาดใหม่จากเคาน์เตอร์
router.post('/cleaning-tasks', async (req, res) => {
  try {
    const { room_number, task_type, priority, notes, assigned_to, created_by } = req.body;
    
    const result = await pool.query(
      `INSERT INTO cleaning_tasks 
       (room_number, task_type, priority, notes, status, assigned_to, created_by, created_at) 
       VALUES ($1, $2, $3, $4, 'รอดำเนินการ', $5, $6, NOW()) 
       RETURNING *`,
      [room_number, task_type, priority, notes, assigned_to, created_by]
    );

    // ส่งการแจ้งเตือน Real-time ไปยังพนักงาน
    req.io.to(`employee_${assigned_to}`).emit('new_task', {
      type: 'cleaning',
      task: result.rows[0],
      message: `มีงานทำความสะอาดใหม่: ห้อง ${room_number}`
    });

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating cleaning task:', error);
    res.status(500).json({ error: 'Failed to create cleaning task' });
  }
});

// สร้างงานแจ้งซ่อมใหม่จากเคาน์เตอร์
router.post('/repair-requests', async (req, res) => {
  try {
    const { room_number, issue_type, description, priority, assigned_to, created_by } = req.body;
    
    const result = await pool.query(
      `INSERT INTO repair_requests 
       (room_number, issue_type, description, priority, status, assigned_to, created_by, created_at) 
       VALUES ($1, $2, $3, $4, 'รอดำเนินการ', $5, $6, NOW()) 
       RETURNING *`,
      [room_number, issue_type, description, priority, assigned_to, created_by]
    );

    // ส่งการแจ้งเตือน Real-time
    req.io.to(`employee_${assigned_to}`).emit('new_task', {
      type: 'repair',
      task: result.rows[0],
      message: `มีงานซ่อมใหม่: ห้อง ${room_number} - ${issue_type}`
    });

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating repair request:', error);
    res.status(500).json({ error: 'Failed to create repair request' });
  }
});

// ดึงข้อมูลพนักงานทั้งหมดสำหรับ dropdown
router.get('/employees', async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, full_name, role FROM users WHERE role IN ('cleaning_staff', 'maintenance_staff') AND status = 'active'"
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

module.exports = router;