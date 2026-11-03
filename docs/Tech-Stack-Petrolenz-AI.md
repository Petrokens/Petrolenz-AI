# Technology Stack

## Petrolenz AI — Integrated Engineering Intelligence Platform

| Field | Detail |
| ----- | ------ |
| **Document** | Technology Stack — Petrolenz AI |
| **Product** | Petrolenz Product |
| **Version** | 1.0 |
| **Date** | November 2, 2026 |
| **Status** | Current implementation |

### Related Documents

| Document | Location |
| -------- | -------- |
| Product Requirements Document | [PRD-Petrolenz-AI.md](./PRD-Petrolenz-AI.md) |
| Business Requirements Document | [BRD-Petrolenz-AI.md](./BRD-Petrolenz-AI.md) |
| Security | [Security-Petrolenz-AI.md](./Security-Petrolenz-AI.md) |
| Module documentation | [modules/README.md](./modules/README.md) |

---

## 1. Overview

Petrolenz AI is a web platform with an optional desktop shell. The client is a React single-page application. The API is a Node.js Express service. Persistent data lives in PostgreSQL, hosted on Supabase in cloud deployments. Document intelligence (parse, OCR, page images) and large language models run on the server. Reports are stored in the database and can be exported as PDF or Excel.

```
Browser or Electron
        │
        ▼
React 19 + Vite 7  ──HTTPS──►  Express 5 API (Node.js)
                                    │
                    ┌───────────────┼────────────────┐
                    ▼               ▼                ▼
             PostgreSQL        OpenAI / Groq    Document pipeline
             (Supabase)        (LLM providers)  PDF, DOCX, OCR
```

Production API hosting is Render (`render.yaml`, service `petrolenz-ai`, root `server`).

---

## 2. Frontend

| Technology | Version (package) | Role |
| ---------- | ----------------- | ---- |
| React | 19.1 | UI |
| React DOM | 19.1 | Rendering |
| Vite | 7 | Dev server and production build |
| React Router | 7 | Client routing (marketing site and dashboard) |
| Tailwind CSS | 4 | Styling (`@tailwindcss/vite`) |
| Radix UI | Label, Slot | Accessible primitives |
| Headless UI | 2 | Unstyled interactive components |
| Framer Motion | 12 | Motion |
| Lucide React | 0.525 | Icons |
| Axios | 1.10 | HTTP client |
| jwt-decode | 4 | Read access-token expiry on the client |
| class-variance-authority, clsx, tailwind-merge | — | Component class composition |
| Sonner, react-hot-toast | — | Notifications |
| Fontsource | Inter, Lora, Merriweather, Plus Jakarta Sans | Self-hosted fonts |

**Client scripts** (`client/package.json`)

| Script | Command | Purpose |
| ------ | ------- | ------- |
| `dev:web` | `vite` | Web-only development |
| `dev` | Vite + Electron | Desktop development |
| `build` | `vite build` | Production web bundle |
| `package` | `electron-builder` | Desktop installer |

---

## 3. Desktop

| Technology | Version | Role |
| ---------- | ------- | ---- |
| Electron | 37 | Optional desktop shell |
| electron-builder | 26 | Packaging (`appId`: `com.petrolenz.desktop`, product name **Petrolenz**) |

The packaged app loads the Vite `dist` bundle. The window uses a preload script with `contextIsolation` enabled. Development loads `http://localhost:5173`.

---

## 4. Backend

| Technology | Version | Role |
| ---------- | ------- | ---- |
| Node.js | Current LTS used by the host | Runtime |
| Express | 5.1 | REST API |
| dotenv | 17 | Environment configuration (`server/.env`) |
| cookie-parser | 1.4 | Refresh-token cookie |
| cors | 2.8 | Origin allowlist |
| express-rate-limit | 7.5 | Login, password reset, and demo-request limits |
| multer | 2.0 | In-memory file upload |
| nodemon | 3.1 (dev) | Local restart |

Default listen port is `5000` (`PORT`).

**API surface (mounted in `server/src/app.js`)**

