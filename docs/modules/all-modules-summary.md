# Petrolenz AI — All 8 Modules (Short Summary)

## About Petrolenz

**Petrolenz** by **Petrolenz Product** is an integrated intelligence platform for EPC and industrial capital projects. It unifies engineering, procurement, construction, project controls, and risk intelligence in one place — continuously analyzing deliverables, bid packages, revisions, and project data so teams can identify issues earlier, make faster decisions, and deliver with greater confidence.

**Who uses it** — Engineering, procurement, construction, project controls, and leadership teams on oil & gas, refining, LNG, petrochemical, offshore, and industrial EPC programs.

**What it solves** — Slow and inconsistent manual reviews · Late interface and coordination issues · Poor revision impact visibility · Overloaded senior expertise · Fragmented project intelligence across disciplines.

**Platform at a glance** — 8 production dashboard modules · Upload-to-report workflows (Modules 1–5) · AI copilot workspaces (Modules 6–8) · OCR + document intelligence · Audit-ready PDF/Excel export · Stored history and traceability.

One-page overview of every dashboard module. Full detail: [01](./01-qa-qc.md) · [02](./02-tbe-tq.md) · [03](./03-cross-doc.md) · [04](./04-constructability.md) · [05](./05-revision-impact.md) · [06](./06-eci.md) · [07](./07-pci.md) · [08](./08-pri.md)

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
