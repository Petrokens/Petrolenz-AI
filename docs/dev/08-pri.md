# PRI — developer notes

Project risk copilot. Same chat path as ECI and PCI. Sessions stay in the browser.

Product description: [../modules/08-pri.md](../modules/08-pri.md). Sample notes: [../samples/08-pri/INPUT-DOCUMENTS.md](../samples/08-pri/INPUT-DOCUMENTS.md).

## UI

| Path | Page |
| ---- | ---- |
| `/dashboard/pri` | Redirects to `dashboard` |
| `/dashboard/pri/dashboard` | `PriDashboard.jsx` |
| `/dashboard/pri/workspace` | `PriWorkspacePage.jsx` → `PriWorkspace.jsx` |
| `/dashboard/pri/workspace/:sessionId` | Opened session |
| `/dashboard/pri/reports` | `PriReports.jsx` |

Extra panels: `client/src/components/Dashboard/PriWorkspacePanels.jsx`. Sidebar: `PriSidebar.jsx`. Path helpers: `PRI_BASE`, `PRI_DASHBOARD`, `PRI_WORKSPACE`, `priWorkspacePath()`.

## Configuration

`client/src/config/priConfig.js`

| Export | Role |
| ------ | ---- |
| `PRI_ANALYSIS_MODES` | health, critical-path, engineering, procurement, construction, commissioning, cascade, predictive, executive |
| `PRI_RISK_DOMAINS` | schedule, cost, engineering, procurement, construction, commissioning, contract, HSE, interface, or full profile |
| `PRI_MAX_ATTACHMENT_CHARS` | 25000 |

## API the UI calls

`PriWorkspace.jsx` uses `callOpenRouterAPI` → `POST /api/ai/chat`.

`POST /api/pri/chat` sets `module=pri` and `PRI_SYSTEM_PROMPT` when the client omits a system prompt. The React workspace calls `/api/ai/chat` and sends its own system prompt. `aiController.chat` does not branch on `module`.

Server chain: `aiController.chat` → `copilotChatService.generateCopilotChat` → OpenAI via `OPENAI_API_KEY`. The last eight conversation turns are included. Attachment text is truncated to `contentLimit`.

## Session storage

`client/src/lib/priSessionStorage.js`

| Key | Content |
| --- | ------- |
| `pri_risk_sessions` | Up to 50 sessions |
| `pri_risk_active_session` | Current session id |

Ids look like `pri-<timestamp>-<random>`. The reports page lists these local sessions. They are not in PostgreSQL.

## Change points

| Change | File |
| ------ | ---- |
| Modes and risk domains | `priConfig.js` |
| Health radar and lookahead panels | `PriWorkspacePanels.jsx` |
| Prompt assembly | `PriWorkspace.jsx` |
| Default server prompt | `PRI_SYSTEM_PROMPT` in `server/src/routes/modules/index.js` |