| Prefix | Purpose |
| ------ | ------- |
| `/api/health` | Liveness and database / Supabase checks |
| `/api/auth` | Register, login, logout, refresh, password reset |
| `/api/users` | User administration |
| `/api/roles` | Roles |
| `/api/permissions` | Permission catalog |
| `/api/sidebar`, `/api/content/sidebar` | Dashboard navigation |
| `/api/documents` | Document helpers |
| `/api/qc` | Shared report history and dashboards |
| `/api/qaqc` | QA/QC (DQI) |
| `/api/tbe-tq` | Technical bid evaluation (TEI) |
| `/api/cdi` | Cross-document intelligence |
| `/api/cri` | Constructability |
| `/api/rii` | Revision impact |
| `/api/eci` | Engineering copilot |
| `/api/pci` | Project controls copilot |
| `/api/pri` | Project risk copilot |
| `/api/ai` | Authenticated chat |
| `/api/demo-requests` | Public demo request form |
| `/api-docs` | Swagger UI |
| `/api-docs.json` | OpenAPI document |

Swagger is optional. If the docs module fails to load, the API still starts.

---

## 5. Data

| Technology | Version | Role |
| ---------- | ------- | ---- |
| PostgreSQL | Via `pg` 8.21 | System of record |
| Supabase | `@supabase/supabase-js` 2.108 | Hosted Postgres and project URL / keys |
| `pgcrypto` | Extension | `gen_random_uuid()` for user IDs |

Connection string resolution (`server/src/config/db.js`, `server/src/config/supabase.js`):

1. `SUPABASE_DATABASE_URL` or a URL built from Supabase project settings
2. `DATABASE_URL` or `POSTGRES_URL` for local PostgreSQL
3. On Render, the Supabase pooler (port **6543**) is required. Direct `db.<ref>.supabase.co` is IPv6-only.

MongoDB connection strings are rejected at startup. Schema, indexes, and seed data are in `server/sql/schema.sql`.

**Tables**

| Table | Contents |
| ----- | -------- |
| `users` | Accounts, bcrypt password, refresh token, reset token, last login |
| `roles` | Role catalog (seeded Master role id `1`) |
| `permissions` | Permission keys (`users.view`, `roles.manage`, `system.settings`, and others) |
| `role_permissions` | Role-to-permission assignments |
| `sidebar_sections`, `sidebar_items` | Dashboard navigation |
| `process_reports` | Module outputs: markdown, JSONB structure, workflow, author, timestamps |

JSONB reports use a GIN index on `report_structured`.

---

## 6. Document intelligence

Uploads are held in memory (Multer). Supported engineering formats include PDF, DOCX, TXT, CSV, and Markdown. Executable extensions are rejected. Maximum upload size is **80 MB** per file.

| Library | Role |
| ------- | ---- |
| pdf-parse | Native text extraction from PDFs |
| pdfjs-dist 5 | Page render for image and OCR paths |
| @napi-rs/canvas | Canvas used by pdf.js (preferred) |
| canvas | Fallback canvas if napi-rs fails to load |
| sharp | Image processing |
| mammoth | DOCX to text |
| textract | Additional office-document text |
| tesseract.js | OCR when a page has little native text |
| PaddleOCR (optional Python) | Alternate OCR when `PADDLE_OCR_PYTHON` is configured |

OCR is skipped when a page already has enough native text. Page and character budgets are environment-controlled (`PDF_OCR_MAX_PAGES`, `TBE_MAX_INPUT_CHARS`, `TBE_MAX_PER_FILE_CHARS`, and related settings) so large bid packages stay inside model limits.

---

## 7. AI providers

Report generation uses a server-side orchestrator (`server/src/services/aiOrchestrator.js`).

| Provider | Client | Default model | When it runs |
| -------- | ------ | ------------- | ------------ |
| OpenAI | `openai` SDK, Responses API | `gpt-5.4` (`OPENAI_MODEL`) | First choice for reports and the only provider for copilot chat |
| Groq | OpenAI-compatible client, base `https://api.groq.com/openai/v1` | `llama-3.3-70b-versatile` (`GROQ_MODEL`) | Report fallback when OpenAI is missing or fails |
| Demo report | Local structured generator | — | Optional last resort for some workflows when `ALLOW_DEMO_REPORTS=1` |

