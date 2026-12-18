-- ============================================================================
-- FINDORA – Smart Lost & Found Platform
-- MySQL 8.x Database Schema (6 Core Tables from Project Blueprint)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS findora_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE findora_db;

-- 1. users: account and contact details (User, Moderator, Admin)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    phone VARCHAR(32) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'moderator', 'admin') NOT NULL DEFAULT 'user',
    organization VARCHAR(160) NOT NULL DEFAULT 'Community Member',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    joined_at DATE NOT NULL
) ENGINE=InnoDB;

-- 2. categories: ID card, keys, bag, phone, wallet, electronics, documents, accessories
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(40) PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    icon VARCHAR(40) NOT NULL DEFAULT 'package'
) ENGINE=InnoDB;

-- 3. items: lost / found item information & status lifecycle
CREATE TABLE IF NOT EXISTS items (
    id VARCHAR(32) PRIMARY KEY,
    type ENUM('LOST', 'FOUND') NOT NULL,
    title VARCHAR(200) NOT NULL,
    category_id VARCHAR(40) NOT NULL,
    category_name VARCHAR(80) NOT NULL,
    venue_type VARCHAR(60) NOT NULL,
    location VARCHAR(220) NOT NULL,
    date_occurred DATE NOT NULL,
    description TEXT NOT NULL,
    private_verification_hint TEXT NOT NULL,
    reporter_id VARCHAR(32) NOT NULL,
    reporter_name VARCHAR(120) NOT NULL,
    contact_masked VARCHAR(160) NOT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'Reported',
    flagged BOOLEAN NOT NULL DEFAULT FALSE,
    duplicate_of VARCHAR(64) NULL,
    handover_spot VARCHAR(180) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT fk_items_reporter FOREIGN KEY (reporter_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE INDEX idx_items_type_status ON items(type, status);
CREATE INDEX idx_items_category ON items(category_id);

-- 4. item_images: image paths and references
CREATE TABLE IF NOT EXISTS item_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_id VARCHAR(32) NOT NULL,
    image_url LONGTEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT TRUE,
    uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_images_item FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. claims: ownership claim requests & verification notes
CREATE TABLE IF NOT EXISTS claims (
    id VARCHAR(32) PRIMARY KEY,
    item_id VARCHAR(32) NOT NULL,
    claimant_id VARCHAR(32) NOT NULL,
    claimant_name VARCHAR(120) NOT NULL,
    proof_summary TEXT NOT NULL,
    contact_info VARCHAR(160) NOT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'Claim Pending',
    escalated BOOLEAN NOT NULL DEFAULT FALSE,
    moderator_note TEXT NULL,
    admin_decision_note TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_claims_item FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    CONSTRAINT fk_claims_claimant FOREIGN KEY (claimant_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE INDEX idx_claims_item ON claims(item_id);

-- 6. notifications: status and update messages
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(32) PRIMARY KEY,
    user_id VARCHAR(32) NOT NULL,
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(32) NOT NULL DEFAULT 'info',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
