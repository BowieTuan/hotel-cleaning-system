// server.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const roomRoutes = require('./routes/room');
const customerRoutes = require('./routes/customer');
const checkInOutRoutes = require('./routes/checkInOut');
const cleaningRoutes = require('./routes/cleaning');
const repairRoutes = require('./routes/repair');
const guestRoutes = require('./routes/guest');

const pool = require('./config/db');

const app = express();

// ✅ ปรับปรุง CORS: อนุญาตเฉพาะ origin ของ frontend
const corsOptions = {
  origin: ['http://localhost:3000'], // อนุญาตเฉพาะ frontend ของคุณ
  credentials: true, // ถ้าใช้ cookies/session (แม้ตอนนี้ใช้ token ก็ไม่เป็นไร)
  optionsSuccessStatus: 200 // สำหรับ IE11 และบางเบราว์เซอร์เก่า
};

app.use(cors(corsOptions)); // 👈 ใช้ corsOptions แทน cors() ธรรมดา
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/checkInOut', checkInOutRoutes);
app.use('/api', cleaningRoutes);
app.use('/api', repairRoutes);
app.use('/api/guest', guestRoutes);
app.use('/api', guestRoutes); // สำหรับ /api/rooms/by-number

// ✅ เพิ่ม route ทดสอบการเชื่อมต่อ (optional แต่ช่วย debug ได้มาก)
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend is running ✅' });
});

// ตรวจสอบการเชื่อมต่อฐานข้อมูล
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection FAILED:', err.message);
    process.exit(1);
  } else {
    console.log('✅ Database connected successfully!');
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🌍 Frontend should connect from: http://localhost:3000`);
});