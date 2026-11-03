# Product Requirements Document (PRD)

## Petrolenz AI — Integrated Engineering Intelligence Platform

| Field | Detail |
| ----- | ------ |
| **Document** | Product Requirements Document — Petrolenz AI |
| **Product** | Petrolenz Product |
| **Version** | 1.0 |
| **Date** | June 19, 2026 |
| **Status** | Draft for Review |

### Related Documents

| Document | Location |
| -------- | -------- |
| Business Requirements Document | [BRD-Petrolenz-AI.md](./BRD-Petrolenz-AI.md) |
| Technology Stack | [Tech-Stack-Petrolenz-AI.md](./Tech-Stack-Petrolenz-AI.md) |
| Security | [Security-Petrolenz-AI.md](./Security-Petrolenz-AI.md) |
| Case Study | [Case-Study-Petrolenz-AI.md](./Case-Study-Petrolenz-AI.md) |
| Module documentation | [modules/README.md](./modules/README.md) |

---

## Project Name

**Petrolenz AI** — an integrated, AI-powered engineering intelligence platform for complex capital projects in oil & gas, LNG, refining, petrochemical, offshore, power, marine, hydrogen, CCUS, and industrial infrastructure.

---

## Product Overview

Petrolenz AI unifies **eight intelligence modules** across the full EPC project lifecycle. The platform combines document intelligence (OCR, vision, rule engines, and large language models) with structured reporting, role-based access, audit trails, and exportable outputs (PDF, Excel).

Users upload engineering packages or open AI copilot workspaces, receive scored reports and actionable insights, review outputs, and store history for traceability. AI accelerates analysis; qualified engineers retain sign-off authority.

**Product domains**

| Domain | Modules | Value |
| ------ | ------- | ----- |
| Engineering Intelligence | QA/QC (DQI), Cross-Doc (CDI) | Quality, compliance, coordination |
| Procurement Intelligence | TBE & TQ (TEI) | Vendor evaluation, TQ/CQ generation |
| Construction Intelligence | Constructability (CRI) | Site buildability review |
| Project Intelligence | Revision Impact (RII), PCI, PRI | Change impact, controls, risk |
| Decision Intelligence | ECI (EDI) | Engineering copilot and knowledge |

---

## Problem Statement

Engineering organizations on large EPC programs rely on manual, discipline-siloed reviews and fragmented document workflows. Issues discovered late in design, procurement, or construction drive rework, schedule slippage, and cost overruns.

Core gaps include inconsistent QA/QC, late multidisciplinary coordination finds, labor-intensive technical bid evaluation, poor revision impact visibility, late constructability discovery, static risk registers, and siloed senior engineering knowledge.

---

## Proposed Solution

A single web platform (with optional Electron desktop client) that applies three workflow patterns across eight modules:

| Pattern | Modules | Flow |
| ------- | ------- | ---- |
| **A — Upload → AI Report** | DQI, TEI, CDI | Login → Upload → Extract → AI → Report → Review → Store → Export |
| **B — Upload → Review** | CRI, RII | Login → Configure → Upload → Process → Findings/Impact → Review |
| **C — Configure → Chat → Save** | ECI, PCI, PRI | Login → Workspace → Configure → Chat/Analyze → Auto-Save |

**Solution principles**

1. Rule engine + AI dual validation (~4,000 QA rules + LLM checks)
2. Structured, exportable outputs (reports, matrices, dashboards)
3. Human-in-the-loop — decision support, not autonomous approval
4. One login, one RBAC model, one audit trail across all modules

---

## Objectives

| ID | Objective | Target Outcome |
| -- | --------- | -------------- |
| PO-01 | Accelerate engineering assurance | 40–70% reduction in manual review effort |
| PO-02 | Improve deliverable quality before issue | Catch Critical/Major gaps before IDC or procurement |
| PO-03 | Standardize technical bid evaluation | 50–80% faster TBE with auto TQ/CQ |
| PO-04 | Enable early multidisciplinary coordination | Detect cross-document issues before procurement |
| PO-05 | Strengthen change control | Map revision impact with clear ownership |
| PO-06 | Reduce construction rework | Surface constructability concerns pre-mobilization |
| PO-07 | Democratize engineering expertise | 24/7 discipline-aware copilot support |
| PO-08 | Improve project predictability | Earlier schedule, cost, and risk signals |
| PO-09 | Establish governance | RBAC, audit trails, stored history, exports |
| PO-10 | Retain organizational knowledge | Reusable sessions and reports across projects |

