# TBE & TQ — developer notes

Technical bid evaluation. The user uploads a bid package. The API streams a comparison report stored with `workflow = tbe_tq`.

Product description: [../modules/02-tbe-tq.md](../modules/02-tbe-tq.md). Sample package: [../samples/02-tbe-tq/](../samples/02-tbe-tq/).

## UI

| Path | Page |
| ---- | ---- |
| `/dashboard/tbe-tq` | Redirects to `dashboard` |
| `/dashboard/tbe-tq/dashboard` | `ProductTgiTbr.jsx` → `TbeTqDashboard.jsx` → `TbeTqRunner.jsx` |
| `/dashboard/tbe-tq/reports` | `TbeTqReports.jsx` |
| `/dashboard/tbe-tq/profile` | Shared `Profile.jsx` |

`TbeTqRunner.jsx` calls `generateProcessReportStream` with `workflow: 'tbe_tq'`.

Legacy URLs under `/dashboard/tgi-tbr` and `/dashboard/product-tgi-tbr` redirect to `/dashboard/tbe-tq`. Path helpers: `TBE_TQ_BASE` in `client/src/lib/dashboardPaths.js`.

Package type rules for the upload form: `client/src/config/tbePackageTypeRules.js`. Editable matrix: `client/src/components/TbeTq/EditableReportTable.jsx`. Structured parse: `client/src/utils/tbeReportStructured.js` and `server/src/utils/tbeReportStructured.js`.

## API the UI calls

| Action | Call |
| ------ | ---- |
| Generate | `POST /api/qc/process-report/stream` with `workflow=tbe_tq` |
| Follow-up | same endpoint; optional `tbePriorMarkdown` |
| Saved list | `GET /api/qc/tbe-reports` |
| Open / update / delete / download | `/api/qc/process-report/:id` |

The parallel router `/api/tbe-tq` forces `workflow=tbe_tq`. The React runner posts to `/api/qc`.

## Server behavior

`normalizeWorkflow` in `qcControllerStub.js` accepts `tbe_tq`, `tbe`, and `tq`. The dashboard sends `tbe_tq`. A `tq` run expects `tbePriorMarkdown` (the controller rejects a TQ pass when that text is under 80 characters).

TBE extraction uses the fast extraction mode and the shared text budget (`TBE_MAX_INPUT_CHARS`, default 140000). File caps are 15 main and 35 support documents, 80 MB each.

History filter for this module is `workflow IN ('tbe_tq', 'tbe', 'tq')` (see comments in `server/sql/schema.sql` and `getTbeReportHistory`).

Excel export is client-side from the structured report (`xlsx` in the client package). PDF download uses `GET /api/qc/process-report/:id/download`.

## Change points

| Change | File |
| ------ | ---- |
| Upload slots and package rules | `TbeTqRunner.jsx`, `tbePackageTypeRules.js` |
| Comparison prompt and sections | `qcControllerStub.js`, `openaiService.js` |
| Matrix editor | `EditableReportTable.jsx`, `tbeReportStructured.js` |
| Saved-report list | `TbeTqReports.jsx`, `getTbeReportHistory` |
