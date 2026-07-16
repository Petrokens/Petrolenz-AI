
| Case-Study-Petrolenz-AI Field | Detail                                                                                                                                                                             |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Project**                   | Petrolenz AI                                                                                                                                                                       |
| **Organization**              | Petrolenz Product                                                                                                                                                                          |
| **Industry**                  | OCase Study: Petrolenz AI — Integrated Engineering Intelligence Platformil & Gas, LNG, Refining, Petrochemical, Offshore, Power, Marine, Hydrogen, CCUS, Industrial Infrastructure |
| **BR-PLT-06**                 | 1.0                                                                                                                                                                                |
| **Date**                      | June 19, 2026                                                                                                                                                                      |
| **Classification**            | Internal / Client Confidential                                                                                                                                                     |


---



## Background

Capital projects in energy and industrial infrastructure must be delivered faster, with higher quality, lower risk, and greater cost certainty than ever before. Engineering organizations on large EPC (Engineering, Procurement, Construction) programs rely heavily on manual, discipline-siloed reviews, fragmented document packages, and expert-dependent decision-making. Issues discovered late in design, procurement, or construction drive rework, schedule slippage, and cost overruns.

**Petrolenz AI** was developed as **Petrolenz Product** as a unified, AI-powered engineering intelligence platform to address these systemic challenges across the full project lifecycle. The platform combines document intelligence (OCR, vision, rule engines, and large language models) with structured reporting, role-based access, audit trails, and exportable outputs to give engineering, procurement, construction, and leadership teams earlier visibility and actionable insight.

The platform spans **eight intelligence modules** organized across five domains — Engineering Intelligence, Procurement Intelligence, Construction Intelligence, Project Intelligence, and Decision Intelligence — covering everything from deliverable quality assurance and technical bid evaluation to cross-document coordination, constructability review, revision impact analysis, engineering copilot support, project controls analytics, and risk intelligence.

---



## Client/Organization Overview

**Petrolenz Product** is an engineering technology organization focused on delivering intelligent solutions for complex capital projects in oil & gas, LNG, refining, petrochemical, offshore, power, marine, hydrogen, CCUS, and industrial infrastructure sectors.

Petrolenz AI serves as Petrolenz Product' flagship product — an integrated platform designed for:

- **Engineering directors and discipline leads** who need consistent QA/QC and multidisciplinary coordination
- **Procurement managers** who run technical bid evaluations across large vendor packages
- **Construction managers** who require early constructability insight before site mobilization
- **Project controls and risk managers** who need earlier schedule, cost, and risk signals
- **Executive sponsors** who require governance, traceability, and measurable ROI from engineering technology investments

The platform is deployed for enterprise EPC organizations seeking to reduce manual review effort, standardize outputs, and retain organizational engineering knowledge across projects and teams.

---



## Problem Statement

Engineering and project organizations on large EPC programs face recurring, high-impact pain points that collectively undermine project performance:


| Area                                | Core Problem                                                                                                                                                                                                                                              |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Quality & Compliance**            | Manual QA/QC reviews are slow, inconsistent, and dependent on individual reviewer experience. Scanned drawings and vendor PDFs are difficult to review at scale. Standards and specifications are spread across many documents, making gaps easy to miss. |
| **Multidisciplinary Coordination**  | Hidden design inconsistencies exist across P&IDs, line lists, isometrics, I&C documents, and MTOs. Interface issues are frequently discovered late during interdisciplinary design coordination (IDC).                                                    |
| **Procurement & Vendor Evaluation** | Technical bid evaluation (TBE) of large vendor packages requires heavy specialist effort. Compliance gaps are missed; TQ/CQ letters are drafted inconsistently.                                                                                           |
| **Change Management**               | Downstream impacts of design revisions are hard to identify manually. Affected MTOs, procurement items, and construction deliverables are often missed.                                                                                                   |
| **Construction Risk**               | Constructability issues are identified on site rather than in design. Manual constructability reviews are inconsistent and occur too late.                                                                                                                |
| **Project Performance**             | Project controls teams struggle with overstated progress and late float erosion detection. Risk registers are static; threats remain hidden until performance is already impacted.                                                                        |
| **Knowledge Silos**                 | Senior engineering knowledge is trapped with individual experts and not accessible at the point of need.                                                                                                                                                  |


**Business impact:** These challenges result in 40–70% of engineering effort spent on non-value-added review and coordination, extended procurement cycles, 20–40% avoidable field rework, emergent schedule risks, weak governance traceability, and cost overruns from change orders and claims.

