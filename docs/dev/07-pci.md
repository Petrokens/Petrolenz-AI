# PCI — developer notes

Project controls copilot. Same chat path as ECI, with controls-specific modes. Sessions stay in the browser.

Product description: [../modules/07-pci.md](../modules/07-pci.md). Sample notes: [../samples/07-pci/INPUT-DOCUMENTS.md](../samples/07-pci/INPUT-DOCUMENTS.md).

## UI

| Path | Page |
| ---- | ---- |
| `/dashboard/pci` | Redirects to `dashboard` |
| `/dashboard/pci/dashboard` | `PciDashboard.jsx` |
| `/dashboard/pci/workspace` | `PciWorkspacePage.jsx` → `PciWorkspace.jsx` |
| `/dashboard/pci/workspace/:sessionId` | Opened session |
| `/dashboard/pci/reports` | `PciReports.jsx` |

Path helpers: `PCI_BASE`, `PCI_DASHBOARD`, `PCI_WORKSPACE`, `pciWorkspacePath()`.

## Configuration

`client/src/config/pciConfig.js`

| Export | Role |
| ------ | ---- |
| `PCI_ANALYSIS_MODES` | status, critical-path, progress, productivity, eva, forecast, recovery, executive |
| `PCI_EPC_AREAS` | Full EPC, engineering, procurement, construction, commissioning, cost, schedule |
| `PCI_DATA_INPUTS` | Labels for schedule, progress, and cost extracts the user can attach |
| `PCI_MAX_ATTACHMENT_CHARS` | 25000 |
| `PCI_CHAT_MODEL` | Display label. The server chooses the model |

Sidebar: `client/src/components/Dashboard/PciSidebar.jsx`.

## API the UI calls

`PciWorkspace.jsx` uses `callOpenRouterAPI` → `POST /api/ai/chat`. Body shape matches ECI: `prompt`, `content`, `systemPrompt`, `conversationHistory`, `contentLimit`.

`POST /api/pci/chat` sets `module=pci` and `PCI_SYSTEM_PROMPT` when the client sends no system prompt. The React workspace calls `/api/ai/chat` instead and supplies its own system prompt.

Server chain: `aiController.chat` → `copilotChatService.generateCopilotChat` → OpenAI via `OPENAI_API_KEY`.

## Session storage

`client/src/lib/pciSessionStorage.js`

| Key | Content |
| --- | ------- |
| `pci_controls_sessions` | Up to 50 sessions |
| `pci_controls_active_session` | Current session id |

Ids look like `pci-<timestamp>-<random>`. Print uses `printSessionReport.js`. Sessions are not written to `process_reports`.

## Change points

| Change | File |
| ------ | ---- |
| Modes and EPC areas | `pciConfig.js` |
| Prompt assembly | `PciWorkspace.jsx` |
| Default server prompt | `PCI_SYSTEM_PROMPT` in `server/src/routes/modules/index.js` |
