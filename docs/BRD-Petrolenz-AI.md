# Business Requirements Document (BRD)

## Petrolenz AI — Integrated Engineering Intelligence Platform


| Field              | Detail                                        |
| ------------------ | --------------------------------------------- |
| **Document Title** | Business Requirements Document — Petrolenz AI |
| **Product**        | Petrolenz by Petrokens                        |
| **Version**        | 1.0                                           |
| **Date**           | June 19, 2026                                 |
| **Status**         | Draft for Review                              |
| **Classification** | Internal / Client Confidential                |


---

## Document Control


| Version | Date          | Author                 | Description                                                 |
| ------- | ------------- | ---------------------- | ----------------------------------------------------------- |
| 1.0     | June 19, 2026 | Petrokens Product Team | Initial BRD based on platform scope and implemented modules |


### Related Documents


| Document                   | Location                                                                |
| -------------------------- | ----------------------------------------------------------------------- |
| Module documentation index | [docs/modules/README.md](./modules/README.md)                           |
| All modules summary        | [docs/modules/all-modules-summary.md](./modules/all-modules-summary.md) |
| System workflow diagrams   | [docs/System workflow.png](./System%20workflow.png)                     |


---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Business Problem](#2-business-problem)
3. [Business Objectives](#3-business-objectives)
4. [Project Scope](#4-project-scope)
5. [Stakeholders](#5-stakeholders)
6. [Current Process Analysis](#6-current-process-analysis)
7. [Proposed Business Solution](#7-proposed-business-solution)
8. [Business Requirements](#8-business-requirements)
9. [Assumptions](#9-assumptions)
10. [Constraints](#10-constraints)
11. [Risks](#11-risks)
12. [Success Criteria](#12-success-criteria)
13. [Expected Benefits](#13-expected-benefits)
14. [Timeline and Milestones](#14-timeline-and-milestones)
15. [Approval Sign-off](#15-approval-sign-off)

---

## 1. Executive Summary

**Petrolenz AI** is an integrated, AI-powered engineering intelligence platform developed by **Petrokens** to address systemic quality, coordination, procurement, construction, and project-control challenges across complex capital projects in oil & gas, LNG, refining, petrochemical, offshore, power, marine, hydrogen, CCUS, and industrial infrastructure sectors.

Capital projects today must be delivered faster, with higher quality, lower risk, and greater cost certainty. Engineering organizations rely heavily on manual, discipline-siloed reviews, fragmented document packages, and expert-dependent decision-making. Issues discovered late in design, procurement, or construction drive rework, schedule slippage, and cost overruns.

Petrolenz unifies **eight intelligence modules** across the full project lifecycle — from deliverable quality assurance and technical bid evaluation through cross-document coordination, constructability review, revision impact analysis, engineering copilot support, project controls analytics, and risk intelligence. The platform combines document intelligence (OCR, vision, rule engines, and large language models) with structured reporting, role-based access, audit trails, and exportable outputs (PDF, Excel) to give engineering, procurement, construction, and leadership teams earlier visibility and actionable insight.

This BRD defines the **business need**, **objectives**, **scope**, **requirements**, and **success measures** for the Petrolenz AI program. It is intended for executive sponsors, project owners, engineering managers, procurement leads, IT/security reviewers, and implementation partners.

---

## 2. Business Problem

Engineering and project organizations on large EPC (Engineering, Procurement, Construction) programs face recurring, high-impact pain points:

### 2.1 Quality and Compliance Gaps

- Manual QA/QC reviews are **slow, inconsistent**, and dependent on individual reviewer experience.
- Scanned drawings and vendor PDFs are difficult to review at scale without automated extraction.
- Standards, codes, and project specifications are spread across many documents, making gaps easy to miss.
- Findings are often buried in email threads with **no traceability, scoring trend, or audit-ready record**.

### 2.2 Multidisciplinary Coordination Failures

- **Hidden design inconsistencies** exist across P&IDs, line lists, isometrics, I&C documents, MTOs, and related deliverables.
- Interface issues are frequently discovered **late** during interdisciplinary design coordination (IDC).
- Tag, size, and specification mismatches across document packages create procurement and construction risk.

### 2.3 Procurement and Vendor Evaluation Burden

- Technical bid evaluation (TBE) of large vendor packages (MR, proposals, datasheets, specs, drawings) requires **heavy specialist effort**.
- Compliance gaps and deviations are missed; technical query (TQ) and commercial query (CQ) letters are drafted **inconsistently**.
- Vendor selection lacks a standardized, traceable comparison framework.

### 2.4 Change Management and Downstream Impact

- **Downstream impacts of design revisions** are hard to identify manually.
- Affected MTOs, procurement items, and construction deliverables are often missed.
- Change documentation lacks clear ownership and priority.

### 2.5 Construction and Field Risk

- Constructability issues (access, crane clearance, welding/NDT access, maintenance paths, brownfield constraints) are identified **on site** rather than in design.
- Manual constructability reviews are inconsistent and occur too late to prevent field changes.

### 2.6 Project Performance and Risk Visibility

- Project controls teams struggle with **overstated progress**, late float erosion detection, and manual executive dashboards.
- Risk registers are **static**; threats in project data remain hidden until performance is already impacted.
- Senior engineering knowledge is **siloed** with individual experts and not accessible at point of need.

### 2.7 Business Impact

These challenges collectively result in:


| Impact Area              | Consequence                                                       |
| ------------------------ | ----------------------------------------------------------------- |
| Engineering productivity | 40–70% of effort spent on non-value-added review and coordination |
| Procurement cycle time   | Extended TBE cycles; delayed vendor awards                        |
| Construction rework      | 20–40% avoidable field rework from late issue detection           |
| Schedule predictability  | Emergent risks recognized after impacting critical path           |
| Governance               | Weak traceability, inconsistent outputs, audit exposure           |
| Cost certainty           | Change orders, claims, and budget overruns                        |


---

## 3. Business Objectives

The Petrolenz AI program shall achieve the following business objectives:


| ID        | Objective                                       | Target Outcome                                                                         |
| --------- | ----------------------------------------------- | -------------------------------------------------------------------------------------- |
| **BO-01** | **Accelerate engineering assurance**            | Reduce manual multi-disciplinary review effort by 40–70% while improving consistency   |
| **BO-02** | **Improve deliverable quality before issue**    | Catch Critical and Major compliance gaps prior to IDC, procurement, or construction    |
| **BO-03** | **Standardize technical bid evaluation**        | Reduce TBE effort by 50–80% with complete compliance matrices and auto-generated TQ/CQ |
| **BO-04** | **Enable early multidisciplinary coordination** | Detect cross-document inconsistencies before they propagate to procurement and site    |
| **BO-05** | **Strengthen change control**                   | Map revision impact across deliverables with clear ownership and priority              |
| **BO-06** | **Reduce construction rework**                  | Surface constructability concerns before mobilization (target 20–40% rework reduction) |
| **BO-07** | **Democratize engineering expertise**           | Provide 24/7 discipline-aware engineering decision support via copilot intelligence    |
| **BO-08** | **Improve project predictability**              | Deliver earlier schedule, cost, and risk signals to controls and leadership            |
| **BO-09** | **Establish enterprise governance**             | Role-based access, audit trails, stored history, and exportable reports for compliance |
| **BO-10** | **Retain organizational knowledge**             | Capture and reuse project intelligence across sessions, modules, and future projects   |


---

## 4. Project Scope

### 4.1 In Scope

#### 4.1.1 Platform Foundation


| Area                                 | Description                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| **Marketing & product web presence** | Landing pages, platform overview, solutions, industries, technology, resources, contact          |
| **Authentication & authorization**   | User login, session management, role-based access control (RBAC), permissions matrix             |
| **Administration**                   | User management, role management, access control, audit log, environment settings, system status |
| **Document processing**              | PDF, DOCX, TXT, CSV, MD upload; OCR for scanned content; vision for drawing pages                |
| **AI processing**                    | Configurable LLM providers (OpenRouter, OpenAI, Anthropic); token management; automatic fallback |
| **Reporting & export**               | Structured markdown reports, PDF export, Excel export (TBE), report history                      |
| **Deployment options**               | Web application (React + Vite); Electron desktop packaging; Node.js/Express API backend          |
| **Multi-project architecture**       | Project workspace model with user traceability on all outputs                                    |


#### 4.1.2 Intelligence Modules (8)


| #   | Module           | Business Name                           | Route                         | Status     |
| --- | ---------------- | --------------------------------------- | ----------------------------- | ---------- |
| 1   | QA / QC          | Deliverable Quality Intelligence (DQI)  | `/dashboard/qa-qc`            | Production |
| 2   | TBE & TQ         | Technical Evaluation Intelligence (TEI) | `/dashboard/tbe-tq`           | Production |
| 3   | Cross-Document   | Cross Document Intelligence (CDI)       | `/dashboard/cross-doc`        | Production |
| 4   | Constructability | Construction Review Intelligence (CRI)  | `/dashboard/constructability` | UI preview |
| 5   | Revision Impact  | Revision Impact Intelligence (RII)      | `/dashboard/revision-impact`  | UI preview |
| 6   | ECI              | Engineering Decision Intelligence (EDI) | `/dashboard/eci`              | Production |
| 7   | PCI              | Project Controls Intelligence (PCI)     | `/dashboard/pci`              | Production |
| 8   | PRI              | Project Risk Intelligence (PRI)         | `/dashboard/pri`              | Production |


#### 4.1.3 Supported Disciplines (QA/QC)

Process, Piping, Mechanical (static & rotating), Electrical, Instrumentation & Controls, HVAC, Telecom, HSE, Civil, General Deliverables.

#### 4.1.4 Target Industries

Oil & Gas, LNG, Refineries, Petrochemical, Offshore, Power & Energy, Marine & Shipbuilding, Hydrogen, Carbon Capture (CCUS), Industrial Infrastructure, Renewable Energy.

#### 4.1.5 Lifecycle Coverage

Concept → Design → Procurement → Construction → Operations (intelligence applied across stages via module portfolio).

### 4.2 Out of Scope (Current Phase)


| Item                                                | Rationale                                                     |
| --------------------------------------------------- | ------------------------------------------------------------- |
| Full ERP / DMS bi-directional integration           | Planned enterprise integration; not required for MVP          |
| Real-time P6 / Primavera live sync                  | PCI accepts uploaded extracts; live connector is future phase |
| Automated IFC / model clash detection (3D BIM)      | Constructability module uses document-based analysis first    |
| Mobile-native field application                     | Desktop/web first; mobile is future consideration             |
| Multi-tenant SaaS billing & subscription management | Enterprise deployment model first                             |
| Regulatory certification (e.g., ISO 27001)          | Separate compliance program                                   |


### 4.3 Future Considerations

- Enterprise integration with DMS, ERP, and project controls systems
- Full backend AI pipeline for Constructability and Revision Impact modules
- On-premise air-gapped deployment for classified or restricted environments
- Custom rule libraries per client/project standard
- API marketplace for third-party module extensions

---

## 5. Stakeholders

### 5.1 Stakeholder Register


| Role                      | Representative Group                               | Interest                                             | Influence |
| ------------------------- | -------------------------------------------------- | ---------------------------------------------------- | --------- |
| **Executive Sponsor**     | Petrokens / Client C-suite, VP Engineering         | ROI, strategic differentiation, governance           | High      |
| **Product Owner**         | Petrolenz Product Management                       | Feature prioritization, roadmap, acceptance          | High      |
| **Engineering Director**  | Lead Discipline Managers                           | QA/QC quality, IDC efficiency, standards compliance  | High      |
| **Discipline Leads**      | Process, Piping, Mechanical, Electrical, I&C, etc. | Module usability, checklist accuracy, report quality | High      |
| **Procurement Manager**   | Technical Procurement / Contracts                  | TBE speed, TQ/CQ quality, vendor ranking             | High      |
| **Construction Manager**  | Site / Pre-commissioning                           | Constructability findings, field risk reduction      | Medium    |
| **Project Controls Lead** | Planning & Scheduling, Cost                        | PCI insights, SPI/CPI, float analysis                | Medium    |
| **Risk Manager**          | Project Risk / HSEQ                                | PRI Top-20, early warnings, action plans             | Medium    |
| **Document Control**      | MDR / EDMS team                                    | Traceability, revision tracking, export formats      | Medium    |
| **IT / Security**         | Infrastructure, InfoSec                            | Deployment, RBAC, audit, data residency              | High      |
| **End Users**             | Engineers, reviewers, buyers                       | Daily workflow efficiency, accuracy                  | High      |
| **QA / QC Manager**       | Quality Assurance                                  | Scored reports, audit trails, consistency            | High      |


### 5.2 RACI Summary (Key Decisions)


| Activity                 | Executive Sponsor | Product Owner | Engineering | IT/Security | End Users |
| ------------------------ | ----------------- | ------------- | ----------- | ----------- | --------- |
| Approve BRD & budget     | A                 | R             | C           | C           | I         |
| Define module priorities | A                 | R             | C           | I           | C         |
| Accept module outputs    | I                 | A             | R           | I           | R         |
| Approve deployment model | A                 | R             | I           | R           | I         |
| Define RBAC policies     | I                 | R             | C           | A           | C         |


*R = Responsible, A = Accountable, C = Consulted, I = Informed*

---

## 6. Current Process Analysis

### 6.1 As-Is Process Overview

Today, engineering assurance and project intelligence activities follow largely **manual, document-centric workflows**:

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐    ┌──────────────┐
│  Deliverable │───▶│ Manual QA/QC │───▶│ Email /     │───▶│ Re-issue /   │
│  Creation    │    │  Review      │    │ Mark-up     │    │ Rework       │
└─────────────┘    └──────────────┘    └─────────────┘    └──────────────┘
       │                  │                    │
       ▼                  ▼                    ▼
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│  IDC Meeting │    │ Specialist   │    │ Static Risk │
│  (late finds)│    │ TBE (weeks)  │    │ Register    │
└─────────────┘    └──────────────┘    └─────────────┘
```

### 6.2 Current-State Pain Points by Workflow


| Workflow                   | Current Process                                                                | Pain Points                                             | Frequency         |
| -------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------- | ----------------- |
| **QA/QC review**           | Senior engineer reads PDF; checks against mental checklist and scattered specs | Inconsistent; slow on scanned docs; no score            | Every deliverable |
| **IDC / coordination**     | Manual cross-check of tags across P&ID, line list, isos                        | Issues found late; no package-level analytics           | Per IDC cycle     |
| **TBE**                    | Procurement sends package; discipline engineers review in silos                | Missed gaps; inconsistent TQ letters; weeks per package | Per bid           |
| **Revision control**       | Engineer assesses impact informally                                            | Downstream deliverables missed                          | Per revision      |
| **Constructability**       | Optional workshop; ad-hoc redlines                                             | Site discoveries; rework                                | Pre-construction  |
| **Engineering queries**    | Email/chat to senior expert                                                    | Bottleneck; knowledge loss on turnover                  | Daily             |
| **Controls / risk review** | Manual P6/Excel analysis; static risk register                                 | Late detection; executive lag                           | Weekly/monthly    |


### 6.3 Process Gaps


| Gap ID    | Description                                                                                 |
| --------- | ------------------------------------------------------------------------------------------- |
| **PG-01** | No unified platform connecting quality, procurement, coordination, and project intelligence |
| **PG-02** | No automated extraction pipeline for scanned engineering documents                          |
| **PG-03** | No standardized, scored QA/QC output across disciplines                                     |
| **PG-04** | No single-run TBE with compliance matrix and auto TQ/CQ generation                          |
| **PG-05** | No entity-level cross-document consistency validation                                       |
| **PG-06** | No structured revision impact propagation to deliverables                                   |
| **PG-07** | No AI copilot with discipline context and session history                                   |
| **PG-08** | Limited audit trail linking outputs to users and timestamps                                 |


---

## 7. Proposed Business Solution

### 7.1 Solution Overview

**Petrolenz AI** is a unified intelligence platform that applies AI-assisted document analysis, rule engines, and discipline-aware copilots across eight modules organized into five intelligence domains:


| Domain                        | Modules          | Primary Value                                                 |
| ----------------------------- | ---------------- | ------------------------------------------------------------- |
| **Engineering Intelligence**  | DQI (QA/QC), CDI | Quality, standards compliance, multidisciplinary coordination |
| **Procurement Intelligence**  | TEI (TBE/TQ)     | Vendor evaluation, deviation analysis, TQ/CQ generation       |
| **Construction Intelligence** | CRI              | Constructability and site readiness                           |
| **Project Intelligence**      | RII, PCI, PRI    | Change impact, controls analytics, risk prediction            |
| **Decision Intelligence**     | EDI (ECI)        | Engineering guidance and knowledge retention                  |


### 7.2 Solution Architecture (Business View)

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

### 7.3 Module Solution Summary

#### Module 1 — Deliverable Quality Intelligence (QA/QC)

- **Input:** Main + optional support documents (PDF, DOCX, TXT)
- **Processing:** OCR/vision extraction → ~4,000 rule analysis → AI Check-1 & Check-2
- **Output:** Scored QC report with Critical/Major/Minor findings, PDF export, stored history

#### Module 2 — Technical Evaluation Intelligence (TBE & TQ)

- **Input:** Bid package up to 50 files (MR, vendor proposals, datasheets, specs, drawings)
- **Processing:** Requirement mapping → AI comparison matrix → deviation & TQ/CQ generation
- **Output:** 7-tab editable report, vendor recommendation, Excel + PDF export

#### Module 3 — Cross Document Intelligence (CDI)

- **Input:** Interconnected package (2–50 files: PFD, P&ID, lists, isos, MTO, etc.)
- **Processing:** Entity graph → consistency validation → AI coordination report
- **Output:** Consistency matrix, issue table, analytics dashboard, action tracker, PDF

#### Module 4 — Construction Review Intelligence (CRI)

- **Input:** Layouts, models, GAs, isos, workpacks + configurable check modules
- **Processing:** Spatial + rule + AI analysis (UI preview; full backend planned)
- **Output:** Findings register (Critical/High/Medium/Low) with recommendations

#### Module 5 — Revision Impact Intelligence (RII)

- **Input:** Baseline + updated revision files, comparison mode, disciplines
- **Processing:** Change detection → impact propagation (UI preview; full backend planned)
- **Output:** Change list, affected deliverables table, action register

#### Module 6 — Engineering Decision Intelligence (ECI)

- **Input:** Prompt, discipline, response mode, optional document attachment
- **Processing:** Discipline-aware AI copilot with 5 response modes
- **Output:** Structured analysis, risks, recommendations, deliverable drafts; auto-saved sessions

#### Module 7 — Project Controls Intelligence (PCI)

- **Input:** Prompt, EPC area, analysis mode, optional schedule/progress/cost data
- **Processing:** 8 controls analysis modes via AI
- **Output:** Health scores, SPI/CPI, float analysis, recovery plans, early warnings

#### Module 8 — Project Risk Intelligence (PRI)

- **Input:** Prompt, risk domain, analysis mode, optional project evidence
- **Processing:** 9 risk analysis modes via AI
- **Output:** Top-20 risks, cascade map, 30/60/90-day warnings, management action plans

### 7.4 Workflow Patterns


| Pattern                           | Modules       | Flow                                                             |
| --------------------------------- | ------------- | ---------------------------------------------------------------- |
| **A — Upload → AI Report**        | DQI, TEI, CDI | Login → Upload → Extract → AI → Report → Review → Store → Export |
| **B — Upload → Simulated Review** | CRI, RII      | Login → Configure → Upload → Process → Findings/Impact → Review  |
| **C — Configure → Chat → Save**   | EDI, PCI, PRI | Login → Workspace → Configure → Chat/Analyze → Auto-Save Session |


---

## 8. Business Requirements

Business requirements are stated from the user and organization perspective. Each requirement has a unique ID for traceability to future functional and technical specifications.

### 8.1 Platform Requirements


| ID            | Requirement                                                                                                | Priority    |
| ------------- | ---------------------------------------------------------------------------------------------------------- | ----------- |
| **BR-PLT-01** | The system shall provide a secure login for authenticated users before accessing any dashboard module.     | Must Have   |
| **BR-PLT-02** | The system shall enforce role-based access control with configurable permissions per module and action.    | Must Have   |
| **BR-PLT-03** | The system shall maintain an audit log of significant user and system actions for governance.              | Must Have   |
| **BR-PLT-04** | The system shall support upload of engineering documents in common formats (PDF, DOCX, TXT, CSV, MD).      | Must Have   |
| **BR-PLT-05** | The system shall extract text from scanned PDFs and drawing pages using OCR and vision capabilities.       | Must Have   |
| **BR-PLT-06** | The system shall store analysis outputs with user ID, timestamp, and module context for history retrieval. | Must Have   |
| **BR-PLT-07** | The system shall export reports to PDF; TBE module shall additionally export to Excel.                     | Must Have   |
| **BR-PLT-08** | The system shall allow configuration of AI provider, model, and token limits without code changes.         | Should Have |
| **BR-PLT-09** | The system shall provide a marketing portal describing platform capabilities, industries, and modules.     | Should Have |
| **BR-PLT-10** | The system shall be deployable as a web application and optionally as a desktop (Electron) client.         | Should Have |


### 8.2 QA/QC (DQI) Requirements


| ID           | Requirement                                                                                        | Priority  |
| ------------ | -------------------------------------------------------------------------------------------------- | --------- |
| **BR-QA-01** | Users shall select a discipline workspace before running QA/QC analysis.                           | Must Have |
| **BR-QA-02** | Users shall upload a main document and optional supporting references.                             | Must Have |
| **BR-QA-03** | The system shall produce a scored QC report with Critical, Major, and Minor findings.              | Must Have |
| **BR-QA-04** | The system shall apply discipline-aware checks against an engineering rule library (~4,000 rules). | Must Have |
| **BR-QA-05** | Users shall review, save, and re-open historical QA/QC reports.                                    | Must Have |


### 8.3 TBE & TQ (TEI) Requirements


| ID            | Requirement                                                                                            | Priority    |
| ------------- | ------------------------------------------------------------------------------------------------------ | ----------- |
| **BR-TBE-01** | Users shall upload vendor bid packages containing up to 50 files.                                      | Must Have   |
| **BR-TBE-02** | The system shall generate a compliance comparison matrix against project requirements.                 | Must Have   |
| **BR-TBE-03** | The system shall auto-generate technical queries (TQ) and commercial queries (CQ) for identified gaps. | Must Have   |
| **BR-TBE-04** | The system shall provide a vendor recommendation with deviation summary.                               | Must Have   |
| **BR-TBE-05** | Users shall edit the generated report across structured tabs before export.                            | Should Have |


### 8.4 Cross-Document (CDI) Requirements


| ID           | Requirement                                                                                      | Priority  |
| ------------ | ------------------------------------------------------------------------------------------------ | --------- |
| **BR-CD-01** | Users shall upload interconnected document packages (minimum 2 files).                           | Must Have |
| **BR-CD-02** | The system shall identify tag mismatches, spec gaps, and coordination issues across disciplines. | Must Have |
| **BR-CD-03** | The system shall present a consistency matrix and analytics dashboard with prioritized actions.  | Must Have |
| **BR-CD-04** | Users shall export coordination reports to PDF.                                                  | Must Have |


### 8.5 Constructability (CRI) Requirements


| ID            | Requirement                                                                                       | Priority    |
| ------------- | ------------------------------------------------------------------------------------------------- | ----------- |
| **BR-CON-01** | Users shall configure constructability check modules (access, crane, welding, maintenance, etc.). | Should Have |
| **BR-CON-02** | The system shall classify uploaded packages and produce severity-tagged findings.                 | Should Have |
| **BR-CON-03** | Findings shall be categorized as Critical, High, Medium, or Low.                                  | Should Have |


### 8.6 Revision Impact (RII) Requirements


| ID           | Requirement                                                                    | Priority    |
| ------------ | ------------------------------------------------------------------------------ | ----------- |
| **BR-RI-01** | Users shall upload baseline and updated revision files for comparison.         | Should Have |
| **BR-RI-02** | The system shall detect changes and propagate impact to affected deliverables. | Should Have |
| **BR-RI-03** | Output shall include an action register with priority and suggested owner.     | Should Have |


### 8.7 Engineering Copilot (EDI / ECI) Requirements


| ID            | Requirement                                                                    | Priority  |
| ------------- | ------------------------------------------------------------------------------ | --------- |
| **BR-ECI-01** | Users shall interact via discipline-aware chat with selectable response modes. | Must Have |
| **BR-ECI-02** | Users may attach optional documents to ground AI responses in project context. | Must Have |
| **BR-ECI-03** | Chat sessions shall auto-save for later retrieval.                             | Must Have |


### 8.8 Project Controls (PCI) Requirements


| ID            | Requirement                                                                           | Priority    |
| ------------- | ------------------------------------------------------------------------------------- | ----------- |
| **BR-PCI-01** | Users shall select EPC area and analysis mode for controls questions.                 | Must Have   |
| **BR-PCI-02** | Users may attach schedule, progress, or cost extracts to support analysis.            | Should Have |
| **BR-PCI-03** | Output shall include structured controls insights (health, SPI/CPI, float, recovery). | Must Have   |


### 8.9 Project Risk (PRI) Requirements


| ID            | Requirement                                                               | Priority    |
| ------------- | ------------------------------------------------------------------------- | ----------- |
| **BR-PRI-01** | Users shall select risk domain and analysis mode for risk questions.      | Must Have   |
| **BR-PRI-02** | Output shall include Top-20 risk ranking and 30/60/90-day early warnings. | Must Have   |
| **BR-PRI-03** | Output shall include cascade analysis and management action plans.        | Should Have |


### 8.10 Non-Functional Business Requirements


| ID            | Requirement                                                                                    | Priority    |
| ------------- | ---------------------------------------------------------------------------------------------- | ----------- |
| **BR-NFR-01** | Platform shall support concurrent users per project without data cross-contamination.          | Must Have   |
| **BR-NFR-02** | Sensitive project documents shall not be exposed to unauthorized roles.                        | Must Have   |
| **BR-NFR-03** | AI responses shall clearly indicate when data is insufficient for a definitive conclusion.     | Should Have |
| **BR-NFR-04** | Platform shall be cloud-ready with option for private cloud, hybrid, or on-premise deployment. | Should Have |
| **BR-NFR-05** | User interface shall be usable by practicing engineers without AI specialist training.         | Must Have   |


---

## 9. Assumptions


| ID        | Assumption                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **AS-01** | Client organizations have licensed or approved use of third-party LLM APIs (OpenRouter, OpenAI, or Anthropic) or will provide API keys. |
| **AS-02** | Users have access to engineering documents in digital form (PDF, DOCX, etc.) for upload.                                                |
| **AS-03** | Project standards, MRs, and specifications are available as reference documents where modules require them.                             |
| **AS-04** | Petrokens/Petrolenz rule libraries and prompts reflect industry-standard EPC practices unless customized per client.                    |
| **AS-05** | IT infrastructure (network, storage, MongoDB database) is provisioned by the client or hosting partner for production deployment.       |
| **AS-06** | AI outputs are advisory; qualified engineers retain accountability for final technical decisions and approvals.                         |
| **AS-07** | English is the primary language for document analysis and report generation in the current phase.                                       |
| **AS-08** | Constructability and Revision Impact modules will transition from UI preview to full backend processing in a subsequent release.        |
| **AS-09** | Users have modern browsers (Chrome, Edge, Firefox) or the Electron desktop client for optimal experience.                               |
| **AS-10** | Client will assign module champions (discipline leads, procurement, controls) for UAT and acceptance.                                   |


---

## 10. Constraints


| ID        | Constraint                                                                                                                                                         | Impact                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| **CN-01** | **LLM token and credit limits** — Third-party API quotas may restrict document size and response length; mitigated via configurable max tokens and model fallback. | May require chunking large documents                  |
| **CN-02** | **AI accuracy** — LLM outputs may hallucinate or miss context; human review is mandatory before contractual or IFC use.                                            | Outputs are decision-support, not autonomous approval |
| **CN-03** | **Scanned document quality** — Poor scan resolution degrades OCR accuracy.                                                                                         | Users may need re-scan or native digital sources      |
| **CN-04** | **Regulatory and data residency** — Some clients require data to remain in specific geographies.                                                                   | Deployment architecture must be agreed per client     |
| **CN-05** | **Module maturity variance** — CRI and RII are UI preview; full AI backend not yet production-ready.                                                               | Set expectations in rollout plan                      |
| **CN-06** | **Discipline coverage** — Rule library depth varies by discipline and document type.                                                                               | Custom rule packs may be needed for niche standards   |
| **CN-07** | **Integration scope** — No live EDMS/ERP connectors in current phase; manual upload workflow required.                                                             | Additional effort for enterprise integration later    |
| **CN-08** | **Resource constraints** — Development, QA, and change management capacity limits parallel module enhancement.                                                     | Phased roadmap required                               |


---

## 11. Risks


| ID        | Risk                                                     | Likelihood | Impact   | Mitigation                                                                       |
| --------- | -------------------------------------------------------- | ---------- | -------- | -------------------------------------------------------------------------------- |
| **RK-01** | Users over-rely on AI outputs without engineering review | Medium     | High     | Position as decision-support; require qualified sign-off; training               |
| **RK-02** | LLM API outage or rate limiting disrupts production use  | Medium     | High     | Multi-provider support; automatic fallback models; on-prem option (future)       |
| **RK-03** | Confidential project data exposed via cloud LLM          | Low        | Critical | RBAC; deployment options; API data handling review; client approval of providers |
| **RK-04** | Low adoption due to change resistance                    | Medium     | High     | Champion program; pilot projects; measurable quick wins (TBE, QA/QC)             |
| **RK-05** | Inconsistent AI quality across document types            | Medium     | Medium   | Rule engine + Check-1/2 pipeline; continuous prompt tuning; user feedback loop   |
| **RK-06** | OCR failures on poor-quality scans                       | High       | Medium   | Vision pipeline; user guidance on scan quality; support doc context              |
| **RK-07** | Scope creep from custom client rule requests             | Medium     | Medium   | Standard rule library + paid customization track                                 |
| **RK-08** | Delayed full backend for CRI/RII modules                 | Medium     | Medium   | Clear UI preview labeling; phased delivery milestones                            |
| **RK-09** | Integration delays with client DMS/ERP                   | Medium     | Low      | Manual upload acceptable for MVP; integration roadmap                            |
| **RK-10** | Cost overrun on LLM API usage at scale                   | Medium     | Medium   | Token limits; model tiering; usage monitoring; client-provided keys              |


---

## 12. Success Criteria

Success will be measured at **pilot**, **rollout**, and **steady-state** phases.

### 12.1 Adoption Metrics


| Metric                   | Target                                                                    | Measurement           |
| ------------------------ | ------------------------------------------------------------------------- | --------------------- |
| Active users per project | ≥ 70% of targeted engineering/procurement staff within 90 days of rollout | Login analytics       |
| Module utilization       | ≥ 3 modules used per project within 6 months                              | Module usage logs     |
| Repeat usage rate        | ≥ 60% of users run ≥ 2 analyses per month                                 | Session/report counts |


### 12.2 Efficiency Metrics


| Metric                  | Target                                       | Measurement                      |
| ----------------------- | -------------------------------------------- | -------------------------------- |
| QA/QC review cycle time | 40–70% reduction vs. manual baseline         | Time study on pilot deliverables |
| TBE cycle time          | 50–80% reduction vs. manual baseline         | Procurement tracker              |
| IDC coordination effort | 60–80% reduction in manual cross-check hours | Team survey + time logs          |
| Revision coordination   | 50–75% reduction in impact assessment effort | Change control records           |


### 12.3 Quality Metrics


| Metric                                 | Target                                                              | Measurement                |
| -------------------------------------- | ------------------------------------------------------------------- | -------------------------- |
| Pre-issue defect detection             | Increase in Critical/Major findings resolved before IDC/procurement | QA/QC report trends        |
| Cross-doc issues found pre-procurement | Measurable increase vs. prior project baseline                      | CDI issue register         |
| Field rework incidents                 | 20–40% reduction (constructability-related)                         | Construction change orders |


### 12.4 Governance Metrics


| Metric              | Target                                                 | Measurement          |
| ------------------- | ------------------------------------------------------ | -------------------- |
| Report traceability | 100% of stored reports linked to user and timestamp    | Database audit       |
| RBAC compliance     | Zero unauthorized module access in security review     | Access control audit |
| Export compliance   | PDF/Excel exports available for all production modules | Functional test      |


### 12.5 Business Acceptance


| Criterion                | Acceptance Condition                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------ |
| **Pilot sign-off**       | Client engineering and procurement leads accept QA/QC and TBE outputs on ≥ 5 real packages |
| **Production readiness** | All "Must Have" business requirements (Section 8) verified in UAT                          |
| **Executive approval**   | Sponsor confirms measurable benefit alignment with Section 3 objectives                    |


---

## 13. Expected Benefits

### 13.1 Quantitative Benefits


| Benefit Area                          | Expected Range | Primary Modules |
| ------------------------------------- | -------------- | --------------- |
| Engineering review effort reduction   | 40–70%         | DQI, CDI        |
| Technical evaluation effort reduction | 50–80%         | TEI             |
| Engineering coordination reduction    | 60–80%         | CDI             |
| Revision management effort reduction  | 50–75%         | RII             |
| Construction rework reduction         | 20–40%         | CRI, DQI, CDI   |
| Engineering productivity improvement  | 20–50%         | All modules     |


### 13.2 Qualitative Benefits


| Benefit                    | Description                                                                   |
| -------------------------- | ----------------------------------------------------------------------------- |
| **Improved quality**       | Consistent validation across calculations, drawings, and reports before issue |
| **Enhanced collaboration** | Single hub for multidisciplinary context and transparent decisions            |
| **Accelerated delivery**   | AI-assisted reviews and traceable knowledge where teams work                  |
| **Reduced technical risk** | Standards-aware guidance with explicit gaps when data is missing              |
| **Executive visibility**   | Intelligence-driven view of project health for informed decision-making       |
| **Knowledge retention**    | Organizational expertise captured in copilot sessions and stored reports      |
| **Audit readiness**        | Traceable outputs with user attribution and exportable records                |
| **Procurement confidence** | Standardized TBE with complete compliance matrix and TQ/CQ                    |


### 13.3 Return on Investment (ROI) Drivers

- Lower execution costs through reduced rework and faster reviews
- Faster delivery via accelerated procurement and coordination cycles
- Improved resource utilization by freeing senior engineers from repetitive checks
- Enhanced governance through RBAC, audit trails, and consistent reporting
- Stronger operational readiness via earlier constructability and risk signals

---

## 14. Timeline and Milestones

> *Indicative program timeline. Dates to be confirmed with project sponsor and client deployment schedule.*

### 14.1 Phase Overview


| Phase                                    | Duration    | Focus                                 | Key Deliverables                       |
| ---------------------------------------- | ----------- | ------------------------------------- | -------------------------------------- |
| **Phase 1 — Foundation**                 | Completed   | Core platform, auth, QA/QC, marketing | Web app, RBAC, DQI production          |
| **Phase 2 — Procurement & Coordination** | Completed   | TBE/TQ, Cross-Doc                     | TEI, CDI production modules            |
| **Phase 3 — Copilot Intelligence**       | Completed   | ECI, PCI, PRI                         | Chat workspaces, session storage       |
| **Phase 4 — Preview Modules**            | In Progress | CRI, RII UI and workflow              | UI preview, simulated processing       |
| **Phase 5 — Backend Completion**         | Planned     | CRI & RII full AI pipeline            | Production-grade CRI, RII              |
| **Phase 6 — Enterprise Hardening**       | Planned     | Integration, scale, security          | DMS hooks, deployment guides, SOC prep |
| **Phase 7 — Client Rollout**             | Planned     | Pilot → production per client         | Training, UAT, go-live support         |


### 14.2 Milestone Schedule


| Milestone                     | Target  | Status      | Exit Criteria                            |
| ----------------------------- | ------- | ----------- | ---------------------------------------- |
| **M1 — Platform MVP**         | Q4 2025 | Complete    | Auth, DQI, basic admin live              |
| **M2 — Procurement Module**   | Q1 2026 | Complete    | TEI end-to-end with Excel/PDF export     |
| **M3 — Cross-Doc Module**     | Q1 2026 | Complete    | CDI with analytics dashboard             |
| **M4 — Copilot Suite**        | Q2 2026 | Complete    | ECI, PCI, PRI production workspaces      |
| **M5 — CRI/RII UI Preview**   | Q2 2026 | In Progress | User workflows demonstrable              |
| **M6 — CRI/RII Production**   | Q3 2026 | Planned     | Full backend AI processing               |
| **M7 — Pilot Client Go-Live** | Q3 2026 | Planned     | UAT passed; sponsor sign-off             |
| **M8 — Enterprise Release**   | Q4 2026 | Planned     | Integration roadmap; deployment packages |


### 14.3 Dependencies


| Milestone               | Depends On                                                  |
| ----------------------- | ----------------------------------------------------------- |
| M6 (CRI/RII Production) | AI pipeline architecture; spatial/rule engine design        |
| M7 (Pilot Go-Live)      | M1–M4 complete; client infrastructure; API keys provisioned |
| M8 (Enterprise)         | Security review; integration specifications from client IT  |


---

## 15. Approval Sign-off

By signing below, stakeholders confirm they have reviewed this Business Requirements Document and agree that it accurately reflects the business need, scope, and success criteria for the Petrolenz AI program.

### 15.1 Review History


| Reviewer | Role                 | Review Date | Comments |
| -------- | -------------------- | ----------- | -------- |
|          | Executive Sponsor    |             |          |
|          | Product Owner        |             |          |
|          | Engineering Director |             |          |
|          | Procurement Lead     |             |          |
|          | IT / Security Lead   |             |          |


### 15.2 Approval


| Name | Title                   | Organization | Signature | Date |
| ---- | ----------------------- | ------------ | --------- | ---- |
|      | Executive Sponsor       |              |           |      |
|      | Product Owner           | Petrokens    |           |      |
|      | Client Project Director |              |           |      |
|      | IT Security Approver    |              |           |      |


### 15.3 Distribution List


| Name | Role                   | Copy       |
| ---- | ---------------------- | ---------- |
|      | Executive Sponsor      | Electronic |
|      | Product Owner          | Electronic |
|      | Engineering Management | Electronic |
|      | Procurement Management | Electronic |
|      | IT / Infrastructure    | Electronic |
|      | QA / Document Control  | Electronic |


---

## Appendix A — Module Quick Reference


| #   | Module                 | Route                         | Pattern                     | Status     |
| --- | ---------------------- | ----------------------------- | --------------------------- | ---------- |
| 1   | QA / QC (DQI)          | `/dashboard/qa-qc`            | Upload → Report             | Production |
| 2   | TBE & TQ (TEI)         | `/dashboard/tbe-tq`           | Upload → Report             | Production |
| 3   | Cross-Document (CDI)   | `/dashboard/cross-doc`        | Upload → Report → Dashboard | Production |
| 4   | Constructability (CRI) | `/dashboard/constructability` | Upload → Findings           | UI preview |
| 5   | Revision Impact (RII)  | `/dashboard/revision-impact`  | Upload → Impact             | UI preview |
| 6   | ECI (EDI)              | `/dashboard/eci`              | Chat copilot                | Production |
| 7   | PCI                    | `/dashboard/pci`              | Chat copilot                | Production |
| 8   | PRI                    | `/dashboard/pri`              | Chat copilot                | Production |


## Appendix B — Glossary


| Term          | Definition                                  |
| ------------- | ------------------------------------------- |
| **BRD**       | Business Requirements Document              |
| **CDI**       | Cross Document Intelligence                 |
| **CRI**       | Construction Review Intelligence            |
| **DQI**       | Deliverable Quality Intelligence            |
| **ECI / EDI** | Engineering Copilot / Decision Intelligence |
| **EPC**       | Engineering, Procurement, Construction      |
| **IDC**       | Interdisciplinary Design Coordination       |
| **IFC**       | Issued for Construction                     |
| **LLM**       | Large Language Model                        |
| **MR**        | Material Requisition                        |
| **MTO**       | Material Take-Off                           |
| **OCR**       | Optical Character Recognition               |
| **PCI**       | Project Controls Intelligence               |
| **P&ID**      | Piping and Instrumentation Diagram          |
| **PRI**       | Project Risk Intelligence                   |
| **QA/QC**     | Quality Assurance / Quality Control         |
| **RBAC**      | Role-Based Access Control                   |
| **RII**       | Revision Impact Intelligence                |
| **TBE**       | Technical Bid Evaluation                    |
| **TEI**       | Technical Evaluation Intelligence           |
| **TQ / CQ**   | Technical Query / Commercial Query          |
| **UAT**       | User Acceptance Testing                     |


---

*End of Document*