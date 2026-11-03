# Constructability Review — developer notes

Buildability review. The user sets stage and check modules, uploads a package, and the API streams a findings report stored with `workflow = constructability`.

Product description: [../modules/04-constructability.md](../modules/04-constructability.md). Sample index: [../samples/04-constructability/INPUT-DOCUMENTS.md](../samples/04-constructability/INPUT-DOCUMENTS.md).

## UI

| Path | Page |
| ---- | ---- |
| `/dashboard/constructability` | Redirects to `dashboard` |
| `/dashboard/constructability/dashboard` | `ConstructabilityDashboard.jsx` hosts `ConstructabilityWorkspace.jsx` |
| `/dashboard/constructability/reports` | `ConstructabilityReports.jsx` |

`ConstructabilityWorkspace.jsx` calls `generateProcessReportStream` with:

| Form field | Source |
| ---------- | ------ |
| `workflow` | `constructability` |
| `constructabilityStage` | Selected project stage |
| `constructabilityProjectRef` | Project reference |
| `constructabilityDocGroup` | Document group |
| `constructabilityChecks` | Selected check modules |

Sidebar: `client/src/components/Dashboard/ConstructabilitySidebar.jsx`. Parser: `client/src/utils/constructabilityReportParser.js`. Path constants: `CONSTRUCTABILITY_BASE`, `CONSTRUCTABILITY_DASHBOARD`, `CONSTRUCTABILITY_REPORTS`.

## API the UI calls

| Action | Call |
| ------ | ---- |
| Generate | `POST /api/qc/process-report/stream` |
| Saved list | `GET /api/qc/constructability-reports` |
| Open / update / delete | `/api/qc/process-report/:id` |

The parallel router is `/api/cri`. It forces `workflow=constructability`. The React workspace posts to `/api/qc`.

## Server behavior

`qcControllerStub.js` has a `constructability` branch for extraction mode, prompt, and the report footer. Checks are strings on the multipart body. They are not a separate database of check rules.

## Change points

| Change | File |
| ------ | ---- |
| Stage and check options | `ConstructabilityWorkspace.jsx`, `ConstructabilitySidebar.jsx` |
| Findings sections | `constructabilityReportParser.js`, constructability branch in `qcControllerStub.js` |
| Saved list | `ConstructabilityReports.jsx`, `getConstructabilityReportHistory` |
