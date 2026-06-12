# Cross-Document Intelligence — Interdisciplinary Coordination

## Description

Cross-Document Intelligence (CDI) scans interconnected engineering document packages and detects coordination issues across disciplines. It compares PFDs, P&IDs, line lists, isometrics, instrument indexes, MTOs, vendor drawings, and more — finding tag mismatches, size conflicts, spec gaps, revision propagation issues, and hidden interdisciplinary risks that single-document QA cannot catch.

**Route:** `/dashboard/cross-doc`  
**Status:** Production

---

## Problem

EPC projects fail at discipline interfaces, not inside individual drawings:

- Tags on P&ID do not match line lists, isometrics, or instrument indexes
- Pipe sizes and spec classes differ between piping and procurement documents
- Revision updates in one discipline are not propagated to related deliverables
- IDC (Inter-Discipline Check) meetings consume weeks finding issues manually
- No single view connects entities across the full document package
- Coordination gaps discovered late cause rework, delays, and field changes

---

## Solution

Petrolenz Cross-Document Intelligence provides package-level coordination analysis:

- **Multi-document upload** — minimum 2 interconnected files across disciplines
- **Entity extraction** — tags, lines, equipment, instruments pulled from each document
- **Engineering graph** — cross-document relationships and orphan detection
- **Consistency matrix** — AI validation across the full package (Section 4)
- **Analytics dashboard** — KPIs, severity charts, issue tables, discipline heatmap
- **Action tracker** — prioritized IDC close-out items with owners
- **Stored reports** — full coordination report with PDF export

---

## Workflow

```
User Login → Open Cross-Doc Upload → Upload Interconnected Package (min. 2 documents)
  → Client Validation → Content Extraction (PDF, Excel, OCR) → Entity Extraction
  → Engineering Graph Build → Validation Engine (Consistency Matrix) → AI Reasoning
  → Coordination Report Generation (12 sections) → Analytics Dashboard
  → Review Issues & Action Tracker → Store with Traceability → Export PDF
```

### Step-by-step

| Step | Action |
|------|--------|
| 1 | User logs in and opens Cross-Document Intelligence upload workspace |
| 2 | Upload interconnected package — PFD, P&ID, line list, isometrics, I&C, MTO, etc. (2–50 files) |
| 3 | Client validates at least one engineering document is present |
| 4 | Click **Run cross-document intelligence** |
| 5 | Server extracts text from all files in parallel |
| 6 | AI extracts entities — tags, sizes, specs, relationships |
| 7 | Engineering graph built — which tags appear in which documents |
| 8 | Validation engine runs consistency checks across the package |
| 9 | AI reasoning identifies hidden risks and interdisciplinary impacts |
| 10 | 12-section coordination report generated and saved |
| 11 | User auto-navigated to analytics dashboard |
| 12 | Review issue table, severity breakdown, discipline heatmap, action items |
| 13 | Export PDF or re-open from Reports page |

---

## Input & Output

### Input

| Item | Details |
|------|---------|
| **Document package** | 2–50 interconnected files across disciplines |
| **Expected types** | PFD, P&ID, Line List, Equipment List, Datasheets, Isometrics, Instrument Index, Loop Drawings, IO List, Cable Schedule, Vendor Drawings, MTO/BOQ, Plot Plan, IDC Comments |
| **File formats** | PDF, Excel, DWG exports, images (OCR), 3D model exports |
| **Disciplines** | Process, Piping, Mechanical, Structural, Electrical, Instrumentation, Civil, HVAC, Project Control |
| **User context** | Authenticated session |

### Output

| Item | Details |
|------|---------|
| **Coordination report** | 12-section markdown report |
| **Executive dashboard** | KPIs — mismatches, coordination score, verdict |
| **Consistency matrix** | Check ID, category, subject, doc A/B, status, severity, action |
| **Issue categories** | Tag, Size, Spec, Spatial, Instrumentation, Procurement, Logic, Revision |
| **Severity breakdown** | Critical / Major / Minor counts and charts |
| **Discipline heatmap** | Cross-discipline conflict visualization |
| **Action tracker** | Prioritized IDC close-out items |
| **Knowledge graph** | Entity-centric coordination view |
| **PDF export** | Full branded report |
| **Stored history** | All scans searchable from Reports page |

---

## Benefits

- **Catch interface issues early** — before IFC and construction, not in the field
- **Package-level view** — one scan covers the full interdisciplinary document set
- **Faster IDC** — pre-built consistency matrix replaces weeks of manual cross-checking
- **Prioritized actions** — Critical / Major / Minor severity focuses close-out effort
- **Discipline visibility** — heatmap shows which discipline pairs conflict most
- **Revision awareness** — stale revisions and propagation gaps flagged automatically
- **Audit trail** — every scan stored with package contents and timestamp
- **Procurement alignment** — MTO, spec, and datasheet mismatches caught before PO issue
