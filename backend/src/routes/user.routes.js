const express = require('express');
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, full_name, email, role, is_active, created_at FROM users ORDER BY id ASC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/role', authenticateToken, authorizeRoles('SuperAdmin'), async (req, res) => {
  try {
    const { role } = req.body;
    if (!['SuperAdmin', 'Admin', 'staff', 'customer'].includes(role)) {
      return res.status(400).json({ message: 'ระดับสิทธิ์ไม่ถูกต้อง' });
    }
    await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ message: 'อัปเดตสิทธิ์สำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;