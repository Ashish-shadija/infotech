/**
 * Node.js seed script — runs without Prisma CLI.
 * Uses pg directly to insert demo users.
 * Run: node prisma/seed-pg.js
 *
 * Requires DATABASE_URL in environment (or set below).
 */
const { Pool } = require('pg');
const crypto = require('crypto');

// Simple bcrypt-like hash using PBKDF2 (avoids bcryptjs ESM issues in some setups)
// But we'll use the actual bcryptjs since it's CJS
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

async function main() {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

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
    console.log(`✅ Upserted: ${u.email} [${u.role}]`);
  }

  console.log(`\n🎉 Seed complete! Demo password: ${DEMO_PASSWORD}`);
  await pool.end();
}

main().catch((e) => {
  console.error('❌ Seed failed:', e.message);
  process.exit(1);
});
