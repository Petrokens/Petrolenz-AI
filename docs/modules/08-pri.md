# PRI — Project Risk Intelligence

## Description

Project Risk Intelligence (PRI) is Petrolenz AI’s EPC risk prediction and early warning system. It identifies, ranks, and cascades risks across schedule, cost, engineering, procurement, construction, commissioning, contract, HSE, and interface domains — producing Top-20 risk rankings, cascade analysis, predictive 30/60/90-day outlooks, and management action plans from attached project evidence.

**Route:** `/dashboard/pri`  
**Status:** Production (AI copilot)

---

## Problem

EPC projects accumulate risks that are identified too late or not ranked consistently:

- Risk registers are static documents — not updated with live project intelligence
- Hidden risks in status reports, schedules, and procurement data are not surfaced systematically
- Risk cascade effects (one delay triggering multiple downstream impacts) are assessed manually
- Executive risk reviews lack a consistent Top-20 format with severity × probability × impact scoring
- 30/60/90-day early warnings require senior judgment — not available on demand
- Cross-domain risks (engineering + procurement + construction interface) are missed in siloed reviews

---

## Solution

Petrolenz PRI provides an AI-powered risk analyst for EPC projects:

- **Risk domain context** — schedule, cost, engineering, procurement, construction, commissioning, contract, HSE, interface
- **Analysis modes** — health assessment, critical path risk, engineering risk, procurement risk, construction risk, commissioning risk, cascade analysis, predictive early warning, executive dashboard
- **Document attachment** — MDR registers, schedules, TBE/TQ status, construction reports, cost reports (up to 25,000 chars)
- **Structured AI responses** — Top-20 risk table, cascade matrix, management action plan
- **Visual panels** — health radar and 30/60/90-day lookahead strip in workspace
- **Session persistence** — risk analyses auto-saved and re-openable from Reports

---

## Workflow

```
User Login → Open PRI Dashboard → Open Workspace → Select Risk Domain & Analysis Mode
  → Set Project Type → Attach Project Data (MDR, Schedule, Reports) (Optional)
  → Enter Risk Question or Quick Prompt → AI LLM Processing
  → Structured Risk Analysis in Chat → Review Health Radar & Lookahead Panels
  → Continue Conversation → Auto-Save Session → Re-Open from Reports
```

### Step-by-step

| Step | Action |
|------|--------|
| 1 | User logs in and opens PRI dashboard |
| 2 | Click **Open workspace** — new or resume existing session |
| 3 | Select risk domain (schedule, cost, engineering, procurement, construction, commissioning, contract, HSE, interface) |
| 4 | Select analysis mode (health, critical path risk, engineering risk, cascade, predictive, executive) |
| 5 | Select project type (Oil & Gas, Refinery, LNG, Offshore, etc.) |
| 6 | Optionally attach project data — MDR, schedule, procurement reports, construction reports (up to 25,000 chars) |
| 7 | Type a risk question or select a quick prompt |
| 8 | AI processes with PRI system prompt and mode-specific instructions |
| 9 | Structured response — Top-20 risks, cascade map, management action plan |
| 10 | Health radar and lookahead panels update in workspace |
| 11 | Continue conversation — session auto-saved after each exchange |
| 12 | Re-open any past risk analysis from PRI Reports page |

---

## Input & Output

### Input

| Item | Details |
|------|---------|
| **User prompt** | Risk question, status challenge, or early warning request |
| **Risk domain** | Full project profile, Schedule, Cost & commercial, Engineering, Procurement & vendor, Construction, Commissioning, Contract & claims, HSE, Interface & brownfield |
| **Analysis mode** | Health assessment, Critical path risk, Engineering risk, Procurement risk, Construction risk, Commissioning risk, Cascade analysis, Predictive early warning, Executive dashboard |
| **Project type** | Oil & Gas, Refinery, LNG, Offshore, Petrochemical, Power, Marine, Infrastructure |
| **Attachments** | MDR registers, P6 schedules, procurement/expediting reports, TBE/TQ status, construction reports, cost reports, commissioning/MC reports (optional — up to 25,000 chars) |
| **Conversation history** | Last 8 turns for context continuity |

### Output

| Item | Details |
|------|---------|
| **Executive risk dashboard** | Health scores by EPC area — green / amber / red |
| **Top 20 risks table** | Rank, severity, probability, impact, description, owner |
| **Risk cascade matrix** | Root cause → downstream deliverable / schedule / financial impact |
| **Delay prediction** | Schedule risk forecast with probability bands |
| **Cost overrun forecast** | Cost risk outlook with confidence range |
| **Management action plan** | Action, owner, due date, priority per risk |
| **30/60/90-day early warnings** | Predictive risks not yet in status reports |
| **Health radar** | Visual EPC area health panel in workspace |
| **Lookahead strip** | 30 / 60 / 90-day risk forecast panel |
| **Saved sessions** | Full risk analysis history — title, domain, mode, date |

---

## Benefits

- **Earlier risk detection** — hidden risks surfaced from project data before they impact schedule or cost
- **Consistent Top-20 ranking** — severity × probability × impact scoring every time
- **Cascade visibility** — one root cause traced to all downstream deliverable and financial impacts
- **Predictive intelligence** — 30/60/90-day early warnings beyond current status reports
- **Executive-ready output** — structured risk dashboard for management reviews in minutes
- **Cross-domain coverage** — engineering, procurement, construction, and contract risks in one analysis
- **Action accountability** — every risk linked to owner, due date, and priority
- **Session continuity** — past risk analyses saved for trend tracking across project milestones
