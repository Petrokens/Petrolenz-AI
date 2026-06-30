require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env'), quiet: true });

const { createClient } = require('@supabase/supabase-js');

let adminClient = null;
let publicClient = null;

function getSupabaseProjectRef() {
  const raw = process.env.SUPABASE_URL?.trim();
  if (!raw) return '';
  try {
    return new URL(raw).hostname.split('.')[0];
  } catch {
    return '';
  }
}

function resolveSupabaseUrl() {
  return process.env.SUPABASE_URL?.trim() || '';
}

function resolveSupabaseSecretKey() {
  return (
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    ''
  );
}

function resolveSupabasePublishableKey() {
  return (
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.SUPABASE_ANON_KEY?.trim() ||
    ''
  );
}

function resolveSupabaseJwksUrl() {
  const explicit = process.env.SUPABASE_JWKS_URL?.trim();
  if (explicit) return explicit;

  const base = resolveSupabaseUrl();
  if (!base) return '';

  return `${base.replace(/\/$/, '')}/auth/v1/.well-known/jwks.json`;
}

function getSupabaseAdmin() {
  if (adminClient) return adminClient;

  const url = resolveSupabaseUrl();
  const key = resolveSupabaseSecretKey();
  if (!url || !key) return null;

  adminClient = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  return adminClient;
}

function getSupabasePublic() {
  if (publicClient) return publicClient;

  const url = resolveSupabaseUrl();
  const key = resolveSupabasePublishableKey();
  if (!url || !key) return null;

  publicClient = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  return publicClient;
}

function isLocalDatabaseHost(connectionString) {
  if (!connectionString) return false;
  try {
    const host = new URL(connectionString).hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0'
    );
  } catch {
    return false;
  }
}

function isCloudRuntime() {
  return Boolean(
    process.env.NODE_ENV === 'production' ||
      process.env.RENDER ||
      process.env.RENDER_SERVICE_ID ||
      process.env.VERCEL ||
      process.env.RAILWAY_ENVIRONMENT
  );
}

function buildSupabaseDatabaseUrl() {
  const direct =
    process.env.SUPABASE_DATABASE_URL?.trim() || process.env.SUPABASE_DB_URL?.trim();
  if (direct) return direct;

  const password = process.env.SUPABASE_DB_PASSWORD?.trim();
  const ref = getSupabaseProjectRef();
  if (!password || !ref) return '';

  const host =
    process.env.SUPABASE_DB_HOST?.trim() ||
    process.env.SUPABASE_POOLER_HOST?.trim() ||
    `db.${ref}.supabase.co`;
  const isPooler = host.includes('pooler.supabase.com');
  const port = process.env.SUPABASE_DB_PORT?.trim() || (isPooler ? '6543' : '5432');
  const user =
    process.env.SUPABASE_DB_USER?.trim() || (isPooler ? `postgres.${ref}` : 'postgres');
  const database = process.env.SUPABASE_DB_NAME?.trim() || 'postgres';

  return `postgresql://${user}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
}

function pickUsablePostgresUrl(url) {
  const trimmed = url?.trim();
  if (!trimmed) return '';
  if (isCloudRuntime() && isLocalDatabaseHost(trimmed)) return '';
  return trimmed;
}

function resolveDatabaseUrl() {
  const databaseUrl = pickUsablePostgresUrl(process.env.DATABASE_URL);
  const postgresUrl = pickUsablePostgresUrl(process.env.POSTGRES_URL);
  const supabaseUrl = buildSupabaseDatabaseUrl();

  if (isCloudRuntime()) {
    return supabaseUrl || databaseUrl || postgresUrl || '';
  }

  return databaseUrl || postgresUrl || supabaseUrl || '';
}

function isSupabaseConfigured() {
  return Boolean(resolveSupabaseUrl() && (resolveSupabaseSecretKey() || resolveSupabasePublishableKey()));
}

function isSupabaseDatabaseUrl(connectionString) {
  if (!connectionString) return false;
  try {
    const host = new URL(connectionString).hostname.toLowerCase();
    return host.includes('supabase.co') || host.includes('pooler.supabase.com');
  } catch {
    return false;
  }
}

async function checkSupabaseApi() {
  if (!isSupabaseConfigured()) {
    return { ok: false, state: 'not_configured' };
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return { ok: false, state: 'missing_credentials' };
  }

  try {
    const { error } = await admin.from('roles').select('id', { head: true, count: 'exact' });

    if (!error) {
      return { ok: true, state: 'connected' };
    }

    if (error.code === 'PGRST205' || /does not exist/i.test(error.message || '')) {
      return { ok: true, state: 'api_ok' };
    }

    const jwksRes = await fetch(resolveSupabaseJwksUrl());
    if (jwksRes.ok) {
      return { ok: true, state: 'connected' };
    }

    return { ok: false, state: 'error' };
  } catch {
    return { ok: false, state: 'error' };
  }
}

module.exports = {
  getSupabaseProjectRef,
  resolveSupabaseUrl,
  resolveSupabaseJwksUrl,
  resolveDatabaseUrl,
  buildSupabaseDatabaseUrl,
  isSupabaseConfigured,
  isSupabaseDatabaseUrl,
  isCloudRuntime,
  isLocalDatabaseHost,
  getSupabaseAdmin,
  getSupabasePublic,
  checkSupabaseApi,
};
