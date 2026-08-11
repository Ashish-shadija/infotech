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

## Project Structure

```
/
├── backend/          # Express + TypeScript API
│   ├── src/
│   │   ├── controllers/    # Route handlers (thin layer)
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Data access (Prisma)
│   │   ├── routes/         # Express routers
│   │   ├── middleware/      # Auth, error handling, etc.
│   │   ├── types/          # Shared TypeScript types
│   │   ├── utils/          # Helpers (logger, response, AppError)
│   │   ├── lib/            # Singletons (Prisma client)
│   │   ├── app.ts          # Express app factory
│   │   └── server.ts       # HTTP server entry point
│   ├── prisma/
│   │   └── schema.prisma   # Prisma schema
│   ├── prisma.config.ts    # Prisma 7 config (DB URL, migrations path)
│   ├── .env.example        # Environment variable template
│   └── package.json
│
├── frontend/         # React + Vite SPA
│   ├── src/
│   │   ├── pages/          # Login, Dashboard, and route stubs
│   │   ├── lib/            # API client (axios wrapper)
│   │   ├── App.tsx         # Router setup
│   │   └── index.css       # Global design system
│   ├── .env.example        # VITE_API_BASE_URL etc.
│   └── package.json
│
└── README.md
```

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
    "code": "MACHINE_READABLE_CODE"
  }
}
```

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 14+ running locally

### Backend
```bash
cd backend
cp .env.example .env        # fill in your DATABASE_URL, JWT_SECRET
npm install
npm run dev                 # starts on http://localhost:3000
```

### Frontend
```bash
cd frontend
cp .env.example .env        # set VITE_API_BASE_URL
npm install
npm run dev                 # starts on http://localhost:5173
```

### Database
```bash
cd backend
# After adding models to schema.prisma:
npx prisma migrate dev --name init
npx prisma studio           # visual DB explorer at http://localhost:5555
```

---

## Project Status

| Task | Description | Status |
|------|-------------|--------|
| **Task 1** | Project scaffold: monorepo, backend layers, frontend pages, Prisma setup | ✅ Complete |
| Task 2 | Auth system: JWT login, register, middleware, role-based guards | ⏳ Pending |
| Task 3 | Customer & CRM module | ⏳ Pending |
| Task 4 | Products & Inventory module | ⏳ Pending |
| Task 5 | Orders module | ⏳ Pending |
| Task 6 | Purchase Orders module | ⏳ Pending |
| Task 7 | Invoices & Payments module | ⏳ Pending |
| Task 8 | Reports & Dashboard metrics | ⏳ Pending |

---

## Environment Variables

### Backend (`/backend/.env`)
```
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://USER:PASS@localhost:5432/erp_crm_db
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

### Frontend (`/frontend/.env`)
```
VITE_API_BASE_URL=http://localhost:3000
VITE_APP_NAME="Mini ERP + CRM Portal"
```
