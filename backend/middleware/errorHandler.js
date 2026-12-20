/**
 * Catch-all middleware for unknown API routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized error handler with clear, safe messages for common MySQL errors.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  console.error(`[API Error] ${req.method} ${req.originalUrl}:`, err.code || "", err.message);

  if (err.code === "ER_DUP_ENTRY") {
    const isRoll = /roll_number/i.test(err.sqlMessage || err.message || "");
    const field = isRoll ? "roll_number" : "email";
    const msg = isRoll
      ? "A student with this roll number already exists."
      : "A student with this email address already exists.";
    return res.status(409).json({ message: msg, errors: { [field]: msg } });
  }

  if (err.code === "ECONNREFUSED" || err.code === "ENOTFOUND" || err.code === "ETIMEDOUT") {
    return res.status(503).json({
      message: "Database connection failed. Please check that MySQL is running and credentials are configured.",
      code: err.code,
    });
  }

  if (err.code === "ER_ACCESS_DENIED_ERROR") {
    return res.status(503).json({
      message: "MySQL access denied. Please verify DB_USER and DB_PASSWORD in your environment variables.",
      code: err.code,
    });
  }

  if (err.code === "ER_BAD_DB_ERROR" || err.code === "ER_NO_SUCH_TABLE") {
    return res.status(503).json({
      message: "Database or students table not found. Run database/schema.sql or npm run db:init.",
      code: err.code,
    });
  }

  return res.status(err.status || 500).json({
    message: err.status && err.status < 500 ? err.message : "Internal server error.",
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
