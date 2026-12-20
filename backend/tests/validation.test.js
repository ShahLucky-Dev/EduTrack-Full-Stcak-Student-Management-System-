const test = require("node:test");
const assert = require("node:assert/strict");
const { parseAndValidateStudent } = require("../middleware/validateStudent");
const {
  getOrderByClause,
  buildStudentFilters,
  escapeCsvCell,
  studentsToCsv,
} = require("../utils/queryHelpers");

test("parseAndValidateStudent accepts a valid student record and normalizes fields", () => {
  const result = parseAndValidateStudent({
    roll_number: " cs2025001 ",
    name: "  Riya Sharma  ",
    email: " RIYA.SHARMA@COLLEGE.EDU ",
    phone: "+91 9876543210",
    course: "B.Tech Computer Science",
    semester: "3",
    gender: "Female",
    status: "Active",
    city: "Jaipur",
    enrollment_date: "2025-07-10",
  });

  assert.equal(result.isValid, true);
  assert.equal(result.data.roll_number, "CS2025001");
  assert.equal(result.data.name, "Riya Sharma");
  assert.equal(result.data.email, "riya.sharma@college.edu");
  assert.equal(result.data.semester, 3);
});

test("parseAndValidateStudent flags invalid email, phone, semester, and missing roll number", () => {
  const result = parseAndValidateStudent({
    roll_number: "",
    name: "A",
    email: "bad-email",
    phone: "12345",
    course: "",
    semester: 12,
    gender: "Unknown",
    status: "Suspended",
    enrollment_date: "10-07-2025",
  });

  assert.equal(result.isValid, false);
  assert.ok(result.errors.roll_number);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.course);
  assert.ok(result.errors.semester);
  assert.ok(result.errors.gender);
  assert.ok(result.errors.status);
  assert.ok(result.errors.enrollment_date);
});

test("getOrderByClause whitelists valid sort keys and falls back on SQL injection attempts", () => {
  assert.equal(getOrderByClause("name_asc"), "name ASC");
  assert.equal(getOrderByClause("roll_asc"), "roll_number ASC");
  assert.equal(getOrderByClause("DROP TABLE students;--"), "id DESC");
});

test("buildStudentFilters constructs parameterized search and filter clauses", () => {
  const res = buildStudentFilters({
    search: "Aarav",
    course: "BCA",
    status: "Active",
  });

  assert.match(res.whereClause, /WHERE/);
  assert.match(res.whereClause, /course = \?/);
  assert.match(res.whereClause, /status = \?/);
  assert.equal(res.params.length, 8);
  assert.equal(res.params[0], "%Aarav%");
  assert.equal(res.params[6], "BCA");
  assert.equal(res.params[7], "Active");
});

test("escapeCsvCell neutralizes quotes and formula injection", () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(escapeCsvCell('John "Dev"'), `"John ""Dev"""`);
});

test("studentsToCsv generates header and formatted rows", () => {
  const csv = studentsToCsv([
    {
      id: 1,
      roll_number: "CS101",
      name: "Test Student",
      email: "test@example.com",
      phone: "9876543210",
      course: "BCA",
      semester: 2,
      gender: "Male",
      status: "Active",
      city: "Delhi",
      enrollment_date: "2025-01-15",
    },
  ]);

  const lines = csv.split("\r\n");
  assert.equal(lines.length, 2);
  assert.match(lines[0], /"Roll Number"/);
  assert.match(lines[1], /"CS101"/);
});