---

## Target Users

| User Role | Primary Modules | Key Need |
| --------- | --------------- | -------- |
| Discipline Engineers & QA/QC Leads | DQI, CDI, ECI | Fast, consistent deliverable and coordination review |
| Procurement / Contracts | TEI | End-to-end TBE with compliance matrix and TQ/CQ |
| Construction Managers | CRI, CDI | Early constructability and interface risk visibility |
| Project Controls Leads | PCI | Schedule health, SPI/CPI, recovery planning |
| Risk Managers | PRI | Top-20 risks, cascade analysis, early warnings |
| Document Control | All report modules | Traceable outputs and export formats |
| Engineering Directors / Sponsors | Dashboard, Admin | Governance, adoption, ROI visibility |
| Platform Administrators | Admin Hub | Users, roles, permissions, environment settings |

---

## User Pain Points

| Pain Point | User Impact |
| ---------- | ----------- |
| Manual QA/QC is slow and inconsistent | Delayed issuances; missed compliance gaps |
| Scanned PDFs block efficient review | OCR bottleneck; incomplete analysis |
| IDC issues found too late | Procurement and construction rework |
| TBE requires weeks of specialist effort | Delayed vendor awards; missed deviations |
| Revision impact assessed informally | Downstream deliverables and MTOs missed |
| Constructability found on site | Field changes and safety risk |
| Progress and risk data analyzed manually | Late detection of float erosion and threats |
| Senior engineers overloaded with queries | Bottlenecks; knowledge lost on turnover |
| No single platform for quality + procurement + controls | Fragmented tools, email threads, spreadsheets |

---

## Key Features

### Platform Foundation

- Marketing portal (home, platform, solutions, industries, technology, resources, contact)
- JWT authentication with refresh tokens and session management
- Role-based access control (RBAC) with permissions matrix
- Admin hub: user management, roles, access control, audit log, environment settings, system status
- Document upload: PDF, DOCX, TXT, CSV, MD
- OCR for scanned content; vision for drawing pages
- Configurable AI providers (OpenRouter, OpenAI, Anthropic) with fallback
- Report storage with user ID, timestamp, and module context
- PDF export (all report modules); Excel export (TBE)
- Web app + optional Electron desktop packaging

### Module Highlights

| Module | Route | Status | Key Output |
| ------ | ----- | ------ | ---------- |
| QA/QC (DQI) | `/dashboard/qa-qc` | Production | Scored QC report + PDF |
| TBE & TQ (TEI) | `/dashboard/tbe-tq` | Production | Compliance matrix, TQ/CQ, PDF/Excel |
| Cross-Doc (CDI) | `/dashboard/cross-doc` | Production | Consistency matrix, analytics dashboard |
| Constructability (CRI) | `/dashboard/constructability` | UI preview | Severity-tagged findings |
| Revision Impact (RII) | `/dashboard/revision-impact` | UI preview | Change list + deliverable actions |
| ECI (EDI) | `/dashboard/eci` | Production | Discipline-aware chat sessions |
| PCI | `/dashboard/pci` | Production | Controls analysis sessions |
| PRI | `/dashboard/pri` | Production | Risk analysis sessions |

---

## User Flow

### Primary Platform Flow

```
Visitor → Marketing Site → Login → Dashboard Hub → Select Module
  → Run Analysis (Upload or Chat) → Review Output → Save → Export
```

### Pattern A — Document Report Modules (DQI, TEI, CDI)

```
Login → Select Module/Discipline → Upload Document(s)
  → Extraction (OCR/Vision) → AI + Rules Processing
  → Generated Report → User Review → Store → Export PDF/Excel
```

### Pattern B — Review Modules (CRI, RII)

```
Login → Configure Scope/Checks → Upload Package
  → Processing → Findings or Impact Report → Review → Store
```

### Pattern C — Copilot Modules (ECI, PCI, PRI)

```
Login → Open Workspace → Set Discipline/Domain/Mode
  → Optional Data Attach → Chat/Query → Structured Response → Auto-Save Session
```

### Admin Flow

