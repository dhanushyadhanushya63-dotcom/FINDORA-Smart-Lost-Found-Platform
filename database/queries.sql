-- FINDORA Reporting & Analytics Queries
USE findora_db;

-- 1. Count items by type and status
SELECT type, status, COUNT(*) AS total
FROM items
GROUP BY type, status;

-- 2. Candidate Lost vs Found matches by category & venue
SELECT l.id AS lost_id, l.title AS lost_item, f.id AS found_id, f.title AS found_item, l.category_name, l.venue_type
FROM items l
JOIN items f ON l.category_id = f.category_id AND l.venue_type = f.venue_type
WHERE l.type = 'LOST' AND f.type = 'FOUND' AND l.status <> 'Returned' AND f.status <> 'Returned';
