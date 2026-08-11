-- Migration: add_users_customers_products_challans
-- Run this manually via psql or DB client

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

DO $$ BEGIN
  CREATE TYPE "MovementType" AS ENUM ('IN', 'OUT', 'ADJUSTMENT');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "ChallanStatus" AS ENUM ('DRAFT', 'CONFIRMED', 'CANCELLED');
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

-- ── products ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "products" (
  "id"           TEXT          NOT NULL DEFAULT gen_random_uuid()::text,
  "name"         TEXT          NOT NULL,
  "sku"          TEXT          NOT NULL,
  "unitPrice"    DECIMAL(12,2) NOT NULL DEFAULT 0,
  "currentStock" INTEGER       NOT NULL DEFAULT 0,
  "minStock"     INTEGER       NOT NULL DEFAULT 0,
  "unit"         TEXT          NOT NULL DEFAULT 'PCS',
  "isActive"     BOOLEAN       NOT NULL DEFAULT true,
  "createdAt"    TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "products_sku_key" ON "products"("sku");

-- ── stock_movements ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "stock_movements" (
  "id"        TEXT           NOT NULL DEFAULT gen_random_uuid()::text,
  "productId" TEXT           NOT NULL,
  "type"      "MovementType" NOT NULL,
  "quantity"  INTEGER        NOT NULL,
  "reason"    TEXT           NOT NULL,
  "userId"    TEXT,
  "createdAt" TIMESTAMP(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "stock_movements_productId_fkey"
    FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "stock_movements_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- ── sales_challans ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "sales_challans" (
  "id"            TEXT            NOT NULL DEFAULT gen_random_uuid()::text,
  "challanNumber" TEXT            NOT NULL,
  "customerId"    TEXT            NOT NULL,
  "status"        "ChallanStatus" NOT NULL DEFAULT 'DRAFT',
  "totalQuantity" INTEGER         NOT NULL DEFAULT 0,
  "totalAmount"   DECIMAL(12,2)   NOT NULL DEFAULT 0,
  "notes"         TEXT,
  "createdById"   TEXT            NOT NULL,
  "createdAt"     TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"     TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "sales_challans_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "sales_challans_customerId_fkey"
    FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "sales_challans_createdById_fkey"
    FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "sales_challans_challanNumber_key" ON "sales_challans"("challanNumber");

-- ── sales_challan_items ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "sales_challan_items" (
  "id"                  TEXT          NOT NULL DEFAULT gen_random_uuid()::text,
  "challanId"           TEXT          NOT NULL,
  "productId"           TEXT          NOT NULL,
  "quantity"            INTEGER       NOT NULL,
  "productNameSnapshot" TEXT          NOT NULL,
  "productSkuSnapshot"  TEXT          NOT NULL,
  "unitPriceSnapshot"   DECIMAL(12,2) NOT NULL,
  "subtotal"            DECIMAL(12,2) NOT NULL,

  CONSTRAINT "sales_challan_items_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "sales_challan_items_challanId_fkey"
    FOREIGN KEY ("challanId") REFERENCES "sales_challans"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "sales_challan_items_productId_fkey"
    FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ── challan_sequences ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "challan_sequences" (
  "year"         INTEGER NOT NULL,
  "lastSequence" INTEGER NOT NULL DEFAULT 0,

  CONSTRAINT "challan_sequences_pkey" PRIMARY KEY ("year")
);

-- ── Triggers ────────────────────────────────────────────────────────────────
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

DROP TRIGGER IF EXISTS products_updated_at ON "products";
CREATE TRIGGER products_updated_at BEFORE UPDATE ON "products"
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS sales_challans_updated_at ON "sales_challans";
CREATE TRIGGER sales_challans_updated_at BEFORE UPDATE ON "sales_challans"
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
