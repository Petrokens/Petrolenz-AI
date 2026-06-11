/** Persist ECI copilot chat sessions in localStorage. */

import { ECI_WELCOME_MESSAGE } from '@/config/eciConfig';

const SESSIONS_KEY = 'eci_copilot_sessions';
const ACTIVE_SESSION_KEY = 'eci_copilot_active_session';
const MAX_SESSIONS = 50;

function generateSessionId() {
  return `eci-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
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

export function getActiveEciSessionId() {
  return localStorage.getItem(ACTIVE_SESSION_KEY);
}

export function setActiveEciSessionId(id) {
  if (id) localStorage.setItem(ACTIVE_SESSION_KEY, id);
  else localStorage.removeItem(ACTIVE_SESSION_KEY);
}

export function listEciSessions() {
  return readSessions().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getEciSession(id) {
  if (!id) return null;
  return readSessions().find((s) => s.id === id) || null;
}

export function buildEciSessionTitle(messages) {
  const firstUser = messages?.find((m) => m.role === 'user');
  if (!firstUser?.content) return 'New copilot session';
  const text = String(firstUser.content).trim().replace(/\s+/g, ' ');
  return text.length > 60 ? `${text.slice(0, 57)}…` : text;
}

export function hasEciUserMessages(messages) {
  return messages?.some((m) => m.role === 'user');
}

export function createEciSession(overrides = {}) {
  const now = new Date().toISOString();
  const messages = overrides.messages || [
    { role: 'assistant', content: ECI_WELCOME_MESSAGE, timestamp: now },
  ];
  const session = {
    id: overrides.id || generateSessionId(),
    title: overrides.title || buildEciSessionTitle(messages),
    discipline: overrides.discipline ?? 'multidisciplinary',
    mode: overrides.mode ?? 'general',
    projectType: overrides.projectType ?? 'Oil & Gas',
    messages,
    attachments: overrides.attachments || [],
    createdAt: overrides.createdAt || now,
    updatedAt: now,
  };

  const sessions = readSessions().filter((s) => s.id !== session.id);
  sessions.unshift(session);
  writeSessions(sessions);
  setActiveEciSessionId(session.id);
  return session;
}

export function saveEciSession(session) {
  if (!session?.id) return null;
  const now = new Date().toISOString();
  const existing = getEciSession(session.id);
  const payload = {
    ...existing,
    ...session,
    title: buildEciSessionTitle(session.messages || existing?.messages),
    createdAt: session.createdAt || existing?.createdAt || now,
    updatedAt: now,
  };

  const sessions = readSessions();
  const index = sessions.findIndex((s) => s.id === payload.id);
  if (index >= 0) {
    sessions[index] = { ...sessions[index], ...payload };
  } else {
    sessions.unshift(payload);
  }

  writeSessions(sessions);
  setActiveEciSessionId(payload.id);
  return payload;
}

export function deleteEciSession(id) {
  const sessions = readSessions().filter((s) => s.id !== id);
  writeSessions(sessions);
  if (getActiveEciSessionId() === id) {
    setActiveEciSessionId(sessions[0]?.id || null);
  }
  return true;
}
