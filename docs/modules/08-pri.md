# Module 8 — PRI (Project Risk Intelligence)

**Full name:** Project Risk Intelligence  
**Route:** `/dashboard/pri`  
**Status:** Production (AI copilot) — sessions stored in browser only

---

## What it does

AI risk analyst for EPC projects — identifies, ranks, and cascades risks across schedule, cost, engineering, procurement, construction, commissioning, contract, HSE, and interface domains. Includes predictive early warning and executive Top 20 risk dashboards.

---

## Workflow — Dashboard → Configure → Attach → Analyze → Save

```
Dashboard → Open workspace → Set risk domain/mode → Attach project data
  → AI analysis in chat → Visual panels update → Session auto-saved → Re-open from Reports
```

| Step | What happens |
|------|----------------|
| **1. Dashboard** | Review capabilities; open workspace or stored risk reports. |
| **2. Configure** | Set risk domain, analysis mode, and project type. |
| **3. Attach data** | MDR, schedules, TBE/TQ status, construction reports — max **25,000 chars** client-side extraction. |
| **4. AI analysis** | Chat response via `POST /api/ai/chat`. Health radar + lookahead panels flip from placeholder after first message. |
| **5. Auto-save** | Session saved to `pri_risk_sessions` in localStorage. |

### Analysis modes

| Mode | Use for |
|------|---------|
| **Project health assessment** | Green / amber / red by EPC area |
| **Critical path risk** | Float erosion, delay probability |
| **Engineering risk** | Revisions, IDC, design maturity |
| **Procurement risk** | Vendors, long lead, manufacturing |
| **Construction risk** | Productivity, materials, site access |
| **Commissioning risk** | MC, punch lists, vendor support |
| **Risk cascade analysis** | Root cause → downstream impacts |
| **Predictive early warning** | 30 / 60 / 90 day risk forecast |
| **Executive risk dashboard** | Top 20 risks with action plan |

### Risk domains

Full project risk profile, Schedule, Cost & commercial, Engineering, Procurement & vendor, Construction, Commissioning & startup, Contract & claims, HSE, Interface & brownfield

### Typical data inputs

MDR & deliverable registers, procurement/expediting reports, TBE/TQ and PO status, construction reports, Primavera schedules & lookaheads, cost reports & change orders, commissioning/MC/punch list reports

---

## How it works (technical)

| Layer | Detail |
|-------|--------|
| **Client** | `PriWorkspace.jsx` + `PriWorkspacePanels.jsx` |
| **API** | `POST /api/ai/chat` (same pipeline as ECI/PCI) |
| **System prompt** | `PRI_SYSTEM_PROMPT` — 8-step framework + AI risk scoring bands (90–100 Critical … 0–39 Low) |
| **maxTokens** | 3000 (highest of the three copilots) |
| **Visual panels** | Health radar (6 EPC areas) + lookahead strip (30/60/90) — **UI placeholders**, do not parse AI responses |
| **Persistence** | `priSessionStorage.js` — localStorage only |

### API endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/ai/chat` | Risk analysis chat |
| GET | `/api/health` | OpenAI readiness check |

> No `/api/pri/*` routes. Risk scores and Top 20 lists exist only in LLM chat output, not as parsed UI widgets.

---

## Routes

| Path | Purpose |
|------|---------|
| `/dashboard/pri/dashboard` | Module overview |
| `/dashboard/pri/workspace` | Risk analysis workspace |
| `/dashboard/pri/workspace/:sessionId` | Resume session |
| `/dashboard/pri/reports` | Stored risk sessions |

---

## How to get output

| Output | Where |
|--------|-------|
| Chat responses | Structured risk tables, cascade maps, management action plans |
| Health radar | 6 EPC area badges (placeholder until first message) |
| Lookahead strip | 30/60/90-day forecast panel (placeholder text) |
| Top 20 risk ranking | Executive mode — in chat only |
| Stored sessions | `/dashboard/pri/reports` — re-open any past analysis |

**Expected AI response structure:** Executive dashboard with health scores → top 20 risks table (rank, severity, probability, impact) → risk cascade matrix → delay prediction → cost overrun forecast → management action plan (action, owner, due date, priority).

---

## How to find issues

| Mode | What to look for |
|------|------------------|
| **Executive dashboard** | Top 20 risks ranked by severity × probability × impact |
| **Cascade analysis** | Root cause → downstream deliverable/schedule/financial impact chain |
| **Predictive** | 30/60/90-day early warnings not yet in status reports |
| **Engineering risk** | Revision churn, IDC backlog, design maturity gaps |
| **Procurement risk** | Long-lead items, vendor delays, manufacturing risks |
| **Construction risk** | Productivity decline, material shortages, access constraints |
| **Health assessment** | Amber/red EPC areas (chat + radar placeholder) |
| **Hidden risks** | AI surfaces risks not explicitly reported in status documents |

Attach project status reports and use **Executive risk dashboard** or **Predictive early warning**. PRI panels suggest structure but **do not consume AI responses** into scores or risk lists.

---

## Key files

| File | Role |
|------|------|
| `client/src/pages/dashboard/PriWorkspace.jsx` | Chat workspace |
| `client/src/pages/dashboard/PriReports.jsx` | Session list |
| `client/src/config/priConfig.js` | Modes, domains, system prompt |
| `client/src/lib/priSessionStorage.js` | localStorage persistence |
| `client/src/components/Dashboard/PriWorkspacePanels.jsx` | Radar & lookahead UI (placeholders) |
| `client/src/components/Dashboard/PriSidebar.jsx` | Module sidebar |
