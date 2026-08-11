-- Migration: add_users_customers
-- Run this manually via psql or your DB client

-- ── Enums ───────────────────────────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "CustomerType" AS ENUM ('RETAILER', 'WHOLESALER', 'DISTRIBUTOR', 'MANUFACTURER', 'OTHER');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "CustomerStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'PROSPECT', 'BLOCKED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- ── users ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "users" (
  "id"           TEXT         NOT NULL DEFAULT gen_random_uuid()::text,
  "email"        TEXT         NOT NULL,
  "passwordHash" TEXT         NOT NULL,
  "name"         TEXT         NOT NULL,
  "role"         "UserRole"   NOT NULL DEFAULT 'SALES',
  "isActive"     BOOLEAN      NOT NULL DEFAULT true,
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

-- ── customers ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "customers" (
  "id"           TEXT             NOT NULL DEFAULT gen_random_uuid()::text,
  "name"         TEXT             NOT NULL,
  "businessName" TEXT,
  "mobile"       TEXT             NOT NULL,
  "email"        TEXT,
  "gstNumber"    TEXT,
  "customerType" "CustomerType"   NOT NULL DEFAULT 'RETAILER',
  "status"       "CustomerStatus" NOT NULL DEFAULT 'ACTIVE',
  "creditLimit"  DECIMAL(12,2)    NOT NULL DEFAULT 0,
  "address"      TEXT,
  "city"         TEXT,
  "state"        TEXT,
  "pincode"      TEXT,
  "followUpDate" TIMESTAMP(3),
  "notes"        TEXT,
  "assignedToId" TEXT,
  "createdAt"    TIMESTAMP(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "customers_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "customers_assignedToId_fkey"
    FOREIGN KEY ("assignedToId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- ── customer_follow_ups ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "customer_follow_ups" (
  "id"           TEXT         NOT NULL DEFAULT gen_random_uuid()::text,
  "customerId"   TEXT         NOT NULL,
  "userId"       TEXT         NOT NULL,
  "note"         TEXT         NOT NULL,
  "followUpDate" TIMESTAMP(3),
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "customer_follow_ups_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "customer_follow_ups_customerId_fkey"
    FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "customer_follow_ups_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Trigger to auto-update updatedAt (helper function)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS users_updated_at ON "users";
CREATE TRIGGER users_updated_at BEFORE UPDATE ON "users"
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS customers_updated_at ON "customers";
CREATE TRIGGER customers_updated_at BEFORE UPDATE ON "customers"
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
