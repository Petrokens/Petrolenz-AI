# Security

## Petrolenz AI — Controls in the Current Platform

| Field | Detail |
| ----- | ------ |
| **Document** | Security — Petrolenz AI |
| **Product** | Petrolenz Product |
| **Version** | 1.0 |
| **Date** | November 2, 2026 |
| **Status** | Describes implemented controls |
| **Classification** | Internal |


## 1. Security model

Petrolenz is a multi-user engineering platform. Project documents and AI reports are confidential to the customer. The controls below are what the code enforces today.

![Petrolenz AI security controls](./Images/Security-Petrolenz-AI.jpg)

| Area | Control |
| ---- | ------- |
| Identity | Email and password; bcrypt hashes; no public self-signup in production |
| Session | Short-lived JWT access token plus httpOnly refresh cookie checked against the database |
| Authorization | Role id on the token; Master role for administration; report lists filtered by owner |
| Transport and browser | CORS allowlist, credentialed cookies, Secure cookies in production |
| Abuse | Rate limits on login, password reset, and demo requests |
| Files | Size cap and blocked executable extensions; processing in memory |
| Secrets | API keys, JWT secrets, and database URLs only in environment variables |
| Data store | PostgreSQL over TLS in production; parameterized queries through `pg` |

```
Client                         API                              Data
──────                         ───                              ────
Password  ──login──────────►  bcrypt compare
                              JWT access (15m)  ──Bearer──────► verifyToken
                              Refresh cookie    ──httpOnly────► users.refresh_token
                              role_id = 1       ──requireRole─► admin routes
                              other roles       ──owner filter► own process_reports
```

---

## 2. Authentication

Implementation: `server/src/controllers/authController.js`, `server/src/utils/generateTokens.js`, `server/src/middleware/verifyToken.js`.

### 2.1 Passwords

| Rule | Detail |
| ---- | ------ |
| Hash | bcrypt, cost factor **10** |
| Strength | At least 8 characters, with uppercase, lowercase, a digit, and a special character |
| Storage | `users.password` only; plaintext is never stored |
| Login response | Always `Invalid email or password.` when the email is unknown or the password is wrong |
| Timing | If the email does not exist, the server still runs `bcrypt.compare` against a fixed dummy hash so the failure path does similar work |

Password rules apply on registration and on reset.

### 2.2 Tokens

| Token | Lifetime | Where it lives | Claims |
| ----- | -------- | -------------- | ------ |
| Access | 15 minutes | JSON body, then client `localStorage` key `accessToken`; sent as `Authorization: Bearer` | `user_id`, `role_id` |
| Refresh | 7 days | `httpOnly` cookie `refreshToken`, and a copy on the user row with `refresh_token_expires` | `user_id` |

Signing secrets are `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`. They are separate values.

`verifyToken` behavior:

| Condition | HTTP status |
| --------- | ----------- |
| Missing bearer token | 401 Access token required |
| Expired access token | 401 Access token expired (client may call refresh) |
| Bad signature or malformed token | 403 Invalid or malformed token |

Refresh (`POST /api/auth/refresh`) accepts the request only when the cookie is present, the same value is stored for that user, and `jwt.verify` succeeds against `REFRESH_TOKEN_SECRET`. Logout clears the cookie and deletes the stored refresh token.

### 2.3 Refresh cookie

`server/src/utils/refreshCookie.js`:

| Setting | Production | Development |
| ------- | ---------- | ----------- |
| `httpOnly` | true | true |
| `secure` | true when `SameSite=None` (the production default) | false unless SameSite is None |
| `sameSite` | `none` (cross-site SPA and API) | `lax` |
| `path` | `/` | `/` |
| `maxAge` | 7 days | 7 days |

`REFRESH_COOKIE_SAME_SITE` may be set to `strict`, `lax`, or `none`. The API sets `trust proxy` to `1` so secure cookies and client IP are correct behind Render.

The access token in `localStorage` is readable by any script running on the page. The refresh token is not. XSS on the frontend would expose the short-lived access token; the refresh cookie is the control that limits session theft from script access.

### 2.4 Registration

`POST /api/auth/register` requires a valid access token and **role id 1** (Master), unless `AUTH_ALLOW_PUBLIC_REGISTER=true`. That flag is for local bootstrap only. Leave it unset in production.

### 2.5 Password reset

