const mysql = require("mysql2/promise");
require("dotenv").config();

let pool = null;

/**
 * Build SSL configuration for cloud MySQL providers (Aiven, TiDB Cloud, Railway, etc.).
 */
function buildSslConfig() {
  if (String(process.env.DB_SSL).toLowerCase() !== "true") {
    return undefined;
  }

  return {
    rejectUnauthorized:
      String(process.env.DB_SSL_REJECT_UNAUTHORIZED).toLowerCase() === "true",
  };
}

/**
 * Parse connection options from DATABASE_URL or individual DB_* environment variables.
 */
function buildPoolConfig() {
  const ssl = buildSslConfig();
  const baseConfig = {
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_POOL_LIMIT) || 5,
    connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT) || 5000,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    ...(ssl ? { ssl } : {}),
  };

  if (process.env.DATABASE_URL) {
    const parsed = new URL(process.env.DATABASE_URL);
    const isLocalHost =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    const allowPublicKey =
      String(process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL).toLowerCase() === "true" ||
      (!ssl && isLocalHost);
    return {
      ...baseConfig,
      host: parsed.hostname,
      port: Number(parsed.port) || 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, ""),
      ...(allowPublicKey ? { allowPublicKeyRetrieval: true } : {}),
    };
  }

  const host = process.env.DB_HOST || "localhost";
  const isLocalHost = host === "localhost" || host === "127.0.0.1";
  const allowPublicKey =
    String(process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL).toLowerCase() === "true" ||
    (!ssl && isLocalHost);

  return {
    ...baseConfig,
    host,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "student_management",
    ...(allowPublicKey ? { allowPublicKeyRetrieval: true } : {}),
  };
}

/**
 * Returns a singleton MySQL connection pool.
 * Reusing the pool across Vercel serverless warm invocations avoids exhausting DB connections.
 */
function getPool() {
  if (!pool) {
    pool = mysql.createPool(buildPoolConfig());
  }
  return pool;
}

/**
 * Executes a lightweight health query against MySQL and returns structured diagnostics.
 */
async function checkDbConnection() {
  try {
    const db = getPool();
    await db.query("SELECT 1");
    return { connected: true, error: null };
  } catch (err) {
    return {
      connected: false,
      code: err.code || "DB_ERROR",
      error: err.message || "Unable to connect to MySQL database.",
    };
  }
}

module.exports = {
  getPool,
  checkDbConnection,
  buildPoolConfig,
};
