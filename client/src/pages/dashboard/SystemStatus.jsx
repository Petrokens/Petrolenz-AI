import { useCallback, useEffect, useMemo, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Gauge,
  Loader2,
  RefreshCw,
  Server,
  Shield,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { API_BASE_URL } from '@/config';
import { fetchSystemHealth } from '@/services/systemStatusService';

function formatUptime(seconds) {
  if (seconds == null || Number.isNaN(seconds)) return '—';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const parts = [];
  if (d) parts.push(`${d}d`);
  if (h || d) parts.push(`${h}h`);
  parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(' ');
}

function formatTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function formatLatency(ms) {
  if (ms == null || Number.isNaN(ms)) return '—';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

function StatusDot({ ok, warn }) {
  if (ok) {
    return (
      <span className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.25)]" />
    );
  }
  if (warn) {
    return (
      <span className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500 shadow-[0_0_0_3px_rgba(245,158,11,0.25)]" />
    );
  }
  return (
    <span className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.25)]" />
  );
}

function ServiceCard({ icon: Icon, title, subtitle, ok, warn, details }) {
  return (
    <div className="flex flex-col rounded-xl border border-[#DCEBFF] bg-white/95 shadow-sm transition-shadow hover:shadow-md dark:border-[#2a2b4f] dark:bg-[#15162a]">
      <div className="flex items-start gap-3 border-b border-[#DCEBFF] bg-[#FAFBFF] px-4 py-3 dark:border-[#2a2b4f] dark:bg-[#16172a]">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F1FF] text-[#0B4D99] dark:bg-[#2a3f6f] dark:text-blue-200">
          <Icon className="h-5 w-5" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[#0B4D99] dark:text-blue-300">{title}</h2>
            <StatusDot ok={ok} warn={warn} />
          </div>
          {subtitle ? <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-400">{subtitle}</p> : null}
        </div>
        {ok ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="OK" />
        ) : warn ? (
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-label="Warning" />
        ) : (
          <XCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" aria-label="Error" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-4 py-3 text-xs text-gray-600 dark:text-gray-300">{details}</div>
    </div>
  );
}

function readSessionHint() {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      return { hasToken: false, label: 'No access token in storage', exp: null };
    }
    const decoded = jwtDecode(token);
    const expSec = decoded.exp;
    if (!expSec) return { hasToken: true, label: 'Session active', exp: null };
    const expMs = expSec * 1000;
    const remainingMin = Math.round((expMs - Date.now()) / 60000);
    if (remainingMin < 0) return { hasToken: true, label: 'Access token expired', exp: new Date(expMs) };
    if (remainingMin < 15) {
      return { hasToken: true, label: `Expires in ~${remainingMin} min`, exp: new Date(expMs), warn: true };
    }
    return {
      hasToken: true,
      label: `Access token valid (~${remainingMin} min remaining)`,
      exp: new Date(expMs),
    };
  } catch {
    return { hasToken: true, label: 'Session present', exp: null };
  }
}

function OverallChip({ error, loading, health }) {
  if (error) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800 ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900/50">
        <XCircle className="h-3.5 w-3.5" aria-hidden />
        Unreachable
      </span>
    );
  }
  if (loading && !health) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-600">
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
        Checking
      </span>
    );
  }
  if (health?.status === 'ok') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-200 dark:ring-emerald-900/50">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
        Healthy
      </span>
    );
  }
  if (health?.status === 'starting' || health?.status === 'degraded') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900/50">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
        Degraded
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-600">
      Unknown
    </span>
  );
}