| Step | Behavior |
| ---- | -------- |
| Request | `POST /api/auth/forgot-password` |
| Enumeration | Response is always: if an account exists, a reset link has been sent |
| Token | 32 random bytes, hex-encoded, stored on the user, expires in **1 hour** |
| Delivery | Email through nodemailer (Gmail). Link is `{FRONTEND_URL}/reset-password/{token}` |
| Complete | New password must pass the strength rule; reset token fields are cleared |

### 2.6 Rate limits

| Route | Window | Max |
| ----- | ------ | --- |
| `POST /api/auth/login` | 15 minutes | 20 |
| `POST /api/auth/forgot-password` | 1 hour | 10 |
| `POST /api/demo-requests` | 15 minutes | 10 |

Limits use `express-rate-limit` with standard rate-limit headers. The proxy trust setting lets the limiter see the client address on Render.

---

## 3. Authorization

### 3.1 Roles and permissions

Schema: `roles`, `permissions`, `role_permissions` (`server/sql/schema.sql`).

Seeded Master role id is **1**. On startup, `ensurePermissionsData` upserts the permission catalog and assigns every permission to that role.

| Key | Meaning |
| --- | ------- |
| `users.view` / `users.manage` | Directory and account changes |
| `roles.view` / `roles.manage` | Role definitions |
| `permissions.view` / `permissions.manage` | Permission catalog and assignments |
| `system.settings` | Environment and platform configuration |

`requireRole(allowedRoleIds)` returns **403** when `req.user.role_id` is not in the allowed list. It is applied to registration (when public signup is off) and to active-session listing.

### 3.2 Module APIs

Document and chat module routes (`/api/qaqc`, `/api/tbe-tq`, `/api/cdi`, `/api/cri`, `/api/rii`, `/api/eci`, `/api/pci`, `/api/pri`, `/api/ai/chat`, `/api/qc`, `/api/documents`) call `verifyToken` before work. Unauthenticated callers do not run analysis or read stored reports through those routes.

Dashboard stats and history queries use `ownerFilterForRequest`: users whose role is not Master receive only rows where `checked_by_user_id` is their own user id. Master (role id 1) is not restricted by that filter.

### 3.3 Bootstrap admin

Startup can ensure a Master user (`ensureMasterUser`) so the first administrator exists. That password is hashed with bcrypt before insert. Treat the bootstrap credential as a secret and rotate it after first login.

---

## 4. Network and browser

### 4.1 CORS

`FRONTEND_URL` is a comma-separated allowlist. Trailing slashes are ignored. `credentials: true` is set so the refresh cookie can be sent.

| Request | Result |
| ------- | ------ |
| `Origin` in the allowlist | Allowed |
| No `Origin` (non-browser client) | Allowed |
| Empty allowlist and not production | Reflective dev default |
| Empty allowlist in production | CORS origin disabled (`false`) |
| `http://localhost` with a port | Allowed only when `RENDER` is unset |
| Any other origin | Rejected |

Production browsers must use an origin listed in `FRONTEND_URL`, including scheme and host (`https://petrolenz.com` is not the same as `https://www.petrolenz.com`).

### 4.2 Request body

JSON bodies are limited to **10 MB** and must be strict JSON. Invalid JSON returns **400** without running route handlers.

### 4.3 Electron

The desktop shell sets `contextIsolation: true` and loads a preload script. Packaged builds open the local `dist` files. Development opens the Vite URL on localhost.

---

## 5. File upload

`server/src/middleware/upload.js`:

| Control | Value |
| ------- | ----- |
| Storage | Memory only (not written to a public upload directory by Multer) |
| Max size | 80 MB |
| Blocked extensions | `.exe`, `.msi`, `.bat`, `.cmd`, `.com`, `.scr`, `.ps1`, `.vbs`, `.jar`, `.dll`, `.reg` |

Intended document types are PDF, DOCX, TXT, CSV, and Markdown. Extraction runs inside the API process (pdf.js, Tesseract, optional PaddleOCR). Text sent to a model is capped (`TBE_MAX_INPUT_CHARS`, per-file caps) so a single package cannot expand without bound into the provider call.

A static route serves `server/src/reports` at `/reports`. Anything placed in that folder is reachable without the JWT middleware. Generated report downloads should go through authenticated API routes, and that folder should not hold customer packages.

---

## 6. Secrets and configuration

