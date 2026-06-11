# Module 5 — Revision Impact Analyzer

**Full name:** Revision Impact Analyzer (RII)  
**Route:** `/dashboard/revision-impact`  
**Status:** UI preview — no backend API yet

---

## What it does

Compares baseline vs updated engineering revisions and traces the impact across disciplines — which deliverables need updating, who owns the action, and what priority applies.

---

## Workflow — Upload → Extract → Detect → Propagate → Map → Report

```
Upload baseline + updated → Extract data → Detect changes → Propagate impact
  → Discipline map → Impact report
```

| Step | What happens |
|------|----------------|
| **1. Upload revisions** | Two single-file zones: **baseline** (previous issue) and **updated** (new issue). **Files stay in browser — not sent to server.** |
| **2. Extract data** | Tags, symbols, attributes pulled from both sets (planned). |
| **3. Detect changes** | Geometry, spec, and tag deltas identified (planned). |
| **4. Propagate impact** | Engineering knowledge graph traces downstream effects (planned). |
| **5. Discipline map** | Cross-discipline deliverable impacts mapped (planned). |
| **6. Impact report** | Actions, priority, and owners listed. **Today: demo data only.** |

### User configuration (before run)

- **Comparison mode:** Rev 0 vs Rev 1, IFC vs AFC, vendor Rev A vs B, design vs as-built
- **Project stage:** FEED, detailed engineering, procurement, construction, as-built
- **Impact disciplines (9 toggles):** Process, piping, structural, electrical, instrumentation, civil, HVAC, procurement, construction

---

## How it works (technical — current state)

| Layer | Detail |
|-------|--------|
| **Client** | `RevisionImpactDashboard.jsx` → `RevisionImpactWorkspace.jsx` |
| **Config** | `revisionImpactConfig.js` — steps, modes, `REVISION_IMPACT_DEMO_CHANGES`, `DEMO_DELIVERABLES` |
| **Processing** | `runAnalysis()` loops 6 steps with `setTimeout` — **no server API, no diffing** |
| **Reports** | `RevisionImpactReports.jsx` — empty placeholder |
| **Server** | No dedicated routes. Cross-Doc Section 8 covers revision propagation separately. |

### Planned backend (not built yet)

When wired, likely pattern:
- `workflow=revision_impact` in `process-report/stream`
- Baseline vs updated package comparison in extraction layer
- Structured delta + deliverable impact tables
- Report history endpoint

---

## Routes

| Path | Purpose |
|------|---------|
| `/dashboard/revision-impact/dashboard` | Compare & analyze workspace |
| `/dashboard/revision-impact/reports` | Stored analyses (empty placeholder) |

---

## How to get output

| Output | Where | Status |
|--------|-------|--------|
| Impact report modal | Opens after simulated run | Demo data |
| **What changed** list | Type, severity, from → to per delta | Demo data |
| **Affected deliverables table** | Discipline, deliverable, action, priority, owner | Demo data |
| Re-open report | "View last impact report" button | Demo data |
| Reports page | Stored comparisons | Empty — "backend storage not connected" |
| PDF export | — | Not available |

---

## How to find issues

| Source | What to look for | Status |
|--------|------------------|--------|
| **Change items** | Critical / major / medium severity per delta | Demo only |
| **From → To values** | Attribute deltas (e.g. line size 10" → 12") | Demo only |
| **Deliverable impact table** | Drawings, BOMs, stress calcs needing update | Demo only |
| **Priority column** | Critical / high items needing immediate action | Demo only |
| **Owner column** | Assigned discipline lead | Demo only |
| **Comparison mode** | Context for revision type being reviewed | UI works |

> **Note:** Changes and deliverables come from static demo config. Real diffing requires backend integration.

---

## Key files

| File | Role |
|------|------|
| `client/src/pages/dashboard/RevisionImpactWorkspace.jsx` | Main workspace (~493 lines) |
| `client/src/pages/dashboard/RevisionImpactReports.jsx` | Reports placeholder |
| `client/src/config/revisionImpactConfig.js` | Steps, modes, demo data |
| `client/src/components/Dashboard/RevisionImpactSidebar.jsx` | Module sidebar |
