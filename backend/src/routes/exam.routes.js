const express = require('express');
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const isManager = ['SuperAdmin', 'Admin', 'staff'].includes(req.user.role);
    const sql = isManager
      ? 'SELECT e.*, (SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.id) AS question_count FROM exams e ORDER BY e.id DESC'
      : 'SELECT e.*, (SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.id) AS question_count FROM exams e WHERE e.is_published = 1 ORDER BY e.id DESC';
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticateToken, authorizeRoles('SuperAdmin', 'Admin', 'staff'), async (req, res) => {
  try {
    const { title, description, duration_minutes, pass_score, is_published } = req.body;
    const [result] = await pool.query(
      'INSERT INTO exams (title, description, duration_minutes, pass_score, is_published, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description || '', duration_minutes || 30, pass_score || 60, is_published ? 1 : 0, req.user.id]
    );
    res.status(201).json({ id: result.insertId, message: 'สร้างชุดข้อสอบสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// [เพิ่มใหม่] API สำหรับเพิ่มคำถามในชุดข้อสอบ
router.post('/:id/questions', authenticateToken, authorizeRoles('SuperAdmin', 'Admin', 'staff'), async (req, res) => {
  try {
    const examId = req.params.id;
    const { question_text, option_a, option_b, option_c, option_d, correct_option, score } = req.body;
    const [result] = await pool.query(
      'INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_option, score) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [examId, question_text, option_a, option_b, option_c, option_d, correct_option, score || 1]
    );
    res.status(201).json({ id: result.insertId, message: 'เพิ่มคำถามสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id/questions', authenticateToken, async (req, res) => {
  try {
    const examId = req.params.id;
    const [examRows] = await pool.query('SELECT * FROM exams WHERE id = ?', [examId]);
    if (examRows.length === 0) return res.status(404).json({ message: 'ไม่พบชุดข้อสอบ' });

    const isManager = ['SuperAdmin', 'Admin', 'staff'].includes(req.user.role);
    const fields = isManager
      ? 'id, question_text, option_a, option_b, option_c, option_d, correct_option, score'
      : 'id, question_text, option_a, option_b, option_c, option_d, score';

    const [questions] = await pool.query(`SELECT ${fields} FROM questions WHERE exam_id = ? ORDER BY id ASC`, [examId]);
    res.json({ exam: examRows[0], questions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/submit', authenticateToken, async (req, res) => {
  try {
    const examId = req.params.id;
    const { answers } = req.body;
    const [examRows] = await pool.query('SELECT * FROM exams WHERE id = ?', [examId]);
    if (examRows.length === 0) return res.status(404).json({ message: 'ไม่พบชุดข้อสอบ' });
    const exam = examRows[0];

    const [questions] = await pool.query('SELECT id, correct_option, score FROM questions WHERE exam_id = ?', [examId]);
    let totalScore = 0;
    let scoreObtained = 0;
    for (const q of questions) {
      totalScore += q.score;
      if (answers && answers[q.id] === q.correct_option) {
        scoreObtained += q.score;
      }
    }
    const percentage = totalScore > 0 ? Number(((scoreObtained / totalScore) * 100).toFixed(2)) : 0;
    const passed = percentage >= exam.pass_score ? 1 : 0;

    await pool.query(
      'INSERT INTO exam_attempts (exam_id, user_id, score_obtained, total_score, percentage, passed) VALUES (?, ?, ?, ?, ?, ?)',
      [examId, req.user.id, scoreObtained, totalScore, percentage, passed]
    );

    res.json({ score_obtained: scoreObtained, total_score: totalScore, percentage, passed: Boolean(passed) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/history/me', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, e.title AS exam_title
       FROM exam_attempts a
       JOIN exams e ON a.exam_id = e.id
       WHERE a.user_id = ?
       ORDER BY a.submitted_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// [เพิ่มใหม่] API สำหรับดูคะแนนผู้เข้าสอบทั้งหมด (เฉพาะ Admin / SuperAdmin / staff)
router.get('/history/all', authenticateToken, authorizeRoles('SuperAdmin', 'Admin', 'staff'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, e.title AS exam_title, u.username, u.full_name
       FROM exam_attempts a
       JOIN exams e ON a.exam_id = e.id
       JOIN users u ON a.user_id = u.id
       ORDER BY a.submitted_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
