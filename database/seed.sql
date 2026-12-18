-- ============================================================================
-- FINDORA – Initial Seed Data (MySQL 8.x)
-- Matches the User (Dhanushya), Moderator (Ariprakash), and Admin (Thavi) setup
-- ============================================================================

USE findora_db;

INSERT IGNORE INTO categories (id, name, icon) VALUES
  ('id-card', 'ID Card', 'badge'),
  ('keys', 'Keys', 'key'),
  ('bag', 'Bag', 'briefcase'),
  ('phone', 'Phone', 'smartphone'),
  ('wallet', 'Wallet', 'wallet'),
  ('electronics', 'Electronics', 'laptop'),
  ('documents', 'Documents', 'file'),
  ('accessories', 'Accessories', 'watch');

INSERT IGNORE INTO users (id, name, email, phone, password, role, organization, active, joined_at) VALUES
  ('usr-1', 'Dhanushya', 'dhanushya@campus.edu', '+91 98765 43210', 'demo1234', 'user', 'Metro Engineering College', TRUE, '2026-11-12'),
  ('mod-1', 'Ariprakash', 'ariprakash.mod@findora.org', '+91 99001 55667', 'demo1234', 'moderator', 'Campus Security & Helpdesk', TRUE, '2026-10-05'),
  ('adm-1', 'Thavi', 'thavi.admin@findora.org', '+91 98400 77889', 'demo1234', 'admin', 'FINDORA Operations Admin', TRUE, '2026-09-01');
