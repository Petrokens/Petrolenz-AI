# Petrolenz AI — Module Workflows

This folder documents all **8 dashboard modules**: what each one does, the step-by-step workflow from upload (or configure) through output, and how to find issues.

## Quick navigation


| #   | Module               | Doc                                                | Entry route                             | Pattern                     | Status     |
| --- | -------------------- | -------------------------------------------------- | --------------------------------------- | --------------------------- | ---------- |
| 1   | **QA / QC**          | [01-qa-qc.md](./01-qa-qc.md)                       | `/dashboard/qa-qc/process`              | Upload → Report             | Production |
| 2   | **TBE & TQ**         | [02-tbe-tq.md](./02-tbe-tq.md)                     | `/dashboard/tbe-tq/dashboard`           | Upload → Report             | Production |
| 3   | **Cross-Doc**        | [03-cross-doc.md](./03-cross-doc.md)               | `/dashboard/cross-doc/upload`           | Upload → Report → Dashboard | Production |
| 4   | **Constructability** | [04-constructability.md](./04-constructability.md) | `/dashboard/constructability/dashboard` | Upload → Simulated          | UI preview |
| 5   | **Revision Impact**  | [05-revision-impact.md](./05-revision-impact.md)   | `/dashboard/revision-impact/dashboard`  | Upload → Simulated          | UI preview |
| 6   | **ECI**              | [06-eci.md](./06-eci.md)                           | `/dashboard/eci/dashboard`              | Chat copilot                | Production |
| 7   | **PCI**              | [07-pci.md](./07-pci.md)                           | `/dashboard/pci/dashboard`              | Chat copilot                | Production |
| 8   | **PRI**              | [08-pri.md](./08-pri.md)                           | `/dashboard/pri/dashboard`              | Chat copilot                | Production |


---

## All workflows at a glance

### Pattern A — Upload → AI Report (Modules 1–3)

```
Select files → POST /api/qc/process-report/stream → Text extraction → AI master prompt
  → Markdown report → MongoDB → Review / PDF / Reports history
```


| Module    | Workflow key | Primary output                                             | Find issues in                                      |
| --------- | ------------ | ---------------------------------------------------------- | --------------------------------------------------- |
| QA/QC     | `qaqc`       | 11-section QC report with Check-1/2 + prioritized findings | Sections 4–6, 9; QC score                           |
| TBE & TQ  | `tbe_tq`     | 7-tab structured report (comparison, TQ, CQ, deviations)   | Compliance matrix, TQ list, deviations              |
| Cross-Doc | `cross_doc`  | 12-section coordination report + analytics dashboard       | Section 4 consistency matrix; dashboard issue table |


### Pattern B — Upload → Simulated (Modules 4–5)

```
Upload files (browser only) → Configure scope → Simulated step progress → Demo findings modal
```


| Module           | Steps                                                                 | Output today        |
| ---------------- | --------------------------------------------------------------------- | ------------------- |
| Constructability | Upload → Classify → Spatial → Rules → AI → Report                     | Demo findings modal |
| Revision Impact  | Upload baseline+updated → Extract → Detect → Propagate → Map → Report | Demo impact modal   |


Backend not connected yet. Reports pages are placeholders.

### Pattern C — Configure → Chat → Save (Modules 6–8)

```
Dashboard → Workspace → Set mode/discipline → Attach docs (optional)
  → POST /api/ai/chat → Markdown in chat → localStorage session
```


| Module | Focus               | maxTokens | Find issues via                                 |
| ------ | ------------------- | --------- | ----------------------------------------------- |
| ECI    | Engineering copilot | 1200      | Engineering review / troubleshoot modes         |
| PCI    | Project controls    | 2000      | Progress validation / critical path / EVA modes |
| PRI    | Project risk        | 3000      | Executive / cascade / predictive modes          |


Sessions stored in browser only. "Reports" = session history, not PDF exports.

---

## Platform architecture

```mermaid
flowchart TB
  Hub["Product Hub /dashboard"]

  Hub --> M1["1. QA/QC"]
  Hub --> M2["2. TBE & TQ"]
  Hub --> M3["3. Cross-Doc"]
  Hub --> M4["4. Constructability"]
  Hub --> M5["5. Revision Impact"]
  Hub --> M6["6. ECI"]
  Hub --> M7["7. PCI"]
  Hub --> M8["8. PRI"]

  M1 --> API1["/api/qc/process-report/stream"]
  M2 --> API1
  M3 --> API1

  M6 --> API2["/api/ai/chat"]
  M7 --> API2
  M8 --> API2

  M4 --> Demo["Client-side simulation"]
  M5 --> Demo

  API1 --> DB["MongoDB ProcessReport"]
  API2 --> OpenAI["OpenAI via copilotChatService"]
```



---

## Shared APIs


| API                                       | Used by                                  |
| ----------------------------------------- | ---------------------------------------- |
| `POST /api/qc/process-report/stream`      | QA/QC, TBE&TQ, Cross-Doc (SSE live logs) |
| `GET /api/qc/process-report/:id`          | Fetch any stored report                  |
| `GET /api/qc/process-report/:id/download` | PDF print (all report modules)           |
| `GET /api/qc/history`                     | QA/QC stored reports                     |
| `GET /api/qc/tbe-reports`                 | TBE&TQ stored reports                    |
| `GET /api/qc/cross-doc-reports`           | Cross-Doc stored reports                 |
| `GET /api/qc/cross-doc-dashboard`         | Cross-Doc analytics KPIs + parsed issues |
| `POST /api/ai/chat`                       | ECI, PCI, PRI copilot chat               |
| `GET /api/health`                         | ECI, PCI, PRI — OpenAI readiness         |


### Upload limits (report modules)

- **80 MB** per file
- **15 main + 35 support** files per run (50 total)
- Cross-Doc requires **minimum 2 files**

---

## Per-module one-liner


| #   | Upload?                             | Processing                          | Output                                  | Issues                                           |
| --- | ----------------------------------- | ----------------------------------- | --------------------------------------- | ------------------------------------------------ |
| 1   | Main + optional support doc         | OCR + AI QA engine                  | Markdown QC report + PDF                | Check-1/2 tables, prioritized findings, QC score |
| 2   | Bid package (up to 50 files)        | Fast extraction + TBE AI            | 7-tab editable report + Excel           | Compliance gaps, TQs, deviations, vendor ranking |
| 3   | Interconnected package (2–50 files) | Entity extraction + coordination AI | 12-section report + analytics dashboard | Section 4 consistency matrix, action tracker     |
| 4   | Multi-file package                  | Simulated (no backend)              | Demo findings modal                     | Severity-tagged demo findings                    |
| 5   | Baseline + updated file             | Simulated (no backend)              | Demo impact modal                       | Change deltas + deliverable impact table         |
| 6   | Optional attach (20k chars)         | AI chat                             | Chat transcript + saved session         | Engineering review mode in chat                  |
| 7   | Optional attach (25k chars)         | AI chat                             | Chat transcript + saved session         | Progress/CP/EVA modes in chat                    |
| 8   | Optional attach (25k chars)         | AI chat                             | Chat transcript + saved session         | Executive/cascade/predictive modes in chat       |


---

## Related assets

Design PDFs and diagrams in parent `docs/` folder (e.g. `System workflow.png`, TBE documentation PDFs).

Path constants: `client/src/lib/dashboardPaths.js`  
Product hub: `client/src/pages/dashboard/MasterDashboard.jsx` 