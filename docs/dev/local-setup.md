# Local setup

Two processes: the Express API and the Vite client. There is no root `package.json`. Install and run each app in its own folder.

## API

```text
cd server
npm install
npm run watch
```

`npm run watch` uses nodemon. `npm run dev` and `npm start` run `node index.js` once.

| Item | Value |
| ---- | ----- |
| Entry | `server/index.js` |
| App | `server/src/app.js` |
| Port | `PORT`, default **5000** |
| Env file | `server/.env` |
| Schema | `server/sql/schema.sql` |
| Swagger | `http://localhost:5000/api-docs` |

Startup connects PostgreSQL, then runs `ensureMasterUser`, `ensureSidebarData`, and `ensurePermissionsData`.

Minimum local env:

| Variable | Purpose |
| -------- | ------- |
| `DATABASE_URL` | PostgreSQL connection string (`postgresql://...`) |
| `ACCESS_TOKEN_SECRET` | Access JWT |
| `REFRESH_TOKEN_SECRET` | Refresh JWT |
| `OPENAI_API_KEY` | Report generation and copilot chat |
| `FRONTEND_URL` | CORS origin, for example `http://localhost:5173` |
| `AUTH_ALLOW_PUBLIC_REGISTER` | Set `true` only to create the first local user |

`PG_SSL=false` skips TLS for a local Postgres. Leave `AUTH_ALLOW_PUBLIC_REGISTER` unset when an admin already exists. Registration then requires a Master token (role id 1).

## Client

```text
cd client
npm install
npm run dev:web
```

| Item | Value |
| ---- | ----- |
| Dev server | Vite on **5173** |
| Desktop shell | `npm run dev` (Vite plus Electron) |
| API base | `client/src/config.js` |

In development `API_BASE_URL` is `http://localhost:5000/api`. Production builds use `https://petrolenz-ai.onrender.com/api`. No client `.env` is required for the API URL.

Sign in, then open `http://localhost:5173/dashboard`.

## Where code lives

| Area | Path |
| ---- | ---- |
| Client routes | `client/src/routes/index.jsx` |
| Dashboard path constants | `client/src/lib/dashboardPaths.js` |
| Report client | `client/src/services/processReportService.js` |
| Copilot client | `client/src/api/openRouter.js` |
| Module API routers | `server/src/routes/modules/index.js` |
| Shared QC routes | `server/src/routes/qcRoutes.js` |
| Report controller | `server/src/controllers/qcControllerStub.js` |
| Chat controller | `server/src/controllers/aiController.js` |
