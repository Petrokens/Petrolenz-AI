# Module 6 — ECI (Engineering Copilot Intelligence)

**Full name:** Engineering Copilot Intelligence  
**Route:** `/dashboard/eci`  
**Status:** Production (AI copilot) — sessions stored in browser only

---

## What it does

Multidisciplinary engineering AI assistant for Oil & Gas, Refinery, LNG, Petrochemical, Offshore, Power, and Infrastructure EPC projects. Ask technical questions, review deliverables, get decision support, troubleshoot problems, or draft engineering documents — all in a chat workspace.

---

## Workflow — Dashboard → Configure → Attach → Chat → Save

```
Dashboard → Open workspace → Set discipline/mode → Attach docs (optional)
  → Chat with AI → Session auto-saved to localStorage → Re-open from Reports
```

| Step | What happens |
|------|----------------|
| **1. Dashboard** | Review capabilities; open new workspace or resume stored session. |
| **2. Configure context** | Set discipline, response mode, and project type via composer dropdowns. |
| **3. Attach documents** | Optional — client-side text extraction from PDF/DOCX/TXT (max **20,000 chars**). Excel/CAD → filename only. |
| **4. Chat** | Type a prompt or use quick prompts → `POST /api/ai/chat` → markdown response. |
| **5. Auto-save** | Session saved to browser `localStorage` after each exchange (max 50 sessions). |

### Response modes

| Mode | Use for |
|------|---------|
| **General Q&A** | Concepts, standards, engineering guidance |
| **Engineering review** | Technical accuracy, codes, completeness |
| **Decision support** | Options, risks, cost & schedule implications |
| **Troubleshooting** | Root cause, verification, mitigation |
| **Deliverable draft** | Reports, TBE/TQ, method statements |

### Disciplines (15)

Process, Mechanical, Piping, Pipeline, Civil & Structural, Electrical, Instrumentation & Control, Telecom, HVAC, Safety, Marine/Offshore, Procurement, Construction, Commissioning, Multidisciplinary

---

## How it works (technical)

| Layer | Detail |
|-------|--------|
| **Client** | `EciWorkspace.jsx` → `callOpenRouterAPI()` |
| **API** | `POST /api/ai/chat` — only backend endpoint used |
| **Health check** | `GET /api/health` before first chat |
| **Payload** | `prompt`, `content` (attachments), `systemPrompt`, `conversationHistory` (last 8 turns) |
| **Server** | `aiController.js` → `copilotChatService.js` → OpenAI |
| **maxTokens** | 1200 |
| **Casual greetings** | `getEciCasualReply()` — no API call for "hi" / "thanks" |
| **Persistence** | `eciSessionStorage.js` — `eci_copilot_sessions` in localStorage |

### Session object

`id`, `title`, `discipline`, `mode`, `projectType`, `messages`, `attachments`, `createdAt`, `updatedAt`

### API endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/ai/chat` | Copilot chat |
| GET | `/api/health` | OpenAI readiness check |

> No `/api/eci/*` routes. No server-side session store or PDF export.

---

## Routes

| Path | Purpose |
|------|---------|
| `/dashboard/eci/dashboard` | Module overview |
| `/dashboard/eci/workspace` | New copilot session |
| `/dashboard/eci/workspace/:sessionId` | Resume session |
| `/dashboard/eci/reports` | Stored sessions list (not PDF reports) |

---

## How to get output

| Output | Where |
|--------|-------|
| Chat transcript | Workspace — markdown-formatted AI responses |
| Structured sections | Executive Summary, Technical Analysis, Risks, Recommendations, Follow-Up Actions (prompt-defined) |
| Deliverable drafts | Deliverable mode — structured docs in chat |
| Stored sessions | `/dashboard/eci/reports` — click to re-open |
| Copy text | Select and copy from chat messages |

**Expected AI response structure:** Executive Summary → Technical Analysis → Risks & Considerations → Discipline Impacts → Recommendations → Alternative Approaches → Follow-Up Actions

---

## How to find issues

| Mode | What AI checks |
|------|----------------|
| **Engineering review** | Technical accuracy, code compliance (ASME, API, IEC), completeness, constructability, safety |
| **Troubleshooting** | Root cause, verification steps, mitigation options |
| **Decision support** | Risk trade-offs, cost/schedule implications |
| **Quick prompts** | e.g. "Review this deliverable for technical completeness and code compliance" |

Attach your deliverable (PDF/Word) and use **Engineering review** mode. Issues appear **in chat text only** — no structured issue list or severity scoring in UI.

---

## Key files

| File | Role |
|------|------|
| `client/src/pages/dashboard/EciWorkspace.jsx` | Chat workspace |
| `client/src/pages/dashboard/EciReports.jsx` | Session list |
| `client/src/config/eciConfig.js` | Modes, disciplines, system prompt |
| `client/src/lib/eciSessionStorage.js` | localStorage persistence |
| `client/src/components/Dashboard/EciSidebar.jsx` | Module sidebar |