---



## Challenges Faced



### Operational Challenges

1. **Scale of document review** — EPC projects generate thousands of deliverables across multiple disciplines. Manual review cannot keep pace with issuance schedules.
2. **Scanned and legacy documents** — Vendor submissions and archived drawings arrive as scanned PDFs without searchable text, blocking efficient analysis.
3. **Discipline silos** — Each discipline applies its own checklists and review practices with no unified scoring or reporting format.
4. **Fragmented workflows** — Quality, procurement, coordination, and project intelligence activities run in separate tools, email threads, and spreadsheets with no single source of truth.
5. **Expert bottlenecks** — Senior engineers are overloaded with repetitive checks, TBE reviews, and ad-hoc queries, limiting their availability for high-value engineering decisions.



### Technical Challenges

1. **Multi-format document ingestion** — The platform must handle PDF, DOCX, TXT, CSV, MD, and drawing pages with mixed native text and scanned content.
2. **AI accuracy and trust** — LLM outputs require guardrails, rule-engine validation, and human-in-the-loop review before contractual or IFC use.
3. **Token and API constraints** — Large engineering packages exceed LLM context limits, requiring intelligent chunking, extraction, and multi-provider fallback.
4. **Enterprise governance** — Role-based access, audit trails, and data residency requirements must be met for confidential project documents.
5. **Module maturity variance** — Constructability and Revision Impact modules require phased delivery from UI preview to full backend AI pipeline.



### Organizational Challenges

1. **Change resistance** — Engineering teams accustomed to manual review processes require champion programs and measurable quick wins to adopt AI-assisted workflows.
2. **Accountability boundaries** — AI outputs must be clearly positioned as decision-support; qualified engineers retain accountability for final technical decisions.
3. **Integration gaps** — No live EDMS/ERP connectors in the current phase; manual upload workflow is required until enterprise integration is delivered.

---



## Objectives

The Petrolenz AI program was established to achieve the following business objectives:


| ID        | Objective                                   | Target Outcome                                                                         |
| --------- | ------------------------------------------- | -------------------------------------------------------------------------------------- |
| **BO-01** | Accelerate engineering assurance            | Reduce manual multi-disciplinary review effort by 40–70% while improving consistency   |
| **BO-02** | Improve deliverable quality before issue    | Catch Critical and Major compliance gaps prior to IDC, procurement, or construction    |
| **BO-03** | Standardize technical bid evaluation        | Reduce TBE effort by 50–80% with complete compliance matrices and auto-generated TQ/CQ |
| **BO-04** | Enable early multidisciplinary coordination | Detect cross-document inconsistencies before they propagate to procurement and site    |
| **BO-05** | Strengthen change control                   | Map revision impact across deliverables with clear ownership and priority              |
| **BO-06** | Reduce construction rework                  | Surface constructability concerns before mobilization (target 20–40% rework reduction) |
| **BO-07** | Democratize engineering expertise           | Provide 24/7 discipline-aware engineering decision support via copilot intelligence    |
| **BO-08** | Improve project predictability              | Deliver earlier schedule, cost, and risk signals to controls and leadership            |
| **BO-09** | Establish enterprise governance             | Role-based access, audit trails, stored history, and exportable reports for compliance |
| **BO-10** | Retain organizational knowledge             | Capture and reuse project intelligence across sessions, modules, and future projects   |


---



## Proposed Solution

**Petrolenz AI** is a unified intelligence platform that applies AI-assisted document analysis, rule engines, and discipline-aware copilots across eight modules organized into five intelligence domains:


| Domain                        | Modules          | Primary Value                                                 |
| ----------------------------- | ---------------- | ------------------------------------------------------------- |
| **Engineering Intelligence**  | DQI (QA/QC), CDI | Quality, standards compliance, multidisciplinary coordination |
| **Procurement Intelligence**  | TEI (TBE/TQ)     | Vendor evaluation, deviation analysis, TQ/CQ generation       |
| **Construction Intelligence** | CRI              | Constructability and site readiness                           |
| **Project Intelligence**      | RII, PCI, PRI    | Change impact, controls analytics, risk prediction            |
| **Decision Intelligence**     | EDI (ECI)        | Engineering guidance and knowledge retention                  |




### Solution Principles