| Secret | Handling |
| ------ | -------- |
| `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET` | Required to sign and verify tokens. Set in the host, not in git |
| `OPENAI_API_KEY`, `GROQ_API_KEY` | Read only on the server. Model calls are made by the API |
| `DATABASE_URL`, `SUPABASE_DATABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_DB_PASSWORD` | Database credentials |
| `EMAIL_USER`, `EMAIL_PASS` | SMTP credentials for reset mail |
| `server/.env` | Local only. Render marks these keys `sync: false` so values are entered in the dashboard |

`render.yaml` does not contain secret values. Health checks report whether Supabase and the database are configured; they do not return keys or connection strings.

Postgres connections use TLS when `PG_SSL=true`, when `NODE_ENV` is production, or when the host is a known cloud provider (Supabase, Render, Neon, AWS, Linode).

---

## 7. Data protection

| Data | Protection |
| ---- | ---------- |
| Passwords | bcrypt |
| Refresh and reset tokens | Random or signed values stored server-side; reset tokens expire in 1 hour; refresh tokens expire in 7 days and are cleared on logout |
| Reports | `process_reports` with `checked_by_user_id`, `created_at`, `updated_at`, and `workflow` |
| Identifiers | `users.user_id` is a UUID (`gen_random_uuid` / pgcrypto) |
| Queries | Repository layer uses parameterized SQL (`$1`, `$2`, …) |

Engineering file text and prompts are sent to the configured model provider (OpenAI, and Groq for report fallback). Provider retention follows that vendor’s terms. Keys never go to the browser as part of the server orchestrator. Demo fallback (`ALLOW_DEMO_REPORTS`) builds a local structured report and does not call a model; TBE/TQ and constructability stay on a live provider unless that fallback is explicitly allowed.

Email addresses are stored in lowercase. Login does not reveal whether an address is registered.

---

## 8. Public endpoints

These routes do not require a bearer token:

| Route | Protection |
| ----- | ---------- |
| `POST /api/auth/login` | Rate limit, generic errors, bcrypt |
| `POST /api/auth/forgot-password` | Rate limit, generic response |
| `POST /api/auth/reset-password` | One-time token and password rules |
| `POST /api/auth/refresh` | httpOnly cookie plus stored token match |
| `POST /api/auth/logout` | Clears cookie; deletes stored refresh token when present |
| `POST /api/demo-requests` | Rate limit |
| `GET /api/health` | Status only |
| `GET /api-docs`, `GET /api-docs.json` | API documentation |
| `GET /reports/...` | Static files if present on disk |

All analysis, user administration, and report history routes require `verifyToken`.

---

## 9. Operational practices

1. Set long, unique `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` per environment.
2. Keep `AUTH_ALLOW_PUBLIC_REGISTER` unset in production.
3. Set `FRONTEND_URL` to the exact browser origins that may call the API.
4. Use the Supabase pooler URL on Render and `PG_SSL=true`.
5. Rotate the Master password after first deployment and restrict who holds role id 1.
6. Store `OPENAI_API_KEY` and `GROQ_API_KEY` only in the server environment.
7. Confirm customer document terms with the LLM provider before production use of confidential packages.
8. Leave demo-report fallback off for contractual TBE and constructability runs.

---

## 10. Review notes

These items are visible in the current code and are listed so a security review can track them. They are not additional controls.

| Item | Current behavior |
| ---- | ---------------- |
| Access token storage | `localStorage` (`accessToken`). Refresh token is httpOnly. |
| Refresh rotation | Refresh issues a new access token. The refresh cookie value is not rotated on each refresh. |
| Role checks | `requireRole` is used on register and active sessions. Several user, role, and permission write routes check the bearer token and do not call `requireRole`. Report ownership filtering applies to list and dashboard queries. |
| Audit table | User attribution is `checked_by_user_id` and `last_login_at`. There is no separate `audit_log` table in `schema.sql`. |
| HTTP security headers | `helmet` is not mounted. Browser protections are CORS plus cookie flags. |
| Postgres TLS verify | Cloud SSL mode uses `rejectUnauthorized: false` so managed certificates from Supabase and Render are accepted. |
| Error payloads | Some 500 responses include `details: error.message`. |
| Swagger | `/api-docs` is served when the dependency loads, including in deployed environments. |
| Static `/reports` | Unauthenticated if files exist on disk. |
