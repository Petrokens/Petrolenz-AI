const mongoose = require('mongoose');

const MONGO_STATE = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Lightweight health payload for the dashboard system-status page.
 * No auth required — same info a load balancer would use.
 */
function getHealth(req, res) {
  const readyState = mongoose.connection.readyState;
  const mongoLabel = MONGO_STATE[readyState] ?? 'unknown';
  const dbOk = readyState === 1;
  const mem = process.memoryUsage();

  const payload = {
    status: dbOk ? 'ok' : readyState === 2 ? 'starting' : 'degraded',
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
    },
    services: {
      api: { ok: true },
      database: {
        ok: dbOk,
        state: mongoLabel,
        readyState,
      },
    },
  };

  res.status(200).json(payload);
}

module.exports = { getHealth };
