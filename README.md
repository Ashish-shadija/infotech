# Mini ERP + CRM Operations Portal

A role-aware ERP/CRM portal for wholesale and distribution teams. It supports customer relationship management, product stock visibility, stock movement auditing, and sales challans with protected stock confirmation.

## Architecture

The React/Vite client talks to a Node.js/Express REST API. The API authenticates JWTs, applies role middleware at route level, validates input with Zod, and delegates domain logic to services and Prisma repositories backed by PostgreSQL.

```text
React + Vite UI
      |
Express routes -> auth / role middleware -> controllers -> services -> repositories
                                                                    |
                                                               Prisma + PostgreSQL
```

## Tech stack

- Frontend: React, TypeScript, Vite, React Router, Axios
- Backend: Node.js, TypeScript, Express, Zod, JWT, Prisma
- Database: PostgreSQL
- Tooling: Postman collection, environment-based configuration

## Modules and access

| Module | Admin | Sales | Warehouse | Accounts |
| --- | --- | --- | --- | --- |
| Customers and follow-ups | Full | Full | Read | Read |
| Products and stock | Full | Read | Full | Read |
| Stock movements | Read | Read | Read | Read |
| Sales challans | Full | Full | No access | Read |

## Local setup

### 1. Prerequisites

- Node.js 20+
- PostgreSQL 14+

### 2. Configure the backend

```powershell
cd backend
Copy-Item .env.example .env
```

Set `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGIN` in `backend/.env`. Do not commit this file.

Create the PostgreSQL database, then apply the provided schema and seed the demo users:

```powershell
psql -U postgres -h localhost -d erp_crm_db -f prisma/migration.sql
npx prisma generate
npx ts-node prisma/seed.ts
```

### 3. Configure and run the frontend

```powershell
cd ../frontend
Copy-Item .env.example .env
# Set VITE_API_BASE_URL=http://127.0.0.1:3000
npm run dev
```

In a second terminal:

```powershell
cd backend
npm run dev
```

- Frontend: `http://127.0.0.1:5173`
- API health: `http://127.0.0.1:3000/health`

## API conventions

- Single success: `{ "data": { ... } }`
- List success: `{ "data": [ ... ], "meta": { "page", "pageSize", "total" } }`
- Error: `{ "error": { "message", "code" } }`

All list routes support `page` and `pageSize`; customer, product, and challan lists also support their documented filters. Authorization failures return `401` or `403`; validation returns `400`; missing records return `404`; conflict operations return `409`.

## Postman

Import both files into Postman:

- [Collection](docs/Mini-ERP-CRM.postman_collection.json)
- [Environment](docs/Mini-ERP-CRM.postman_environment.json)

Run **Authentication → Login (Admin)** first; its test script stores the JWT in the environment token. Set `customerId` and `productId` from an existing record before running the challan creation request.

## Deployment (reproducible steps)

The repository is prepared for deployment but no public host has been configured from this workspace; a live URL cannot be truthfully listed until a project owner connects a Supabase/Neon and Render/Railway/Vercel/Netlify account.

1. Create a PostgreSQL database on Supabase or Neon, then copy its connection string.
2. Set `DATABASE_URL` locally to that string, run `prisma/migration.sql`, `npx prisma generate`, and `npx ts-node prisma/seed.ts` against it.
3. Create a Render or Railway Node service from `backend` with build command `npm ci && npm run build` and start command `npm start`.
4. In the backend host dashboard set `DATABASE_URL`, `JWT_SECRET`, `PORT`, `NODE_ENV=production`, and `CORS_ORIGIN=<frontend-origin>`. Never place credentials in Git.
5. Create a Vercel or Netlify site from `frontend`; set build command `npm ci && npm run build`, publish directory `dist`, and `VITE_API_BASE_URL=<backend-url>`.
6. Update the backend `CORS_ORIGIN` with the final frontend URL and redeploy the backend.
7. Smoke-test `/health`, login with all four users, create a customer, create or update a product, then create and confirm a challan.

## Live URLs

- Frontend: not deployed yet
- Backend health check: not deployed yet

## Demo credentials

All accounts use password `demo1234`.

| Role | Email |
| --- | --- |
| Admin | `admin@erp.local` |
| Sales | `sales@erp.local` |
| Warehouse | `warehouse@erp.local` |
| Accounts | `accounts@erp.local` |

## Fixes during polish pass

- Standardized follow-up history as a paginated `{ data, meta }` list response.
- Added `GET /api/v1/stock-movements` with pagination, movement/product filters, user metadata, and JWT protection.
- Verified route middleware returns the standard error envelope for authentication, authorization, validation, not-found, and unhandled errors.
- Added importable Postman collection and environment files for the complete public API surface.

## Known limitations

- Product creation is available through the protected API; the product-management UI currently supports viewing and editing existing products only. Manual stock adjustments are not yet exposed; challan-driven movements demonstrate the current inventory flow.
- Invoices, payments, purchase orders, reporting, and user administration are UI placeholders.
- Automated API tests, Docker, CI, and public deployment are not yet included.
- The dashboard uses representative operational data rather than live aggregated analytics.

## Assumptions

- Currency values are INR.
- A confirmed challan is the only stock-out operation currently exposed.
- Accounts users are read-only; admin users have full access.
