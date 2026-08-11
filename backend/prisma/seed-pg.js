/**
 * Node.js seed script — creates demo users and demo products with initial stock.
 * Run: node prisma/seed-pg.js
 */
const { Pool } = require('pg');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const DEMO_PASSWORD = 'demo1234';

const users = [
  { email: 'admin@erp.local',     name: 'Admin User',        role: 'ADMIN'     },
  { email: 'sales@erp.local',     name: 'Sales Executive',   role: 'SALES'     },
  { email: 'warehouse@erp.local', name: 'Warehouse Manager', role: 'WAREHOUSE' },
  { email: 'accounts@erp.local',  name: 'Accounts Manager',  role: 'ACCOUNTS'  },
];

const products = [
  { name: 'Wireless Optical Mouse',       sku: 'SKU-WM-101',  unitPrice: 499.00,   currentStock: 50, minStock: 10, unit: 'PCS' },
  { name: 'Mechanical Gaming Keyboard',   sku: 'SKU-MK-202',  unitPrice: 2499.00,  currentStock: 15, minStock: 5,  unit: 'PCS' },
  { name: '27-inch UltraHD 4K Monitor',   sku: 'SKU-MON-303', unitPrice: 18500.00, currentStock: 8,  minStock: 2,  unit: 'PCS' },
];

async function main() {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // Seed Users
  for (const u of users) {
    const id = crypto.randomUUID();
    await pool.query(
      `INSERT INTO users (id, email, "passwordHash", name, role)
       VALUES ($1, $2, $3, $4, $5::\"UserRole\")
       ON CONFLICT (email) DO UPDATE
         SET "passwordHash" = EXCLUDED."passwordHash",
             name = EXCLUDED.name,
             role = EXCLUDED.role`,
      [id, u.email, hash, u.name, u.role],
    );
    console.log(`✅ Upserted User: ${u.email} [${u.role}]`);
  }

  // Seed Products
  for (const p of products) {
    const id = crypto.randomUUID();
    await pool.query(
      `INSERT INTO products (id, name, sku, "unitPrice", "currentStock", "minStock", unit)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (sku) DO UPDATE
         SET name = EXCLUDED.name,
             "unitPrice" = EXCLUDED."unitPrice",
             "currentStock" = EXCLUDED."currentStock",
             "minStock" = EXCLUDED."minStock",
             unit = EXCLUDED.unit`,
      [id, p.name, p.sku, p.unitPrice, p.currentStock, p.minStock, p.unit],
    );
    console.log(`📦 Upserted Product: ${p.name} (${p.sku}) — Stock: ${p.currentStock}`);
  }

  console.log(`\n🎉 Seed complete! Demo password: ${DEMO_PASSWORD}`);
  await pool.end();
}

main().catch((e) => {
  console.error('❌ Seed failed:', e.message);
  process.exit(1);
});
