# FINDORA – Smart Lost & Found Platform

**Find what is lost. Return what is found.**

A centralized full-stack web platform connecting people who have lost belongings with people who have found them across colleges, offices, malls, stations, and public spaces.

## Team & Contributors
| Contributor | GitHub Profile | Module Ownership |
| :--- | :--- | :--- |
| **Dhanushya** | [@dhanushyadhanushya63-dotcom](https://github.com/dhanushyadhanushya63-dotcom) | Frontend (HTML, CSS, JavaScript UI & Role Dashboards) |
| **Ariprakash** | [@ARIPRAKASH32](https://github.com/ARIPRAKASH32) | MySQL Database (Schema, Seed Data, Views & Queries) |
| **Thavimathi JP** | [@thavimathijp12-png](https://github.com/thavimathijp12-png) | Backend (Java 17, Spring Boot REST APIs & Postman) |

---

## Tech Stack
- **Frontend:** HTML5, CSS3, ES Module JavaScript (`index.html`, `browse.html`, `report.html`, `dashboard.html`, `auth.html`, `assets/`)
- **Backend:** Java 17, Spring Boot 3.3.5, Spring Data JPA (`backend/`)
- **Database:** MySQL 8 (`database/schema.sql`, `database/seed.sql`, `database/views.sql`, `database/queries.sql`)
- **API Testing:** Postman (`postman/FINDORA.postman_collection.json`)

## Quick Start
1. **Database:** Run `database/schema.sql` and `database/seed.sql` in MySQL 8.
2. **Backend:** Open `backend/` in IntelliJ IDEA (or run `mvn spring-boot:run`) — runs on `http://localhost:8080/api`.
3. **Frontend:** Run `npx serve .` from the project root.

## Demo Accounts (Password: `demo1234`)
- **Dhanushya** (`user`): `dhanushya@campus.edu`
- **Ariprakash** (`moderator`): `ariprakash.mod@findora.org`
- **Thavimathi JP** (`admin`): `thavi.admin@findora.org`

## API Verification
Import `postman/FINDORA.postman_collection.json` into Postman to test all endpoints against `http://localhost:8080/api`.