1. **Upload or configure, then analyze** — Document-centric modules accept engineering packages; copilot modules provide interactive workspaces with optional data attachment.
2. **Rule engine + AI dual validation** — A ~4,000-rule engineering QA library and structured AI checks (Check-1/Check-2) reduce hallucination risk and improve consistency.
3. **Structured, exportable outputs** — Every production module produces scored reports, matrices, or structured analyses with PDF/Excel export and stored history.
4. **Human-in-the-loop governance** — AI accelerates review; qualified engineers retain sign-off authority.
5. **Single platform, multiple workflows** — One login, one RBAC model, one audit trail across all eight modules.



### Three Workflow Patterns


| Pattern                           | Modules       | Flow                                                             |
| --------------------------------- | ------------- | ---------------------------------------------------------------- |
| **A — Upload → AI Report**        | DQI, TEI, CDI | Login → Upload → Extract → AI → Report → Review → Store → Export |
| **B — Upload → Simulated Review** | CRI, RII      | Login → Configure → Upload → Process → Findings/Impact → Review  |
| **C — Configure → Chat → Save**   | EDI, PCI, PRI | Login → Workspace → Configure → Chat/Analyze → Auto-Save Session |


---



## Implementation Approach

Petrolenz AI was delivered through a phased program aligned to module complexity and business priority:


| Phase                                    | Duration    | Focus                                 | Key Deliverables                 |
| ---------------------------------------- | ----------- | ------------------------------------- | -------------------------------- |
| **Phase 1 — Foundation**                 | Completed   | Core platform, auth, QA/QC, marketing | Web app, RBAC, DQI production    |
| **Phase 2 — Procurement & Coordination** | Completed   | TBE/TQ, Cross-Doc                     | TEI, CDI production modules      |
| **Phase 3 — Copilot Intelligence**       | Completed   | ECI, PCI, PRI                         | Chat workspaces, session storage |
| **Phase 4 — Preview Modules**            | In Progress | CRI, RII UI and workflow              | UI preview, simulated processing |
| **Phase 5 — Backend Completion**         | Planned     | CRI & RII full AI pipeline            | Production-grade CRI, RII        |
| **Phase 6 — Enterprise Hardening**       | Planned     | Integration, scale, security          | DMS hooks, deployment guides     |
| **Phase 7 — Client Rollout**             | Planned     | Pilot → production per client         | Training, UAT, go-live support   |




### Implementation Highlights

- **Platform-first architecture** — Authentication, RBAC, document processing, AI engine, and reporting layer built before module-specific logic, enabling rapid module addition.
- **Discipline-aware rule libraries** — QA/QC module seeded with ~4,000 engineering rules across Process, Piping, Mechanical, Electrical, I&C, HVAC, Telecom, HSE, Civil, and General Deliverables.
- **Multi-provider AI strategy** — Configurable LLM providers (OpenRouter, OpenAI, Anthropic) with automatic fallback to mitigate API outages and rate limits.
- **Pilot-driven validation** — Client engineering and procurement leads validate QA/QC and TBE outputs on real packages before production rollout.
- **Champion program** — Module champions (discipline leads, procurement, controls) drive UAT, adoption, and feedback loops.

---



## Technology Stack


| Layer                   | Technologies                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------ |
| **Frontend**            | React 19, Vite 7, React Router, Tailwind CSS 4, Framer Motion, Radix UI, Headless UI |
| **Desktop Client**      | Electron 37 (optional packaged desktop deployment)                                   |
| **Backend API**         | Node.js, Express 5                                                                   |
| **Database**            | MongoDB (Mongoose ODM)                                                               |
| **Authentication**      | JWT, bcrypt, cookie-based session management                                         |
| **Document Processing** | pdf-parse, pdfjs-dist, mammoth (DOCX), textract, Tesseract.js (OCR), Sharp, Canvas   |
| **AI / LLM**            | OpenAI API, Google GenAI, OpenRouter (configurable multi-provider with fallback)     |
| **Reporting & Export**  | PDFKit (PDF generation), xlsx (Excel export), docx (document generation)             |
| **API Documentation**   | Swagger (swagger-jsdoc, swagger-ui-express)                                          |
| **Security**            | express-rate-limit, CORS, RBAC permissions matrix                                    |
| **Deployment**          | Web application (React + Vite); Electron desktop packaging; cloud-ready Node.js API  |


---



