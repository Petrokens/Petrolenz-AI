/** Persist PRI risk sessions in localStorage. */

import { PRI_WELCOME_MESSAGE } from '@/config/priConfig';

const SESSIONS_KEY = 'pri_risk_sessions';
const ACTIVE_SESSION_KEY = 'pri_risk_active_session';
const MAX_SESSIONS = 50;

function generateSessionId() {
  return `pri-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeSessions(sessions) {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions.slice(0, MAX_SESSIONS)));
}

export function getActivePriSessionId() {
  return localStorage.getItem(ACTIVE_SESSION_KEY);
}

export function setActivePriSessionId(id) {
  if (id) localStorage.setItem(ACTIVE_SESSION_KEY, id);
  else localStorage.removeItem(ACTIVE_SESSION_KEY);
}

export function listPriSessions() {
  return readSessions().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getPriSession(id) {
  if (!id) return null;
  return readSessions().find((s) => s.id === id) || null;
}

export function buildPriSessionTitle(messages) {
  const firstUser = messages?.find((m) => m.role === 'user');
  if (!firstUser?.content) return 'New risk session';
  const text = String(firstUser.content).trim().replace(/\s+/g, ' ');
  return text.length > 60 ? `${text.slice(0, 57)}…` : text;
}

export function hasPriUserMessages(messages) {
  return messages?.some((m) => m.role === 'user');
}

export function createPriSession(overrides = {}) {
  const now = new Date().toISOString();
  const messages = overrides.messages || [
    { role: 'assistant', content: PRI_WELCOME_MESSAGE, timestamp: now },
  ];
  const session = {
    id: overrides.id || generateSessionId(),
    title: overrides.title || buildPriSessionTitle(messages),
    domain: overrides.domain ?? 'all',
    mode: overrides.mode ?? 'health',
    projectType: overrides.projectType ?? 'Oil & Gas',
    messages,
    attachments: overrides.attachments || [],
    createdAt: overrides.createdAt || now,
    updatedAt: now,
  };

  const sessions = readSessions().filter((s) => s.id !== session.id);
  sessions.unshift(session);
  writeSessions(sessions);
  setActivePriSessionId(session.id);
  return session;
}

export function savePriSession(session) {
  if (!session?.id) return null;
  const now = new Date().toISOString();
  const existing = getPriSession(session.id);
  const payload = {
    ...existing,
    ...session,
    title: buildPriSessionTitle(session.messages || existing?.messages),
    createdAt: session.createdAt || existing?.createdAt || now,
    updatedAt: now,
  };

  const sessions = readSessions();
  const index = sessions.findIndex((s) => s.id === payload.id);
  if (index >= 0) sessions[index] = { ...sessions[index], ...payload };
  else sessions.unshift(payload);

  writeSessions(sessions);
  setActivePriSessionId(payload.id);
  return payload;
}

export function deletePriSession(id) {
  const sessions = readSessions().filter((s) => s.id !== id);
  writeSessions(sessions);
  if (getActivePriSessionId() === id) {
    setActivePriSessionId(sessions[0]?.id || null);
  }
  return true;
}
