# Module 3 — Cross-Document Intelligence

**Full name:** Cross-Document Intelligence (interdisciplinary coordination)  
**Route:** `/dashboard/cross-doc`  
**Status:** Production

---

## What it does

Scans an interconnected engineering document package (PFD, P&ID, line list, isometrics, I&C, MTO, etc.) and finds cross-discipline inconsistencies — tag mismatches, size conflicts, spec gaps, and coordination issues between disciplines.

---

## Workflow — Upload → Extract → Graph → Validate → Report → Dashboard

```
Package upload (min 2 files) → Document reader → Entity extraction → Engineering graph
  → Validation engine → AI reasoning → Coordination report → Action tracker → Analytics dashboard
```

| Step | UI label | What happens |
|------|----------|--------------|
| **1. Package upload** | Interconnected document package | Upload 2–50 files across disciplines. Client validates engineering content. |
| **2. Document reader** | Document Reader | PDF, Excel, DWG exports, images (OCR). Parallel extraction (`tbe_fast`). |
| **3. Entity extraction** | Entity Extraction | Tags, lines, equipment, instruments pulled from each doc. |
| **4. Engineering graph** | Engineering Graph | Cross-document links built (which tags appear where). |
| **5. Validation engine** | Validation Engine | Consistency and revision checks — **Section 4** of AI report. |
| **6. AI reasoning** | AI Reasoning | Hidden risks and interdisciplinary judgment — Section 9. |
| **7. Coordination report** | Coordination Report | Full 12-section markdown report saved to MongoDB. |
| **8. Action tracker** | Action Tracker | IDC close-out items — Section 10. Auto-navigate to analytics dashboard. |

### Expected document types

PFD, P&ID, Line List, Equipment List, Process Datasheets, Isometrics, Instrument Index, Loop Drawings, IO List, Cable Schedule, Equipment Datasheets, Vendor Drawings, MTO/BOQ, Plot Plan, IDC Comments.

---

## How it works (technical)

| Layer | Detail |
|-------|--------|
| **Client** | `CrossDocUpload.jsx` → `CrossDocRunner.jsx` |
| **API run** | `POST /api/qc/process-report/stream` with `workflow=cross_doc` |
| **API analytics** | `GET /api/qc/cross-doc-dashboard` — parsed KPIs from latest report |
| **Parser** | `crossDocReportParser.js` — extracts issues from Section 4 markdown |
| **Storage** | MongoDB `ProcessReport` (markdown only, no structured JSON) |

### AI report — 12 sections

| Section | Title | Issue relevance |
|---------|-------|-----------------|
| 1 | Coordination Run Header | Project, package, assumptions |
| 2 | Executive Dashboard | KPIs: mismatches, score, verdict |
| 3 | Entity & Relationship Summary | Tags, lines, orphans |
| **4** | **Consistency Matrix** | **Primary issue detection table** |
| 5 | Tag & Size Detail | Equipment/line size findings |
| 6 | Spec & Procurement Alignment | Pipe classes, MTO, datasheets |
| 7 | Instrumentation & Electrical | IO/loop/cable vs P&ID |
| 8 | Revision Propagation & IDC | Stale revisions, IDC themes |
| 9 | Hidden Risks & Impacts | Constructability, safety |
| **10** | **Prioritized Action Tracker** | **IDC close-out actions** |
| 11 | Manhour & Value Note | Qualitative savings |
| 12 | Disclaimer | AI-assisted review caveat |

**Section 4 columns:** Check ID, Category, Subject, Document A/B, Status, Severity, Disciplines, Recommended action  
**Categories:** Tag, Size, Spec, Spatial, Instrumentation, Procurement, Logic, Revision  
**Statuses:** Match, Mismatch, Missing update, Not found  
**Severities:** Critical, Major, Minor

### API endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/qc/process-report/stream` | CDI analysis (SSE) |
| GET | `/api/qc/cross-doc-dashboard` | Parsed dashboard KPIs + issues |
| GET | `/api/qc/cross-doc-reports` | Report history |
| GET | `/api/qc/process-report/:id/download` | PDF print |

---

## Routes

| Path | Purpose |
|------|---------|
| `/dashboard/cross-doc/upload` | Upload & run scan |
| `/dashboard/cross-doc/dashboard` | Analytics dashboard (post-scan) |
| `/dashboard/cross-doc/reports` | Stored reports |
| `/dashboard/cross-doc/workflow` | Redirects to upload |

---

## How to get output

| Output | Where |
|--------|-------|
| Analytics dashboard | Auto-opens after scan — KPIs, charts, issue tables |
| Severity donut | Visual breakdown by severity |
| Discipline heatmap | Which discipline pairs conflict most |
| Issue table | Filterable: Critical / Major / Minor |
| Action items table | IDC close-out tracking |
| Knowledge graph | Entity-centric coordination view |
| Stored reports | `/dashboard/cross-doc/reports` |
| PDF print | From dashboard or reports page |

---

## How to find issues

Issues are **AI-generated in Section 4**, then parsed server-side:

| Source | What to look for |
|--------|------------------|
| **Issue table** | Search + severity filter tabs |
| **Category breakdown** | Tag, Size, Spec, Spatial, Instrumentation mismatches |
| **Discipline heatmap** | Cross-discipline conflict hotspots |
| **Action items** | Prioritized close-out with owner and status |
| **Knowledge graph** | Broken tag/entity links |
| **Report markdown** | Full narrative in stored report Sections 4–10 |

Parser filters rows where status contains `mismatch`, `missing`, or `not found`.

---

## Key files

| File | Role |
|------|------|
| `client/src/pages/dashboard/CrossDocRunner.jsx` | Upload & scan UI |
| `client/src/pages/dashboard/CrossDocAnalyticsDashboard.jsx` | Post-scan analytics |
| `client/src/hooks/useCrossDocDashboard.js` | Dashboard data hook |
| `server/src/utils/crossDocReportParser.js` | Report → analytics parser |
| `client/src/config/crossDocRequiredDocuments.js` | Document checklist |
