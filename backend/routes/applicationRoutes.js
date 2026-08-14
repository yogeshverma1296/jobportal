const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

// ===================== APPLY FOR A JOB (user) =====================
router.post('/', verifyToken, async (req, res) => {
  try {
    const { job_id, cover_letter } = req.body;
    if (!job_id) return res.status(400).json({ message: 'job_id is required.' });

    const [job] = await db.query('SELECT * FROM jobs WHERE id = ?', [job_id]);
    if (job.length === 0) return res.status(404).json({ message: 'Job not found.' });
    if (job[0].status !== 'open') {
      return res.status(400).json({ message: 'This job is no longer accepting applications.' });
    }

    const [existing] = await db.query(
      'SELECT id FROM applications WHERE job_id = ? AND user_id = ?',
      [job_id, req.user.id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'You have already applied for this job.' });
    }

    const [result] = await db.query(
      'INSERT INTO applications (job_id, user_id, cover_letter) VALUES (?, ?, ?)',
      [job_id, req.user.id, cover_letter || null]
    );

    res.status(201).json({ message: 'Application submitted successfully.', applicationId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error submitting application.' });
  }
});

// ===================== MY APPLICATIONS (user) =====================
router.get('/my', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.id, a.status, a.cover_letter, a.applied_at,
              j.id AS job_id, j.title, j.department, j.location, j.job_type, j.status AS job_status
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE a.user_id = ?
       ORDER BY a.applied_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching your applications.' });
  }
});

// ===================== WITHDRAW APPLICATION (user) =====================
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM applications WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Application not found.' });

    // Users may only delete their own application; admins may delete any
    if (req.user.role !== 'admin' && rows[0].user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    await db.query('DELETE FROM applications WHERE id = ?', [req.params.id]);
    res.json({ message: 'Application withdrawn successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error withdrawing application.' });
  }
});

// ===================== ALL APPLICATIONS (admin only) =====================
// Supports ?job_id=&status=
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { job_id, status } = req.query;
    let sql = `
      SELECT a.id, a.status, a.cover_letter, a.applied_at,
             u.id AS user_id, u.name AS applicant_name, u.email AS applicant_email,
             u.phone, u.skills, u.experience, u.resume_url,
             j.id AS job_id, j.title AS job_title
      FROM applications a
      JOIN users u ON a.user_id = u.id
      JOIN jobs j ON a.job_id = j.id
      WHERE 1=1`;
    const params = [];

    if (job_id) {
      sql += ' AND a.job_id = ?';
      params.push(job_id);
    }
    if (status) {
      sql += ' AND a.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY a.applied_at DESC';

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching applications.' });
  }
});

// ===================== UPDATE APPLICATION STATUS (admin only) =====================
router.put('/:id/status', verifyToken, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Shortlisted', 'Interview', 'Rejected', 'Selected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const [result] = await db.query(
      'UPDATE applications SET status = ? WHERE id = ?',
      [status, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Application not found.' });

    res.json({ message: 'Application status updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating application status.' });
  }
});

module.exports = router;