## System Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                     PETROLENZ AI PLATFORM                                 │
├──────────────────────────────────────────────────────────────────────────┤
│  Marketing Portal  │  Auth & RBAC  │  Admin Hub  │  Audit & History      │
├──────────────────────────────────────────────────────────────────────────┤
│                        8 INTELLIGENCE MODULES                             │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐   │
│  │ DQI    │ │ TEI    │ │ CDI    │ │ CRI    │ │ RII    │ │ EDI    │   │
│  │ QA/QC  │ │ TBE/TQ │ │CrossDoc│ │Constr. │ │Revision│ │  ECI   │   │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────┘ ┌────────┐   │
│                                                            │ PCI    │   │
│                                                            │ PRI    │   │
│                                                            └────────┘   │
├──────────────────────────────────────────────────────────────────────────┤
│  Document Intelligence Layer: Upload → Extract (OCR/Vision) → Chunk     │
├──────────────────────────────────────────────────────────────────────────┤
│  AI Engine: Rule Library (~4K QA rules) + LLM (Check-1/2, Copilot)       │
├──────────────────────────────────────────────────────────────────────────┤
│  Output Layer: Reports, Scores, Matrices, Dashboards, PDF/Excel Export  │
└──────────────────────────────────────────────────────────────────────────┘
```



### Architecture Layers

1. **Presentation Layer** — React web application with marketing portal, authenticated dashboard, and module workspaces. Optional Electron desktop client for offline-capable deployment.
2. **API & Security Layer** — Express REST API with JWT authentication, RBAC enforcement, rate limiting, and audit logging.
3. **Document Intelligence Layer** — Multi-format upload, OCR/vision extraction, text chunking, and content normalization for AI processing.
4. **AI Engine Layer** — Rule-based analysis (~4,000 QA rules), LLM processing (Check-1/Check-2, comparison matrices, copilot chat), and configurable provider management.
5. **Data Layer** — MongoDB for user data, report history, session storage, and audit trails with user/timestamp traceability.
6. **Output Layer** — Structured markdown reports, scored findings, compliance matrices, analytics dashboards, PDF export, and Excel export (TBE).

---



## Module Overview


| #   | Module           | Business Name                           | Route                         | Pattern                     | Status     |
| --- | ---------------- | --------------------------------------- | ----------------------------- | --------------------------- | ---------- |
| 1   | QA / QC          | Deliverable Quality Intelligence (DQI)  | `/dashboard/qa-qc`            | Upload → Report             | Production |
| 2   | TBE & TQ         | Technical Evaluation Intelligence (TEI) | `/dashboard/tbe-tq`           | Upload → Report             | Production |
| 3   | Cross-Document   | Cross Document Intelligence (CDI)       | `/dashboard/cross-doc`        | Upload → Report → Dashboard | Production |
| 4   | Constructability | Construction Review Intelligence (CRI)  | `/dashboard/constructability` | Upload → Findings           | UI preview |
| 5   | Revision Impact  | Revision Impact Intelligence (RII)      | `/dashboard/revision-impact`  | Upload → Impact             | UI preview |
| 6   | ECI              | Engineering Decision Intelligence (EDI) | `/dashboard/eci`              | Chat copilot                | Production |
| 7   | PCI              | Project Controls Intelligence (PCI)     | `/dashboard/pci`              | Chat copilot                | Production |
| 8   | PRI              | Project Risk Intelligence (PRI)         | `/dashboard/pri`              | Chat copilot                | Production |


---



## Module-wise Details



### Module 1 — Deliverable Quality Intelligence (QA/QC)

**Purpose**  
Automate structured QA/QC on engineering deliverables across all major EPC disciplines, producing scored compliance reports with prioritized findings before documents are issued.

**Features**

- Discipline workspace selection (Process, Piping, Mechanical, Electrical, I&C, HVAC, Telecom, HSE, Civil, General)
- Main document + optional supporting reference upload (PDF, DOCX, TXT)
- Intelligent extraction — native PDF text, OCR for scans, vision for drawing pages
- Rule-based analysis against ~4,000 engineering QA/QC rules
- AI Check-1 (standard checks) and Check-2 (deep technical review)
- Scored QC report with Critical / Major / Minor issue tables
- Report history with user traceability and PDF export

**Workflow**

```
Login → Select Discipline → Upload Document(s) → Content Extraction (OCR)
  → Upload Supporting Document(s) (Optional) → QA/QC Engine → ~4K Rules
  → AI LLM Processing → Report Generation → Review → Store → Export PDF
