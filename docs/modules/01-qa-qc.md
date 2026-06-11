# Module 1 — QA / QC

**Full name:** Multi-discipline Engineering Assurance  
**Route:** `/dashboard/qa-qc`  
**Status:** Production (document reports) · Checklist review is stub/demo

---

## What it does

Runs structured QA/QC on engineering deliverables across process, piping, mechanical, electrical, instrumentation, HVAC, telecom, HSE, civil, and general disciplines. Upload a document and get an AI-generated compliance report against engineering rules and standards.

---

## Workflow — Upload → Processing → Review → Complete

```
Upload document → Start analysis → Text extraction (OCR/vision) → AI QA engine
  → Markdown report saved → Review / PDF / History
```

| Step | UI label | What happens |
|------|----------|--------------|
| **1. Upload** | Upload Document | Pick document type. Upload main file (PDF, DOCX, TXT, CSV, MD). Optionally add support references. Files stay in browser until you click Start. |
| **2. Processing** | Processing | `POST /api/qc/process-report/stream` streams live logs. Server extracts text (native PDF → OCR → vision for drawings). |
| **3. Review** | Review Report | Full markdown report opens: Check-1, Check-2, rule violations, prioritized findings. |
| **4. Complete** | Complete | Report auto-saved to MongoDB. Print PDF or close. Re-open from History / AI Review. |

### Report sections (AI output)

1. Report header (project, doc number, revision)  
2. Executive summary dashboard (scores, counts)  
3. System initialization  
4. **CHECK-1** — fixed QA/QC checks (table)  
5. **CHECK-2** — technical deep review (table)  
6. Rule engine execution (violations table)  
7. Consolidated scoring formula  
8. Final verdict & actions  
9. **Findings by priority** — Critical / Major / Minor tables  
10. Supporting information  
11. Disclaimer  

---

## Workflow B — Discipline checklists (secondary)

```
Pick discipline → Open checklist card → Upload / chat → Score + findings (stub)
```

- Grid of checklist cards per discipline (`departmentChecklistData.js`)
- Chat workspace in `ChecklistDetail.jsx`
- API: `POST /api/qc/checklist-review` — **returns stub data** (score 80, sample findings only)

---

## How it works (technical)

| Layer | Detail |
|-------|--------|
| **Client** | `Process.jsx` → `generateProcessReportStream()` |
| **API** | `POST /api/qc/process-report/stream` with `workflow=qaqc` |
| **Upload** | Multer memory storage, **80 MB** per file, up to **15 main + 35 support** |
| **Extraction** | `documentTextService.js` — PDF, DOCX, OCR, drawing vision (parallel, 4 files) |
| **AI** | `QAQC_MASTER_PROMPT` in `openaiService.js` (4000-rule library in prompt) |
| **Storage** | MongoDB `ProcessReport` model |
| **PDF** | `GET /api/qc/process-report/:id/download` |

### API endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/qc/process-report/stream` | Primary run (SSE live logs) |
| POST | `/api/qc/process-report` | Non-streaming variant |
| GET | `/api/qc/process-report/:id` | Fetch stored report |
| GET | `/api/qc/process-report/:id/download` | PDF print |
| GET | `/api/qc/history` | Report history + pagination |
| DELETE | `/api/qc/process-report/:id` | Delete report |
| POST | `/api/qc/checklist-review` | Checklist chat (stub) |

---

## Routes

| Path | Purpose |
|------|---------|
| `/dashboard/qa-qc/process` | Process discipline (default entry) |
| `/dashboard/qa-qc/{discipline}` | Piping, Civil, Electrical, HSE, etc. |
| `/dashboard/qa-qc/{dept}/{id}` | Checklist detail workspace |
| `/dashboard/qa-qc/history` | Stored reports list |
| `/dashboard/qa-qc/ai-review` | Re-open stored reports |

---

## How to get output

| Output | Where |
|--------|-------|
| Inline report | Full-screen modal after generation (`ReportMarkdownView`) |
| PDF | Print button → download endpoint |
| History | `/dashboard/qa-qc/history` — filter by department, date, score |
| Re-review | `/dashboard/qa-qc/ai-review` — open any stored report |
| Live console | Processing terminal during SSE stream |
| PDF page sync | `DocumentImageReaderSection` highlights pages as OCR runs |

---

## How to find issues

| Source | What to look for |
|--------|------------------|
| **Section 4 — CHECK-1** | Pass/fail on standard QA checks |
| **Section 5 — CHECK-2** | Deep technical review with tags `[CALC]`, `[SAFE]`, etc. |
| **Section 6 — Rule violations** | Simulated 4000-rule library hits |
| **Section 9 — Findings by priority** | Critical / Major / Minor tables — primary issue list |
| **QC score** | Numeric score in report header (parsed for history table) |
| **Live logs** | Terminal panel during generation |
| **History table** | Sort/filter by score and date for recurring problems |

---

## Key files

| File | Role |
|------|------|
| `client/src/pages/dashboard/Process.jsx` | Main upload & report UI |
| `client/src/services/processReportService.js` | API client + SSE parser |
| `client/src/components/Common/ReportMarkdownView.jsx` | Markdown → findings tables |
| `server/src/controllers/qcControllerStub.js` | Report generation |
| `server/src/services/openaiService.js` | QAQC master prompt |
| `server/src/services/documentTextService.js` | Text extraction |
