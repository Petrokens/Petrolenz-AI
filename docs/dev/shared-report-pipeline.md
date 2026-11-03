# Shared report pipeline

Modules 1–5 all generate a report through the same client function and the same API route. The `workflow` field is what changes the prompt, extraction mode, and history list.

## Call path

```text
Workspace page
  → generateProcessReportStream()          client/src/services/processReportService.js
  → POST /api/qc/process-report/stream     server/src/routes/qcRoutes.js
  → qcController.generateProcessReportStream
  → process_reports row
```

The request is `multipart/form-data` with a bearer access token. The response is a server-sent event stream. The client reads `event:` / `data:` blocks and calls `onLog`, `onReport`, and `onError`. A 401 refreshes the access token once and retries.

`POST /api/qc/process-report` is the non-streaming twin. The dashboard pages use the stream.

## Form fields

| Field | Used by |
| ----- | ------- |
| `documentType` | All |
| `mainDocument` | All. Up to 15 files |
| `supportDocument` | All. Up to 35 files |
| `reportCategory` | QA/QC discipline label |
| `workflow` | `qaqc`, `tbe_tq`, `cross_doc`, `constructability`, `revision_impact` |
| `tbePriorMarkdown` | TBE / TQ follow-up |
| `constructabilityStage`, `constructabilityProjectRef`, `constructabilityDocGroup`, `constructabilityChecks` | Constructability |
| `revisionImpactStage`, `revisionImpactProjectRef`, `revisionImpactComparisonMode`, `revisionImpactDisciplines` | Revision impact |

Upload limits live in `server/src/middleware/upload.js`: memory storage, 80 MB per file, blocked executable extensions.

## Stored row

Table `process_reports` in `server/sql/schema.sql`:

| Column | Role |
| ------ | ---- |
| `id` | Report id |
| `document_type` | Selected or inferred type |
| `main_document_name`, `support_document_name` | Original file names |
| `report_markdown` | Generated report |
| `report_structured` | JSON, when the parser produces it |
| `workflow` | Module key |
| `report_title` | Display title |
| `checked_by_user_id` | Signed-in user |
| `created_at`, `updated_at` | Timestamps |

List and dashboard queries use `ownerFilterForRequest` in `qcControllerStub.js`. Role id 1 sees every row. Other roles see rows they created.

## History endpoints the UI calls

All require `verifyToken`. Defined on `server/src/routes/qcRoutes.js`.

| Method | Path | Module |
| ------ | ---- | ------ |
| `GET` | `/api/qc/history` | QA/QC |
| `GET` | `/api/qc/dashboard-stats` | QA/QC counts |
| `GET` | `/api/qc/tbe-reports` | TBE & TQ |
| `GET` | `/api/qc/cross-doc-reports` | Cross-doc |
| `GET` | `/api/qc/cross-doc-dashboard` | Cross-doc analytics |
| `GET` | `/api/qc/constructability-reports` | Constructability |
| `GET` | `/api/qc/revision-impact-reports` | Revision impact |
| `GET` | `/api/qc/process-report/:id` | One report |
| `PATCH` | `/api/qc/process-report/:id` | Edit stored markdown |
| `DELETE` | `/api/qc/process-report/:id` | Delete |
| `GET` | `/api/qc/process-report/:id/download` | PDF download |

## Module routers

`server/src/routes/modules/index.js` also mounts the same controller behind module prefixes. The React app does not call these for report generation. It posts to `/api/qc/...` and sends `workflow` in the form.

| Prefix | Forced workflow | Extra route |
| ------ | --------------- | ----------- |
| `/api/qaqc` | `qaqc` | `GET /dashboard-stats` |
| `/api/tbe-tq` | `tbe_tq` | — |
| `/api/cdi` | `cross_doc` | `GET /dashboard` |
| `/api/cri` | `constructability` | — |
| `/api/rii` | `revision_impact` | — |

Those routers are built by `server/src/routes/modules/createDocumentModuleRouter.js`. A new document module should add a workflow branch in `qcControllerStub.js` and a workspace that posts `workflow` through `generateProcessReportStream`.