```

**Business Benefits**

- 40–70% reduction in manual QA/QC review effort
- Consistent, scored output across all disciplines
- Scanned document support eliminates manual OCR bottleneck
- Audit-ready PDF reports with full traceability
- Early detection of Critical/Major gaps before IDC or procurement

---



### Module 2 — Technical Evaluation Intelligence (TBE & TQ)

**Purpose**  
Automate end-to-end technical bid evaluation of vendor packages, producing compliance matrices, deviation logs, auto-generated TQ/CQ letters, and vendor recommendations in a single run.

**Features**

- Bid package upload — up to 50 files (MR, proposals, datasheets, specs, drawings)
- Smart extraction with OCR for scanned vendor documents
- Requirement mapping from MR and project specifications
- AI comparison matrix — Match / Partial / Not Compliant per requirement per vendor
- Auto-generated Technical Queries (TQ) and Commercial Queries (CQ)
- Deviation and risk log with impact and criticality tracking
- Editable 7-tab structured report with Excel and PDF export
- Stored reports with full traceability

**Workflow**

```
Login → Upload Bid Package → Validate → Extract → Requirement Mapping
  → TBE Comparison → Deviations → TQ/CQ Generation → Vendor Recommendation
  → Review Report → Edit & Save → Export Excel/PDF → Store
```

**Business Benefits**

- 50–80% reduction in TBE cycle time
- Single-run evaluation eliminates missed compliance gaps
- Standardized TQ/CQ format across all vendor packages
- Faster procurement decisions with traceable vendor ranking
- Excel export enables downstream integration with procurement systems

---



### Module 3 — Cross Document Intelligence (CDI)

**Purpose**  
Scan interconnected engineering document packages and detect tag mismatches, specification gaps, and coordination issues across disciplines before they propagate to procurement and construction.

**Features**

- Multi-document package upload (2–50 files: PFD, P&ID, line lists, isometrics, I&C, MTO, etc.)
- Entity graph construction across document types
- Consistency validation — tags, sizes, specifications, interfaces
- AI coordination report with prioritized issue table
- Analytics dashboard with discipline heatmap and action tracker
- Stored reports with PDF export

**Workflow**

```
Login → Upload Package (2+ docs) → Extract → Entity Graph → Validate
  → AI Report → Analytics Dashboard → Review Issues → Store → Export PDF
```

**Business Benefits**

- 60–80% reduction in manual cross-check hours during IDC
- Early interface issue detection before procurement commitment
- Package-level analytics replace discipline-siloed reviews
- Prioritized action tracker accelerates IDC resolution
- Procurement alignment — issues caught before material orders

---



### Module 4 — Construction Review Intelligence (CRI)

**Purpose**  
Review engineering layouts and models for constructability — access, crane clearance, welding/NDT access, maintenance paths, and brownfield constraints — before site mobilization.

**Features**

- Configurable constructability check modules (access, crane, welding, maintenance, brownfield)
- Package upload (layouts, models, GAs, isometrics, workpacks)
- Document classification and spatial + rule + AI analysis
- Findings register categorized as Critical / High / Medium / Low
- Recommendations with severity tagging
- Stored findings with PDF export

**Workflow**

```
Login → Select Stage & Checks → Upload Package → Classify → Spatial Review
  → Rule Engine → AI Reasoning → Findings Report → Review → Store → PDF
```

**Business Benefits**

- Target 20–40% reduction in constructability-related field rework
- Structured review replaces ad-hoc constructability workshops
- Brownfield constraint awareness before construction planning
- Safer construction through early access and clearance validation
- *Note: Currently in UI preview; full backend AI pipeline planned for Q3 2026*

---



### Module 5 — Revision Impact Intelligence (RII)

**Purpose**  
Compare baseline and updated engineering revisions, detect changes, and propagate impact across drawings, MTOs, procurement items, and construction deliverables.

**Features**

- Dual upload — baseline + updated revision files
- Comparison mode and discipline scope configuration
- Automated change detection (from → to values)
- Impact propagation to affected deliverables
- Action register with priority and suggested owner
- Stored impact reports with PDF export

**Workflow**

```
Login → Select Mode → Upload Baseline + Updated → Extract → Detect Changes
  → Propagate Impact → Discipline Map → Impact Report → Review → Store → PDF
