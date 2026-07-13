const { pool } = require('../config/db');
const {
  isSupabaseConfigured,
  isSupabaseDatabaseUrl,
  resolveDatabaseUrl,
  checkSupabaseApi,
} = require('../config/supabase');

/**
 * Lightweight health payload for the dashboard system-status page.
 * No auth required — same info a load balancer would use.
 */
async function getHealth(req, res) {
  let dbOk = false;
  let dbLabel = 'disconnected';

  try {
    await pool.query('SELECT 1');
    dbOk = true;
    dbLabel = 'connected';
  } catch {
    dbOk = false;
    dbLabel = 'error';
  }

  const supabaseApi = await checkSupabaseApi();
  const mem = process.memoryUsage();

  const payload = {
    status: dbOk && (!isSupabaseConfigured() || supabaseApi.ok) ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    runtime: {
      node: process.version,
      platform: process.platform,
      pid: process.pid,
      memoryMb: {
        rss: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
        heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10,
        heapTotal: Math.round((mem.heapTotal / 1024 / 1024) * 10) / 10,
      },
    },
    /** Flags only — never expose secret values. */
    integrations: {
      openai: Boolean(process.env.OPENAI_API_KEY?.trim()),
      groq: Boolean(process.env.GROQ_API_KEY?.trim()),
      /** ECI / PCI / PRI chat requires OpenAI. */
      aiReady: Boolean(process.env.OPENAI_API_KEY?.trim()),
      supabase: isSupabaseConfigured(),
      supabaseDatabase: isSupabaseDatabaseUrl(resolveDatabaseUrl()),
    },
    services: {
      api: { ok: true },
      database: {
        ok: dbOk,
        state: dbLabel,
        engine: 'postgresql',
      },
      supabase: {
        ok: supabaseApi.ok,
        state: supabaseApi.state,
      },
    },
  };

  res.status(200).json(payload);
}

module.exports = { getHealth };
