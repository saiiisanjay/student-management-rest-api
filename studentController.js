const { pool } = require('../config/db');

const columns = `id, first_name, last_name, email, phone, date_of_birth,
  gender, course, enrollment_date, status, created_at, updated_at`;

function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function createStudent(req, res, next) {
  try {
    const student = req.validatedBody;
    const [result] = await pool.execute(
      `INSERT INTO students
       (first_name, last_name, email, phone, date_of_birth, gender, course, enrollment_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        student.first_name, student.last_name, student.email,
        student.phone ?? null, student.date_of_birth ?? null, student.gender ?? null,
        student.course, student.enrollment_date, student.status
      ]
    );
    const [rows] = await pool.execute(`SELECT ${columns} FROM students WHERE id = ?`, [result.insertId]);
    res.status(201).json({ success: true, message: 'Student created successfully.', data: rows[0] });
  } catch (error) { next(error); }
}

async function getStudents(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;
    const filters = [];
    const values = [];

    if (req.query.status) {
      if (!['active', 'inactive', 'graduated'].includes(req.query.status)) {
        return res.status(400).json({ success: false, message: 'status must be active, inactive, or graduated.' });
      }
      filters.push('status = ?'); values.push(req.query.status);
    }
    if (req.query.course) { filters.push('course LIKE ?'); values.push(`%${String(req.query.course).slice(0, 120)}%`); }
    if (req.query.search) {
      const term = `%${String(req.query.search).slice(0, 100)}%`;
      filters.push('(first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)');
      values.push(term, term, term);
    }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const [countRows] = await pool.execute(`SELECT COUNT(*) AS total FROM students ${where}`, values);
    const [rows] = await pool.execute(
      `SELECT ${columns} FROM students ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );
    const total = Number(countRows[0].total);
    res.json({
      success: true,
      data: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) { next(error); }
}

async function getStudentById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Student ID must be a positive integer.' });
    const [rows] = await pool.execute(`SELECT ${columns} FROM students WHERE id = ?`, [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Student not found.' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
}

async function updateStudent(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Student ID must be a positive integer.' });
    const student = req.validatedBody;
    const [result] = await pool.execute(
      `UPDATE students SET first_name=?, last_name=?, email=?, phone=?, date_of_birth=?,
       gender=?, course=?, enrollment_date=?, status=? WHERE id=?`,
      [
        student.first_name, student.last_name, student.email, student.phone ?? null,
        student.date_of_birth ?? null, student.gender ?? null, student.course,
        student.enrollment_date, student.status, id
      ]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Student not found.' });
    const [rows] = await pool.execute(`SELECT ${columns} FROM students WHERE id = ?`, [id]);
    res.json({ success: true, message: 'Student updated successfully.', data: rows[0] });
  } catch (error) { next(error); }
}

async function deleteStudent(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Student ID must be a positive integer.' });
    const [result] = await pool.execute('DELETE FROM students WHERE id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Student not found.' });
    res.json({ success: true, message: 'Student deleted successfully.' });
  } catch (error) { next(error); }
}

module.exports = { createStudent, getStudents, getStudentById, updateStudent, deleteStudent };
