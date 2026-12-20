const ALLOWED_SORT_MAP = {
  newest: "id DESC",
  oldest: "id ASC",
  name_asc: "name ASC",
  name_desc: "name DESC",
  roll_asc: "roll_number ASC",
  semester_desc: "semester DESC, name ASC",
  enrollment_desc: "enrollment_date DESC, id DESC",
};

/**
 * Safely maps a query parameter to a whitelisted SQL ORDER BY clause.
 */
function getOrderByClause(sortKey) {
  return ALLOWED_SORT_MAP[sortKey] || ALLOWED_SORT_MAP.newest;
}

/**
 * Builds parameterized WHERE conditions for student search and filters.
 */
function buildStudentFilters({ search = "", course = "", status = "" }) {
  const conditions = [];
  const params = [];

  const trimmedSearch = String(search || "").trim();
  if (trimmedSearch) {
    const pattern = `%${trimmedSearch}%`;
    conditions.push(
      "(name LIKE ? OR email LIKE ? OR roll_number LIKE ? OR course LIKE ? OR phone LIKE ? OR city LIKE ?)"
    );
    params.push(pattern, pattern, pattern, pattern, pattern, pattern);
  }

  const trimmedCourse = String(course || "").trim();
  if (trimmedCourse && trimmedCourse !== "All") {
    conditions.push("course = ?");
    params.push(trimmedCourse);
  }

  const trimmedStatus = String(status || "").trim();
  if (
    trimmedStatus &&
    trimmedStatus !== "All" &&
    ["Active", "Inactive", "Graduated"].includes(trimmedStatus)
  ) {
    conditions.push("status = ?");
    params.push(trimmedStatus);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return { whereClause, params };
}

/**
 * Escapes a single CSV field and neutralizes spreadsheet formula injection.
 */
function escapeCsvCell(value) {
  const str = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Converts an array of student rows into RFC 4180 CSV content.
 */
function studentsToCsv(rows) {
  const headers = [
    "ID",
    "Roll Number",
    "Name",
    "Email",
    "Phone",
    "Course",
    "Semester",
    "Gender",
    "Status",
    "City",
    "Enrollment Date",
  ];

  const lines = [headers.map(escapeCsvCell).join(",")];

  for (const row of rows) {
    const dateValue =
      row.enrollment_date instanceof Date
        ? row.enrollment_date.toISOString().slice(0, 10)
        : String(row.enrollment_date || "").slice(0, 10);

    lines.push(
      [
        row.id,
        row.roll_number,
        row.name,
        row.email,
        row.phone,
        row.course,
        row.semester,
        row.gender,
        row.status,
        row.city || "",
        dateValue,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  return lines.join("\r\n");
}

module.exports = {
  ALLOWED_SORT_MAP,
  getOrderByClause,
  buildStudentFilters,
  escapeCsvCell,
  studentsToCsv,
};