```
Admin Login → Admin Hub → Manage Users/Roles/Permissions
  → Configure Environment (AI keys, limits) → View Audit Log / System Status
```

---

## Functional Requirements

### Platform (Must Have)

| ID | Requirement |
| -- | ----------- |
| FR-PLT-01 | Secure login required before dashboard access |
| FR-PLT-02 | RBAC enforced per module and action |
| FR-PLT-03 | Audit log of significant user and system actions |
| FR-PLT-04 | Upload engineering documents (PDF, DOCX, TXT, CSV, MD) |
| FR-PLT-05 | OCR/vision extraction for scanned PDFs and drawings |
| FR-PLT-06 | Store analysis outputs with user, timestamp, module context |
| FR-PLT-07 | Export reports to PDF; TBE additionally to Excel |
| FR-PLT-08 | Marketing portal describing platform and modules |

### QA/QC — DQI (Must Have)

| ID | Requirement |
| -- | ----------- |
| FR-QA-01 | Discipline workspace selection before analysis |
| FR-QA-02 | Main document + optional support document upload |
| FR-QA-03 | Scored report with Critical, Major, Minor findings |
| FR-QA-04 | ~4,000 discipline-aware rule checks + AI Check-1/Check-2 |
| FR-QA-05 | Report history, re-open, and PDF export |

### TBE & TQ — TEI (Must Have)

| ID | Requirement |
| -- | ----------- |
| FR-TBE-01 | Bid package upload up to 50 files |
| FR-TBE-02 | Compliance comparison matrix per requirement per vendor |
| FR-TBE-03 | Auto-generated TQ and CQ for identified gaps |
| FR-TBE-04 | Vendor recommendation with deviation summary |
| FR-TBE-05 | Editable multi-tab report; Excel and PDF export |

### Cross-Doc — CDI (Must Have)

| ID | Requirement |
| -- | ----------- |
| FR-CD-01 | Multi-document package upload (minimum 2 files) |
| FR-CD-02 | Tag mismatch, spec gap, and coordination issue detection |
| FR-CD-03 | Consistency matrix and analytics dashboard |
| FR-CD-04 | PDF export of coordination report |

### Constructability — CRI (Should Have — UI preview)

| ID | Requirement |
| -- | ----------- |
| FR-CON-01 | Configurable check modules (access, crane, welding, etc.) |
| FR-CON-02 | Severity-tagged findings (Critical / High / Medium / Low) |
| FR-CON-03 | Findings report with recommendations and PDF export |

### Revision Impact — RII (Should Have — UI preview)

| ID | Requirement |
| -- | ----------- |
| FR-RI-01 | Baseline + updated revision upload and comparison |
| FR-RI-02 | Change detection and impact propagation to deliverables |
| FR-RI-03 | Action register with priority and suggested owner |

### ECI, PCI, PRI (Must Have)

| ID | Requirement |
| -- | ----------- |
| FR-ECI-01 | Discipline-aware chat with selectable response modes |
| FR-ECI-02 | Optional document attachment for grounded responses |
| FR-ECI-03 | Auto-saved chat sessions |
| FR-PCI-01 | EPC area and analysis mode selection; structured controls output |
| FR-PRI-01 | Risk domain and mode selection; Top-20 and early warnings |

---

## Non-Functional Requirements

| ID | Requirement | Priority |
| -- | ----------- | -------- |
| NFR-01 | Support concurrent users without cross-project data leakage | Must |
| NFR-02 | Unauthorized roles cannot access restricted modules or documents | Must |
| NFR-03 | UI usable by practicing engineers without AI specialist training | Must |
| NFR-04 | AI responses indicate when data is insufficient for definitive conclusions | Should |
| NFR-05 | Cloud-ready deployment; private cloud / on-prem option | Should |
| NFR-06 | API rate limiting and CORS protection on backend | Must |
| NFR-07 | Responsive web UI on modern browsers (Chrome, Edge, Firefox) | Must |
| NFR-08 | Large documents handled via chunking within LLM token limits | Must |
| NFR-09 | Multi-provider LLM fallback on API outage or rate limit | Should |
| NFR-10 | English as primary language for analysis and reports (current phase) | Must |

---

## Technology Stack

