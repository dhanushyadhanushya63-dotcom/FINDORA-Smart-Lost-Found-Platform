-- FINDORA Reporting & Analytics Queries
USE findora_db;

-- 1. Count items by type and status
SELECT type, status, COUNT(*) AS total
FROM items
GROUP BY type, status;
