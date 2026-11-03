# Developer documentation

Implementation guide for the Petrolenz AI application. Product descriptions live in [../modules/README.md](../modules/README.md). These files name the routes, API calls, and source files the running app uses.

| Field | Detail |
| ----- | ------ |
| **Document** | Developer guide — Petrolenz AI |
| **Date** | November 3, 2026 |
| **Status** | Current implementation |

## Start here

| Document | What it covers |
| -------- | -------------- |
| [Local setup](./local-setup.md) | Run the API and the web client |
| [Shared report pipeline](./shared-report-pipeline.md) | Upload, stream, store, and list reports for modules 1–5 |

## Modules

| # | Module | UI entry | Workflow / storage | Document |
| - | ------ | -------- | ------------------ | -------- |
| 1 | QA / QC | `/dashboard/qa-qc` | `workflow=qaqc` in `process_reports` | [01-qa-qc.md](./01-qa-qc.md) |
| 2 | TBE & TQ | `/dashboard/tbe-tq` | `workflow=tbe_tq` in `process_reports` | [02-tbe-tq.md](./02-tbe-tq.md) |
| 3 | Cross-Document Intelligence | `/dashboard/cross-doc` | `workflow=cross_doc` in `process_reports` | [03-cross-doc.md](./03-cross-doc.md) |
| 4 | Constructability Review | `/dashboard/constructability` | `workflow=constructability` in `process_reports` | [04-constructability.md](./04-constructability.md) |
| 5 | Revision Impact | `/dashboard/revision-impact` | `workflow=revision_impact` in `process_reports` | [05-revision-impact.md](./05-revision-impact.md) |
| 6 | ECI | `/dashboard/eci` | Chat sessions in `localStorage` | [06-eci.md](./06-eci.md) |
| 7 | PCI | `/dashboard/pci` | Chat sessions in `localStorage` | [07-pci.md](./07-pci.md) |
| 8 | PRI | `/dashboard/pri` | Chat sessions in `localStorage` | [08-pri.md](./08-pri.md) |

Modules 1–5 share one report endpoint: `POST /api/qc/process-report/stream`. The `workflow` form field selects the engine. Modules 6–8 call `POST /api/ai/chat` and keep sessions in the browser.

## Related documents

| Document | Location |
| -------- | -------- |
| Technology stack | [../Tech-Stack-Petrolenz-AI.md](../Tech-Stack-Petrolenz-AI.md) |
| Security controls | [../Security-Petrolenz-AI.md](../Security-Petrolenz-AI.md) |
| Product module write-ups | [../modules/README.md](../modules/README.md) |
| Sample inputs | [../samples/SAMPLE-INPUT-INDEX.md](../samples/SAMPLE-INPUT-INDEX.md) |
