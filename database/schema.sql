-- ============================================================
-- AI Resume Screening System - MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS resume_screening_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE resume_screening_db;

-- ------------------------------------------------------------
-- Admin users (JWT authenticated)
-- ------------------------------------------------------------
CREATE TABLE admin_users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name       VARCHAR(150)  NOT NULL,
    email           VARCHAR(150)  NOT NULL UNIQUE,
    password_hash   VARCHAR(255)  NOT NULL,
    role            VARCHAR(30)   NOT NULL DEFAULT 'ADMIN',
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Job descriptions
-- ------------------------------------------------------------
CREATE TABLE job_descriptions (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    title                 VARCHAR(200)  NOT NULL,
    company               VARCHAR(150),
    department            VARCHAR(150),
    location              VARCHAR(150),
    employment_type       VARCHAR(50),
    experience_required   VARCHAR(100),
    salary_range          VARCHAR(100),
    description           LONGTEXT      NOT NULL,
    responsibilities      LONGTEXT,
    required_skills       TEXT,
    status                VARCHAR(20)   NOT NULL DEFAULT 'PUBLISHED', -- DRAFT, PUBLISHED
    created_by            BIGINT,
    is_active             BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_jd_created_by FOREIGN KEY (created_by) REFERENCES admin_users(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Resumes (uploaded PDFs + extracted structured data)
-- ------------------------------------------------------------
CREATE TABLE resumes (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    original_file_name  VARCHAR(255)  NOT NULL,
    stored_file_path    VARCHAR(500)  NOT NULL,
    file_size_bytes     BIGINT,
    candidate_name      VARCHAR(150),
    email               VARCHAR(150),
    phone               VARCHAR(50),
    skills              TEXT,
    education           TEXT,
    experience          TEXT,
    raw_text            LONGTEXT,
    parsing_status      VARCHAR(30)   NOT NULL DEFAULT 'PENDING', -- PENDING, SUCCESS, FAILED
    uploaded_by         BIGINT,
    created_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_resume_uploaded_by FOREIGN KEY (uploaded_by) REFERENCES admin_users(id)
        ON DELETE SET NULL,
    INDEX idx_resume_email (email),
    FULLTEXT INDEX ft_idx_skills (skills)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- AI analysis results (resume x job description)
-- ------------------------------------------------------------
CREATE TABLE analysis_results (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    resume_id           BIGINT        NOT NULL,
    job_description_id  BIGINT        NOT NULL,
    match_score         DECIMAL(5,2)  NOT NULL DEFAULT 0.00,
    missing_skills       TEXT,
    strengths           TEXT,
    weaknesses          TEXT,
    recommendation      VARCHAR(20)   NOT NULL DEFAULT 'REVIEW', -- SHORTLIST, REJECT, REVIEW
    ai_raw_response     LONGTEXT,
    analyzed_at         TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_analysis_resume FOREIGN KEY (resume_id) REFERENCES resumes(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_analysis_jd FOREIGN KEY (job_description_id) REFERENCES job_descriptions(id)
        ON DELETE CASCADE,
    UNIQUE KEY uq_resume_jd (resume_id, job_description_id),
    INDEX idx_analysis_score (match_score),
    INDEX idx_analysis_recommendation (recommendation)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- No default admin is seeded here on purpose. A hard-coded bcrypt hash in
-- SQL is a common source of login failures if it doesn't exactly match the
-- app's PasswordEncoder output. Instead, the backend automatically creates
-- the default admin (admin@atsapp.com / Admin@123) on first startup via
-- AdminSeedRunner (a CommandLineRunner), which hashes the password using
-- the app's real BCryptPasswordEncoder bean. No manual SQL or password
-- hashing is required — just run the backend after importing this schema.
-- ------------------------------------------------------------
