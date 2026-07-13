# Petrolenz AI — Module Input Documents (Checklist)

Use this list to **collect documents** before running each module. Tick `[ ]` when ready.

---

## Quick reference


| #   | Module           | Purpose (short)                                            | Files needed                          | Outcome |
| --- | ---------------- | ---------------------------------------------------------- | ------------------------------------- | ---------------- |
| 1   | QA / QC          | Score one engineering deliverable for quality & compliance | Min 1 main + optional support         | Know if document is fit for approval; issues ranked for action |
| 2   | TBE & TQ         | Compare vendor bids against MR and raise TQ/CQ             | Min 1 MR + vendor package             | Clear vendor comparison and ready-to-issue technical queries |
| 3   | Cross-Doc        | Find tag/size/spec mismatches across disciplines           | Min 2 linked docs                     | Interface issues caught early — before construction |
| 4   | Constructability | Check if design is safe and practical to build on site     | Min 1 file                            | Buildability risks identified before site work starts |
| 5   | Revision Impact  | See what changed and what deliverables are affected        | Min 1 baseline + Min 1 updated        | Full visibility of revision impact across the project |
| 6   | ECI              | Ask engineering questions; review excerpts in chat         | Petrolenz AI engine + optional attach | Expert engineering guidance on demand |
| 7   | PCI              | Analyse schedule, progress, and cost performance           | Petrolenz AI engine + optional attach | Reliable project health view and recovery options |
| 8   | PRI              | Rank risks, cascades, and early warnings                   | Petrolenz AI engine + optional attach | Prioritized risks for management decisions |


---



## 1. QA / QC

**Purpose** — Automated quality check on a single engineering deliverable. Produces scored report with Critical / Major / Minor findings.

**Route:** `/dashboard/qa-qc`

### Required (Min 1)

- [ ] **Main document** — project deliverable for review (Rev A / B / C)
  - [ ] Process Design Basis
  - [ ] P&ID
  - [ ] Line List
  - [ ] Equipment Datasheet
  - [ ] Calculation / study
  - [ ] Other: _________________________



### Optional (support)

- [ ] Project specification
- [ ] Company / project standard
- [ ] Related drawing (cross-check)
- [ ] Other reference: _________________________



### Before you run

- [ ] Discipline selected (Process, Piping, Mechanical, Electrical, I&C, etc.)
- [ ] Document type selected in UI

### Outcome

1. Clear quality report — is this document ready for approval?
2. Issues ranked by importance (what to fix first)
3. Overall quality score and recommendation
4. Printable report for records and audit trail

---



## 2. TBE & TQ

**Purpose** — Evaluate vendor bid packages in one run: compliance matrix, deviations, TQ/CQ list, and vendor recommendation.

**Route:** `/dashboard/tbe-tq`

### Required (Min 1)

- [ ] **Material Requisition (MR)** — golden requirements



### Bid package — collect all that apply

- [ ] Vendor A — proposal / bid submission
- [ ] Vendor B — proposal / bid submission
- [ ] Equipment datasheet (per vendor)
- [ ] Project specification
- [ ] P&ID (reference)
- [ ] GA drawing
- [ ] Approved Vendor List (AVL)
- [ ] Commercial terms (delivery, warranty, LD)
- [ ] Deviation list
- [ ] TQ replies (if already received)

### Outcome

1. Side-by-side vendor comparison against your requirements
2. Ready-to-send technical questions for vendors
3. Ready-to-send commercial questions for vendors
4. Clear recommendation on which vendor to proceed with
5. Report and spreadsheet for procurement review

---



## 3. Cross-Document Intelligence

**Purpose** — Scan interconnected documents together and find coordination gaps (tags, sizes, specs) before IDC / IFC.

**Route:** `/dashboard/cross-doc`

### Required (Min 2)

- [ ] P&ID
- [ ] Line List
- [ ] Equipment List
- [ ] Instrument Index
- [ ] MTO / BOQ
- [ ] PFD
- [ ] Isometric
- [ ] Vendor drawing



### Optional

- [ ] IDC / coordination comments
- [ ] Plot plan / layout
- [ ] Cable schedule
- [ ] IO list

### Outcome

1. Coordination issues found before IFC and construction
2. Clear list of mismatches between documents (tags, sizes, specs)
3. Prioritized actions for discipline teams to close
4. Dashboard view of project coordination health
5. Printable coordination report for IDC meetings

---



## 4. Constructability Review

**Purpose** — Review layouts and drawings for site buildability: crane access, welding/NDT reach, maintenance clearance, brownfield constraints.

**Route:** `/dashboard/constructability`

### Required (Min 1)

- [ ] Plot plan / layout
- [ ] Vendor GA drawing
- [ ] Piping isometric
- [ ] Erection / construction workpack
- [ ] Structural drawing



### Optional

- [ ] 3D model export
- [ ] Lift plan
- [ ] Civil access / tie-in drawing
- [ ] Construction sequence note



### Before you run

- [ ] Project stage selected (FEED, detailed engineering, IDC, etc.)
- [ ] Check modules enabled (crane, access, welding, maintenance, brownfield, etc.)

### Outcome

1. Site buildability issues identified before construction starts
2. Safety and access risks flagged with clear recommendations
3. Fewer costly field changes and rework on site
4. Printable findings report for design and construction teams

---



## 5. Revision Impact Analyzer

**Purpose** — Compare old vs new revision and list downstream impact on drawings, MTO, procurement, and construction.

**Route:** `/dashboard/revision-impact`

