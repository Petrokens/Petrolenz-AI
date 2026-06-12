# ECI — Engineering Copilot Intelligence

## Description

Engineering Copilot Intelligence (ECI) is Petrolenz AI’s multidisciplinary engineering assistant for EPC projects. It supports technical Q&A, engineering reviews, decision support, troubleshooting, and deliverable drafting across process, mechanical, piping, civil, electrical, I&C, HSE, procurement, construction, and commissioning — all in an interactive chat workspace with optional document attachment.

**Route:** `/dashboard/eci`  
**Status:** Production (AI copilot)

---

## Problem

Engineering teams lose time searching for answers across codes, standards, and project documents:

- Senior engineers are overloaded with repetitive technical questions
- Code compliance checks (ASME, API, IEC, NFPA) require manual cross-referencing
- Deliverable reviews are inconsistent — quality depends on who reviews
- Decision support lacks structured risk and cost/schedule trade-off analysis
- Troubleshooting root causes takes hours of document search and team discussion
- Engineering knowledge is siloed — not accessible to junior staff when needed

---

## Solution

Petrolenz ECI provides an always-available engineering copilot:

- **Discipline-aware chat** — 15 EPC disciplines with tailored context
- **Response modes** — General Q&A, Engineering review, Decision support, Troubleshooting, Deliverable draft
- **Document attachment** — upload PDF/Word for client-side text extraction and review
- **Structured AI responses** — executive summary, technical analysis, risks, recommendations, follow-up actions
- **Session persistence** — conversations auto-saved and re-openable from Reports
- **Project type context** — Oil & Gas, Refinery, LNG, Offshore, Power, Infrastructure

---

## Workflow

```
User Login → Open ECI Dashboard → Open Workspace → Select Discipline & Response Mode
  → Set Project Type → Attach Document(s) (Optional) → Enter Prompt or Quick Action
  → AI LLM Processing (with conversation history) → Structured Response in Chat
  → Continue Conversation → Auto-Save Session → Re-Open from Reports
```

### Step-by-step

| Step | Action |
|------|--------|
| 1 | User logs in and opens ECI dashboard |
| 2 | Click **Open workspace** — new or resume existing session |
| 3 | Select discipline (Process, Mechanical, Piping, Electrical, I&C, etc.) |
| 4 | Select response mode (General Q&A, Engineering review, Decision support, Troubleshooting, Deliverable draft) |
| 5 | Select project type (Oil & Gas, Refinery, LNG, Offshore, etc.) |
| 6 | Optionally attach documents — PDF, DOCX, TXT (client-side extraction, up to 20,000 chars) |
| 7 | Type a question or select a quick prompt |
| 8 | AI processes request with system prompt, mode hints, and last 8 conversation turns |
| 9 | Structured markdown response displayed in chat |
| 10 | Continue conversation — session auto-saved after each exchange |
| 11 | Re-open any past session from ECI Reports page |

---

## Input & Output

### Input

| Item | Details |
|------|---------|
| **User prompt** | Free-text question, review request, or troubleshooting scenario |
| **Discipline** | Process, Mechanical, Piping, Pipeline, Civil, Electrical, I&C, Telecom, HVAC, Safety, Marine, Procurement, Construction, Commissioning, Multidisciplinary |
| **Response mode** | General Q&A, Engineering review, Decision support, Troubleshooting, Deliverable draft |
| **Project type** | Oil & Gas, Refinery, LNG, Petrochemical, Offshore, Power, Infrastructure |
| **Attachments** | PDF, DOCX, TXT, XLS/XLSX (optional — up to 20,000 chars extracted) |
| **Conversation history** | Last 8 turns sent for context continuity |

### Output

| Item | Details |
|------|---------|
| **Chat response** | Structured markdown — Executive Summary, Technical Analysis, Risks, Recommendations, Follow-Up Actions |
| **Engineering review** | Code compliance gaps, completeness issues, constructability and safety flags |
| **Decision support** | Options comparison with risk, cost, and schedule implications |
| **Troubleshooting** | Root cause analysis, verification steps, mitigation options |
| **Deliverable drafts** | Structured engineering documents (reports, method statements, TBE/TQ drafts) |
| **Saved sessions** | Full conversation history in browser — title, discipline, mode, date |
| **Quick prompts** | Pre-built prompts for common engineering tasks |

---

## Benefits

- **Instant engineering access** — senior-level guidance available 24/7 to all team members
- **Consistent reviews** — same structured review format every time, any discipline
- **Faster decisions** — risk and trade-off analysis in minutes, not days
- **Code awareness** — ASME, API, IEC, NFPA, and project spec references in responses
- **Deliverable acceleration** — draft reports and correspondence directly in chat
- **Knowledge retention** — sessions saved and searchable for project continuity
- **Junior engineer uplift** — structured guidance reduces dependency on senior staff
- **Multi-discipline coverage** — one copilot across the full EPC engineering scope