export default function SystemStatus() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetchAt, setLastFetchAt] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [autoSec, setAutoSec] = useState(0);
  const [copyDone, setCopyDone] = useState(false);
  /** Bumps on an interval so session countdown stays fresh. */
  const [sessionTick, setSessionTick] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    try {
      const data = await fetchSystemHealth();
      const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      setLatencyMs(Math.round(t1 - t0));
      setHealth(data);
      setLastFetchAt(new Date().toISOString());
    } catch (e) {
      const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      setLatencyMs(Math.round(t1 - t0));
      setHealth(null);
      setError(e?.response?.data?.error || e?.message || 'Could not reach the API');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (autoSec <= 0) return undefined;
    const id = window.setInterval(() => {
      load();
    }, autoSec * 1000);
    return () => window.clearInterval(id);
  }, [autoSec, load]);

  useEffect(() => {
    const id = window.setInterval(() => setSessionTick((n) => n + 1), 20000);
    return () => window.clearInterval(id);
  }, []);

  const session = useMemo(() => readSessionHint(), [lastFetchAt, sessionTick]);

  const overallOk = health?.status === 'ok';
  const overallWarn = health?.status === 'starting' || health?.status === 'degraded';

  const db = health?.services?.database;
  const dbOk = Boolean(db?.ok);
  const dbWarn = !dbOk && db?.state === 'connecting';

  const payloadAgeMs = useMemo(() => {
    if (!health?.timestamp || !lastFetchAt) return null;
    const server = new Date(health.timestamp).getTime();
    const received = new Date(lastFetchAt).getTime();
    return received - server;
  }, [health?.timestamp, lastFetchAt]);

  const copyDiagnostics = useCallback(async () => {
    const bundle = {
      generatedAt: new Date().toISOString(),
      client: {
        mode: import.meta.env.MODE,
        origin: typeof window !== 'undefined' ? window.location.origin : null,
        apiBaseUrl: API_BASE_URL,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      },
      request: {
        lastLatencyMs: latencyMs,
        lastError: error,
        lastFetchedAt: lastFetchAt,
      },
      health,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(bundle, null, 2));
      setCopyDone(true);
      window.setTimeout(() => setCopyDone(false), 2200);
    } catch {
      setCopyDone(false);
    }
  }, [error, health, lastFetchAt, latencyMs]);

  const rt = health?.runtime;
  const integ = health?.integrations;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <header className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5874aa] dark:text-blue-200/80">
              Operations
            </p>
            <OverallChip error={error} loading={loading} health={health} />
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#0B4D99] dark:text-blue-300">System status</h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-300">
            Live checks against the Petrolenz API, process metrics, and your browser session. Copy diagnostics to share
            with support after incidents.
          </p>
        </header>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
          <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <span className="whitespace-nowrap font-medium text-gray-700 dark:text-gray-300">Auto-refresh</span>
            <select
              value={autoSec}
              onChange={(e) => setAutoSec(Number(e.target.value))}
              className="rounded-lg border border-[#bfd4fb] bg-white px-2.5 py-2 text-sm text-[#0B4D99] shadow-sm dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-blue-200"
            >
              <option value={0}>Off</option>
              <option value={30}>30 s</option>
              <option value={60}>60 s</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => copyDiagnostics()}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#bfd4fb] bg-white px-3 py-2 text-sm font-medium text-[#0B4D99] shadow-sm transition hover:bg-[#f0f6ff] dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-blue-200 dark:hover:bg-[#252740]"
          >
            <Copy className="h-4 w-4 shrink-0" aria-hidden />
            {copyDone ? 'Copied' : 'Copy diagnostics'}
          </button>
          <button
            type="button"
            onClick={() => load()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0B4D99] bg-[#0B4D99] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#093d80] disabled:opacity-60 dark:border-blue-500 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCw className="h-4 w-4" aria-hidden />}
            Refresh
          </button>
        </div>
      </div>

      {/* Summary */}
      <section className="rounded-2xl border border-[#DCEBFF] bg-gradient-to-r from-[#f8fbff] via-white to-[#eef4ff] p-5 shadow-sm dark:border-[#2a2b4f] dark:from-[#1a1c2e] dark:via-[#15162a] dark:to-[#1a1c2e]">
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0B4D99]/10 text-[#0B4D99] dark:bg-blue-500/20 dark:text-blue-200">
            <Gauge className="h-7 w-7" aria-hidden />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Overall</p>
            {error ? (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            ) : loading && !health ? (
              <p className="text-sm text-gray-600 dark:text-gray-400">Checking services…</p>
            ) : overallOk ? (
              <p className="text-sm text-emerald-800 dark:text-emerald-200">
                API and database report healthy. Integrations and memory look normal for a running Node process.
              </p>
            ) : overallWarn ? (
              <p className="text-sm text-amber-900 dark:text-amber-100">
                {health?.status === 'starting'
                  ? 'API is up; database is still connecting.'
                  : 'API is up; database is not fully connected — verify DATABASE_URL on the server and network.'}
              </p>
            ) : (
              <p className="text-sm text-gray-700 dark:text-gray-300">Status unavailable.</p>
            )}
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
              {lastFetchAt ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  Checked {formatTime(lastFetchAt)}
                </span>
              ) : null}
              {latencyMs != null ? (
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  Round-trip {formatLatency(latencyMs)}
                </span>
              ) : null}
              {payloadAgeMs != null && payloadAgeMs >= 0 && payloadAgeMs < 120000 ? (
                <span title="Time between server timestamp on the payload and when your browser recorded receipt">
                  Payload age ~{formatLatency(payloadAgeMs)}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Service grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        <ServiceCard
          icon={Server}
          title="API server"
          subtitle="Express · Node runtime"
          ok={!error && Boolean(health)}
          warn={false}
          details={
            health ? (
              <>
                <p>
                  <span className="font-medium text-gray-800 dark:text-gray-200">Environment:</span>{' '}
                  {health.environment}
                </p>
                <p>
                  <span className="font-medium text-gray-800 dark:text-gray-200">Uptime:</span>{' '}
                  {formatUptime(health.uptimeSeconds)}
                </p>
                <p>
                  <span className="font-medium text-gray-800 dark:text-gray-200">Server time:</span>{' '}
                  {formatTime(health.timestamp)}
                </p>
                {rt ? (
                  <>
                    <p>
                      <span className="font-medium text-gray-800 dark:text-gray-200">Node:</span> {rt.node} ·{' '}
                      {rt.platform} · PID {rt.pid}
                    </p>
                    {rt.memoryMb ? (
                      <p>
                        <span className="font-medium text-gray-800 dark:text-gray-200">Memory:</span> RSS{' '}
                        {rt.memoryMb.rss} MB · heap {rt.memoryMb.heapUsed}/{rt.memoryMb.heapTotal} MB
                      </p>
                    ) : null}
                  </>
                ) : null}
                {integ ? (
                  <p className="flex flex-wrap items-center gap-1.5">
                    <span className="font-medium text-gray-800 dark:text-gray-200">OpenAI API key:</span>
                    {integ.openai ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                        <Sparkles className="h-3 w-3" aria-hidden />
                        Configured
                      </span>
                    ) : (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Not set
                      </span>
                    )}
                  </p>
                ) : null}
              </>
            ) : error ? (
              <p className="text-red-600 dark:text-red-400">No response from /api/health. Is the backend running?</p>
            ) : (
              <p className="flex items-center gap-2 text-gray-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                Loading…
              </p>
            )
          }
        />

        <ServiceCard
          icon={Database}
          title="PostgreSQL"
          subtitle={db?.engine ? `${db.engine} connection` : 'Database connection'}
          ok={dbOk}
          warn={dbWarn}
          details={
            health ? (
              <>
                <p>
                  <span className="font-medium text-gray-800 dark:text-gray-200">State:</span> {db?.state ?? 'unknown'}
                </p>
                {db?.engine ? (
                  <p>
                    <span className="font-medium text-gray-800 dark:text-gray-200">Engine:</span> {db.engine}
                  </p>
                ) : null}
                <p className="text-gray-500 dark:text-gray-400">
                  {dbOk
                    ? 'Ready for reads and writes.'
                    : dbWarn
                      ? 'Connection in progress — retry in a moment.'
                      : 'Not connected. Check DATABASE_URL in server/.env and server logs.'}
                </p>
              </>
            ) : (
              <p className="text-gray-500">Waiting for API…</p>
            )
          }
        />

        <ServiceCard
          icon={Shield}
          title="Browser session"
          subtitle="Access token (this device)"
          ok={session.hasToken && !session.warn}
          warn={session.warn}
          details={
            <>
              <p>{session.label}</p>
              {session.exp ? (
                <p>
                  <span className="font-medium text-gray-800 dark:text-gray-200">Expiry:</span>{' '}
                  {session.exp.toLocaleString()}
                </p>
              ) : null}
            </>
          }
        />

        <ServiceCard
          icon={Activity}
          title="Client & routing"
          subtitle="This browser · Vite app"
          ok
          warn={false}
          details={
            <>
              <p>
                <span className="font-medium text-gray-800 dark:text-gray-200">Mode:</span> {import.meta.env.MODE}
              </p>
              <p className="break-all">
                <span className="font-medium text-gray-800 dark:text-gray-200">API base:</span> {API_BASE_URL}
              </p>
              <p className="break-all text-gray-500 dark:text-gray-400">
                <span className="font-medium text-gray-700 dark:text-gray-300">Origin:</span>{' '}
                {typeof window !== 'undefined' ? window.location.origin : '—'}
              </p>
              <p className="text-gray-500 dark:text-gray-400">
                QA/QC and TBE & TQ workspaces share this session; hub pages use the same layout as here.
              </p>
            </>
          }
        />
      </div>
    </div>
  );
}
