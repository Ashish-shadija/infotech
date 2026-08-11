/**
 * Prisma seed — creates 4 demo users for local development.
 * Run: npx ts-node prisma/seed.ts
 */
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = 'demo1234';

const users = [
  { email: 'admin@erp.local',     name: 'Admin User',       role: 'ADMIN'     as const },
  { email: 'sales@erp.local',     name: 'Sales Executive',  role: 'SALES'     as const },
  { email: 'warehouse@erp.local', name: 'Warehouse Manager',role: 'WAREHOUSE' as const },
  { email: 'accounts@erp.local',  name: 'Accounts Manager', role: 'ACCOUNTS'  as const },
];

async function main() {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const u of users) {
    await prisma.user.upsert({
      where:  { email: u.email },
      update: { passwordHash: hash, name: u.name, role: u.role },
      create: { email: u.email, name: u.name, role: u.role, passwordHash: hash },
    });
    console.log(`✅ Upserted user: ${u.email} [${u.role}]`);
  }

  console.log('\n🎉 Seed complete! Demo password for all accounts:', DEMO_PASSWORD);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
