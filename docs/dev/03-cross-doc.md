# Cross-Document Intelligence — developer notes

Package consistency check. The user uploads two or more related documents. The API streams a coordination report stored with `workflow = cross_doc`.

Product description: [../modules/03-cross-doc.md](../modules/03-cross-doc.md). Sample index: [../samples/03-cross-doc/INPUT-DOCUMENTS.md](../samples/03-cross-doc/INPUT-DOCUMENTS.md).

## UI

| Path | Page |
| ---- | ---- |
| `/dashboard/cross-doc` | Redirects to `dashboard` |
| `/dashboard/cross-doc/dashboard` | `CrossDocDashboard.jsx` |
| `/dashboard/cross-doc/upload` | `CrossDocUpload.jsx` hosts `CrossDocRunner.jsx` |
| `/dashboard/cross-doc/workflow` | `CrossDocWorkflow.jsx` |
| `/dashboard/cross-doc/reports` | `CrossDocReports.jsx` |

Generation: `client/src/pages/dashboard/CrossDocRunner.jsx` posts `workflow: 'cross_doc'`.

Required document slots: `client/src/config/crossDocRequiredDocuments.js`. Dashboard widgets: `client/src/components/Dashboard/CrossDocDashboardWidgets.jsx`. Server parser: `server/src/utils/crossDocReportParser.js`.

Path constants: `CROSS_DOC_BASE`, `CROSS_DOC_DASHBOARD`, `CROSS_DOC_UPLOAD`, `CROSS_DOC_WORKFLOW`, `CROSS_DOC_REPORTS`.

## API the UI calls

| Action | Call |
| ------ | ---- |
| Generate | `POST /api/qc/process-report/stream` with `workflow=cross_doc` |
| Report list | `GET /api/qc/cross-doc-reports` |
| Analytics | `GET /api/qc/cross-doc-dashboard` |
| Open / update / delete | `/api/qc/process-report/:id` |

The parallel router is `/api/cdi` (not `/api/cross-doc`). It forces `workflow=cross_doc` and adds `GET /api/cdi/dashboard`. The React app calls `/api/qc/cross-doc-dashboard`.

## Server behavior

History treats `cross_doc` and `crossdoc` as the same module. Dashboard aggregation is `getCrossDocDashboard` in `qcControllerStub.js`. Owner filtering matches the other report lists: Master sees all rows, other users see their own.

## Change points

| Change | File |
| ------ | ---- |
| Required files in the package | `crossDocRequiredDocuments.js`, `CrossDocRunner.jsx` |
| Issue tables and heatmap | `crossDocReportParser.js`, `CrossDocDashboardWidgets.jsx` |
| Prompt | `qcControllerStub.js` workflow branch for `cross_doc` |
