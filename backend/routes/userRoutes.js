const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

// ===================== GET MY PROFILE (user) =====================
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, phone, address, skills, experience, resume_url, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching profile.' });
  }
});

// ===================== UPDATE MY PROFILE (user) =====================
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { name, phone, address, skills, experience, resume_url } = req.body;

    await db.query(
      `UPDATE users SET name = ?, phone = ?, address = ?, skills = ?, experience = ?, resume_url = ?
       WHERE id = ?`,
      [name, phone || null, address || null, skills || null, experience || null, resume_url || null, req.user.id]
    );

    const [updated] = await db.query(
      'SELECT id, name, email, phone, address, skills, experience, resume_url, role FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json({ message: 'Profile updated successfully.', user: updated[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating profile.' });
  }
});

// ===================== CHANGE PASSWORD =====================
router.put('/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Valid current and new password (min 6 chars) required.' });
    }

    const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isMatch) return res.status(401).json({ message: 'Current password is incorrect.' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);

    res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error changing password.' });
  }
});

// ===================== ADMIN: GET ALL APPLICANT USERS =====================
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, name, email, phone, address, skills, experience, resume_url, role, created_at
       FROM users WHERE role = 'user' ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching users.' });
  }
});

// ===================== ADMIN: GET SINGLE USER (with applications) =====================
router.get('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const [userRows] = await db.query(
      'SELECT id, name, email, phone, address, skills, experience, resume_url, role, created_at FROM users WHERE id = ?',
      [req.params.id]
    );
    if (userRows.length === 0) return res.status(404).json({ message: 'User not found.' });

    const [applications] = await db.query(
      `SELECT a.id, a.status, a.applied_at, j.title AS job_title
       FROM applications a JOIN jobs j ON a.job_id = j.id
       WHERE a.user_id = ? ORDER BY a.applied_at DESC`,
      [req.params.id]
    );

    res.json({ ...userRows[0], applications });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching user.' });
  }
});

// ===================== ADMIN: UPDATE A USER =====================
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, phone, address, skills, experience } = req.body;
    const [result] = await db.query(
      'UPDATE users SET name = ?, phone = ?, address = ?, skills = ?, experience = ? WHERE id = ? AND role = "user"',
      [name, phone || null, address || null, skills || null, experience || null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'User updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating user.' });
  }
});

// ===================== ADMIN: DELETE A USER =====================
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM users WHERE id = ? AND role = "user"', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting user.' });
  }
});

module.exports = router;
