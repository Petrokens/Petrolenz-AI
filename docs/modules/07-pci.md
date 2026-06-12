# PCI — Project Controls Intelligence

## Description

Project Controls Intelligence (PCI) is Petrolenz AI’s EPC project controls assistant. It validates schedule health, earned value performance, critical path status, progress claims, productivity, forecasting, and recovery planning across engineering, procurement, construction, and commissioning — using attached schedules, progress reports, and cost data as evidence.

**Route:** `/dashboard/pci`  
**Status:** Production (AI copilot)

---

## Problem

Project controls teams struggle to get reliable, actionable intelligence from project data:

- Reported progress is often overstated — physical achievement does not match claimed %
- Critical path threats and float erosion are identified too late for effective recovery
- SPI and CPI trends require manual spreadsheet analysis across multiple reports
- Recovery options are discussed in meetings without structured cost/schedule trade-offs
- Executive dashboards are assembled manually — inconsistent format and delayed
- Schedule, cost, and procurement data sit in separate systems with no unified analysis

---

## Solution

Petrolenz PCI provides an AI-powered project controls advisor:

- **EPC area context** — full lifecycle, engineering, procurement, construction, commissioning, cost, schedule
- **Analysis modes** — status assessment, critical path, progress validation, productivity, EVA, forecasting, recovery, executive dashboard
- **Document attachment** — Primavera extracts, progress reports, cost reports (client-side extraction, up to 25,000 chars)
- **Structured AI responses** — health scores, SPI/CPI tables, float analysis, recovery action plans
- **Progress validation philosophy** — never accept reported progress at face value; validate claimed vs earned vs physical
- **Session persistence** — analyses auto-saved and re-openable from Reports

---

## Workflow

```
User Login → Open PCI Dashboard → Open Workspace → Select EPC Area & Analysis Mode
  → Set Project Type → Attach Schedule / Progress / Cost Data (Optional)
  → Enter Controls Question or Quick Prompt → AI LLM Processing
  → Structured Controls Analysis in Chat → Continue Conversation
  → Auto-Save Session → Re-Open from Reports
```

### Step-by-step

| Step | Action |
|------|--------|
| 1 | User logs in and opens PCI dashboard |
| 2 | Click **Open workspace** — new or resume existing session |
| 3 | Select EPC area (full lifecycle, engineering, procurement, construction, commissioning, cost, schedule) |
| 4 | Select analysis mode (status, critical path, progress validation, EVA, forecasting, recovery, executive) |
| 5 | Select project type (Oil & Gas, Refinery, LNG, Offshore, etc.) |
| 6 | Optionally attach data — P6 schedule extract, progress report, cost report (up to 25,000 chars) |
| 7 | Type a controls question or select a quick prompt |
| 8 | AI processes with PCI system prompt and mode-specific instructions |
| 9 | Structured response — health scores, KPI tables, concerns, recovery options |
| 10 | Continue conversation — session auto-saved after each exchange |
| 11 | Re-open any past analysis from PCI Reports page |

---

## Input & Output

### Input

| Item | Details |
|------|---------|
| **User prompt** | Controls question, progress challenge, or recovery scenario |
| **EPC area** | Full lifecycle, Engineering, Procurement, Construction, Commissioning, Cost control, Planning & schedule |
| **Analysis mode** | Status assessment, Critical path, Progress validation, Productivity, Earned value (EVA), Forecasting, Recovery, Executive dashboard |
| **Project type** | Oil & Gas, Refinery, LNG, Offshore, Petrochemical, Power, Marine, Infrastructure |
| **Attachments** | P6 schedule extracts, MDR registers, progress reports, cost reports, commissioning reports (optional — up to 25,000 chars) |
| **Conversation history** | Last 8 turns for context continuity |

### Output

| Item | Details |
|------|---------|
| **Executive summary** | Project health overview with area variance |
| **Health scores** | Green / amber / red by EPC area |
| **KPI table** | SPI, CPI, float, forecast completion, cost at completion |
| **Critical path status** | Near-critical activities, float erosion, delay threats |
| **Progress validation** | Claimed vs earned vs physical achievement analysis |
| **Top concerns** | Ranked issues with schedule and cost impact |
| **Early warnings** | 30 / 60 / 90-day outlook |
| **Recovery action plan** | Prioritized actions with schedule gain, cost impact, and owner |
| **Forecast scenarios** | Best / likely / worst completion and cost outcomes |
| **Saved sessions** | Full analysis history — title, area, mode, date |

---

## Benefits

- **Reliable progress intelligence** — challenges overstated claims with evidence-based analysis
- **Earlier recovery** — critical path threats and float erosion flagged before impact
- **Faster executive reporting** — structured dashboard output in minutes, not days
- **EVA clarity** — SPI/CPI trends with plain-language implications for management
- **Structured recovery** — prioritized actions with schedule gain and cost trade-offs
- **Multi-area coverage** — one advisor across engineering, procurement, construction, and commissioning
- **Session continuity** — past analyses saved and re-openable for trend tracking
- **Controls team uplift** — AI-assisted analysis reduces manual spreadsheet work
