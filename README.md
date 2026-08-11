# Mini ERP + CRM Operations Portal

> A full-stack operations platform for wholesale and distribution companies — built as a 48-hour case-study project.

## Tech Stack

| Layer      | Technology                                        |
|------------|--------------------------------------------------|
| Backend    | Node.js · TypeScript · Express.js · Prisma ORM  |
| Database   | PostgreSQL                                        |
| Frontend   | React · TypeScript · Vite                        |
| Auth       | JWT (role-based: Admin, Sales, Warehouse, Accounts) |
| Validation | Zod (backend)                                    |

## Demo Credentials (Test Accounts)

All accounts share the default demo password: **`demo1234`**

| Role      | Email                  | Access Level Summary |
|-----------|------------------------|----------------------|
| **Admin**     | `admin@erp.local`     | Full access to all modules and system actions |
| **Sales**     | `sales@erp.local`     | Full access to Customers & CRM + Sales Challans; Read-only on Products |
| **Warehouse** | `warehouse@erp.local` | Full access to Products & Stock; Read-only on Customers; No access to Sales Challans |
| **Accounts**  | `accounts@erp.local`  | Read-only access across all modules for auditing and reporting |

---

## Project Structure

```
/
├── backend/          # Express + TypeScript API
│   ├── src/
│   │   ├── controllers/    # Route handlers (thin layer)
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Data access (Prisma)
│   │   ├── routes/         # Express routers
│   │   ├── middleware/      # Auth, requireRole, error handling, etc.
│   │   ├── validators/     # Zod schema validation
│   │   ├── types/          # Shared TypeScript types
│   │   ├── utils/          # Helpers (logger, response, AppError)
│   │   ├── lib/            # Singletons (Prisma client)
│   │   ├── app.ts          # Express app factory
│   │   └── server.ts       # HTTP server entry point
│   ├── prisma/
│   │   ├── schema.prisma   # Prisma schema
│   │   ├── migration.sql   # SQL migration script
│   │   └── seed-pg.js      # Seed script for demo accounts & products
│   ├── .env.example        # Environment variable template
│   └── package.json
│
├── frontend/         # React + Vite SPA
│   ├── src/
│   │   ├── components/     # ProtectedRoute, etc.
│   │   ├── pages/          # Login, Dashboard, Customers, Challans, Products
│   │   ├── lib/            # API client, AuthContext, customerApi, challanApi, productApi
│   │   ├── App.tsx         # Router setup & AppShell
│   │   └── index.css       # Global design system
│   ├── .env.example        # VITE_API_BASE_URL etc.
│   └── package.json
│
└── README.md
```

---

## Business Logic & Design Decisions

### Sales Challan Cancellation Policy (Cancel-After-Confirm Support)

In our system design, **cancelling a Sales Challan is supported for both `DRAFT` and `CONFIRMED` states**:

1. **Cancelling a `DRAFT` Challan**:
   - Status transitions to `CANCELLED`.
   - Zero stock movements or inventory changes occur.

2. **Cancelling a `CONFIRMED` Challan**:
   - Executed inside a single atomic database transaction (`prisma.$transaction`).
   - Status transitions from `CONFIRMED` → `CANCELLED`.
   - Creates offsetting `StockMovement` records (type `IN`, quantity equal to item quantity, reason `"Challan CH-YYYY-XXXXX cancelled"`).
   - Atomically increments `Product.currentStock` for all items, fully restoring physical inventory balances.

---

## API Documentation

### Auth Module (`/api/v1/auth`)

- `POST /api/v1/auth/login` — Sign in with email & password. Returns JWT token and user profile.
- `GET /api/v1/auth/me` — Returns current authenticated user profile (`authenticate` required).

### Customer CRM Module (`/api/v1/customers`)

All customer endpoints require `authenticate`. Write operations require `ADMIN` or `SALES` role.

