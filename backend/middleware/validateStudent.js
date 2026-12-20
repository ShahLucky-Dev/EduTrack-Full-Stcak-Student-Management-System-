const VALID_GENDERS = ["Male", "Female", "Other"];
const VALID_STATUSES = ["Active", "Inactive", "Graduated"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s-]{10,15}$/;
const ROLL_REGEX = /^[A-Za-z0-9_-]{3,30}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates and sanitizes incoming student payloads.
 * Returns { errors, data } so it can be reused in both Express middleware and unit tests.
 */
function parseAndValidateStudent(body = {}) {
  const errors = {};

  const roll_number = String(body.roll_number || "").trim().toUpperCase();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const course = String(body.course || "").trim();
  const semester = Number(body.semester);
  const gender = String(body.gender || "Male").trim();
  const status = String(body.status || "Active").trim();
  const city = String(body.city || "").trim();
  const enrollment_date = String(
    body.enrollment_date || new Date().toISOString().slice(0, 10)
  ).trim();

  if (!roll_number) {
    errors.roll_number = "Roll number is required.";
  } else if (!ROLL_REGEX.test(roll_number)) {
    errors.roll_number = "Use 3-30 letters, numbers, hyphens, or underscores.";
  }

  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length < 2 || name.length > 100) {
    errors.name = "Name must be between 2 and 100 characters.";
  }

  if (!email) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(email) || email.length > 120) {
    errors.email = "Please enter a valid email address.";
  }

  const digitsOnly = phone.replace(/\D/g, "");
  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_REGEX.test(phone) || digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = "Enter a valid 10 to 15 digit phone number.";
  }

  if (!course) {
    errors.course = "Course is required.";
  } else if (course.length > 100) {
    errors.course = "Course name must be 100 characters or fewer.";
  }

  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    errors.semester = "Semester must be a whole number between 1 and 8.";
  }

  if (!VALID_GENDERS.includes(gender)) {
    errors.gender = "Gender must be Male, Female, or Other.";
  }

  if (!VALID_STATUSES.includes(status)) {
    errors.status = "Status must be Active, Inactive, or Graduated.";
  }

  if (city.length > 80) {
    errors.city = "City must be 80 characters or fewer.";
  }

  if (!DATE_REGEX.test(enrollment_date)) {
    errors.enrollment_date = "Use YYYY-MM-DD date format.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      roll_number,
      name,
      email,
      phone,
      course,
      semester,
      gender,
      status,
      city,
      enrollment_date,
    },
  };
}

/**
 * Express middleware validating student request bodies.
 */
function validateStudentMiddleware(req, res, next) {
  const { isValid, errors, data } = parseAndValidateStudent(req.body);
  if (!isValid) {
    return res.status(400).json({
      message: "Please fix the highlighted validation errors.",
      errors,
    });
  }
  req.validatedStudent = data;
  return next();
}

/**
 * Express middleware ensuring :id route parameter is a positive integer.
 */
function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid student ID." });
  }
  req.studentId = id;
  return next();
}

module.exports = {
  VALID_GENDERS,
  VALID_STATUSES,
  parseAndValidateStudent,
  validateStudentMiddleware,
  validateIdParam,
};
