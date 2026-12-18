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
