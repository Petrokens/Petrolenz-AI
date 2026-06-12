# Revision Impact Analyzer — Change Detection & Discipline Impact

## Description

Revision Impact Analyzer (RII) compares baseline and updated engineering revision packages and maps the cascading impact across disciplines. It identifies what changed (tags, sizes, specs, geometry), which downstream deliverables are affected (drawings, MTOs, stress calcs, procurement), and assigns actions with priority and owner — supporting formal change control on EPC projects.

**Route:** `/dashboard/revision-impact`  
**Status:** UI preview — backend integration planned

---

## Problem

Engineering revisions create hidden downstream impact that is hard to track manually:

- A single P&ID change can affect line lists, isometrics, MTOs, procurement, and construction
- Teams do not know which deliverables need updating after a revision is issued
- Change impact is assessed in meetings — slow, incomplete, and poorly documented
- Vendor and IFC vs AFC comparisons lack a structured delta report
- No single view connects a design change to schedule, cost, and procurement consequences
- Revision registers exist but do not show cross-discipline deliverable impact

---

## Solution

Petrolenz Revision Impact Analyzer provides structured revision comparison and impact mapping:

- **Dual upload** — baseline revision package and updated revision package
- **Comparison modes** — Rev 0 vs Rev 1, IFC vs AFC, vendor Rev A vs B, design vs as-built
- **Change detection** — tag, size, spec, and geometry deltas identified automatically
- **Impact propagation** — engineering knowledge graph traces downstream deliverable effects
- **Discipline impact map** — cross-discipline actions with priority and owner
- **Impact report** — structured what-changed list and affected deliverables table
- **Stored analyses** — traceable history and PDF export (planned)

---

## Workflow

```
User Login → Open Revision Impact Workspace → Select Comparison Mode & Project Stage
  → Upload Baseline Revision → Upload Updated Revision → Select Impact Disciplines
  → Data Extraction (tags, symbols, attributes) → Change Detection (geometry, spec, tag deltas)
  → Impact Propagation (engineering knowledge graph) → Discipline Impact Mapping
  → Impact Report Generation → Review Changes & Affected Deliverables
  → Store with Traceability → Export PDF
```

### Step-by-step

| Step | Action |
|------|--------|
| 1 | User logs in and opens Revision Impact dashboard |
| 2 | Select comparison mode (Rev 0 vs Rev 1, IFC vs AFC, vendor Rev A vs B, design vs as-built) |
| 3 | Select project stage and enter project / change reference |
| 4 | Enable impact disciplines (process, piping, structural, electrical, procurement, etc.) |
| 5 | Upload baseline revision file (previous issue) |
| 6 | Upload updated revision file (new issue) |
| 7 | Click **Run revision impact analysis** |
| 8 | Server extracts tags, symbols, and attributes from both packages |
| 9 | Change detection — geometry, spec, and tag deltas identified |
| 10 | Impact propagated through engineering knowledge graph |
| 11 | Cross-discipline deliverable impacts mapped with actions and owners |
| 12 | Impact report generated — what changed + affected deliverables table |
| 13 | User reviews report modal |
| 14 | Report stored with traceability (planned) |
| 15 | Export PDF (planned) |

> **Current status:** Steps 7–12 run as a UI preview with simulated processing and demo data. Backend diffing and AI integration are planned.

---

## Input & Output

### Input

| Item | Details |
|------|---------|
| **Baseline revision** | Previous issue — drawings, datasheets, models (single file or package) |
| **Updated revision** | New issue — same document types at new revision |
| **Comparison mode** | Rev 0 vs Rev 1, IFC vs AFC, vendor Rev A vs B, design vs as-built |
| **Project stage** | FEED, detailed engineering, procurement, construction, as-built |
| **Impact disciplines** | Process, Piping, Structural, Electrical, Instrumentation, Civil, HVAC, Procurement, Construction |
| **Project reference** | Change number / project name (free text) |
| **User context** | Authenticated session |

### Output

| Item | Details |
|------|---------|
| **What changed list** | Type, item, from → to, severity per delta |
| **Affected deliverables table** | Discipline, deliverable, required action, priority, owner |
| **Change severity** | Critical / Major / Medium per changed item |
| **Discipline impact map** | Cross-discipline downstream effects |
| **Action register** | Prioritized close-out items for change control |
| **Stored analyses** | History of past comparisons (planned) |
| **PDF export** | Branded impact report (planned) |

---

## Benefits

- **Complete change visibility** — every delta traced to affected deliverables
- **Faster change control** — impact assessment in minutes, not days of meetings
- **No missed updates** — downstream drawings, MTOs, and calcs flagged automatically
- **Clear ownership** — each action assigned to discipline with priority
- **Procurement protection** — PO and vendor drawing impacts identified before order
- **Construction readiness** — field teams know what changed before mobilization
- **Audit trail** — every comparison stored with baseline, updated revision, and reviewer
- **Vendor revision tracking** — structured comparison of vendor Rev A vs Rev B submissions
