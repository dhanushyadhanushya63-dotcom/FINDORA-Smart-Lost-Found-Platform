-- FINDORA Database Views
USE findora_db;

CREATE OR REPLACE VIEW v_active_lost_items AS
SELECT id, title, category_name, venue_type, location, date_occurred, status
FROM items
WHERE type = 'LOST' AND status <> 'Returned';

CREATE OR REPLACE VIEW v_pending_claims AS
SELECT c.id AS claim_id, c.item_id, i.title AS item_title, c.claimant_name, c.status, c.escalated, c.created_at
FROM claims c
JOIN items i ON c.item_id = i.id
WHERE c.status = 'Claim Pending';
