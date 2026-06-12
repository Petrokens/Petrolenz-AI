# QA / QC — Multi-Discipline Engineering Assurance

## Description

QA / QC is Petrolenz AI’s core engineering assurance module. It runs structured quality checks on engineering deliverables across process, piping, mechanical, electrical, instrumentation, HVAC, telecom, HSE, civil, and general disciplines. Users upload a document, the platform extracts content (including scanned PDFs and drawings), applies rule-based and AI analysis, and produces a scored compliance report with prioritized findings.

**Route:** `/dashboard/qa-qc`  
**Status:** Production

---

## Problem

Engineering teams face recurring quality failures that are costly to catch late:

- Manual QA/QC is slow, inconsistent, and depends on individual reviewer experience
- Scanned drawings and vendor PDFs are hard to review at scale without OCR
- Standards, codes, and project specs are spread across many documents — easy to miss gaps
- Findings are often buried in email threads with no traceability or score trend
- Different disciplines use different checklists with no unified reporting format

---

## Solution

Petrolenz QA / QC automates document-level assurance in one workflow:

- **Unified upload** for main and optional supporting documents
- **Intelligent extraction** — native PDF text, OCR for scans, vision for drawing pages
- **Rule-based analysis** against a ~4,000-rule engineering QA/QC library
- **AI LLM processing** for Check-1 (standard checks), Check-2 (deep technical review), and prioritized findings
- **Structured report** with QC score, verdict, and Critical / Major / Minor issue tables
- **Server-side storage** with user traceability, history, and PDF export

---

## Workflow

```
User Login → Select Discipline → Upload Document(s) → Content Extraction (including scanned files)
  → Upload Supporting Document(s) (Optional) → QA/QC Engine Processing → Rule-Based Analysis (~4K Rules)
  → AI LLM Processing → Report Generation → Review Report → Store with Traceability → Export PDF
```

### Step-by-step

| Step | Action |
|------|--------|
| 1 | User logs in and opens QA/QC from the product hub |
| 2 | Select discipline workspace (Process, Piping, Electrical, HSE, etc.) |
| 3 | Select document type (P&ID, datasheet, calculation, etc.) |
| 4 | Upload main document (PDF, DOCX, TXT, CSV, MD) |
| 5 | Optionally upload supporting references (specs, standards, related drawings) |
| 6 | Click **Start QA/QC Analysis** — live processing console streams progress |
| 7 | Server extracts text (OCR + vision for scanned/drawing pages) |
| 8 | QA/QC engine runs Check-1, Check-2, and ~4K rule analysis via AI |
| 9 | Markdown report generated with QC score and findings |
| 10 | User reviews report in full-screen viewer |
| 11 | Report saved to database with user ID and timestamp |
| 12 | Export PDF or re-open from History / AI Review |

---

## Input & Output

### Input

| Item | Details |
|------|---------|
| **Main document** | PDF, DOCX, TXT, CSV, MD (up to 15 files, 80 MB each) |
| **Support documents** | Optional — specs, datasheets, related drawings (up to 35 files) |
| **Document type** | Discipline-specific type (e.g. P&ID, Line List, Equipment Datasheet) |
| **Discipline** | Process, Piping, Mechanical, Electrical, I&C, HVAC, Telecom, HSE, Civil, General |
| **User context** | Authenticated session (traceability on every report) |

### Output

| Item | Details |
|------|---------|
| **QA/QC Report** | 11-section markdown report with executive summary |
| **CHECK-1 table** | Standard QA/QC pass/fail checks |
| **CHECK-2 table** | Deep technical review with engineering tags |
| **Rule violations** | ~4K rule library hits and deviations |
| **Prioritized findings** | Critical / Major / Minor issue tables |
| **QC score** | Numeric compliance score in report header |
| **Final verdict** | Approve / Approve with comments / Reject guidance |
| **PDF export** | Printable branded report |
| **Stored history** | Searchable report list with score, date, discipline |

---

## Benefits

- **Faster reviews** — hours of manual checking reduced to minutes per document
- **Consistent quality** — same rule library and check structure every time
- **Scanned document support** — OCR and drawing vision handle non-searchable PDFs
- **Traceability** — every report linked to user, document, and timestamp
- **Prioritized action** — Critical / Major / Minor findings focus engineering effort
- **Multi-discipline coverage** — one platform for all engineering disciplines
- **Trend visibility** — history and score analytics show recurring quality gaps
- **Audit-ready output** — structured report suitable for client submission and internal QA records
