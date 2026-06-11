# Module 4 — Constructability Review

**Full name:** AI Constructability Review (CRI)  
**Route:** `/dashboard/constructability`  
**Status:** UI preview — no backend API yet

---

## What it does

Reviews engineering packages for site practicality — construction access, crane clearance, erection sequence, welding/NDT access, maintenance reach, and brownfield constraints. Helps catch design issues before they become field problems.

---

## Workflow — Upload → Classify → Spatial → Rules → AI → Report

```
Upload package → Classify → Spatial review → Rule engine → AI reasoning → Findings report
```

| Step | What happens |
|------|----------------|
| **1. Upload package** | Multi-file drag-and-drop: layouts, 3D models, vendor GAs, piping isos, structural steel, workpacks. **Files stay in browser — not sent to server.** |
| **2. Classify** | Discipline and document type identification (planned). |
| **3. Spatial review** | Clearances and access space analysis (planned). |
| **4. Rule engine** | Welding, valve, crane, and erection rules (planned). |
| **5. AI reasoning** | Site practicality and construction sequence judgment (planned). |
| **6. Report** | Findings and recommendations with severity tags. **Today: demo data only.** |

### User configuration (before run)

- **Project stage:** FEED, detailed engineering, 3D model review, IDC/pre-IFC, construction planning, fabrication, brownfield, commissioning
- **Document category:** Layout & 3D, Piping, Structural, Construction, Vendor, Civil, E&I
- **Check modules (9 toggles):** Access, crane & lifting, erection sequence, welding & NDT, maintenance, human factors, brownfield, fabrication, temporary works

---

## How it works (technical — current state)

| Layer | Detail |
|-------|--------|
| **Client** | `ConstructabilityDashboard.jsx` → `ConstructabilityWorkspace.jsx` |
| **Config** | `constructabilityConfig.js` — steps, doc groups, `CONSTRUCTABILITY_DEMO_FINDINGS` |
| **Processing** | `runReview()` loops 6 steps with `setTimeout` — **no server API, no AI** |
| **Toast** | "Constructability review complete (UI preview)." |
| **Reports** | `ConstructabilityReports.jsx` — empty placeholder |
| **Server** | No dedicated routes. Constructability mentioned only inside QA/QC and Cross-Doc AI prompts. |

### Planned backend (not built yet)

When wired, likely pattern:
- `workflow=constructability` in `process-report/stream`
- Dedicated master prompt in `openaiService.js`
- Findings parser (similar to `crossDocReportParser.js`)
- Report history endpoint

---

## Routes

| Path | Purpose |
|------|---------|
| `/dashboard/constructability/dashboard` | Upload & review workspace |
| `/dashboard/constructability/reports` | Stored reviews (empty placeholder) |

---

## How to get output

| Output | Where | Status |
|--------|-------|--------|
| Findings modal | Opens after simulated run | Demo data |
| Severity cards | Critical / High / Medium / Low badges | Demo data |
| Re-open findings | "View last findings preview" button | Demo data |
| Reports page | Stored review list | Empty — "backend storage not connected" |
| PDF export | — | Not available |

Each demo finding includes: **severity**, **category**, **location**, **title**, **detail**.

---

## How to find issues

| Source | What to look for | Status |
|--------|------------------|--------|
| **Findings panel** | Critical / High / Medium / Low severity | Demo only |
| **Category** | Access, crane, welding, maintenance, brownfield | Demo only |
| **Location** | Site/plot area reference | Demo only |
| **Check module scope** | Which review areas you enabled before run | UI works |

> **Note:** Findings come from `CONSTRUCTABILITY_DEMO_FINDINGS` static config. Real AI-generated findings require backend integration.

---

## Key files

| File | Role |
|------|------|
| `client/src/pages/dashboard/ConstructabilityWorkspace.jsx` | Main workspace (~520 lines) |
| `client/src/pages/dashboard/ConstructabilityReports.jsx` | Reports placeholder |
| `client/src/config/constructabilityConfig.js` | Steps, modules, demo data |
| `client/src/components/Dashboard/ConstructabilitySidebar.jsx` | Module sidebar |
