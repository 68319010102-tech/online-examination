require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const pool = require('./config/db');

const authRoutes = require('./routes/auth.routes');
const examRoutes = require('./routes/exam.routes');
const userRoutes = require('./routes/user.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));
app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/users', userRoutes);

async function seedDefaultUsers() {
  try {
    const hash = await bcrypt.hash('123456', 10);
    const defaults = [
      ['superadmin', hash, 'ผู้ดูแลระบบสูงสุด', 'superadmin@example.com', 'SuperAdmin'],
      ['admin', hash, 'ผู้ดูแลระบบ', 'admin@example.com', 'Admin'],
      ['staff01', hash, 'เจ้าหน้าที่ออกข้อสอบ', 'staff@example.com', 'staff'],
      ['customer01', hash, 'ผู้เข้าสอบ ทดสอบ', 'customer@example.com', 'customer'],
    ];
    for (const u of defaults) {
      await pool.query(
        'INSERT IGNORE INTO users (username, password_hash, full_name, email, role) VALUES (?, ?, ?, ?, ?)',
        u
      );
    }
    console.log('Seeded default users (password: 123456)');
  } catch (err) {
    console.error('Seed error:', err.message);
  }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', async () => {
  await seedDefaultUsers();
  console.log(`Online Exam Backend running on port ${PORT}`);
});