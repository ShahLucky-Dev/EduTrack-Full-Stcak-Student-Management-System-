/**
 * Database initialization & seeding script.
 * Usage: npm run db:init
 * Creates the database (when allowed), the `students` table, and inserts sample records.
 */
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config();

async function initDatabase() {
  const useUrl = Boolean(process.env.DATABASE_URL);
  const sslEnabled = String(process.env.DB_SSL).toLowerCase() === "true";
  const ssl = sslEnabled
    ? {
        rejectUnauthorized:
          String(process.env.DB_SSL_REJECT_UNAUTHORIZED).toLowerCase() === "true",
      }
    : undefined;

  let config;
  if (useUrl) {
    const parsed = new URL(process.env.DATABASE_URL);
    const isLocalHost =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    const allowPublicKey =
      String(process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL).toLowerCase() === "true" ||
      (!ssl && isLocalHost);
    config = {
      host: parsed.hostname,
      port: Number(parsed.port) || 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, ""),
      multipleStatements: true,
      ...(allowPublicKey ? { allowPublicKeyRetrieval: true } : {}),
      ...(ssl ? { ssl } : {}),
    };
  } else {
    const host = process.env.DB_HOST || "localhost";
    const isLocalHost = host === "localhost" || host === "127.0.0.1";
    const allowPublicKey =
      String(process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL).toLowerCase() === "true" ||
      (!ssl && isLocalHost);
    config = {
      host,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      multipleStatements: true,
      ...(allowPublicKey ? { allowPublicKeyRetrieval: true } : {}),
      ...(ssl ? { ssl } : {}),
    };
  }

  let connection;
  try {
    console.log(`Connecting to MySQL at ${config.host}:${config.port}...`);
    connection = await mysql.createConnection(config);

    const dbName = useUrl
      ? config.database
      : process.env.DB_NAME || "student_management";

    if (!useUrl) {
      await connection.query(
        `CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, "")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await connection.query(`USE \`${dbName.replace(/`/g, "")}\``);
    }

    const schemaSql = fs.readFileSync(
      path.join(__dirname, "../../database/schema.sql"),
      "utf8"
    );
    const seedSql = fs.readFileSync(
      path.join(__dirname, "../../database/seed.sql"),
      "utf8"
    );

    // Execute table creation directly against the selected database
    const tableSql = schemaSql
      .replace(/CREATE DATABASE[\s\S]*?;/gi, "")
      .replace(/USE\s+[\s\S]*?;/gi, "")
      .trim();

    const insertSql = seedSql.replace(/USE\s+[\s\S]*?;/gi, "").trim();

    await connection.query(tableSql);
    await connection.query(insertSql);

    const [rows] = await connection.query("SELECT COUNT(*) AS total FROM students");
    console.log(`Database "${dbName}" is ready. Total students in table: ${rows[0].total}`);
  } catch (err) {
    console.error("Database initialization failed:", err.message);
    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
