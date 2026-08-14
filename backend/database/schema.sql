-- ============================================
-- Job Portal Database Schema
-- Import this file via phpMyAdmin (XAMPP) or:
--   mysql -u root -p < schema.sql
-- ============================================

CREATE DATABASE IF NOT EXISTS job_portal;
USE job_portal;

-- ========== USERS TABLE ==========
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  address VARCHAR(255),
  skills TEXT,
  experience VARCHAR(100),
  resume_url VARCHAR(255),
  role ENUM('admin','user') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ========== JOBS TABLE ==========
CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  department VARCHAR(100),
  location VARCHAR(150),
  job_type ENUM('Full-time','Part-time','Internship','Contract','Remote') DEFAULT 'Full-time',
  experience_required VARCHAR(100),
  salary_range VARCHAR(100),
  requirements TEXT,
  vacancies INT DEFAULT 1,
  status ENUM('open','closed') DEFAULT 'open',
  posted_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ========== APPLICATIONS TABLE ==========
CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  user_id INT NOT NULL,
  cover_letter TEXT,
  status ENUM('Pending','Shortlisted','Interview','Rejected','Selected') DEFAULT 'Pending',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_application (job_id, user_id)
);

-- ========== DEFAULT ADMIN ACCOUNT ==========
-- Email: admin@jobportal.com | Password: Admin@123
-- NOTE: Run `node seedAdmin.js` (included in backend) to create this
-- account with a correctly generated bcrypt hash instead of relying on
-- the placeholder INSERT below, since hashes are not portable across
-- bcrypt versions/rounds.

-- Sample jobs (safe to import, no password hashes involved)
INSERT INTO jobs (title, description, department, location, job_type, experience_required, salary_range, requirements, vacancies, posted_by)
VALUES
('Frontend Developer', 'Build and maintain responsive web interfaces using React.', 'Engineering', 'Bengaluru', 'Full-time', '1-3 years', '6-10 LPA', 'React, JavaScript, HTML, CSS, Git', 2, NULL),
('Backend Developer', 'Design REST APIs and manage databases using Node.js and MySQL.', 'Engineering', 'Remote', 'Full-time', '2-4 years', '8-14 LPA', 'Node.js, Express, MySQL, REST APIs', 3, NULL),
('HR Executive', 'Manage recruitment lifecycle and employee relations.', 'Human Resources', 'Mumbai', 'Full-time', '0-2 years', '3-5 LPA', 'Communication skills, MS Office', 1, NULL);
