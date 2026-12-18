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

INSERT IGNORE INTO items (
  id, type, title, category_id, category_name, venue_type, location, date_occurred,
  description, private_verification_hint, reporter_id, reporter_name, contact_masked,
  status, flagged, duplicate_of, handover_spot, created_at
) VALUES
  ('ITM-1001', 'LOST', 'College Student ID Card (Blue Lanyard)', 'id-card', 'ID Card', 'College',
   'Central Library – 2nd Floor Reading Hall', '2026-12-17',
   'Lost my laminated college ID card in a navy blue lanyard holder with a metallic clip after evening study hours.',
   'Roll No ends with 4092; photo wears spectacles; sticker on back.',
   'usr-1', 'Dhanushya', 'd***@campus.edu', 'Possible Match', FALSE, NULL, '', '2026-12-17 18:20:00'),

  ('ITM-1002', 'FOUND', 'Student ID Card with Navy Lanyard Found', 'id-card', 'ID Card', 'College',
   'Library Courtyard / Cafeteria Entrance', '2026-12-17',
   'Found a student ID card inside a transparent sleeve with a navy lanyard near the cafeteria steps. Submitted to helpdesk.',
   'Must confirm student roll number suffix and department printed on card.',
   'mod-1', 'Ariprakash', 'a***@findora.org', 'Possible Match', FALSE, NULL, 'Main Block Helpdesk Counter', '2026-12-17 19:05:00'),

  ('ITM-1003', 'FOUND', 'Silver Keychain with 3 Keys & Bike Fob', 'keys', 'Keys', 'Mall',
   'Orion City Mall – Basement Parking B2', '2026-12-16',
   'Three brass house keys and a black two-wheeler key fob found near Pillar 14 in B2 parking.',
   'Keychain carries an engraved tag with two initials and bike brand.',
   'mod-1', 'Ariprakash', 'a***@findora.org', 'Claim Pending', FALSE, NULL, 'Mall Customer Care Desk (Ground Floor)', '2026-12-16 15:30:00'),

  ('ITM-1004', 'LOST', 'Matte Black Dell Laptop Backpack', 'bag', 'Bag', 'Station',
   'Central Metro Station – Platform 2', '2026-12-15',
   '15-inch matte black backpack containing notebooks, charger, and a steel water bottle left on the bench.',
   'Inside front pocket has a red USB drive and notebook with name on first page.',
   'usr-1', 'Dhanushya', 'd***@campus.edu', 'Reported', FALSE, NULL, '', '2026-12-15 09:10:00'),

  ('ITM-1005', 'FOUND', 'Tan Leather Bi-fold Wallet', 'wallet', 'Wallet', 'Office',
   'TechPark Tower B – Cafeteria Seating', '2026-12-14',
   'Found a tan leather wallet on a corner table during lunch hour. Contains cards; handed over safely.',
   'Owner must state bank card last 4 digits or exact ID inside wallet.',
   'mod-1', 'Ariprakash', 'a***@findora.org', 'Verified', FALSE, NULL, 'Tower B Reception Security', '2026-12-14 13:45:00'),

  ('ITM-1006', 'FOUND', 'Wireless Earbuds Charging Case (White)', 'electronics', 'Electronics', 'Public Space',
   'Botanical Park – North Gate Jogging Track', '2026-12-12',
   'White wireless earbuds inside charging case with a dark green silicone protective sleeve.',
   'Silicone case has a small scuff mark and custom engraving inside lid.',
   'mod-1', 'Ariprakash', 'a***@findora.org', 'Returned', FALSE, NULL, 'North Gate Park Office', '2026-12-12 07:50:00'),

  ('ITM-1007', 'LOST', 'Dark Blue Smartphone with Clear Case', 'phone', 'Phone', 'Mall',
   'Orion City Mall – Food Court', '2026-12-17',
   '6.5-inch dark blue smartphone in a transparent case. Battery was around 15% when misplaced.',
   'Lock screen wallpaper shows mountain sunset; IMEI last 4 digits 8831.',
   'usr-1', 'Dhanushya', 'd***@campus.edu', 'Reported', FALSE, NULL, '', '2026-12-17 20:15:00');

INSERT IGNORE INTO claims (
  id, item_id, claimant_id, claimant_name, proof_summary, contact_info,
  status, escalated, moderator_note, admin_decision_note, created_at
) VALUES
  ('CLM-501', 'ITM-1003', 'usr-1', 'Dhanushya',
   'The black bike fob is for a Yamaha FZ and the brass tag has initials D.R. engraved on the back.',
   'dhanushya@campus.edu', 'Claim Pending', FALSE,
   'Description aligns closely; awaiting Admin sign-off.', '', '2026-12-17 10:30:00'),

  ('CLM-502', 'ITM-1005', 'usr-1', 'Dhanushya',
   'Contains HDFC debit card ending 3914 and a metro smart card with blue sticker.',
   'dhanushya@campus.edu', 'Verified', FALSE,
   'Verified details with security desk.',
   'Approved for pickup at Tower B Reception with photo ID.', '2026-12-15 11:20:00');

INSERT IGNORE INTO notifications (id, user_id, title, message, type, is_read, created_at) VALUES
  ('NTF-1', 'usr-1', 'Possible Match Found!',
   'Your lost "College Student ID Card" has a potential match: ITM-1002 (Found at Library Courtyard).',
   'match', FALSE, '2026-12-17 19:10:00'),
  ('NTF-2', 'usr-1', 'Claim Verified for Pickup',
   'Admin verified your claim CLM-502 for Tan Leather Bi-fold Wallet. Ready at Tower B Reception.',
   'verified', FALSE, '2026-12-16 09:00:00'),
  ('NTF-3', 'adm-1', 'New Claim Request Pending Review',
   'Claim CLM-501 submitted for Silver Keychain (ITM-1003). Review ownership proof.',
   'claim', FALSE, '2026-12-17 10:35:00');
