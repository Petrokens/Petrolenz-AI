# Petrolenz AI — Complete Module Documentation

**Product:** Petrolenz AI
**Document:** All 8 Modules — Full Documentation Pack
**Generated:** 2026-12-07

---

## Table of Contents

1. [All Modules Summary](#petrolenz-ai--all-8-modules-short-summary)
2. [QA / QC](#qa--qc--multi-discipline-engineering-assurance)
3. [TBE & TQ](#tbe--tq--technical-bid-evaluation--technical-query)
4. [Cross-Document Intelligence](#cross-document-intelligence)
5. [Constructability Review](#constructability-review)
6. [Revision Impact Analyzer](#revision-impact-analyzer)
7. [ECI](#eci--engineering-copilot-intelligence)
8. [PCI](#pci--project-controls-intelligence)
9. [PRI](#pri--project-risk-intelligence)

<div style="page-break-after: always;"></div>

# Petrolenz AI — All 8 Modules (Short Summary)

## About Petrolenz

**Petrolenz** by **Petrolenz Product** is an integrated intelligence platform for EPC and industrial capital projects. It unifies engineering, procurement, construction, project controls, and risk intelligence in one place — continuously analyzing deliverables, bid packages, revisions, and project data so teams can identify issues earlier, make faster decisions, and deliver with greater confidence.

**Who uses it** — Engineering, procurement, construction, project controls, and leadership teams on oil & gas, refining, LNG, petrochemical, offshore, and industrial EPC programs.

**What it solves** — Slow and inconsistent manual reviews · Late interface and coordination issues · Poor revision impact visibility · Overloaded senior expertise · Fragmented project intelligence across disciplines.

**Platform at a glance** — 8 production dashboard modules · Upload-to-report workflows (Modules 1–5) · AI copilot workspaces (Modules 6–8) · OCR + document intelligence · Audit-ready PDF/Excel export · Stored history and traceability.

One-page overview of every dashboard module. Full detail: [01] · [02] · [03] · [04] · [05] · [06] · [07] · [08]

---

## 1. QA / QC — Multi-Discipline Engineering Assurance

**Route:** `/dashboard/qa-qc` · **Status:** Production

**Description** — Structured QA/QC on engineering deliverables (process, piping, mechanical, electrical, I&C, HVAC, telecom, HSE, civil). Upload a document → get a scored compliance report with prioritized findings.

**Problem** — Manual QA is slow, inconsistent; scanned PDFs are hard to review; findings lack traceability.

**Solution** — Automated extraction (OCR + vision), ~4K rule analysis, AI Check-1/Check-2, scored report with Critical/Major/Minor issues, stored history + PDF.

**Workflow**
```
Login → Select Discipline → Upload Doc(s) → Extract (OCR) → Support Doc (Optional)
  → QA Engine → ~4K Rules → AI → Report → Review → Store → Export PDF
```

**Input & Output**

| Input | Output |
|-------|--------|
| Main + optional support docs (PDF, DOCX, TXT) | QC report, Check-1/2 tables, findings, QC score, PDF |

**Benefits** — Faster reviews · Consistent quality · Scanned doc support · Traceability · Multi-discipline · Audit-ready PDF

---

## 2. TBE & TQ — Technical Bid Evaluation & Technical Query

**Route:** `/dashboard/tbe-tq` · **Status:** Production

**Description** — Evaluates vendor bid packages (MR, proposals, datasheets, specs, drawings). Produces compliance matrix, TQs, CQs, deviations, and vendor recommendation in one run.

**Problem** — Large bid packages reviewed manually; gaps missed; TQ/CQ letters drafted inconsistently.

**Solution** — Package upload (up to 50 files), requirement mapping, AI comparison matrix, auto TQ/CQ, editable 7-tab report, Excel + PDF export.

**Workflow**
```
Login → Upload Bid Package → Validate → Extract → Requirement Mapping → TBE Compare
  → Deviations → TQ/CQ → Recommendation → Review → Save → Excel/PDF
```

**Input & Output**

| Input | Output |
|-------|--------|
| MR + vendor docs (up to 50 files) | Comparison matrix, TQ list, CQ list, deviations, vendor ranking, PDF/Excel |

**Benefits** — Single-run evaluation · Faster procurement · No missed gaps · Standard TQ/CQ · Editable + Excel export

---

## 3. Cross-Document Intelligence — Interdisciplinary Coordination

**Route:** `/dashboard/cross-doc` · **Status:** Production

**Description** — Scans interconnected packages (P&ID, line lists, isometrics, I&C, MTO, etc.) and finds tag mismatches, spec gaps, and coordination issues across disciplines.

**Problem** — Interface issues found late in IDC; tags/sizes don’t match across documents; no package-level view.

**Solution** — Multi-doc upload (2–50 files), entity graph, consistency matrix, analytics dashboard, action tracker, stored reports + PDF.

**Workflow**
```
Login → Upload Package (2+ docs) → Extract → Entity Graph → Validate → AI Report
  → Analytics Dashboard → Review Issues → Store → Export PDF
```

**Input & Output**

| Input | Output |
|-------|--------|
| Interconnected EPC package (PFD, P&ID, lists, isos, MTO…) | Consistency matrix, issue table, heatmap, action tracker, coordination report, PDF |

**Benefits** — Early interface detection · Faster IDC · Prioritized actions · Discipline heatmap · Procurement alignment

---

## 4. Constructability Review — Site Buildability Analysis

**Route:** `/dashboard/constructability` · **Status:** Production

**Description** — Reviews layouts and models for construction access, crane clearance, welding/NDT access, maintenance paths, and brownfield constraints.

**Problem** — Buildability issues found on site; manual reviews are inconsistent and late.

**Solution** — Package upload, configurable check modules (access, crane, welding, etc.), spatial + rule + AI analysis, severity-tagged findings.

**Workflow**
```
Login → Select Stage & Checks → Upload Package → Classify → Spatial Review
  → Rule Engine → AI Reasoning → Findings Report → Review → Store → PDF
```

**Input & Output**

| Input | Output |
|-------|--------|
| Layouts, models, GAs, isos, workpacks + check modules | Findings register (Critical/High/Medium/Low), recommendations |

**Benefits** — Fewer field changes · Safer construction · Lower rework · Structured review · Brownfield awareness

---

## 5. Revision Impact Analyzer — Change Detection & Impact

**Route:** `/dashboard/revision-impact` · **Status:** Production

**Description** — Compares baseline vs updated revisions and maps impact across drawings, MTOs, procurement, and construction deliverables.

**Problem** — Revision impact assessed manually; downstream deliverables missed; poor change documentation.

**Solution** — Dual upload (baseline + updated), change detection, impact propagation, deliverable action table with priority and owner.

**Workflow**
```
Login → Select Mode → Upload Baseline + Updated → Extract → Detect Changes
  → Propagate Impact → Discipline Map → Impact Report → Review → Store → PDF
```

**Input & Output**

| Input | Output |
|-------|--------|
| Baseline + updated revision files, comparison mode, disciplines | Change list (from→to), affected deliverables table, action register |

**Benefits** — Full change visibility · Faster change control · No missed updates · Clear ownership · Procurement protection

---

## 6. ECI — Engineering Copilot Intelligence

**Route:** `/dashboard/eci` · **Status:** Production

**Description** — Multidisciplinary engineering AI assistant: Q&A, reviews, decision support, troubleshooting, and deliverable drafting across all EPC disciplines.

**Problem** — Senior engineers overloaded; code checks manual; knowledge siloed; inconsistent reviews.

**Solution** — Discipline-aware chat, 5 response modes, optional doc attach, structured AI answers, auto-saved sessions.

**Workflow**
```
Login → Open Workspace → Set Discipline & Mode → Attach Doc (Optional)
  → Chat / Quick Prompt → AI Response → Auto-Save Session
```

**Input & Output**

| Input | Output |
|-------|--------|
| Prompt, discipline, mode, project type, optional PDF/DOCX | Structured chat: analysis, risks, recommendations, deliverable drafts |

**Benefits** — 24/7 engineering access · Consistent reviews · Faster decisions · Code awareness · Session history

---

## 7. PCI — Project Controls Intelligence

**Route:** `/dashboard/pci` · **Status:** Production

**Description** — EPC project controls AI: schedule health, critical path, progress validation, EVA (SPI/CPI), forecasting, and recovery planning.

**Problem** — Overstated progress; late float erosion detection; manual executive dashboards.

**Solution** — 8 analysis modes, attach schedule/progress/cost data, structured controls output, auto-saved sessions.

**Workflow**
```
Login → Open Workspace → Set EPC Area & Mode → Attach Data (Optional)
  → Controls Question → AI Analysis → Auto-Save Session
```

**Input & Output**

| Input | Output |
|-------|--------|
| Prompt, EPC area, mode, P6/progress/cost extracts | Health scores, SPI/CPI, float analysis, recovery plan, early warnings |

**Benefits** — Validates real progress · Earlier recovery · Fast executive reporting · EVA clarity · Multi-area coverage

---

## 8. PRI — Project Risk Intelligence

**Route:** `/dashboard/pri` · **Status:** Production

**Description** — EPC risk AI: Top-20 ranking, cascade analysis, 30/60/90-day early warning, and management action plans across all risk domains.

**Problem** — Static risk registers; hidden risks in project data; inconsistent executive risk reviews.

**Solution** — 9 analysis modes, attach project evidence, structured risk output, health radar + lookahead panels, auto-saved sessions.

**Workflow**
```
Login → Open Workspace → Set Risk Domain & Mode → Attach Data (Optional)
  → Risk Question → AI Analysis → Auto-Save Session
```

**Input & Output**

| Input | Output |
|-------|--------|
| Prompt, risk domain, mode, MDR/schedule/reports | Top-20 risks, cascade map, action plan, 30/60/90-day warnings |

**Benefits** — Earlier risk detection · Consistent Top-20 · Cascade visibility · Predictive warnings · Executive-ready output

---

## At a glance

| # | Module | Pattern | Key output |
|---|--------|---------|------------|
| 1 | QA/QC | Upload → Report | Scored QC report + PDF |
| 2 | TBE & TQ | Upload → Report | Compliance matrix + TQ/CQ + PDF/Excel |
| 3 | Cross-Doc | Upload → Report → Dashboard | Consistency matrix + analytics + PDF |
| 4 | Constructability | Upload → Findings | Severity-tagged findings |
| 5 | Revision Impact | Upload → Impact | Change list + deliverable actions |
| 6 | ECI | Chat copilot | Engineering analysis in chat |
| 7 | PCI | Chat copilot | Controls analysis in chat |
| 8 | PRI | Chat copilot | Risk analysis in chat |

<div style="page-break-after: always;"></div>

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
| **EPC Contractor** | Example EPC Contractor |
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
- **EPC:** Example EPC Contractor — A. Rahman (Lead Process), S. Menon (Process QA)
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

<div style="page-break-after: always;"></div>

# TBE & TQ — Technical Bid Evaluation & Technical Query

## Description

TBE & TQ automates vendor bid package evaluation for EPC procurement. Users upload a complete bid package (Material Requisition, vendor proposals, datasheets, specs, drawings), and the platform extracts requirements, compares vendor compliance, identifies deviations, generates Technical Queries (TQ) and Commercial Queries (CQ), and produces a final vendor recommendation — all in a single run.

**Route:** `/dashboard/tbe-tq`  
**Status:** Production

---

## Problem

Procurement and technical teams struggle with bid evaluation at scale:

- Vendor packages contain dozens of PDFs across multiple disciplines — manual review is slow
- Requirement traceability from MR to vendor response is error-prone
- Compliance gaps (Partial / Not Compliant) are missed until contract stage
- TQ and CQ letters are drafted manually with inconsistent format
- Deviation logs and vendor ranking lack a single structured output
- Scanned vendor documents cannot be searched without manual OCR

---



## Solution

Petrolenz TBE & TQ delivers end-to-end bid evaluation in one workflow:

- **Package upload** — up to 50 files (MR, proposals, datasheets, specs, P&IDs, GA, AVL, commercial terms)
- **Smart extraction** — fast PDF/Word/Excel parsing with OCR for scanned docs
- **Requirement mapping** — golden requirement list built from MR and project specs
- **AI comparison matrix** — Match / Partial / Not Compliant per requirement per vendor
- **Auto-generated TQ/CQ** — technical and commercial queries for every gap
- **Deviation & risk log** — impact, criticality, and mitigation tracking
- **Editable structured report** — 7 tabs with Excel export and PDF print
- **Stored reports** — full traceability and re-open from Reports page

---



## Workflow

```
User Login → Open TBE & TQ Workspace → Upload Bid Package (MR + Vendor Docs)
  → Client Validation → Content Extraction (OCR for scanned files) → Requirement Mapping
  → TBE Comparison (AI) → Deviation Identification → TQ List Generation
  → TQ Reply Matching → Commercial Query (CQ) Generation → Final Vendor Recommendation
  → Review Structured Report → Edit & Save → Export Excel / PDF → Store with Traceability
```



### Step-by-step


| Step | Action                                                                               |
| ---- | ------------------------------------------------------------------------------------ |
| 1    | User logs in and opens TBE & TQ dashboard                                            |
| 2    | Upload bid package via drag-and-drop, file browse, or folder select (up to 50 files) |
| 3    | Client validates package contains engineering/bid content                            |
| 4    | Files partitioned: 15 main + 35 support for server processing                        |
| 5    | Server extracts text from all documents (fast mode with OCR)                         |
| 6    | AI builds golden requirement list from MR and specs                                  |
| 7    | TBE comparison matrix generated — compliance per vendor per requirement              |
| 8    | Deviations logged with impact and criticality                                        |
| 9    | Technical Queries (TQ) auto-raised for compliance gaps                               |
| 10   | TQ replies matched if vendor responses are in the package                            |
| 11   | Commercial Queries (CQ) generated for procurement team                               |
| 12   | Final vendor recommendation and ranking produced                                     |
| 13   | User reviews 7-tab structured report modal                                           |
| 14   | Edit tables, save changes, export Excel or PDF                                       |
| 15   | Report stored in database — re-open from Reports page                                |


---



## Input & Output



### Input


| Item              | Details                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| **Bid package**   | Up to 50 files — MR, vendor proposals, datasheets, specs, P&IDs, GA, AVL, commercial terms, deviation lists |
| **File formats**  | PDF, DOCX, XLS/XLSX, TXT (80 MB per file)                                                                   |
| **Document type** | Auto-inferred from filenames (e.g. Pump Package, Compressor Package)                                        |
| **User context**  | Authenticated session                                                                                       |




### Output


| Item                      | Details                                                         |
| ------------------------- | --------------------------------------------------------------- |
| **TBE Cover Sheet**       | Project, package, vendor list, evaluation summary               |
| **TBE Comparison Matrix** | Requirement vs vendor — Match / Partial / Not Compliant         |
| **TQ List Report**        | Technical queries with reference, severity, and vendor target   |
| **TQ Reply Report**       | Reply status per TQ (answered / pending / partial)              |
| **Commercial Queries**    | CQ list for delivery, warranty, LD, payment terms               |
| **Deviation & Risk Log**  | Requirement vs vendor deviation, impact, mitigation             |
| **Final Recommendation**  | Vendor ranking — Approve / Approve with Queries / Reject / Hold |
| **Excel export**          | Per-table download for procurement workflows                    |
| **PDF export**            | Full branded report                                             |
| **Stored history**        | All reports searchable from TBE & TQ Reports page               |


---



## Benefits

- **Single-run evaluation** — TBE, TQ, CQ, deviations, and ranking in one click
- **Faster procurement cycles** — days of manual matrix building reduced to minutes
- **No missed gaps** — every Partial / Not Compliant item traced to a TQ or deviation
- **Consistent correspondence** — standardized TQ and CQ format ready for vendor issue
- **Editable output** — procurement team can refine tables before issuing to vendors
- **Excel-ready** — direct export for client and internal tracking spreadsheets
- **Full traceability** — every evaluation stored with user, package, and timestamp
- **Scanned vendor docs** — OCR handles non-searchable vendor PDFs automatically

---



## Sample Project & Demo Input (TBE Package)

Use this **BC7-GCDU compressor bid package** for demos, procurement workflow testing, and TBE engine validation. Aligns with Module 01 Process Design Basis §27 (vendor ABC Turbomachinery).

### Input files


| Role                      | File                                                           | Location                                                                                               |
| ------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Main (MR)**             | `BC7-GCDU-MR-COMP-0001-Compressor-Package-MR-Rev-A.md`         | `[docs/samples/02-tbe-tq/](../samples/02-tbe-tq/BC7-GCDU-MR-COMP-0001-Compressor-Package-MR-Rev-A.md)` |
| **Support document**      | `BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md`         | `[docs/samples/02-tbe-tq/](../samples/02-tbe-tq/BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md)` |
| **Vendor A package**      | ABC Turbomachinery proposal, datasheet, deviations, commercial | `[docs/samples/02-tbe-tq/](../samples/02-tbe-tq/)`                                                     |
| **Vendor B proposal**     | `BC7-GCDU-VND-B-COMP-Proposal-Rev-0.md`                        | `[docs/samples/02-tbe-tq/](../samples/02-tbe-tq/BC7-GCDU-VND-B-COMP-Proposal-Rev-0.md)`                |
| **Input documents guide** | Upload instructions + built-in TQ/CQ gaps                      | `[docs/samples/02-tbe-tq/INPUT-DOCUMENTS.md](../samples/02-tbe-tq/INPUT-DOCUMENTS.md)`                 |




### Upload in Petrolenz (Module 02)

1. Login → open **TBE & TQ** (`/dashboard/tbe-tq`)
2. Upload all files from `docs/samples/02-tbe-tq/`
3. Run evaluation → review comparison matrix, TQ list, CQ list, vendor ranking → export Excel/PDF



### Expected TBE output


| Output                | Expected content                                                                  |
| --------------------- | --------------------------------------------------------------------------------- |
| **Comparison matrix** | Match / Partial / Not Compliant on MR-C-001 through MR-C-017                      |
| **TQ list**           | Power, NACE, discharge pressure, spare rotor, performance tolerance               |
| **CQ list**           | Delivery 64 vs 52 weeks, warranty 18 vs 24 months, LD terms                       |
| **Recommendation**    | Vendor B preferred on NACE/spare rotor; Vendor A gaps on discharge P and delivery |

<div style="page-break-after: always;"></div>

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

<div style="page-break-after: always;"></div>

# Constructability Review — AI Site Buildability Analysis

## Description

Constructability Review (CRI) evaluates engineering packages for site practicality — construction access, crane and lifting clearance, erection sequence, welding and NDT access, maintenance reach, human factors, brownfield constraints, and temporary works. It helps engineering teams catch design issues that are buildable on paper but impractical or unsafe on site.

**Route:** `/dashboard/constructability`  
**Status:** Production

---

## Problem

Constructability issues are among the most expensive to fix once construction starts:

- Design layouts lack adequate access for cranes, rigging, and maintenance
- Welding and NDT positions are unreachable after adjacent equipment is installed
- Erection sequences are not validated against actual site constraints
- Brownfield tie-ins create unforeseen spatial conflicts
- Constructability reviews rely on senior field experience — inconsistent and late in the cycle
- 3D models and layout drawings are reviewed manually with no structured findings register

---

## Solution

Petrolenz Constructability Review provides a structured, AI-assisted buildability workflow:

- **Multi-file package upload** — layouts, 3D models, vendor GAs, piping isos, structural steel, workpacks
- **Configurable check modules** — access, crane, erection, welding, maintenance, brownfield, and more
- **Project stage context** — FEED, detailed engineering, 3D review, IDC, construction planning
- **Spatial and rule-based analysis** — clearances, lifting paths, welding access rules
- **AI reasoning** — site practicality and construction sequence judgment
- **Findings register** — severity-tagged issues with location and recommended action
- **Stored reviews** — traceable history and PDF export

---

## Workflow

```
User Login → Open Constructability Workspace → Select Project Stage & Check Modules
  → Upload Engineering Package (layouts, models, drawings) → Document Classification
  → Spatial Review (clearances & access) → Rule Engine (welding, crane, erection rules)
  → AI Reasoning (site practicality & sequence) → Findings Report Generation
  → Review Findings by Severity → Store with Traceability → Export PDF
```

### Step-by-step

| Step | Action |
|------|--------|
| 1 | User logs in and opens Constructability dashboard |
| 2 | Select project stage (FEED, detailed engineering, 3D review, brownfield, etc.) |
| 3 | Enter project / job reference |
| 4 | Select document category and enable check modules (access, crane, welding, etc.) |
| 5 | Upload engineering package — layouts, models, vendor GAs, isos, structural drawings |
| 6 | Click **Run constructability review** |
| 7 | Documents classified by discipline and type |
| 8 | Spatial review — clearances, access paths, lifting zones |
| 9 | Rule engine — welding access, valve reach, crane coverage, erection sequence |
| 10 | AI reasoning — site practicality, brownfield constraints, construction sequence |
| 11 | Findings report generated with severity tags |
| 12 | User reviews findings modal — Critical / High / Medium / Low |
| 13 | Report stored with traceability |
| 14 | Export PDF or re-open from Reports page |

---

## Input & Output

### Input

| Item | Details |
|------|---------|
| **Engineering package** | Layouts, 3D models, vendor GAs, piping isometrics, structural steel, construction workpacks |
| **Project stage** | FEED, detailed engineering, 3D model review, IDC/pre-IFC, construction planning, fabrication, brownfield, commissioning |
| **Document category** | Layout & 3D, Piping, Structural, Construction, Vendor, Civil, E&I |
| **Check modules** | Access, crane & lifting, erection sequence, welding & NDT, maintenance, human factors, brownfield, fabrication, temporary works |
| **Project reference** | Job number / project name (free text) |
| **User context** | Authenticated session |

### Output

| Item | Details |
|------|---------|
| **Findings register** | Severity-tagged list — Critical / High / Medium / Low |
| **Finding detail** | Category, location, title, narrative description |
| **Check module coverage** | Which review areas were evaluated |
| **Recommendations** | Suggested design or layout changes |
| **Stored reviews** | History of past constructability runs |
| **PDF export** | Branded findings report |

---

## Benefits

- **Fewer field changes** — design issues caught before IFC and fabrication release
- **Safer construction** — crane, access, and lifting constraints validated early
- **Lower rework cost** — welding and maintenance access verified before steel is erected
- **Structured review** — consistent check modules replace ad-hoc senior engineer walkthroughs
- **Brownfield awareness** — tie-in and spatial constraints flagged for revamp projects
- **Traceable findings** — every review linked to project, package, and reviewer
- **Faster IDC** — constructability findings feed directly into interdisciplinary close-out
- **Maintenance planning** — access paths validated for operations and turnaround

<div style="page-break-after: always;"></div>

# Revision Impact Analyzer — Change Detection & Discipline Impact

## Description

Revision Impact Analyzer (RII) compares baseline and updated engineering revision packages and maps the cascading impact across disciplines. It identifies what changed (tags, sizes, specs, geometry), which downstream deliverables are affected (drawings, MTOs, stress calcs, procurement), and assigns actions with priority and owner — supporting formal change control on EPC projects.

**Route:** `/dashboard/revision-impact`  
**Status:** Production

---

## Problem

Engineering revisions create hidden downstream impact that is hard to track manually:

- A single P&ID change can affect line lists, isometrics, MTOs, procurement, and construction
- Teams do not know which deliverables need updating after a revision is issued
- Change impact is assessed in meetings — slow, incomplete, and poorly documented
- Vendor and IFC vs AFC comparisons lack a structured delta report
- No single view connects a design change to schedule, cost, and procurement consequences
- Revision registers exist but do not show cross-discipline deliverable impact

---

## Solution

Petrolenz Revision Impact Analyzer provides structured revision comparison and impact mapping:

- **Dual upload** — baseline revision package and updated revision package
- **Comparison modes** — Rev 0 vs Rev 1, IFC vs AFC, vendor Rev A vs B, design vs as-built
- **Change detection** — tag, size, spec, and geometry deltas identified automatically
- **Impact propagation** — engineering knowledge graph traces downstream deliverable effects
- **Discipline impact map** — cross-discipline actions with priority and owner
- **Impact report** — structured what-changed list and affected deliverables table
- **Stored analyses** — traceable history and PDF export

---

## Workflow

```
User Login → Open Revision Impact Workspace → Select Comparison Mode & Project Stage
  → Upload Baseline Revision → Upload Updated Revision → Select Impact Disciplines
  → Data Extraction (tags, symbols, attributes) → Change Detection (geometry, spec, tag deltas)
  → Impact Propagation (engineering knowledge graph) → Discipline Impact Mapping
  → Impact Report Generation → Review Changes & Affected Deliverables
  → Store with Traceability → Export PDF
```

### Step-by-step

| Step | Action |
|------|--------|
| 1 | User logs in and opens Revision Impact dashboard |
| 2 | Select comparison mode (Rev 0 vs Rev 1, IFC vs AFC, vendor Rev A vs B, design vs as-built) |
| 3 | Select project stage and enter project / change reference |
| 4 | Enable impact disciplines (process, piping, structural, electrical, procurement, etc.) |
| 5 | Upload baseline revision file (previous issue) |
| 6 | Upload updated revision file (new issue) |
| 7 | Click **Run revision impact analysis** |
| 8 | Server extracts tags, symbols, and attributes from both packages |
| 9 | Change detection — geometry, spec, and tag deltas identified |
| 10 | Impact propagated through engineering knowledge graph |
| 11 | Cross-discipline deliverable impacts mapped with actions and owners |
| 12 | Impact report generated — what changed + affected deliverables table |
| 13 | User reviews report modal |
| 14 | Report stored with traceability |
| 15 | Export PDF or re-open from Reports page |

---

## Input & Output

### Input

| Item | Details |
|------|---------|
| **Baseline revision** | Previous issue — drawings, datasheets, models (single file or package) |
| **Updated revision** | New issue — same document types at new revision |
| **Comparison mode** | Rev 0 vs Rev 1, IFC vs AFC, vendor Rev A vs B, design vs as-built |
| **Project stage** | FEED, detailed engineering, procurement, construction, as-built |
| **Impact disciplines** | Process, Piping, Structural, Electrical, Instrumentation, Civil, HVAC, Procurement, Construction |
| **Project reference** | Change number / project name (free text) |
| **User context** | Authenticated session |

### Output

| Item | Details |
|------|---------|
| **What changed list** | Type, item, from → to, severity per delta |
| **Affected deliverables table** | Discipline, deliverable, required action, priority, owner |
| **Change severity** | Critical / Major / Medium per changed item |
| **Discipline impact map** | Cross-discipline downstream effects |
| **Action register** | Prioritized close-out items for change control |
| **Stored analyses** | History of past comparisons |
| **PDF export** | Branded impact report |

---

## Benefits

- **Complete change visibility** — every delta traced to affected deliverables
- **Faster change control** — impact assessment in minutes, not days of meetings
- **No missed updates** — downstream drawings, MTOs, and calcs flagged automatically
- **Clear ownership** — each action assigned to discipline with priority
- **Procurement protection** — PO and vendor drawing impacts identified before order
- **Construction readiness** — field teams know what changed before mobilization
- **Audit trail** — every comparison stored with baseline, updated revision, and reviewer
- **Vendor revision tracking** — structured comparison of vendor Rev A vs Rev B submissions

<div style="page-break-after: always;"></div>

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

<div style="page-break-after: always;"></div>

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

<div style="page-break-after: always;"></div>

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

<div style="page-break-after: always;"></div>

