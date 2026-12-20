const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { checkDbConnection } = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Configure CORS (same-origin on Vercel works even without extra origins)
const rawOrigins = process.env.CORS_ORIGIN || "*";
const corsOptions =
  rawOrigins === "*"
    ? { origin: true }
    : {
        origin: rawOrigins
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

// Health endpoint verifies live MySQL connectivity
app.get("/api/health", async (req, res) => {
  const dbStatus = await checkDbConnection();
  return res.status(dbStatus.connected ? 200 : 503).json({
    status: dbStatus.connected ? "ok" : "degraded",
    database: dbStatus.connected ? "connected" : "disconnected",
    ...(dbStatus.error ? { error: dbStatus.error, code: dbStatus.code } : {}),
    timestamp: new Date().toISOString(),
  });
});

// Root API welcome route
app.get("/api", (req, res) => {
  res.json({
    name: "Student Management System API",
    version: "1.0.0",
    endpoints: {
      health: "GET /api/health",
      stats: "GET /api/students/stats",
      export: "GET /api/students/export",
      list: "GET /api/students?search=&course=&status=&sort=&page=&limit=",
      single: "GET /api/students/:id",
      create: "POST /api/students",
      update: "PUT /api/students/:id",
      remove: "DELETE /api/students/:id",
    },
  });
});

// Student CRUD, search, filter, stats & CSV export routes
app.use("/api/students", studentRoutes);

// 404 & centralized MySQL-aware error handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
