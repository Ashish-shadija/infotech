/** Clears operational records while preserving user login accounts. */
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  await pool.query('BEGIN');
  try {
    await pool.query('DELETE FROM stock_movements');
    await pool.query('DELETE FROM sales_challan_items');
    await pool.query('DELETE FROM sales_challans');
    await pool.query('DELETE FROM challan_sequences');
    await pool.query('DELETE FROM customer_follow_ups');
    await pool.query('DELETE FROM customers');
    await pool.query('DELETE FROM products');
    await pool.query('COMMIT');
    console.log('Business data cleared; user accounts were preserved.');
  } catch (error) {
    await pool.query('ROLLBACK');
    throw error;
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