```

**Business Benefits**

- 50–75% reduction in revision impact assessment effort
- Full change visibility across downstream deliverables
- Clear ownership and priority on required updates
- Procurement protection — affected items identified before order changes
- *Note: Currently in UI preview; full backend AI pipeline planned for Q3 2026*

---



### Module 6 — Engineering Decision Intelligence (ECI)

**Purpose**  
Provide a multidisciplinary engineering AI copilot for Q&A, technical reviews, decision support, troubleshooting, and deliverable drafting across all EPC disciplines.

**Features**

- Discipline-aware chat interface
- Five response modes (analysis, review, decision support, troubleshooting, drafting)
- Optional document attachment for project-grounded responses
- Structured AI output — analysis, risks, recommendations, deliverable drafts
- Auto-saved chat sessions for knowledge retention

**Workflow**

```
Login → Open Workspace → Set Discipline & Mode → Attach Doc (Optional)
  → Chat / Quick Prompt → AI Response → Auto-Save Session
```

**Business Benefits**

- 24/7 engineering decision support without senior engineer bottleneck
- Consistent code-aware reviews across disciplines
- Organizational knowledge captured in session history
- Faster engineering decisions on routine and complex queries
- Reduced dependency on individual expert availability

---



### Module 7 — Project Controls Intelligence (PCI)

**Purpose**  
Deliver AI-powered project controls analysis across schedule health, critical path, progress validation, earned value (SPI/CPI), forecasting, and recovery planning.

**Features**

- Eight analysis modes covering schedule, progress, cost, and recovery
- EPC area selection and configurable analysis scope
- Optional attachment of P6 schedules, progress extracts, and cost data
- Structured output — health scores, SPI/CPI, float analysis, recovery plans, early warnings
- Auto-saved analysis sessions

**Workflow**

```
Login → Open Workspace → Set EPC Area & Mode → Attach Data (Optional)
  → Controls Question → AI Analysis → Auto-Save Session
```

**Business Benefits**

- Validates real progress vs. reported progress
- Earlier float erosion detection and recovery planning
- Fast executive reporting without manual dashboard assembly
- EVA clarity (SPI/CPI) for cost and schedule performance
- Multi-area coverage across engineering, procurement, and construction

---



### Module 8 — Project Risk Intelligence (PRI)

**Purpose**  
Provide AI-powered risk analysis including Top-20 risk ranking, cascade mapping, 30/60/90-day early warnings, and management action plans across all EPC risk domains.

**Features**

- Nine analysis modes across technical, commercial, schedule, HSE, and interface risks
- Risk domain selection and configurable analysis scope
- Optional attachment of MDR, schedules, and project reports
- Structured output — Top-20 risks, cascade map, action plans, lookahead warnings
- Health radar and predictive warning panels
- Auto-saved analysis sessions

**Workflow**

```
Login → Open Workspace → Set Risk Domain & Mode → Attach Data (Optional)
  → Risk Question → AI Analysis → Auto-Save Session