| Layer | Technologies |
| ----- | ------------ |
| Frontend | React 19, Vite 7, React Router, Tailwind CSS 4, Framer Motion, Radix UI, Headless UI |
| Desktop | Electron 37 (optional) |
| Backend | Node.js, Express 5 |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT, bcrypt, cookie-based refresh tokens |
| Document Processing | pdf-parse, pdfjs-dist, mammoth, textract, Tesseract.js, Sharp, Canvas |
| AI / LLM | OpenAI API, Google GenAI, OpenRouter (configurable with fallback) |
| Export | PDFKit, xlsx, docx |
| API Docs | Swagger (swagger-jsdoc, swagger-ui-express) |
| Security | express-rate-limit, CORS, RBAC permissions matrix |

---

## System Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                     PETROLENZ AI PLATFORM                                 │
├──────────────────────────────────────────────────────────────────────────┤
│  Marketing Portal  │  Auth & RBAC  │  Admin Hub  │  Audit & History      │
├──────────────────────────────────────────────────────────────────────────┤
│                        8 INTELLIGENCE MODULES                             │
│  DQI (QA/QC) │ TEI (TBE/TQ) │ CDI │ CRI │ RII │ ECI │ PCI │ PRI         │
├──────────────────────────────────────────────────────────────────────────┤
│  Document Layer: Upload → Extract (OCR/Vision) → Chunk → Normalize        │
├──────────────────────────────────────────────────────────────────────────┤
│  AI Engine: Rule Library (~4K) + LLM (Check-1/2, Matrix, Copilot)       │
├──────────────────────────────────────────────────────────────────────────┤
│  Output Layer: Reports, Scores, Matrices, Dashboards, PDF/Excel         │
└──────────────────────────────────────────────────────────────────────────┘
```

**Layers**

1. **Presentation** — React SPA (marketing + dashboard); optional Electron shell
2. **API & Security** — Express REST, JWT, RBAC, rate limiting, audit logging
3. **Document Intelligence** — Multi-format ingest, OCR, chunking
4. **AI Engine** — Rules + LLM with provider configuration
5. **Data** — MongoDB for users, reports, sessions, RBAC
6. **Output** — Structured reports, exports, stored history

---

## Database Design

MongoDB collections (Mongoose models):

### Users

| Field | Type | Notes |
| ----- | ---- | ----- |
| user_id | String (UUID) | Primary identifier |
| username | String | Display name |
| email | String | Unique, indexed |
| password | String | bcrypt hashed |
| role_id | Number | FK to Role |
| refresh_token | String | Session refresh |
| last_login_at | Date | Activity tracking |
| reset_token | String | Password reset flow |
| created_at / updated_at | Date | Timestamps |

### Roles & Permissions

| Collection | Key Fields |
| ---------- | ---------- |
| **roles** | id, name, permission_ids[] |
| **permissions** | id, key, name, description |

### Process Reports

Stores module analysis outputs (QA/QC and related workflows).

| Field | Type | Notes |
| ----- | ---- | ----- |
| id | String | Unique report ID |
| document_type | String | Discipline or doc type |
| main_document_name | String | Primary upload |
| support_document_name | String | Optional reference |
| report_markdown | String | Full report content |
| report_structured | Mixed | Parsed JSON structure |
| workflow | String | Module key (e.g. `qaqc`) |
| report_title | String | Display title |
| checked_by_user_id | String | User attribution |
| created_at / updated_at | Date | Timestamps |

### Sidebar Navigation

| Collection | Key Fields |
| ---------- | ---------- |
| **sidebarsections** | Section grouping for dashboard nav |
| **sidebaritems** | Menu items linked to routes and permissions |

**Design notes**

- User traceability on all stored reports (`checked_by_user_id`, timestamps)
- RBAC via role → permission mapping; enforced at API and route level
- Module-specific session data for copilot modules stored with workflow context
- Indexes on `user_id`, `email`, `role_id`, `workflow`, `checked_by_user_id`

---

## Modules

Detailed per-module specs: [modules/README.md](./modules/README.md)

| # | Module | Business Name | Pattern | Status |
| - | ------ | ------------- | ------- | ------ |
| 1 | QA/QC | Deliverable Quality Intelligence (DQI) | Upload → Report | Production |
| 2 | TBE & TQ | Technical Evaluation Intelligence (TEI) | Upload → Report | Production |
| 3 | Cross-Doc | Cross Document Intelligence (CDI) | Upload → Report → Dashboard | Production |
| 4 | Constructability | Construction Review Intelligence (CRI) | Upload → Findings | UI preview |
| 5 | Revision Impact | Revision Impact Intelligence (RII) | Upload → Impact | UI preview |
| 6 | ECI | Engineering Decision Intelligence (EDI) | Chat copilot | Production |
| 7 | PCI | Project Controls Intelligence | Chat copilot | Production |
| 8 | PRI | Project Risk Intelligence | Chat copilot | Production |

**Supported QA/QC disciplines:** Process, Piping, Mechanical (static & rotating), Electrical, I&C, HVAC, Telecom, HSE, Civil, General Deliverables.

---

## UI/UX Requirements

### Marketing Site

- Public pages: Home, Platform, Solutions, Industries, Why Petrolenz, Technology, Resources, About, Contact
- Authenticated users redirect to dashboard from marketing routes
- Consistent brand layout: hero sections, module cards, industry/solution storytelling
- Clear CTAs to login and explore platform capabilities

### Dashboard & Workspace

- Unified sidebar navigation across all modules
- Module hub (`/dashboard`) as entry point after login
- Discipline-specific sub-workspaces for QA/QC (e.g. Process, Piping, Electrical)
- Upload zones with drag-and-drop, file validation, and progress feedback
- Report viewers with tabbed layouts (TBE), scored findings tables (QA/QC), analytics dashboards (CDI)
- Copilot workspaces with mode selectors, optional file attach, and chat history
- Toast notifications for success/error states
- Profile, settings, and report history accessible from dashboard

### Admin Hub

- User CRUD, role assignment, permission matrix
- Environment settings for AI provider keys and token limits
- Audit log and system status views
- Accessible only to authorized admin roles

### UX Principles

- Engineer-first language — familiar report formats over raw chat
- Progressive disclosure — configure scope before running heavy analysis
- Clear labeling when modules are UI preview (CRI, RII)
- Human review step before export or contractual use
- Responsive layout for desktop-first engineering workflows

---

## Assumptions

| ID | Assumption |
| -- | ---------- |
| A-01 | Client provides approved LLM API keys (OpenRouter, OpenAI, or Anthropic) |
| A-02 | Users have engineering documents in digital form for upload |
| A-03 | Project standards and MRs available as references where required |
| A-04 | Rule libraries reflect standard EPC practices unless customized |
| A-05 | MongoDB and hosting infrastructure provisioned for production |
| A-06 | AI outputs are advisory; engineers retain final sign-off |
| A-07 | English is the primary analysis language in current phase |
| A-08 | CRI and RII transition from UI preview to full backend in a later release |
| A-09 | Users access via modern browser or Electron desktop client |

---

## Constraints

| ID | Constraint | Impact |
| -- | ---------- | ------ |
| C-01 | LLM token and API quotas limit document size | Chunking and model fallback required |
| C-02 | AI may hallucinate or miss context | Mandatory human review before IFC/contractual use |
| C-03 | Poor scan quality degrades OCR | Users may need higher-quality source files |
| C-04 | CRI and RII not yet full production backend | Set expectations in rollout |
| C-05 | No live EDMS/ERP connectors in current phase | Manual upload workflow |
| C-06 | Rule depth varies by discipline | Custom rule packs for niche standards |
| C-07 | Data residency requirements vary by client | Deployment model agreed per client |

---

## Success Metrics

### Adoption

| Metric | Target |
| ------ | ------ |
| Active users per project | ≥ 70% of targeted staff within 90 days |
| Module utilization | ≥ 3 modules per project within 6 months |
| Repeat usage | ≥ 60% of users run ≥ 2 analyses/month |

### Efficiency

| Metric | Target | Module |
| ------ | ------ | ------ |
| QA/QC cycle time | 40–70% reduction | DQI |
| TBE cycle time | 50–80% reduction | TEI |
| IDC coordination effort | 60–80% reduction | CDI |
| Revision impact effort | 50–75% reduction | RII |

### Quality & Governance

| Metric | Target |
| ------ | ------ |
| Pre-issue defect detection | Increase Critical/Major findings resolved before IDC |
| Report traceability | 100% stored reports linked to user + timestamp |
| RBAC compliance | Zero unauthorized access in security review |

### Acceptance Criteria

- Pilot sign-off: QA/QC and TBE outputs accepted on ≥ 5 real packages
- All Must Have functional requirements verified in UAT
- Executive sponsor confirms alignment with objectives

---

## Testing Criteria

### Functional Testing

| Area | Test Focus |
| ---- | ---------- |
| Authentication | Login, logout, refresh token, password reset, protected routes |
| RBAC | Role permissions block/allow module and admin actions |
| Document upload | Valid formats accepted; invalid rejected; multi-file packages |
| OCR pipeline | Scanned PDF text extraction; graceful failure on poor scans |
| QA/QC | Discipline selection, rule execution, scored report, PDF export |
| TBE & TQ | 50-file package, matrix generation, TQ/CQ, Excel/PDF export |
| Cross-Doc | 2+ file package, consistency matrix, dashboard, PDF export |
| Copilots | Mode selection, chat response, session auto-save, history retrieval |
| Admin | User CRUD, role assignment, env settings, audit log entries |
| CRI / RII | UI workflow completes; preview state clearly indicated |

### Non-Functional Testing

| Area | Test Focus |
| ---- | ---------- |
| Security | Rate limiting, CORS, JWT expiry, unauthorized API access |
| Performance | Acceptable response time for typical document sizes |
| Compatibility | Chrome, Edge, Firefox; Electron desktop smoke test |
| Data integrity | Reports persist with correct user attribution and timestamps |

### UAT

- Module champions validate outputs on real project packages
- Engineers confirm report formats are usable for review workflows
- Procurement validates TBE matrix and TQ/CQ quality
- IT/security reviews RBAC and audit trail completeness

---

## Deployment Plan

### Environments

| Environment | Purpose |
| ----------- | ------- |
| Development | Local React + Express + MongoDB |
| Staging | Pre-production UAT and pilot validation |
| Production | Client or cloud-hosted deployment |

### Deployment Steps

1. Provision MongoDB and environment variables (DB URI, JWT secrets, LLM API keys)
2. Deploy Express API (Node.js) with CORS and rate limiting configured
3. Build and serve React frontend (`vite build`) or package Electron desktop client
4. Seed roles, permissions, and sidebar navigation
5. Create admin user and configure AI provider settings
6. Run smoke tests on auth, one module per pattern (A/B/C), and PDF export
7. Pilot with selected users; collect UAT feedback
8. Production go-live with training and champion support

### Rollout Phases

| Phase | Focus | Status |
| ----- | ----- | ------ |
| Phase 1 | Platform foundation, auth, DQI, marketing | Complete |
| Phase 2 | TEI, CDI production modules | Complete |
| Phase 3 | ECI, PCI, PRI copilot suite | Complete |
| Phase 4 | CRI, RII UI preview | In progress |
| Phase 5 | CRI, RII full backend | Planned |
| Phase 6 | Enterprise hardening, pilot go-live | Planned |

---

## Future Enhancements

### Near-Term

- Full AI backend for Constructability and Revision Impact modules
- Custom rule libraries per client/project standard
- LLM usage monitoring and cost optimization dashboards
- Pilot client production deployment and training packages

### Medium-Term

- Bi-directional DMS and ERP integration
- Live P6 / Primavera connector for PCI
- On-premise / air-gapped deployment option
- 3D/BIM constructability and clash detection
- Mobile field application for site verification

### Long-Term

- Multi-tenant SaaS with subscription management
- Cross-project intelligence and learning
- Expanded language support beyond English
- ISO 27001 and enterprise security certification
- API marketplace for third-party module extensions

---

## Conclusion

Petrolenz AI addresses systemic EPC challenges — quality gaps, coordination failures, procurement burden, change blindness, construction risk, and siloed expertise — through a unified platform of eight AI-assisted modules.

Six modules are in production today; two are in UI preview with a defined path to full backend delivery. The product delivers structured, traceable, exportable intelligence while keeping qualified engineers in control of final decisions.

This PRD defines what Petrolenz AI must do for users, how it is structured technically, and how success will be measured. It serves as the product reference for design, development, testing, and rollout alongside the [BRD](./BRD-Petrolenz-AI.md) and [module documentation](./modules/README.md).

---

*Document prepared by Petrolenz Product Team · June 19, 2026*
