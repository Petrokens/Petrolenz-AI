const { Pool } = require('pg');
const {
  resolveDatabaseUrl,
  isSupabaseDatabaseUrl,
} = require('./supabase');

function resolveSsl(connectionString) {
  if (process.env.PG_SSL === 'true') {
    return { rejectUnauthorized: false };
  }
  if (process.env.PG_SSL === 'false') {
    return undefined;
  }

  try {
    const host = new URL(connectionString).hostname.toLowerCase();
    const remoteHost =
      isSupabaseDatabaseUrl(connectionString) ||
      host.includes('render.com') ||
      host.includes('neon.tech') ||
      host.includes('amazonaws.com') ||
      host.includes('linode.com');

    if (remoteHost || process.env.NODE_ENV === 'production') {
      return { rejectUnauthorized: false };
    }
  } catch {
    /* ignore malformed URL */
  }

  return undefined;
}

const connectionString = resolveDatabaseUrl();

if (!connectionString) {
  throw new Error(
    'DATABASE_URL (or POSTGRES_URL / SUPABASE_DATABASE_URL / SUPABASE_DB_PASSWORD) is missing in server/.env or host environment'
  );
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
  ssl: resolveSsl(connectionString),
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error', err);
});

async function connectDB() {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    const label = isSupabaseDatabaseUrl(connectionString) ? 'Supabase PostgreSQL' : 'PostgreSQL';
    console.log(`${label} connected successfully`);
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
