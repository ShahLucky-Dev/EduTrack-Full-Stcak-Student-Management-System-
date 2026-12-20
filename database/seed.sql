-- ========================================================
-- Student Management System — Sample Seed Data
-- Run after schema.sql
-- ========================================================

USE student_management;

INSERT IGNORE INTO students
  (roll_number, name, email, phone, course, semester, gender, status, city, enrollment_date)
VALUES
  ('CS2024001', 'Aarav Sharma', 'aarav.sharma@college.edu', '9876543210', 'B.Tech Computer Science', 4, 'Male', 'Active', 'Jaipur', '2024-07-15'),
  ('DS2024002', 'Priya Patel', 'priya.patel@college.edu', '9823456789', 'Data Science & AI', 4, 'Female', 'Active', 'Ahmedabad', '2024-07-16'),
  ('FS2024003', 'Rohan Verma', 'rohan.verma@college.edu', '9765432108', 'Full Stack Web Dev', 2, 'Male', 'Active', 'Lucknow', '2025-01-10'),
  ('CC2023004', 'Ananya Iyer', 'ananya.iyer@college.edu', '9898765432', 'Cloud Computing', 6, 'Female', 'Active', 'Chennai', '2023-07-18'),
  ('BC2022005', 'Kabir Mehta', 'kabir.mehta@college.edu', '9811223344', 'BCA', 6, 'Male', 'Graduated', 'Mumbai', '2022-07-12'),
  ('CS2024006', 'Sneha Reddy', 'sneha.reddy@college.edu', '9900112233', 'B.Tech Computer Science', 2, 'Female', 'Active', 'Hyderabad', '2025-01-14'),
  ('MC2023007', 'Vikram Joshi', 'vikram.joshi@college.edu', '9789012345', 'MCA', 4, 'Male', 'Active', 'Pune', '2023-08-01'),
  ('CY2024008', 'Meera Nair', 'meera.nair@college.edu', '9845098450', 'Cyber Security', 4, 'Female', 'Inactive', 'Kochi', '2024-07-20'),
  ('DS2022009', 'Arjun Singh', 'arjun.singh@college.edu', '9955443322', 'Data Science & AI', 6, 'Male', 'Graduated', 'Delhi', '2022-07-11'),
  ('FS2024010', 'Ishita Gupta', 'ishita.gupta@college.edu', '9830123456', 'Full Stack Web Dev', 2, 'Female', 'Active', 'Kolkata', '2025-01-12'),
  ('BC2023011', 'Devansh Kulkarni', 'devansh.k@college.edu', '9723456701', 'BCA', 4, 'Male', 'Active', 'Nagpur', '2023-07-25'),
  ('CS2023012', 'Neha Deshmukh', 'neha.deshmukh@college.edu', '9867543219', 'B.Tech Computer Science', 6, 'Female', 'Graduated', 'Indore', '2022-07-19');
