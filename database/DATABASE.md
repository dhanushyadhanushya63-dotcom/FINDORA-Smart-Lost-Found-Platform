# FINDORA MySQL Database

Core MySQL 8.x schema for **FINDORA – Smart Lost & Found Platform**.

## Core Tables
1. `users`
2. `categories`
3. `items`
4. `item_images`
5. `claims`
6. `notifications`

## Entity Relationships
```mermaid
erDiagram
  USERS ||--o{ ITEMS : reports
  CATEGORIES ||--o{ ITEMS : classifies
  ITEMS ||--o{ ITEM_IMAGES : has
  ITEMS ||--o{ CLAIMS : receives
  USERS ||--o{ CLAIMS : submits
  USERS ||--o{ NOTIFICATIONS : receives
```

## Setup Commands
```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

## Status Lifecycle
`Reported` -> `Possible Match` -> `Claim Pending` -> `Verified` -> `Returned`