Keys stay on the server (`OPENAI_API_KEY`, `GROQ_API_KEY`). Copilot chat (ECI, PCI, PRI) calls OpenAI only and does not fall back to Groq. TBE/TQ and constructability do not use the demo report unless that fallback is explicitly allowed. Report temperature is `0.2`. OpenAI calls use a 180-second timeout and one retry.

`@google/genai` is listed in server dependencies and is not called by the current orchestrator.

---

## 8. Export, email, and API docs

| Library | Role |
| ------- | ---- |
| pdfkit | PDF report export |
| docx | Word document generation |
| xlsx | Excel export (TBE) and demo-request spreadsheets |
| json2csv | CSV export |
| nodemailer | Password-reset email via Gmail (`EMAIL_USER`, `EMAIL_PASS`) |
| swagger-jsdoc, swagger-ui-express | OpenAPI docs at `/api-docs` |

---

## 9. Authentication libraries

| Library | Role |
| ------- | ---- |
| jsonwebtoken | Access token (15 minutes) and refresh token (7 days) |
| bcrypt | Password hashing, cost factor 10 |
| Node `crypto` | Password-reset tokens (`randomBytes(32)`) |

Access tokens are returned in the login JSON body. Refresh tokens are set as an `httpOnly` cookie and stored on the user row. Details are in [Security-Petrolenz-AI.md](./Security-Petrolenz-AI.md).

---

## 10. Deployment and configuration

| Item | Value |
| ---- | ----- |
| Host | Render web service, Node runtime, `rootDir: server` |
| Build | `npm install --omit=dev` |
| Start | `npm start` → `node index.js` |
| TLS to Postgres | `PG_SSL=true` in production |

**Environment variables (names only)**

| Variable | Use |
| -------- | --- |
| `NODE_ENV`, `PORT`, `RENDER` | Runtime |
| `FRONTEND_URL` | CORS allowlist and password-reset links (comma-separated origins) |
| `DATABASE_URL`, `SUPABASE_DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_DB_PASSWORD` | Database |
| `PG_SSL` | Postgres TLS |
| `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET` | JWT signing |
| `REFRESH_COOKIE_SAME_SITE` | Optional cookie policy override |
| `AUTH_ALLOW_PUBLIC_REGISTER` | Local bootstrap only; production registration is admin-only |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | Primary LLM |
| `GROQ_API_KEY`, `GROQ_MODEL` | Report fallback LLM |
| `ALLOW_DEMO_REPORTS` | Structured demo output when live models are unavailable |
| `EMAIL_USER`, `EMAIL_PASS` | Reset mail |
| `PDF_OCR_MAX_PAGES`, `PDF_PAGE_RENDER_SCALE`, `TBE_MAX_INPUT_CHARS`, `TBE_MAX_PER_FILE_CHARS` | Document budgets |
| `PADDLE_OCR_PYTHON`, `PADDLE_OCR_TIMEOUT_MS` | Optional PaddleOCR |

Secrets are supplied by the host (`sync: false` in `render.yaml`). They are not committed.

---

## 11. Repository layout

| Path | Contents |
| ---- | -------- |
| `client/` | React app, Vite config, Electron shell |
| `server/` | Express API, SQL schema, services, Swagger |
| `server/src/routes/modules/` | Eight product module routers |
| `server/src/services/` | AI orchestration, OCR, PDF, chat, email helpers |
| `server/src/db/repositories/` | PostgreSQL access |
| `docs/` | Product, module, and sample-input documentation |

---

## 12. Runtime flow

**Upload → report (QA/QC, TBE, Cross-Doc)**

1. Authenticated client uploads files.
2. Server extracts text (native parse, then OCR or page images when needed).
3. Text is truncated to the configured character budget.
4. Orchestrator calls OpenAI, then Groq if needed.
5. Markdown and structured JSON are stored in `process_reports` with the user id and workflow.
6. Client reviews the report and exports PDF or Excel.

**Copilot (ECI, PCI, PRI)**

1. User opens a workspace and sets discipline or mode.
2. Optional attachment is extracted the same way as report uploads.
3. Chat completion runs on OpenAI only.
4. The session is stored for later reopen.
