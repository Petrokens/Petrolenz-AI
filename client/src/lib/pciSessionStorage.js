/** Persist PCI controls sessions in localStorage. */

import { PCI_WELCOME_MESSAGE } from '@/config/pciConfig';

const SESSIONS_KEY = 'pci_controls_sessions';
const ACTIVE_SESSION_KEY = 'pci_controls_active_session';
const MAX_SESSIONS = 50;

function generateSessionId() {
  return `pci-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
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

export function getActivePciSessionId() {
  return localStorage.getItem(ACTIVE_SESSION_KEY);
}

export function setActivePciSessionId(id) {
  if (id) localStorage.setItem(ACTIVE_SESSION_KEY, id);
  else localStorage.removeItem(ACTIVE_SESSION_KEY);
}

export function listPciSessions() {
  return readSessions().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getPciSession(id) {
  if (!id) return null;
  return readSessions().find((s) => s.id === id) || null;
}

export function buildPciSessionTitle(messages) {
  const firstUser = messages?.find((m) => m.role === 'user');
  if (!firstUser?.content) return 'New controls session';
  const text = String(firstUser.content).trim().replace(/\s+/g, ' ');
  return text.length > 60 ? `${text.slice(0, 57)}…` : text;
}

export function hasPciUserMessages(messages) {
  return messages?.some((m) => m.role === 'user');
}

export function createPciSession(overrides = {}) {
  const now = new Date().toISOString();
  const messages = overrides.messages || [
    { role: 'assistant', content: PCI_WELCOME_MESSAGE, timestamp: now },
  ];
  const session = {
    id: overrides.id || generateSessionId(),
    title: overrides.title || buildPciSessionTitle(messages),
    area: overrides.area ?? 'all',
    mode: overrides.mode ?? 'status',
    projectType: overrides.projectType ?? 'Oil & Gas',
    messages,
    attachments: overrides.attachments || [],
    createdAt: overrides.createdAt || now,
    updatedAt: now,
  };

  const sessions = readSessions().filter((s) => s.id !== session.id);
  sessions.unshift(session);
  writeSessions(sessions);
  setActivePciSessionId(session.id);
  return session;
}

export function savePciSession(session) {
  if (!session?.id) return null;
  const now = new Date().toISOString();
  const existing = getPciSession(session.id);
  const payload = {
    ...existing,
    ...session,
    title: buildPciSessionTitle(session.messages || existing?.messages),
    createdAt: session.createdAt || existing?.createdAt || now,
    updatedAt: now,
  };

  const sessions = readSessions();
  const index = sessions.findIndex((s) => s.id === payload.id);
  if (index >= 0) sessions[index] = { ...sessions[index], ...payload };
  else sessions.unshift(payload);

  writeSessions(sessions);
  setActivePciSessionId(payload.id);
  return payload;
}

export function deletePciSession(id) {
  const sessions = readSessions().filter((s) => s.id !== id);
  writeSessions(sessions);
  if (getActivePciSessionId() === id) {
    setActivePciSessionId(sessions[0]?.id || null);
  }
  return true;
}