- `POST /api/v1/customers` — Create customer with full field validation (mobile, GST, enums).
- `GET /api/v1/customers` — List customers with pagination (`?page`, `?pageSize`) and filters (`?status`, `?customerType`, `?search`).
- `GET /api/v1/customers/:id` — Get customer details including complete follow-up notes history.
- `PUT /api/v1/customers/:id` — Update customer details.
- `POST /api/v1/customers/:id/followups` — Add a follow-up note (creates `CustomerFollowUp` record).
- `GET /api/v1/customers/:id/followups` — Get follow-up note history.

### Sales Challan Module (`/api/v1/challans`)

Require `authenticate`. Write operations require `ADMIN` or `SALES` role (`ACCOUNTS` read-only, `WAREHOUSE` forbidden `403`).

- `POST /api/v1/challans` — Create draft challan (`DRAFT`). Snapshots product name, SKU, and unit price. Auto-generates `CH-{year}-{5-digit sequence}` sequence (resets yearly).
- `GET /api/v1/challans` — List challans with pagination and filters (`?status`, `?customerId`, `?search`).
- `GET /api/v1/challans/:id` — Get detail with immutable frozen snapshot item fields.
- `PUT /api/v1/challans/:id` — Update draft challan (returns `409` if confirmed or cancelled).
- `POST /api/v1/challans/:id/confirm` — **Atomic Transaction**: Re-checks live stock. Returns `400` with short stock details if insufficient. Decrements `currentStock`, logs `OUT` `StockMovement`, updates status to `CONFIRMED`.
- `POST /api/v1/challans/:id/cancel` — Transition to `CANCELLED`. Reverses stock movements and restores `currentStock` if previously `CONFIRMED`.

---

## API Conventions

### Success (single object)
```json
{ "data": { ... } }
```

### Success (paginated list)
```json
{
  "data": [ ... ],
  "meta": { "page": 1, "pageSize": 20, "total": 142 }
}
```

### Error
```json
{
  "error": {
    "message": "Human-readable message",
    "code": "MACHINE_READABLE_CODE",
    "fields": { "mobile": "Mobile must be a valid 10-digit Indian number" }
  }
}
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 14+ running locally (`localhost:5432`)

### Database & Seed Setup
```bash
cd backend
cp .env.example .env
# Set DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/erp_crm_db"

# Create DB & execute migration SQL:
$env:PGPASSWORD='YOUR_PASSWORD'; psql -U postgres -h localhost -d erp_crm_db -f prisma/migration.sql

# Generate Prisma Client & seed demo accounts/products:
npx prisma generate
node prisma/seed-pg.js
```

### Backend API
```bash
cd backend
npm run dev                 # Server running on http://localhost:3000
```

### Frontend Web App
```bash
cd frontend
npm run dev                 # App running on http://localhost:5173
```

---

## Project Status

| Task | Description | Status |
|------|-------------|--------|
| **Task 1** | Project scaffold: monorepo, backend layers, frontend pages, Prisma setup | ✅ Complete |
| **Task 3** | Auth system: JWT login, `/auth/me`, `authenticate` & `requireRole` middleware | ✅ Complete |
| **Task 4** | Customer CRM module: CRUD + search/filters, follow-up history, React pages | ✅ Complete |
| **Task 6** | Sales Challan module: Stock validation, snapshots, atomic confirm, React pages | ✅ Complete |
| Task 7 | Purchase Orders module | ⏳ Pending |
| Task 8 | Invoices & Payments module | ⏳ Pending |
| Task 9 | Reports & Dashboard metrics | ⏳ Pending |

---

## Environment Variables

### Backend (`/backend/.env`)
```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:ashish123@localhost:5432/erp_crm_db"
JWT_SECRET="erp-crm-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="8h"
CORS_ORIGIN="http://localhost:5173"
```

### Frontend (`/frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:3000
VITE_APP_NAME="Mini ERP + CRM Portal"
```
