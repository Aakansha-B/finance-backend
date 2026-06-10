# Finance Dashboard Backend API

Role-based financial record management system with REST APIs, access control, and dashboard analytics.

**Stack:** Node.js · Express.js · MongoDB Atlas · JWT  


---

## Quick Start

### 1. Setup

```bash
git clone https://github.com/Aakansha-B/finance-backend.git
cd finance-backend
npm install
```

### 2. Environment Variables

Create `.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://admin:password@cluster.mongodb.net/finance-dashboard
JWT_SECRET=your_random_secret_key_min_32_chars
NODE_ENV=development
```

Get MongoDB connection string from [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).

### 3. Seed Test Data

```bash
node seed.js
```

Creates 3 users (admin/analyst/viewer) with passwords `admin123`, `analyst123`, `viewer123` and 30+ sample records.

### 4. Run Server

```bash
npm run dev
```

Server at `http://localhost:5000`

---

## API Overview

### Authentication
- `POST /api/auth/register` - Create user
- `POST /api/auth/login` - Get JWT token
- `GET /api/auth/me` - Current user

### Financial Records
- `GET /api/records` - List (filters: type, category, date, pagination)
- `POST /api/records` - Create (analyst, admin)
- `PATCH /api/records/:id` - Update own (analyst, admin)
- `DELETE /api/records/:id` - Delete (admin only)

### Dashboard
- `GET /api/summary/overview` - Total income/expense/balance
- `GET /api/summary/category` - By category
- `GET /api/summary/monthly` - Trends
- `GET /api/summary/recent` - Recent transactions
- `GET /api/summary/date-range` - Custom stats

### User Management (Admin)
- `GET /api/users` - List users
- `PATCH /api/users/:id` - Update role/status
- `DELETE /api/users/:id` - Deactivate

---

## Role-Based Access Control

| Action | Viewer | Analyst | Admin |
|--------|:------:|:-------:|:-----:|
| View records | ✅ | ✅ | ✅ |
| Create records | ❌ | ✅ | ✅ |
| Update own | ❌ | ✅ | ✅ |
| Update any | ❌ | ❌ | ✅ |
| Delete | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

Enforced via:
- `protect` middleware - JWT verification
- `restrictTo(roles...)` middleware - Role checking
- Controller-level ownership validation

---

## Design Decisions

**JWT Auth** — Stateless, scalable, REST-aligned. Tradeoff: No server-side token revocation.

**MongoDB** — Flexible schema, strong aggregations, cloud-ready Atlas. Tradeoff: No relational constraints.

**Soft Delete** — Preserves audit trail and historical accuracy. Tradeoff: Database grows, queries must filter deleted.

**Global Record Visibility** — Simpler logic for team transparency. Tradeoff: No individual record privacy.

**Separate Summary APIs** — Isolates compute-intensive aggregations. Tradeoff: More endpoints.

---

## Assumptions

1. All users can view all records (small team transparency model)
2. Users self-assign role at registration (admin-controlled in production)
3. Single currency (no multi-currency support)
4. Fixed 10 categories (user-defined in production)
5. 7-day token expiry without refresh (would add in production)
6. Future dates allowed (supports budgeting use case)
7. Password min 6 chars (bcrypt hashed; stronger rules in production)

---

## Project Structure
src/
├── controllers/     # Business logic
├── models/          # Schemas (User, Record)
├── routes/          # API endpoints
├── middleware/      # Auth, error handling
└── config/          # DB connection
server.js           # Entry point
seed.js             # Test data

---

## Testing

All endpoints tested with Postman.

**Key tests:**
- ✅ Role restrictions (viewer blocked from POST, analyst can update own only)
- ✅ Filtering (type, category, date range)
- ✅ Pagination
- ✅ Summary aggregations (totals, trends, breakdowns)
- ✅ Error handling (400, 401, 403, 404)

**To test:** Login with seeded credentials, copy token, use in requests.

---

## Requirements Coverage

✅ User & role management  
✅ Financial records CRUD with filtering  
✅ Dashboard summary APIs  
✅ Role-based access control  
✅ Input validation & error handling  
✅ MongoDB persistence  
✅ JWT authentication  
✅ Soft delete  
✅ Pagination  

---

## Author

**Aakansha B**
KMIT Hyderabad | April 2026
