-- FINDORA Database Views
USE findora_db;

CREATE OR REPLACE VIEW v_active_lost_items AS
SELECT id, title, category_name, venue_type, location, date_occurred, status
FROM items
WHERE type = 'LOST' AND status <> 'Returned';
