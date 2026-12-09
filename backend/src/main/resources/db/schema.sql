-- ============================================================================
--  Harda Live — MySQL 8 schema (reference DDL)
--  The application can create/update tables automatically (JPA ddl-auto=update)
--  for local development. For production, run this file once and set
--  JPA_DDL_AUTO=validate. All text is utf8mb4 so Hindi content is stored safely.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS harda_live
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE harda_live;

SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------------
-- RBAC
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS permissions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(200),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS roles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  description VARCHAR(200),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id BIGINT NOT NULL,
  permission_id BIGINT NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE,
  CONSTRAINT fk_rp_permission FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  avatar_url VARCHAR(255),
  phone VARCHAR(20),
  bio VARCHAR(600),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_roles (
  user_id BIGINT NOT NULL,
  role_id BIGINT NOT NULL,
  PRIMARY KEY (user_id, role_id),
  CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Content
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  name_en VARCHAR(120),
  slug VARCHAR(120) NOT NULL UNIQUE,
  description VARCHAR(500),
  image_url VARCHAR(255),
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tags (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS articles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(200) NOT NULL UNIQUE,
  title VARCHAR(250) NOT NULL,
  title_en VARCHAR(250),
  excerpt VARCHAR(500) NOT NULL,
  excerpt_en VARCHAR(500),
  content LONGTEXT NOT NULL,
  content_en LONGTEXT,
  image_url VARCHAR(1000),
  image_alt VARCHAR(250),
  video_url VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  published_at DATETIME(6),
  scheduled_at DATETIME(6),
  reading_time INT NOT NULL DEFAULT 1,
  views BIGINT NOT NULL DEFAULT 0,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  breaking TINYINT(1) NOT NULL DEFAULT 0,
  sponsored TINYINT(1) NOT NULL DEFAULT 0,
  seo_title VARCHAR(80),
  seo_description VARCHAR(200),
  category_id BIGINT,
  author_id BIGINT,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  CONSTRAINT fk_article_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL,
  CONSTRAINT fk_article_author FOREIGN KEY (author_id) REFERENCES users (id) ON DELETE SET NULL,
  INDEX idx_articles_status_published (status, published_at),
  INDEX idx_articles_category (category_id),
  INDEX idx_articles_views (views)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS article_tags (
  article_id BIGINT NOT NULL,
  tag_id BIGINT NOT NULL,
  PRIMARY KEY (article_id, tag_id),
  CONSTRAINT fk_at_article FOREIGN KEY (article_id) REFERENCES articles (id) ON DELETE CASCADE,
  CONSTRAINT fk_at_tag FOREIGN KEY (tag_id) REFERENCES tags (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS article_images (
  article_id BIGINT NOT NULL,
  position INT NOT NULL,
  url VARCHAR(1000) NOT NULL,
  caption VARCHAR(400),
  PRIMARY KEY (article_id, position),
  CONSTRAINT fk_ai_article FOREIGN KEY (article_id) REFERENCES articles (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS media (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  url VARCHAR(1000) NOT NULL,
  public_id VARCHAR(300),
  file_name VARCHAR(250) NOT NULL,
  content_type VARCHAR(80),
  size_bytes BIGINT,
  alt_text VARCHAR(300),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS comments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  article_id BIGINT NOT NULL,
  author_name VARCHAR(100) NOT NULL,
  author_email VARCHAR(160),
  content VARCHAR(2000) NOT NULL,
  approved TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  CONSTRAINT fk_comment_article FOREIGN KEY (article_id) REFERENCES articles (id) ON DELETE CASCADE,
  INDEX idx_comments_article (article_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bookmarks (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  article_id BIGINT NOT NULL,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  CONSTRAINT fk_bookmark_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_bookmark_article FOREIGN KEY (article_id) REFERENCES articles (id) ON DELETE CASCADE,
  UNIQUE KEY uk_bookmark_user_article (user_id, article_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Doctors
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS specialisations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS clinics (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  address VARCHAR(400) NOT NULL,
  area VARCHAR(120),
  phone VARCHAR(25),
  map_url VARCHAR(500),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS doctors (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(200) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  name_en VARCHAR(160),
  image_url VARCHAR(1000),
  qualification VARCHAR(200),
  experience_years INT,
  about LONGTEXT,
  languages VARCHAR(200),
  consultation_fee INT,
  contact_phone VARCHAR(25),
  contact_email VARCHAR(160),
  verified TINYINT(1) NOT NULL DEFAULT 0,
  sponsored TINYINT(1) NOT NULL DEFAULT 0,
  published TINYINT(1) NOT NULL DEFAULT 1,
  specialisation_id BIGINT,
  clinic_id BIGINT,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  CONSTRAINT fk_doctor_specialisation FOREIGN KEY (specialisation_id) REFERENCES specialisations (id) ON DELETE SET NULL,
  CONSTRAINT fk_doctor_clinic FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE SET NULL,
  INDEX idx_doctors_specialisation (specialisation_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS doctor_availability (
  doctor_id BIGINT NOT NULL,
  position INT NOT NULL,
  day_of_week VARCHAR(40),
  from_time VARCHAR(20),
  to_time VARCHAR(20),
  PRIMARY KEY (doctor_id, position),
  CONSTRAINT fk_da_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS doctor_available_dates (
  doctor_id BIGINT NOT NULL,
  position INT NOT NULL,
  availability VARCHAR(255),
  PRIMARY KEY (doctor_id, position),
  CONSTRAINT fk_dad_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(200) NOT NULL UNIQUE,
  title VARCHAR(250) NOT NULL,
  description VARCHAR(500) NOT NULL,
  content LONGTEXT,
  image_url VARCHAR(1000),
  location VARCHAR(300),
  venue VARCHAR(200),
  start_at DATETIME(6) NOT NULL,
  end_at DATETIME(6),
  type VARCHAR(30) NOT NULL DEFAULT 'COMMUNITY',
  featured TINYINT(1) NOT NULL DEFAULT 0,
  published TINYINT(1) NOT NULL DEFAULT 1,
  video_url VARCHAR(500),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  INDEX idx_events_start (start_at),
  INDEX idx_events_published (published, start_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_images (
  event_id BIGINT NOT NULL,
  position INT NOT NULL,
  url VARCHAR(1000) NOT NULL,
  caption VARCHAR(400),
  PRIMARY KEY (event_id, position),
  CONSTRAINT fk_ei_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Ads & enquiries
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS advertisements (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  image_url VARCHAR(1000) NOT NULL,
  target_url VARCHAR(1000) NOT NULL,
  position VARCHAR(30) NOT NULL DEFAULT 'SIDEBAR',
  sponsor VARCHAR(160),
  start_at DATETIME(6),
  end_at DATETIME(6),
  active TINYINT(1) NOT NULL DEFAULT 1,
  impressions BIGINT NOT NULL DEFAULT 0,
  clicks BIGINT NOT NULL DEFAULT 0,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_enquiries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(25),
  subject VARCHAR(180),
  message LONGTEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  internal_note VARCHAR(1000),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  INDEX idx_contact_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS news_submissions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  category_name VARCHAR(120),
  location VARCHAR(200),
  submitter_name VARCHAR(120) NOT NULL,
  submitter_phone VARCHAR(25) NOT NULL,
  submitter_email VARCHAR(160),
  content LONGTEXT NOT NULL,
  image_url VARCHAR(1000),
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  internal_note VARCHAR(1000),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  INDEX idx_submission_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS appointment_enquiries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  doctor_id BIGINT NOT NULL,
  patient_name VARCHAR(120) NOT NULL,
  phone VARCHAR(25) NOT NULL,
  email VARCHAR(160),
  preferred_date DATE,
  message LONGTEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  internal_note VARCHAR(1000),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  CONSTRAINT fk_appointment_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE,
  INDEX idx_appointment_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  message VARCHAR(600) NOT NULL,
  url VARCHAR(500),
  level VARCHAR(20) NOT NULL DEFAULT 'INFO',
  read_flag TINYINT(1) NOT NULL DEFAULT 0,
  user_id BIGINT,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(160) NOT NULL UNIQUE,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS page_views (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  path VARCHAR(300),
  article_id BIGINT,
  ip_hash VARCHAR(64),
  user_agent VARCHAR(300),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  INDEX idx_pageviews_created (created_at),
  INDEX idx_pageviews_article (article_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS website_settings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  site_name VARCHAR(120) NOT NULL,
  site_name_en VARCHAR(120) NOT NULL,
  tagline VARCHAR(250),
  logo_url VARCHAR(255),
  favicon_url VARCHAR(255),
  contact_email VARCHAR(160),
  contact_phone VARCHAR(25),
  address VARCHAR(400),
  facebook_url VARCHAR(500),
  twitter_url VARCHAR(500),
  instagram_url VARCHAR(500),
  youtube_url VARCHAR(500),
  whatsapp_number VARCHAR(25),
  footer_text VARCHAR(600),
  seo_title VARCHAR(250),
  seo_description VARCHAR(400),
  map_embed_url VARCHAR(1000),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  action VARCHAR(120) NOT NULL,
  actor VARCHAR(160),
  entity_type VARCHAR(60),
  entity_id BIGINT,
  ip VARCHAR(60),
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  INDEX idx_audit_created (created_at)
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
