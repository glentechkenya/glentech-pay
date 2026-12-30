const { Pool } = require('pg');

let pool;
function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 15000,
    });
    pool.on('error', (err) => console.error('pg pool error', err.message));
  }
  return pool;
}

async function query(text, params) {
  return getPool().query(text, params);
}

async function one(text, params) {
  const res = await getPool().query(text, params);
  return res.rows[0] || null;
}

module.exports = { query, one };
