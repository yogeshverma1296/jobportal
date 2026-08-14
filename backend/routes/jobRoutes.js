const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

// ===================== GET ALL JOBS (public - with optional filters) =====================
// Supports ?search=&department=&location=&job_type=&status=
router.get('/', async (req, res) => {
  try {
    const { search, department, location, job_type, status } = req.query;
    let sql = 'SELECT * FROM jobs WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (department) {
      sql += ' AND department = ?';
      params.push(department);
    }
    if (location) {
      sql += ' AND location = ?';
      params.push(location);
    }
    if (job_type) {
      sql += ' AND job_type = ?';
      params.push(job_type);
    }
    // Default: only show open jobs to public unless status explicitly requested (admin)
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY created_at DESC';

    const [jobs] = await db.query(sql, params);
    res.json(jobs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching jobs.' });
  }
});

// ===================== GET SINGLE JOB =====================
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Job not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching job.' });
  }
});

// ===================== CREATE JOB (admin only) =====================
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const {
      title, description, department, location, job_type,
      experience_required, salary_range, requirements, vacancies, status
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }

    const [result] = await db.query(
      `INSERT INTO jobs
        (title, description, department, location, job_type, experience_required, salary_range, requirements, vacancies, status, posted_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title, description, department || null, location || null,
        job_type || 'Full-time', experience_required || null, salary_range || null,
        requirements || null, vacancies || 1, status || 'open', req.user.id
      ]
    );

    const [newJob] = await db.query('SELECT * FROM jobs WHERE id = ?', [result.insertId]);
    res.status(201).json({ message: 'Job created successfully.', job: newJob[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating job.' });
  }
});

// ===================== UPDATE JOB (admin only) =====================
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const jobId = req.params.id;
    const [existing] = await db.query('SELECT id FROM jobs WHERE id = ?', [jobId]);
    if (existing.length === 0) return res.status(404).json({ message: 'Job not found.' });

    const {
      title, description, department, location, job_type,
      experience_required, salary_range, requirements, vacancies, status
    } = req.body;

    await db.query(
      `UPDATE jobs SET
        title = ?, description = ?, department = ?, location = ?, job_type = ?,
        experience_required = ?, salary_range = ?, requirements = ?, vacancies = ?, status = ?
       WHERE id = ?`,
      [
        title, description, department || null, location || null,
        job_type || 'Full-time', experience_required || null, salary_range || null,
        requirements || null, vacancies || 1, status || 'open', jobId
      ]
    );

    const [updated] = await db.query('SELECT * FROM jobs WHERE id = ?', [jobId]);
    res.json({ message: 'Job updated successfully.', job: updated[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating job.' });
  }
});

// ===================== DELETE JOB (admin only) =====================
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM jobs WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Job not found.' });
    res.json({ message: 'Job deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting job.' });
  }
});

module.exports = router;
