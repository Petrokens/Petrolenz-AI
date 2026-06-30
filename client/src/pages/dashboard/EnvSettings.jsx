import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Database,
  Globe,
  Loader2,
  Lock,
  RefreshCw,
  Server,
  Shield,
  Sliders,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { API_BASE_URL } from '@/config';
import { fetchSystemHealth } from '@/services/systemStatusService';
import { MAIN_SYSTEM_STATUS } from '@/lib/dashboardPaths';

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

function EnvSection({ title, description, children }) {
  return (
    <section className="mb-6 overflow-hidden rounded-xl border border-[#DCEBFF] bg-white shadow-sm dark:border-gray-600 dark:bg-gray-800">
      <div className="border-b border-[#DCEBFF] bg-[#FAFBFF] px-5 py-4 dark:border-gray-600 dark:bg-[#16172a]">
        <h2 className="text-base font-semibold text-[#0B4D99] dark:text-blue-400">{title}</h2>
        {description ? (
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{description}</p>
        ) : null}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function CopyField({ label, value }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-md bg-[#F2F6FF] px-2 py-1.5 text-xs text-gray-800 dark:bg-[#1e2438] dark:text-gray-200">
          {value || '—'}
        </code>
        <button
          type="button"
          onClick={copy}
          disabled={!value}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#DCEBFF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B4D99] transition hover:bg-[#F2F6FF] disabled:opacity-40 dark:border-gray-600 dark:bg-gray-800 dark:text-blue-300 dark:hover:bg-gray-700/50"
        >
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}

function envBadgeClass(env) {
  const e = (env || '').toLowerCase();
  if (e === 'production' || e === 'prod')
    return 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100';
  if (e === 'test' || e === 'staging' || e === 'stage')
    return 'bg-violet-100 text-violet-900 dark:bg-violet-900/40 dark:text-violet-100';
  return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100';
}

function HealthStatusChip({ error, loading, health }) {
  if (error) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800 ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900/50">
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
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
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
        API {health.status}
      </span>
    );
  }
  if (health?.status === 'starting' || health?.status === 'degraded') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900/50">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {health.status}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-600">
      Unknown
    </span>
  );
}

function MetricCell({ label, children, icon: Icon }) {
  return (
    <div className="rounded-lg border border-[#DCEBFF] bg-[#FAFBFF] p-3 dark:border-gray-600 dark:bg-[#16172a]">
      <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {Icon ? <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden /> : null}
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-gray-900 dark:text-gray-100">{children}</dd>
    </div>
  );
}

const SAFE_VITE_KEYS = ['MODE', 'DEV', 'PROD', 'SSR', 'BASE_URL'];

