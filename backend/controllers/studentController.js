const { getPool } = require("../config/db");
const {
  buildStudentFilters,
  getOrderByClause,
  studentsToCsv,
} = require("../utils/queryHelpers");

const STUDENT_COLUMNS = `
  id,
  roll_number,
  name,
  email,
  phone,
  course,
  semester,
  gender,
  status,
  city,
  DATE_FORMAT(enrollment_date, '%Y-%m-%d') AS enrollment_date,
  created_at,
  updated_at
`;

/**
 * GET /api/students
 * Supports search, course/status filtering, whitelisted sorting, and pagination.
 */
async function getStudents(req, res, next) {
  try {
    const db = getPool();
    const {
      search = "",
      course = "",
      status = "",
      sort = "newest",
      page = "1",
      limit = "8",
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 8));
    const offset = (currentPage - 1) * pageSize;

    const { whereClause, params } = buildStudentFilters({ search, course, status });
    const orderBy = getOrderByClause(sort);

    const [countRows] = await db.query(
      `SELECT COUNT(*) AS total FROM students ${whereClause}`,
      params
    );
    const total = Number(countRows[0].total) || 0;

    const [rows] = await db.query(
      `SELECT ${STUDENT_COLUMNS}
       FROM students
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    return res.json({
      data: rows,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/students/stats
 * Returns aggregated dashboard metrics, course breakdown, and recent enrollments.
 */
async function getStudentStats(req, res, next) {
  try {
    const db = getPool();

    const [summaryRows] = await db.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) AS inactive,
        SUM(CASE WHEN status = 'Graduated' THEN 1 ELSE 0 END) AS graduated,
        COUNT(DISTINCT course) AS totalCourses
      FROM students
    `);

    const [courseRows] = await db.query(`
      SELECT course, COUNT(*) AS count
      FROM students
      GROUP BY course
      ORDER BY count DESC, course ASC
    `);

    const [recentRows] = await db.query(`
      SELECT ${STUDENT_COLUMNS}
      FROM students
      ORDER BY enrollment_date DESC, id DESC
      LIMIT 5
    `);

    const [courseListRows] = await db.query(`
      SELECT DISTINCT course
      FROM students
      ORDER BY course ASC
    `);

    const summary = summaryRows[0];
    return res.json({
      summary: {
        total: Number(summary.total) || 0,
        active: Number(summary.active) || 0,
        inactive: Number(summary.inactive) || 0,
        graduated: Number(summary.graduated) || 0,
        totalCourses: Number(summary.totalCourses) || 0,
      },
      courseDistribution: courseRows.map((row) => ({
        course: row.course,
        count: Number(row.count),
      })),
      availableCourses: courseListRows.map((row) => row.course),
      recentStudents: recentRows,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/students/export
 * Downloads filtered or all student records as a CSV file.
 */
async function exportStudentsCsv(req, res, next) {
  try {
    const db = getPool();
    const { search = "", course = "", status = "", sort = "newest" } = req.query;
    const { whereClause, params } = buildStudentFilters({ search, course, status });
    const orderBy = getOrderByClause(sort);

    const [rows] = await db.query(
      `SELECT ${STUDENT_COLUMNS}
       FROM students
       ${whereClause}
       ORDER BY ${orderBy}`,
      params
    );

    const csv = studentsToCsv(rows);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="students-${new Date().toISOString().slice(0, 10)}.csv"`
    );
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/students/:id
 */
async function getStudentById(req, res, next) {
  try {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT ${STUDENT_COLUMNS} FROM students WHERE id = ?`,
      [req.studentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Student not found." });
    }

    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/students
 */
async function createStudent(req, res, next) {
  try {
    const db = getPool();
    const s = req.validatedStudent;

    const [result] = await db.query(
      `INSERT INTO students
        (roll_number, name, email, phone, course, semester, gender, status, city, enrollment_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        s.roll_number,
        s.name,
        s.email,
        s.phone,
        s.course,
        s.semester,
        s.gender,
        s.status,
        s.city,
        s.enrollment_date,
      ]
    );

    const [rows] = await db.query(
      `SELECT ${STUDENT_COLUMNS} FROM students WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      message: "Student created successfully.",
      data: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/students/:id
 */
async function updateStudent(req, res, next) {
  try {
    const db = getPool();
    const s = req.validatedStudent;

    const [result] = await db.query(
      `UPDATE students
       SET roll_number = ?, name = ?, email = ?, phone = ?, course = ?,
           semester = ?, gender = ?, status = ?, city = ?, enrollment_date = ?
       WHERE id = ?`,
      [
        s.roll_number,
        s.name,
        s.email,
        s.phone,
        s.course,
        s.semester,
        s.gender,
        s.status,
        s.city,
        s.enrollment_date,
        req.studentId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Student not found." });
    }

    const [rows] = await db.query(
      `SELECT ${STUDENT_COLUMNS} FROM students WHERE id = ?`,
      [req.studentId]
    );

    return res.json({
      message: "Student updated successfully.",
      data: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/students/:id
 */
async function deleteStudent(req, res, next) {
  try {
    const db = getPool();
    const [result] = await db.query("DELETE FROM students WHERE id = ?", [
      req.studentId,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Student not found." });
    }

    return res.json({ message: "Student deleted successfully." });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getStudents,
  getStudentStats,
  exportStudentsCsv,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
