const { Pool } = require('pg');
const {
  resolveDatabaseUrl,
  isSupabaseDatabaseUrl,
  isCloudRuntime,
  getSupabaseProjectRef,
} = require('./supabase');

function logDatabaseTarget(connectionString) {
  try {
    const { hostname, port } = new URL(connectionString);
    console.log(`Database target: ${hostname}:${port || '5432'}`);
    if (
      isCloudRuntime() &&
      hostname === `db.${getSupabaseProjectRef()}.supabase.co`
    ) {
      console.warn(
        'Warning: db.*.supabase.co is IPv6-only. On Render use the pooler URL (port 6543) from Supabase Dashboard.'
      );
    }
  } catch {
    /* ignore */
  }
}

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
  const hint = isCloudRuntime()
    ? 'On Render, set SUPABASE_DATABASE_URL (Supabase → Database → Connection string) or SUPABASE_DB_PASSWORD + SUPABASE_URL. Do not use localhost DATABASE_URL.'
    : 'Set DATABASE_URL in server/.env for local PostgreSQL.';
  throw new Error(
    `Database URL missing. ${hint}`
  );
}

logDatabaseTarget(connectionString);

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
