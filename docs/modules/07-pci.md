# Module 7 — PCI (Project Controls Intelligence)

**Full name:** Project Controls Intelligence  
**Route:** `/dashboard/pci`  
**Status:** Production (AI copilot) — sessions stored in browser only

---

## What it does

AI assistant for EPC project controls — schedule health, earned value, critical path, progress validation, productivity, forecasting, and recovery planning. Attach schedules, progress reports, and cost data; get structured controls analysis in chat.

---

## Workflow — Dashboard → Configure → Attach → Chat → Save

```
Dashboard → Open workspace → Set EPC area/mode → Attach data (optional)
  → Chat with AI → Session auto-saved to localStorage → Re-open from Reports
```

| Step | What happens |
|------|----------------|
| **1. Dashboard** | Review capabilities; open workspace or stored analyses. |
| **2. Configure** | Set EPC area, analysis mode, and project type. |
| **3. Attach data** | Schedules, progress reports, EV data — client-side extraction (max **25,000 chars**). `.xer`/`.xml` accepted but mostly filename-only. |
| **4. Chat** | Ask controls questions or use quick prompts → `POST /api/ai/chat`. |
| **5. Auto-save** | Session saved to `pci_controls_sessions` in localStorage. |

### Analysis modes

| Mode | Use for |
|------|---------|
| **Project status assessment** | Area variance, ahead/on/behind schedule |
| **Critical path analysis** | Float erosion, near-critical threats |
| **Progress validation** | Claimed vs earned vs physical achievement |
| **Productivity analysis** | Bottlenecks, craft efficiency, throughput |
| **Earned value analysis** | PV, EV, AC, SPI, CPI with implications |
| **Forecasting** | Best / likely / worst completion scenarios |
| **Recovery analysis** | Fast-track, re-sequence, resource options |
| **Executive dashboard** | Health score, concerns, management actions |

### EPC areas

Full EPC lifecycle, Engineering, Procurement, Construction, Commissioning, Cost control, Planning & schedule

### Typical data inputs

Primavera P6 schedules, MDR registers, procurement/expediting reports, construction DWRs, cost & budget reports, commissioning/MC reports

---

## How it works (technical)

| Layer | Detail |
|-------|--------|
| **Client** | `PciWorkspace.jsx` |
| **API** | `POST /api/ai/chat` (same pipeline as ECI) |
| **Mode hints** | `buildModePrompt()` adds mode-specific instructions per message |
| **System prompt** | `PCI_SYSTEM_PROMPT` — 10-step methodology, never accept reported progress at face value |
| **maxTokens** | 2000 |
| **Persistence** | `pciSessionStorage.js` — localStorage only |

### API endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/ai/chat` | Controls analysis chat |
| GET | `/api/health` | OpenAI readiness check |

> No `/api/pci/*` routes. No Primavera parsing or SPI/CPI calculation outside LLM reasoning.

---

## Routes

| Path | Purpose |
|------|---------|
| `/dashboard/pci/dashboard` | Module overview |
| `/dashboard/pci/workspace` | Controls analysis workspace |
| `/dashboard/pci/workspace/:sessionId` | Resume session |
| `/dashboard/pci/reports` | Stored analyses (session list) |

---

## How to get output

| Output | Where |
|--------|-------|
| Chat responses | Structured per mode — SPI/CPI tables, float analysis, recovery options |
| Executive KPI tables | Executive dashboard mode |
| Forecast scenarios | Best/likely/worst in forecasting mode |
| Recovery action list | Prioritized actions with schedule gain and cost impact |
| Stored sessions | `/dashboard/pci/reports` — re-open any past analysis |

**Expected AI response structure:** Executive summary → health scores by area → KPI table (SPI, CPI, float, forecast) → critical path status → top concerns (ranked) → 30/60/90-day early warnings → recovery action plan with owners — facts vs assumptions separated.

---

## How to find issues

| Mode | What to look for |
|------|------------------|
| **Progress validation** | Claimed vs physical progress — unreliable reporting |
| **Critical path** | Float erosion, activities threatening completion |
| **Earned value** | SPI/CPI below 1.0 — schedule and cost overruns |
| **Recovery** | Prioritized actions with schedule gain and cost impact |
| **Executive** | Top concerns, 30/60/90-day early warnings |
| **Productivity** | Craft bottlenecks and throughput gaps |

Attach your latest schedule extract or progress report and use **Progress validation** or **Critical path analysis**. Issues appear **in chat text only** — no automated schedule parsing.

---

## Key files

| File | Role |
|------|------|
| `client/src/pages/dashboard/PciWorkspace.jsx` | Chat workspace |
| `client/src/pages/dashboard/PciReports.jsx` | Session list |
| `client/src/config/pciConfig.js` | Modes, areas, system prompt |
| `client/src/lib/pciSessionStorage.js` | localStorage persistence |
| `client/src/components/Dashboard/PciSidebar.jsx` | Module sidebar |
