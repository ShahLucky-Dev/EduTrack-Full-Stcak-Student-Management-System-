-- ========================================================
-- Student Management System — Database Schema (MySQL 8+)
-- ========================================================

CREATE DATABASE IF NOT EXISTS student_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_number VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  course VARCHAR(100) NOT NULL,
  semester TINYINT UNSIGNED NOT NULL DEFAULT 1,
  gender ENUM('Male', 'Female', 'Other') NOT NULL DEFAULT 'Male',
  status ENUM('Active', 'Inactive', 'Graduated') NOT NULL DEFAULT 'Active',
  city VARCHAR(80) DEFAULT '',
  enrollment_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_students_course (course),
  INDEX idx_students_status (status),
  INDEX idx_students_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