### Baseline (previous issue) — required (Min 1)

- [ ] P&ID — Rev _____ (e.g. Rev B)
- [ ] Line List — Rev _____
- [ ] Equipment List — Rev _____
- [ ] Other: _________________________



### Updated (new issue) — required (Min 1)

- [ ] P&ID — Rev _____ (e.g. Rev C)
- [ ] Line List — Rev _____
- [ ] Equipment List — Rev _____
- [ ] Other: _________________________



### Before you run

- [ ] Comparison mode set (Rev B vs C, IFC vs AFC, vendor Rev A vs B, etc.)
- [ ] Impact disciplines selected

### Outcome

1. Clear record of what changed between revisions
2. Which drawings, lists, and packages need updating
3. Who is responsible and what action is required
4. Better change control — no missed downstream updates
5. Printable impact report for project teams

---



## 6. ECI — Engineering Copilot

**Purpose** — AI engineering assistant for Q&A, reviews, decisions, troubleshooting, and drafting — all disciplines.

**Route:** `/dashboard/eci`

### Required

- [ ] **Question in Petrolenz AI engine** (no file mandatory)



### Optional attachments

- [ ] PDF excerpt (PSV table, spec section, calculation)
- [ ] Word document excerpt
- [ ] Excel snippet



### Before you run

- [ ] Discipline selected
- [ ] Response mode selected (Q&A, Review, Decision, Troubleshooting, Draft)

### Outcome

1. Expert engineering answer without waiting for senior staff
2. Clear review of technical issues, risks, and recommendations
3. Support for engineering decisions and troubleshooting
4. Draft text for reports or correspondence (when needed)
5. Conversation saved for project records

---



## 7. PCI — Project Controls

**Purpose** — AI advisor for schedule health, critical path, progress validation, SPI/CPI, forecasting, and recovery planning.

**Route:** `/dashboard/pci`

### Required

- [ ] **Controls question in Petrolenz AI engine** (no file mandatory)



### Optional attachments — collect as needed

- [ ] P6 schedule extract
- [ ] Monthly progress report
- [ ] MDR / deliverable status register
- [ ] Cost / EVA report



### Before you run

- [ ] EPC area selected (schedule, engineering, procurement, construction, etc.)
- [ ] Analysis mode selected (critical path, EVA, recovery, executive, etc.)

### Outcome

1. Honest view of schedule and cost health — green / amber / red
2. Validation of reported progress vs actual achievement
3. Early warning of delays before they hit milestones
4. Recovery options if the project is slipping
5. Executive-ready summary for project meetings

---



## 8. PRI — Project Risk

**Purpose** — AI risk analyst: Top-20 ranking, cascade analysis, 30/60/90-day early warnings, and action plans.

**Route:** `/dashboard/pri`

### Required

- [ ] **Risk question in Petrolenz AI engine** (no file mandatory)



### Optional attachments — collect as needed

- [ ] Risk register
- [ ] Procurement / expediting status
- [ ] Schedule extract (near-critical activities)
- [ ] Construction status report
- [ ] Cost report



### Before you run

- [ ] Risk domain selected (engineering, procurement, schedule, HSE, etc.)
- [ ] Analysis mode selected (Top-20, cascade, early warning, executive, etc.)

### Outcome

1. Top project risks ranked for management attention
2. Visibility of how one risk triggers others across the project
3. Action plan with owners and due dates
4. Early warnings for the next 30 / 60 / 90 days
5. Executive-ready risk summary for steering committees

---



## Outcome summary — all modules

| Module | Outcome |
|--------|---------|
| **1. QA/QC** | 1. Quality verdict & ranked issues · 2. Approval readiness · 3. Printable report |
| **2. TBE & TQ** | 1. Vendor comparison · 2. TQ/CQ to issue · 3. Procurement recommendation |
| **3. Cross-Doc** | 1. Early interface detection · 2. Mismatch list · 3. Coordinated action list |
| **4. Constructability** | 1. Buildability risks flagged · 2. Safety recommendations · 3. Printable findings |
| **5. Revision Impact** | 1. Change record · 2. Affected deliverables · 3. Owner actions |
| **6. ECI** | 1. Expert engineering answers · 2. Risk & recommendations · 3. Saved session |
| **7. PCI** | 1. Schedule/cost health · 2. Progress validation · 3. Recovery options |
| **8. PRI** | 1. Top risks ranked · 2. Cascade visibility · 3. Early warnings |

## Collection summary — upload modules (1–5)


| Module               | Must have                        | Nice to have                       |
| -------------------- | -------------------------------- | ---------------------------------- |
| **QA/QC**            | Min 1 main deliverable (Rev A–C) | Project spec, related drawing      |
| **TBE & TQ**         | Min 1 MR + vendor proposals      | Datasheets, commercial, deviations |
| **Cross-Doc**        | Min 2 linked docs (P&ID + list)  | Full IDC set (6–10 files)          |
| **Constructability** | Min 1 file                       | Layout + GA + iso + workpack       |
| **Revision Impact**  | Min 1 baseline + Min 1 updated   | Multi-doc package both sides       |




## Collection summary — chat modules (6–8)


| Module  | Must have                | Attach if analysing data             |
| ------- | ------------------------ | ------------------------------------ |
| **ECI** | Petrolenz AI engine only | Spec/drawing/calc excerpt            |
| **PCI** | Petrolenz AI engine only | Schedule, progress, MDR, cost        |
| **PRI** | Petrolenz AI engine only | Risk register, procurement, schedule |


