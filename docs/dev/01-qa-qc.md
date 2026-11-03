# QA / QC — developer notes

Document quality check. The user picks a discipline, uploads a main file and optional support files, and the API streams a markdown report stored with `workflow = qaqc`.

Product description: [../modules/01-qa-qc.md](../modules/01-qa-qc.md). Sample inputs: [../samples/01-qa-qc/](../samples/01-qa-qc/).

## UI

Entry: `/dashboard/qa-qc` redirects to `/dashboard/qa-qc/process`.

Routes are in `client/src/routes/index.jsx`. Path constants are in `client/src/lib/dashboardPaths.js` (`QA_QC_BASE`).

| Path | Page |
| ---- | ---- |
| `/dashboard/qa-qc/process` | `client/src/pages/dashboard/Process.jsx` |
| `/dashboard/qa-qc/piping` | `Piping.jsx` wraps `Process` with `reportCategory="piping"` |
| `/dashboard/qa-qc/pipeline` | `Pipeline.jsx` |
| `/dashboard/qa-qc/civil`, `/civil-structural` | `Civil.jsx` |
| `/dashboard/qa-qc/mechanical` | `Mechanical.jsx` (`DepartmentChecklist`) |
| `/dashboard/qa-qc/mechanical-rotating` | `MechanicalRotating.jsx` |
| `/dashboard/qa-qc/mechanical-static` | `MechanicalStatic.jsx` |
| `/dashboard/qa-qc/electrical` | `Electrical.jsx` |
| `/dashboard/qa-qc/hvac` | `Hvac.jsx` |
| `/dashboard/qa-qc/instrumentation` | `Instrumentation.jsx` |
| `/dashboard/qa-qc/telecom` | `Telecom.jsx` |
| `/dashboard/qa-qc/hse` | `HSE.jsx` |
| `/dashboard/qa-qc/general` | `DepartmentChecklist` |
| `/dashboard/qa-qc/general-discipline` | `General.jsx` |
| `/dashboard/qa-qc/history`, `/score-trends` | `History.jsx` |
| `/dashboard/qa-qc/ai-review`, `/templates` | `AIReview.jsx` |
| `/dashboard/qa-qc/projects` | `Projects.jsx` |
| `/dashboard/qa-qc/:department/:id` | `progress/ChecklistDetail.jsx` |

Discipline pages pass a document-type list from `departmentChecklistData.js` and a `reportCategory`. `Process` defaults `workflow` to `qaqc`.

## API the UI calls

| Action | Call |
| ------ | ---- |
| Generate | `POST /api/qc/process-report/stream` with `workflow=qaqc` |
| History | `GET /api/qc/history` |
| Counts | `GET /api/qc/dashboard-stats` |
| Open / update / delete | `/api/qc/process-report/:id` |

Client: `generateProcessReportStream` in `client/src/services/processReportService.js`.

A parallel router exists at `/api/qaqc` (`server/src/routes/modules/index.js`). It forces `workflow=qaqc`. The React pages do not post there.

`POST /api/qc/checklist-review` is used by `ChecklistDetail.jsx` for checklist chat. `POST /api/qc/analyze` returns a stub and does not run the report engine.

## Server behavior

Generation is `generateProcessReport` / `generateProcessReportStream` in `server/src/controllers/qcControllerStub.js`.

The QA prompt text in `server/src/services/openaiService.js` tells the model to apply a 4,000-rule library. That library is prompt instruction. There is no rules table in `schema.sql`.

Extraction uses the document pipeline (PDF text, OCR, optional vision). Input size is capped by `TBE_MAX_INPUT_CHARS` (default 140000) in `server/src/utils/textBudget.js`.

Reports are rows in `process_reports`. See [shared-report-pipeline.md](./shared-report-pipeline.md).

## Change points

| Change | File |
| ------ | ---- |
| Discipline route or label | `client/src/routes/index.jsx`, discipline page, `departmentChecklistData.js` |
| Upload form and stream UI | `client/src/pages/dashboard/Process.jsx` |
| Prompt and report sections | `server/src/services/openaiService.js`, `qcControllerStub.js` |
| Score / findings parsing | `client/src/utils/responseParser.js`, `client/src/components/Results/` |