export default function EnvSettings() {
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [latencyMs, setLatencyMs] = useState(null);
  const [lastFetchAt, setLastFetchAt] = useState(null);
  const [autoSec, setAutoSec] = useState(0);
  const [copyReportDone, setCopyReportDone] = useState(false);

  const loadHealth = useCallback(async () => {
    setLoading(true);
    setHealthError(null);
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    try {
      const data = await fetchSystemHealth();
      const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      setLatencyMs(Math.round(t1 - t0));
      setHealth(data);
      setLastFetchAt(new Date().toISOString());
    } catch (err) {
      setHealth(null);
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Could not reach the API health endpoint.';
      setHealthError(msg);
      const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      setLatencyMs(Math.round(t1 - t0));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  useEffect(() => {
    if (autoSec <= 0) return undefined;
    const id = window.setInterval(() => {
      loadHealth();
    }, autoSec * 1000);
    return () => window.clearInterval(id);
  }, [autoSec, loadHealth]);

  const copyEnvReport = useCallback(async () => {
    const bundle = {
      generatedAt: new Date().toISOString(),
      client: {
        origin: typeof window !== 'undefined' ? window.location.origin : null,
        href: typeof window !== 'undefined' ? window.location.href : null,
        language: typeof navigator !== 'undefined' ? navigator.language : null,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
        vite: Object.fromEntries(
          SAFE_VITE_KEYS.map((k) => [k, import.meta.env[k]]).filter(([, v]) => v !== undefined)
        ),
        apiBaseUrl: API_BASE_URL,
      },
      request: {
        lastLatencyMs: latencyMs,
        lastFetchedAt: lastFetchAt,
        lastError: healthError,
      },
      health,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(bundle, null, 2));
      setCopyReportDone(true);
      window.setTimeout(() => setCopyReportDone(false), 2200);
    } catch {
      setCopyReportDone(false);
    }
  }, [health, healthError, lastFetchAt, latencyMs]);

  const viteMode = import.meta.env.MODE;
  const isProdBuild = import.meta.env.PROD;
  const viteBase = import.meta.env.BASE_URL;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const uaShort = ua.length > 96 ? `${ua.slice(0, 96)}…` : ua;

  const db = health?.services?.database;
  const mem = health?.runtime?.memoryMb;

  return (
    <div className="p-4 pb-12">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-1 flex-wrap items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F1FF] text-[#0B4D99] dark:bg-[#2a3f6f] dark:text-blue-200">
              <Sliders className="h-6 w-6" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#5874aa] dark:text-blue-200/80">
                  Operations
                </p>
                <HealthStatusChip error={healthError} loading={loading} health={health} />
              </div>
              <h1 className="mt-1 text-2xl font-bold text-[#0B4D99] dark:text-blue-300">Environment configuration</h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
                Client build targets, browser context, and live API runtime flags. Editing deployment values still happens
                in your host or <code className="text-xs">.env</code>; use this page to verify what is active after a
                release.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:shrink-0 lg:justify-end">
            <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <span className="whitespace-nowrap font-medium text-gray-700 dark:text-gray-300">Auto-refresh</span>
              <select
                value={autoSec}
                onChange={(e) => setAutoSec(Number(e.target.value))}
                className="rounded-lg border border-[#bfd4fb] bg-white px-2.5 py-2 text-sm text-[#0B4D99] shadow-sm dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-blue-200"
              >
                <option value={0}>Off</option>
                <option value={15}>15 s</option>
                <option value={30}>30 s</option>
                <option value={60}>60 s</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => copyEnvReport()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#bfd4fb] bg-white px-3 py-2 text-sm font-medium text-[#0B4D99] shadow-sm transition hover:bg-[#f0f6ff] dark:border-[#3b4b76] dark:bg-[#1d1f32] dark:text-blue-200 dark:hover:bg-[#252740]"
            >
              <Copy className="h-4 w-4 shrink-0" aria-hidden />
              {copyReportDone ? 'Copied report' : 'Copy environment report'}
            </button>
            <button
              type="button"
              onClick={loadHealth}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0B4D99] bg-[#0B4D99] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#093d80] disabled:opacity-60 dark:border-blue-500 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCw className="h-4 w-4" />}
              Refresh health
            </button>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-amber-200/80 bg-amber-50/90 p-4 text-sm text-amber-950 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100">
          <div className="flex gap-2">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-800 dark:text-amber-300" aria-hidden />
            <p>
              <span className="font-semibold">Secrets stay on the server.</span> Never put API keys or tokens in{' '}
              <code className="rounded bg-amber-100/80 px-1 py-px text-xs dark:bg-black/20">VITE_*</code> variables —
              they are embedded in the browser bundle. This screen only shows safe flags and public build metadata.
            </p>
          </div>
        </div>

        <EnvSection
          title="Client build"
          description="Resolved at build time from Vite. Public variables prefixed with VITE_ are compiled into the bundle."
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${envBadgeClass(viteMode)}`}
              >
                Vite mode: {viteMode}
              </span>
              <span className="inline-flex items-center rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-xs font-medium text-[#0B4D99] dark:bg-[#1e2a4a] dark:text-blue-200">
                {isProdBuild ? 'Production bundle' : 'Development bundle'}
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <CopyField label="App origin (this tab)" value={origin} />
              <CopyField label="API base URL" value={API_BASE_URL} />
            </div>
            <CopyField label="Vite BASE_URL" value={viteBase || '/'} />
            <div className="overflow-hidden rounded-lg border border-[#DCEBFF] dark:border-gray-600">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F2F6FF] text-gray-600 dark:bg-[#1a1c2e] dark:text-gray-400">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Vite public key</th>
                    <th className="px-3 py-2 font-semibold">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCEBFF] dark:divide-gray-600">
                  {SAFE_VITE_KEYS.map((key) => (
                    <tr key={key} className="bg-white/80 dark:bg-gray-800/80">
                      <td className="px-3 py-2 font-mono text-gray-700 dark:text-gray-300">{key}</td>
                      <td className="px-3 py-2 font-mono text-gray-900 dark:text-gray-100">
                        {String(import.meta.env[key] ?? '—')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              API URL is set in{' '}
              <code className="rounded bg-gray-100 px-1 py-0.5 dark:bg-gray-900">src/config.js</code>{' '}
              (<code className="rounded bg-gray-100 px-1 py-0.5 dark:bg-gray-900">API_URLS</code>) — development
              for <code className="rounded bg-gray-100 px-1 py-0.5 dark:bg-gray-900">npm run dev</code>, production
              for <code className="rounded bg-gray-100 px-1 py-0.5 dark:bg-gray-900">npm run build</code>.
            </p>
          </div>
        </EnvSection>

        <EnvSection
          title="Browser context"
          description="Useful when comparing staging vs production from support tickets."
        >
          <dl className="grid gap-3 sm:grid-cols-2">
            <MetricCell label="Language" icon={Globe}>
              {typeof navigator !== 'undefined' ? navigator.language : '—'}
            </MetricCell>
            <MetricCell label="Viewport" icon={Server}>
              {typeof window !== 'undefined'
                ? `${window.innerWidth}×${window.innerHeight}`
                : '—'}
            </MetricCell>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">User agent</p>
              <p className="mt-1 break-all font-mono text-xs leading-relaxed text-gray-800 dark:text-gray-200" title={ua}>
                {uaShort || '—'}
              </p>
            </div>
          </dl>
        </EnvSection>

        <EnvSection
          title="API server runtime"
          description="Live payload from GET /health — same endpoint as System Status (session headers are sent when you are logged in)."
        >
          <div className="flex flex-col gap-3 border-b border-[#DCEBFF] pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between dark:border-gray-600">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-400">
              <span className="inline-flex items-center gap-2">
                <Server className="h-4 w-4 shrink-0 text-[#0B4D99] dark:text-blue-400" aria-hidden />
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Loading…
                  </span>
                ) : health ? (
                  <span>
                    Server time:{' '}
                    <time className="font-medium text-gray-800 dark:text-gray-200">
                      {new Date(health.timestamp).toLocaleString()}
                    </time>
                  </span>
                ) : (
                  <span className="text-red-600 dark:text-red-400">No payload</span>
                )}
              </span>
              {latencyMs != null ? (
                <span className="text-xs text-gray-500 dark:text-gray-500">
                  Round-trip: <span className="font-medium text-gray-700 dark:text-gray-300">{latencyMs} ms</span>
                </span>
              ) : null}
            </div>
          </div>

          {healthError ? (
            <div className="mt-4 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
              <div>
                <p className="font-medium">Health request failed</p>
                <p className="mt-0.5 text-xs opacity-90">{healthError}</p>
              </div>
            </div>
          ) : null}

          {health && !loading ? (
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <MetricCell label="NODE_ENV" icon={Globe}>
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${envBadgeClass(health.environment)}`}
                >
                  {health.environment || '—'}
                </span>
              </MetricCell>
              <MetricCell label="Process uptime" icon={Server}>
                {formatUptime(health.uptimeSeconds)}
              </MetricCell>
              <MetricCell label="Node.js" icon={Server}>
                <span className="font-mono text-xs">{health.runtime?.node ?? '—'}</span>
              </MetricCell>
              <MetricCell label="PID" icon={Server}>{health.runtime?.pid ?? '—'}</MetricCell>
              <MetricCell label="Platform" icon={Server}>{health.runtime?.platform ?? '—'}</MetricCell>
              <MetricCell label="Memory (RSS)" icon={Server}>
                {mem?.rss != null ? `${mem.rss} MB` : '—'}
              </MetricCell>
              <MetricCell label="Heap used / total" icon={Server}>
                {mem?.heapUsed != null && mem?.heapTotal != null
                  ? `${mem.heapUsed} / ${mem.heapTotal} MB`
                  : '—'}
              </MetricCell>
              <MetricCell label="Database" icon={Database}>
                {db?.ok ? (
                  <span className="text-emerald-700 dark:text-emerald-400">
                    Connected ({db.engine || 'postgresql'} · {db.state})
                  </span>
                ) : (
                  <span className="text-amber-800 dark:text-amber-200">
                    {db?.state ?? 'Unavailable'}
                    {db?.engine ? ` · ${db.engine}` : ''}
                  </span>
                )}
              </MetricCell>
              <MetricCell label="OpenAI configured" icon={Sparkles}>
                {health.integrations?.openai ? (
                  <span className="text-emerald-700 dark:text-emerald-400">Yes (boolean flag)</span>
                ) : (
                  <span className="text-gray-600 dark:text-gray-400">No</span>
                )}
              </MetricCell>
              <MetricCell label="Supabase configured" icon={Shield}>
                {health.integrations?.supabase ? (
                  <span className="text-emerald-700 dark:text-emerald-400">
                    Yes
                    {health.services?.supabase?.ok
                      ? ` · API ${health.services.supabase.state}`
                      : health.services?.supabase?.state
                        ? ` · API ${health.services.supabase.state}`
                        : ''}
                    {health.integrations?.supabaseDatabase ? ' · DB URI set' : ''}
                  </span>
                ) : (
                  <span className="text-gray-600 dark:text-gray-400">No</span>
                )}
              </MetricCell>
            </dl>
          ) : null}
        </EnvSection>

        <EnvSection
          title="Release checklist"
          description="Quick reminders before pointing users at a new environment."
        >
          <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <li className="flex gap-2">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4D99] dark:text-blue-400" aria-hidden />
              <span>
                Production APIs should use HTTPS; cookies and CORS must match the dashboard origin you ship in the
                client build.
              </span>
            </li>
            <li className="flex gap-2">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4D99] dark:text-blue-400" aria-hidden />
              <span>
                Confirm <strong className="font-medium">Database</strong> above shows connected after deploy; if it stays
                unavailable, check <code className="text-xs">DATABASE_URL</code> in server <code className="text-xs">.env</code> and network access from the API host.
              </span>
            </li>
            <li className="flex gap-2">
              <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4D99] dark:text-blue-400" aria-hidden />
              <span>
                After incidents, use <strong className="font-medium">Copy environment report</strong> and attach the JSON
                to your ticket so support sees the same client and server snapshot.
              </span>
            </li>
          </ul>
        </EnvSection>

        <EnvSection title="Related" description="Service cards, session hints, and deeper diagnostics.">
          <Link
            to={MAIN_SYSTEM_STATUS}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DCEBFF] bg-[#F8FAFF] px-4 py-3 text-sm font-medium text-[#0B4D99] transition hover:bg-[#EEF4FF] dark:border-gray-600 dark:bg-[#1e2438] dark:text-blue-300 dark:hover:bg-[#252b45]"
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden />
            Open System Status
          </Link>
        </EnvSection>
      </div>
    </div>
  );
}
