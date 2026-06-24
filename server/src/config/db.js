const { Pool } = require('pg');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env'), quiet: true });

const connectionString = String(
  process.env.DATABASE_URL || process.env.POSTGRES_URL || ''
).trim();

if (!connectionString) {
  throw new Error('DATABASE_URL (or POSTGRES_URL) is missing in server/.env');
}

if (/^mongodb(\+srv)?:\/\//i.test(connectionString)) {
  throw new Error(
    'MongoDB URLs are not supported. Set DATABASE_URL to a PostgreSQL connection string (postgresql://...).'
  );
}

if (!/^postgres(ql)?:\/\//i.test(connectionString)) {
  throw new Error('DATABASE_URL must be a PostgreSQL connection string (postgresql://...).');
}

const pool = new Pool({
  connectionString,
  ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error', err);
});

async function connectDB() {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    console.log('PostgreSQL connected successfully');
  } catch (error) {
    console.error('PostgreSQL connection error', error);
    throw error;
  }
}

function getPool() {
  return pool;
}

module.exports = connectDB;
module.exports.pool = pool;
module.exports.getPool = getPool;
