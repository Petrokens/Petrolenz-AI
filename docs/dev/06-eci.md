# ECI — developer notes

Engineering copilot. Chat is sent to the API. The transcript stays in the browser. It is not a `process_reports` row.

Product description: [../modules/06-eci.md](../modules/06-eci.md). Sample notes: [../samples/06-eci/INPUT-DOCUMENTS.md](../samples/06-eci/INPUT-DOCUMENTS.md).

## UI

| Path | Page |
| ---- | ---- |
| `/dashboard/eci` | Redirects to `dashboard` |
| `/dashboard/eci/dashboard` | `EciDashboard.jsx` |
| `/dashboard/eci/workspace` | `EciWorkspacePage.jsx` → `EciWorkspace.jsx` |
| `/dashboard/eci/workspace/:sessionId` | Same workspace, opened session |
| `/dashboard/eci/reports` | `EciReports.jsx` |

`/dashboard/qa-qc/eci` redirects to `/dashboard/eci/dashboard`.

Path helpers: `ECI_BASE`, `ECI_DASHBOARD`, `ECI_WORKSPACE`, `eciWorkspacePath()` in `client/src/lib/dashboardPaths.js`.

## Configuration

`client/src/config/eciConfig.js`

| Export | Role |
| ------ | ---- |
| `ECI_RESPONSE_MODES` | general, review, decision, troubleshoot, deliverable |
| `ECI_DISCIPLINES` | Process through multidisciplinary |
| `ECI_PROJECT_TYPES` | Oil & gas, refinery, LNG, and others |
| `ECI_MAX_ATTACHMENT_CHARS` | 20000 characters of attached text sent as `content` |
| `ECI_CHAT_MODEL` | Display label only. The server chooses the model |

Sidebar: `client/src/components/Dashboard/EciSidebar.jsx`.

## API the UI calls

`EciWorkspace.jsx` imports `callOpenRouterAPI` from `client/src/api/openRouter.js`.

That function posts to `POST /api/ai/chat` with:

| Body field | Meaning |
| ---------- | ------- |
| `prompt` | Latest user message. Required |
| `content` | Extracted attachment text |
| `systemPrompt` | Built in the workspace from discipline, mode, and project type |
| `conversationHistory` | Prior turns. The server keeps the last 8 |
| `contentLimit` | Truncate `content` before the provider call |

Timeout is 180 seconds. The handler is `server/src/controllers/aiController.js` → `generateCopilotChat` in `server/src/services/copilotChatService.js` → `completeChat` in `aiOrchestrator.js`. Copilot chat uses `OPENAI_API_KEY`. It does not use the Groq report fallback.

`POST /api/eci/chat` exists (`createChatModuleRouter` in `server/src/routes/modules/index.js`). It sets `req.body.module = 'eci'` and fills a default system prompt when the client omits one. The React workspace does not call `/api/eci/chat`. It calls `/api/ai/chat` and sends its own system prompt. `module` is not read by `aiController.chat`.

## Session storage

`client/src/lib/eciSessionStorage.js`

| Key | Content |
| --- | ------- |
| `eci_copilot_sessions` | Up to 50 sessions |
| `eci_copilot_active_session` | Current session id |

Ids look like `eci-<timestamp>-<random>`. Reports in the ECI “reports” page are these local sessions, printed with `client/src/utils/printSessionReport.js`. Clearing site data deletes them. They are not in PostgreSQL.

## Change points

| Change | File |
| ------ | ---- |
| Modes, disciplines, attachment cap | `eciConfig.js` |
| Prompt assembly and send | `EciWorkspace.jsx` |
| Default server prompt (module route only) | `ECI_SYSTEM_PROMPT` in `server/src/routes/modules/index.js` |
| Provider call | `copilotChatService.js`, `aiOrchestrator.js` |