```

**Business Benefits**

- Earlier risk detection before performance impact
- Consistent Top-20 risk ranking replaces static registers
- Cascade visibility shows how risks propagate across workstreams
- Predictive 30/60/90-day warnings for proactive management
- Executive-ready risk output for leadership reviews

---



## Key Features (Overall System)



### Platform Foundation


| Feature                          | Description                                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Marketing & Product Portal**   | Landing pages, platform overview, solutions, industries, technology, resources, and contact             |
| **Authentication & RBAC**        | Secure login, session management, role-based access control with permissions matrix                     |
| **Administration Hub**           | User management, role management, access control, audit log, environment settings, system status        |
| **Multi-Project Architecture**   | Project workspace model with user traceability on all outputs                                           |
| **Document Processing Pipeline** | PDF, DOCX, TXT, CSV, MD upload with OCR for scanned content and vision for drawing pages                |
| **Configurable AI Engine**       | Multi-provider LLM support (OpenRouter, OpenAI, Anthropic) with token management and automatic fallback |
| **Reporting & Export**           | Structured markdown reports, PDF export, Excel export (TBE), report history                             |
| **Deployment Flexibility**       | Web application (React + Vite) and optional Electron desktop packaging                                  |




### Cross-Module Capabilities

- **Unified login and navigation** across all eight intelligence modules
- **Consistent report storage** with user ID, timestamp, and module context
- **Audit trail** for governance and compliance
- **PDF export** on all production document modules
- **Discipline and domain awareness** embedded in rules, prompts, and copilot contexts
- **Human-in-the-loop design** — AI accelerates; engineers approve

---



## Results & Outcomes



### Platform Delivery Milestones


| Milestone                     | Target  | Status      | Outcome                                  |
| ----------------------------- | ------- | ----------- | ---------------------------------------- |
| **M1 — Platform MVP**         | Q4 2025 | Complete    | Auth, DQI, basic admin live              |
| **M2 — Procurement Module**   | Q1 2026 | Complete    | TEI end-to-end with Excel/PDF export     |
| **M3 — Cross-Doc Module**     | Q1 2026 | Complete    | CDI with analytics dashboard             |
| **M4 — Copilot Suite**        | Q2 2026 | Complete    | ECI, PCI, PRI production workspaces      |
| **M5 — CRI/RII UI Preview**   | Q2 2026 | In Progress | User workflows demonstrable              |
| **M6 — CRI/RII Production**   | Q3 2026 | Planned     | Full backend AI processing               |
| **M7 — Pilot Client Go-Live** | Q3 2026 | Planned     | UAT passed; sponsor sign-off             |
| **M8 — Enterprise Release**   | Q4 2026 | Planned     | Integration roadmap; deployment packages |




### Expected Efficiency Outcomes


| Metric                                         | Target             | Primary Modules |
| ---------------------------------------------- | ------------------ | --------------- |
| QA/QC review cycle time                        | 40–70% reduction   | DQI             |
| TBE cycle time                                 | 50–80% reduction   | TEI             |
| IDC coordination effort                        | 60–80% reduction   | CDI             |
| Revision impact assessment                     | 50–75% reduction   | RII             |
| Construction rework (constructability-related) | 20–40% reduction   | CRI, DQI, CDI   |
| Engineering productivity                       | 20–50% improvement | All modules     |




### Adoption Targets (Post-Rollout)


| Metric                   | Target                                              |
| ------------------------ | --------------------------------------------------- |
| Active users per project | ≥ 70% of targeted staff within 90 days              |
| Module utilization       | ≥ 3 modules used per project within 6 months        |
| Repeat usage rate        | ≥ 60% of users run ≥ 2 analyses per month           |
| Report traceability      | 100% of stored reports linked to user and timestamp |


---



## Benefits Achieved



### Quantitative Benefits


| Benefit Area                          | Expected Range | Modules       |
| ------------------------------------- | -------------- | ------------- |
| Engineering review effort reduction   | 40–70%         | DQI, CDI      |
| Technical evaluation effort reduction | 50–80%         | TEI           |
| Engineering coordination reduction    | 60–80%         | CDI           |
| Revision management effort reduction  | 50–75%         | RII           |
| Construction rework reduction         | 20–40%         | CRI, DQI, CDI |
| Engineering productivity improvement  | 20–50%         | All modules   |




### Qualitative Benefits


| Benefit                    | Impact                                                                        |
| -------------------------- | ----------------------------------------------------------------------------- |
| **Improved quality**       | Consistent validation across calculations, drawings, and reports before issue |
| **Enhanced collaboration** | Single hub for multidisciplinary context and transparent decisions            |
| **Accelerated delivery**   | AI-assisted reviews and traceable knowledge where teams work                  |
| **Reduced technical risk** | Standards-aware guidance with explicit gaps when data is missing              |
| **Executive visibility**   | Intelligence-driven view of project health for informed decision-making       |
| **Knowledge retention**    | Organizational expertise captured in copilot sessions and stored reports      |
| **Audit readiness**        | Traceable outputs with user attribution and exportable records                |
| **Procurement confidence** | Standardized TBE with complete compliance matrix and TQ/CQ                    |




### ROI Drivers

- Lower execution costs through reduced rework and faster reviews
- Faster delivery via accelerated procurement and coordination cycles
- Improved resource utilization by freeing senior engineers from repetitive checks
- Enhanced governance through RBAC, audit trails, and consistent reporting
- Stronger operational readiness via earlier constructability and risk signals

---



## Lessons Learned



### What Worked Well

1. **Platform-first, module-second approach** — Building auth, RBAC, document processing, and AI engine as shared services enabled rapid delivery of six production modules without rebuilding infrastructure per module.
2. **Rule engine + LLM dual validation** — Combining ~4,000 deterministic QA rules with AI Check-1/Check-2 significantly improved output consistency and reduced over-reliance on raw LLM responses.
3. **Phased module rollout by business priority** — Delivering QA/QC and TBE first provided immediate, measurable value in the highest-pain workflows, building adoption momentum for copilot modules.
4. **Structured, exportable outputs** — Engineers trust AI-assisted tools when outputs match familiar formats (scored reports, compliance matrices, PDF/Excel exports) rather than free-form chat alone.
5. **Multi-provider AI strategy** — Configurable LLM providers with automatic fallback prevented single-vendor API outages from blocking production use.



### Challenges Encountered

1. **LLM token limits on large packages** — Vendor bid packages and cross-document sets frequently exceed context windows, requiring intelligent chunking and staged analysis.
2. **OCR quality on poor scans** — Low-resolution scanned vendor documents degrade extraction accuracy; user guidance on scan quality and support document context mitigates but does not eliminate the issue.
3. **Change resistance in engineering teams** — Positioning AI as decision-support (not autonomous approval) and requiring qualified sign-off was essential for trust and adoption.
4. **Module maturity expectations** — CRI and RII UI preview modules required clear labeling to set client expectations before full backend delivery.
5. **Integration scope management** — Enterprise DMS/ERP integration requests emerged early; maintaining manual upload as acceptable MVP scope prevented timeline slip.



### Key Takeaways

- AI in engineering must augment expert judgment, not replace it
- Consistency and traceability matter as much as speed
- Quick wins in QA/QC and TBE build credibility for broader platform adoption
- Governance (RBAC, audit, export) is a feature, not an afterthought, for enterprise EPC clients

---



## Future Improvements



### Near-Term (Q3–Q4 2026)


| Initiative                 | Description                                                                                     |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| **CRI & RII full backend** | Transition Constructability and Revision Impact from UI preview to production-grade AI pipeline |
| **Pilot client go-live**   | UAT, training, and production deployment with first enterprise client                           |
| **Custom rule libraries**  | Per-client/project standard rule packs for niche disciplines and specifications                 |
| **Usage monitoring**       | LLM token usage dashboards and cost optimization tooling                                        |




### Medium-Term (2027)


| Initiative                   | Description                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------ |
| **Enterprise integration**   | Bi-directional connectors with DMS, ERP, and project controls systems (P6/Primavera) |
| **On-premise deployment**    | Air-gapped deployment option for classified or restricted environments               |
| **3D/BIM constructability**  | Automated IFC/model clash detection integrated with CRI module                       |
| **Mobile field application** | Native mobile client for constructability and field verification workflows           |
| **API marketplace**          | Third-party module extensions and client-developed integrations                      |




### Long-Term Vision

- Multi-tenant SaaS with subscription management for broader market reach
- Regulatory certification (ISO 27001) for enterprise security compliance
- Cross-project intelligence — learnings from one project applied to future projects
- Real-time schedule and risk feeds replacing manual data uploads in PCI and PRI
- Expanded language support beyond English for international EPC deployments

---



## Conclusion

Petrolenz AI represents a transformative approach to engineering intelligence on complex capital projects. By unifying eight specialized modules — from deliverable quality assurance and technical bid evaluation to cross-document coordination, constructability review, revision impact analysis, engineering copilot support, project controls analytics, and risk intelligence — on a single platform, Petrolenz Product has created a comprehensive solution to systemic EPC challenges that have persisted for decades.

The platform delivers measurable value through:

- **40–70% reduction** in manual engineering review effort
- **50–80% acceleration** of technical bid evaluation cycles
- **60–80% reduction** in multidisciplinary coordination hours
- **20–40% reduction** in avoidable construction rework
- **Enterprise-grade governance** with RBAC, audit trails, and exportable reports

With six modules in production, two in active UI preview development, and a clear roadmap through enterprise hardening and client rollout, Petrolenz AI is positioned to become the engineering intelligence backbone for EPC organizations seeking faster delivery, higher quality, lower risk, and greater cost certainty.

AI does not replace engineering judgment — it amplifies it. Petrolenz AI ensures that expert knowledge is applied consistently, early, and at scale across every phase of the project lifecycle.

---



## Related Documents


| Document                       | Location                                                           |
| ------------------------------ | ------------------------------------------------------------------ |
| Business Requirements Document | [BRD-Petrolenz-AI.md](./BRD-Petrolenz-AI.md)                       |
| Module documentation index     | [modules/README.md](./modules/README.md)                           |
| All modules summary            | [modules/all-modules-summary.md](./modules/all-modules-summary.md) |


---

*Document prepared by Petrolenz Product Team · June 19, 2026*