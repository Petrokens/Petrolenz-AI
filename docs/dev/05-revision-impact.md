# Revision Impact — developer notes

Baseline versus updated revision. The API streams an impact report stored with `workflow = revision_impact`.

Product description: [../modules/05-revision-impact.md](../modules/05-revision-impact.md). Sample index: [../samples/05-revision-impact/INPUT-DOCUMENTS.md](../samples/05-revision-impact/INPUT-DOCUMENTS.md).

## UI

| Path | Page |
| ---- | ---- |
| `/dashboard/revision-impact` | Redirects to `dashboard` |
| `/dashboard/revision-impact/dashboard` | `RevisionImpactDashboard.jsx` hosts `RevisionImpactWorkspace.jsx` |
| `/dashboard/revision-impact/reports` | `RevisionImpactReports.jsx` |

`RevisionImpactWorkspace.jsx` calls `generateProcessReportStream` with:

| Form field | Source |
| ---------- | ------ |
| `workflow` | `revision_impact` |
| `revisionImpactStage` | Project stage |
| `revisionImpactProjectRef` | Project reference |
| `revisionImpactComparisonMode` | How the two revisions are compared |
| `revisionImpactDisciplines` | Selected disciplines |

Options: `client/src/config/revisionImpactConfig.js`. Sidebar: `RevisionImpactSidebar.jsx`. Parser: `client/src/utils/revisionImpactReportParser.js`. Path constants: `REVISION_IMPACT_BASE`, `REVISION_IMPACT_DASHBOARD`, `REVISION_IMPACT_REPORTS`.

## API the UI calls

| Action | Call |
| ------ | ---- |
| Generate | `POST /api/qc/process-report/stream` |
| Saved list | `GET /api/qc/revision-impact-reports` |
| Open / update / delete | `/api/qc/process-report/:id` |

The parallel router is `/api/rii`. It forces `workflow=revision_impact`. The React workspace posts to `/api/qc`.

Upload both revisions as main documents on the same request (`mainDocument` may be repeated, up to 15). Support files use `supportDocument`.

## Change points

| Change | File |
| ------ | ---- |
| Comparison modes and disciplines | `revisionImpactConfig.js`, `RevisionImpactWorkspace.jsx` |
| Change table parsing | `revisionImpactReportParser.js` |
| Prompt | `revision_impact` branch in `qcControllerStub.js` |
