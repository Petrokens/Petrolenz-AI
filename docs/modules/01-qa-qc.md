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

---

## Sample Project & Demo Input (Full 30-Page Document)

Use this **realistic EPC project package** for demos, Synthesia video B-roll, sales recordings, and QA/QC engine testing. All data is **synthetic** (not a live client) but structured like a real IFR Process Design Basis.

### Project metadata

| Field | Value |
|-------|-------|
| **Project** | BC7-GCDU — Block 7 Gas Compression & Dehydration Upgrade |
| **Client** | Gulf Coast Energy Partners (GCEP) |
| **EPC Contractor** | Petrokens Engineering FZE |
| **Facility** | Block 7 Central Processing Facility, Onshore UAE |
| **Main document** | BC7-GCDU-PR-PROC-DB-0001 — Process Design Basis |
| **Revision / Status** | Rev B — IFR (Issued for Review) |
| **Discipline** | Process |
| **Document type (in UI)** | Process Design Basis |
| **Page count** | 30 pages |

### Input files

| Role | File | Location |
|------|------|----------|
| **Main document (30 pages)** | `BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md` | [`docs/samples/01-qa-qc/`](../samples/01-qa-qc/BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md) |
| **Support document** | `BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md` | [`docs/samples/01-qa-qc/`](../samples/01-qa-qc/BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md) |
| **Input documents guide** | Upload instructions + built-in QA issues | [`docs/samples/01-qa-qc/INPUT-DOCUMENTS.md`](../samples/01-qa-qc/INPUT-DOCUMENTS.md) |

### Upload in Petrolenz (Module 01)

1. Login → open **QA/QC** → select **Process** workspace (`/dashboard/qa-qc/process`)
2. **Document type:** `Process Design Basis`
3. **Main upload:** `BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md`
4. **Support upload (optional):** `BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md`
5. Click **Start QA/QC Analysis** → review scored report → export PDF

### Main document contents (30 pages)

| Page | Section |
|------|---------|
| 1 | Document control, distribution, related documents |
| 2 | Project scope, battery limits |
| 3 | Codes, standards, deviations |
| 4 | Design philosophy (safety, operability, environmental) |
| 5 | Feed gas conditions & composition |
| 6 | Product specifications (sales gas, fuel gas, flare) |
| 7 | Process description & operating modes |
| 8 | Major equipment list (V-7101, CT-7100, TEG unit) |
| 9 | Design pressures & temperatures |
| 10 | Heat & material balance summary |
| 11 | Compression system design |
| 12 | TEG dehydration system |
| 13 | Pressure relief & blowdown (PSV table) |
| 14 | Process control & SIS |
| 15 | Piping & line list excerpt |
| 16 | Utilities & consumables |
| 17 | HAZOP summary & actions |
| 18 | Materials of construction (NACE sour service) |
| 19 | Process simulation (HYSYS) |
| 20 | Constructability & commissioning |
| 21 | Environmental & emissions |
| 22 | Documentation & QA requirements |
| 23 | Assumptions & dependencies |
| 24–26 | Appendices — compressor, TEG, PSV calculations |
| 27 | Preliminary vendor data (compressor TBE) |
| 28 | Discipline interface matrix & open IDC comments |
| 29 | Glossary & abbreviations |
| 30 | References, checklist, confidentiality |

### Client & contractor details (on title block)

- **Client:** Gulf Coast Energy Partners (GCEP) — K. Al-Hassan, Engineering Manager
- **EPC:** Petrokens Engineering FZE — A. Rahman (Lead Process), S. Menon (Process QA)
- **Security:** Confidential — Client Property
- **Related deliverables:** PFD-0001, P&ID-0001, HMB-0001, PSV-0001, Line List, Equipment List

### Built-in QA issues (for demo findings)

The sample is engineered so Petrolenz QA/QC surfaces realistic findings:

| Issue | Where | Severity |
|-------|-------|----------|
| PSV-7102 set pressure 25 barg vs P&ID 28 barg | §13.1 / §26.5 | Major |
| TEG purity 99.5% vs project spec 99.7% | §12.1 + support spec §4.1 | Major |
| Referenced TEG calc BC7-GCDU-PR-CALC-TEG-0001 not issued | §25.4 | Major |
| Export design pressure 95 barg vs 78 barg operating — open | §9.4 OI-PROC-012 | Minor / Major |
| Unapproved vendor compressor data in IFR package | §27 | Minor |
| Open HAZOP / IDC comments before IFR gate | §17, §28 | Minor |
| DEV-PROC-003 TEG deviation pending client approval | §3.4 | Minor |

### Expected QA/QC output (Module 01)

When the main + support documents are uploaded, the report should include:

| Output section | Expected content |
|----------------|------------------|
| **Report header** | Project BC7-GCDU, client GCEP, doc BC7-GCDU-PR-PROC-DB-0001 Rev B |
| **CHECK-1** | Title block, revision history, scope, references, approval trail |
| **CHECK-2** | PSV reconciliation, TEG spec compliance, HMB closure, relief conservatism |
| **Rule engine** | Sour service, API 614/521, design pressure rules, spec cross-checks |
| **Findings** | Critical/Major/Minor tables citing §13 PSV mismatch, §12 TEG deviation |
| **QC score** | Typically 75–88% (intentional gaps prevent “perfect” demo) |
| **Verdict** | Approve with comments / Needs revision before IFA |

### Video / Synthesia demo settings

| Setting | Value |
|---------|-------|
| **Filename on upload UI** | `BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md` |
| **Page count shown** | 30 |
| **Discipline chip** | Process |
| **Document type dropdown** | Process Design Basis |
| **Processing log lines** | “Extracting 30 pages…”, “Running Check-1…”, “Rule engine: 4,000 rules…” |
| **Report headline** | BC7-GCDU Process Design Basis — QC score + PSV / TEG findings |

### Regenerate sample document

```bash
python docs/samples/01-qa-qc/generate_sample_document.py
```

---

**Full main document:** [BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md](../samples/01-qa-qc/BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md) (30 pages, ~33 KB)
