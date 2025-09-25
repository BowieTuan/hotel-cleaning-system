// config/db.js
require('dotenv').config(); // 👈 บรรทัดแรกเสมอ!
const { Pool } = require('pg');

// สร้าง Connection Pool
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mydatabase',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// ทดสอบการเชื่อมต่อ (optional)
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection FAILED:', err.message);
  } else {
    console.log('✅ Connected to PostgreSQL database successfully!');
    console.log('   → Database:', process.env.DB_NAME);
  }
});

module.exports = pool;