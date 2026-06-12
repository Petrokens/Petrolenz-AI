# Constructability Review — AI Site Buildability Analysis

## Description

Constructability Review (CRI) evaluates engineering packages for site practicality — construction access, crane and lifting clearance, erection sequence, welding and NDT access, maintenance reach, human factors, brownfield constraints, and temporary works. It helps engineering teams catch design issues that are buildable on paper but impractical or unsafe on site.

**Route:** `/dashboard/constructability`  
**Status:** UI preview — backend integration planned

---

## Problem

Constructability issues are among the most expensive to fix once construction starts:

- Design layouts lack adequate access for cranes, rigging, and maintenance
- Welding and NDT positions are unreachable after adjacent equipment is installed
- Erection sequences are not validated against actual site constraints
- Brownfield tie-ins create unforeseen spatial conflicts
- Constructability reviews rely on senior field experience — inconsistent and late in the cycle
- 3D models and layout drawings are reviewed manually with no structured findings register

---

## Solution

Petrolenz Constructability Review provides a structured, AI-assisted buildability workflow:

- **Multi-file package upload** — layouts, 3D models, vendor GAs, piping isos, structural steel, workpacks
- **Configurable check modules** — access, crane, erection, welding, maintenance, brownfield, and more
- **Project stage context** — FEED, detailed engineering, 3D review, IDC, construction planning
- **Spatial and rule-based analysis** — clearances, lifting paths, welding access rules
- **AI reasoning** — site practicality and construction sequence judgment
- **Findings register** — severity-tagged issues with location and recommended action
- **Stored reviews** — traceable history and PDF export (planned)

---

## Workflow

```
User Login → Open Constructability Workspace → Select Project Stage & Check Modules
  → Upload Engineering Package (layouts, models, drawings) → Document Classification
  → Spatial Review (clearances & access) → Rule Engine (welding, crane, erection rules)
  → AI Reasoning (site practicality & sequence) → Findings Report Generation
  → Review Findings by Severity → Store with Traceability → Export PDF
```

### Step-by-step

| Step | Action |
|------|--------|
| 1 | User logs in and opens Constructability dashboard |
| 2 | Select project stage (FEED, detailed engineering, 3D review, brownfield, etc.) |
| 3 | Enter project / job reference |
| 4 | Select document category and enable check modules (access, crane, welding, etc.) |
| 5 | Upload engineering package — layouts, models, vendor GAs, isos, structural drawings |
| 6 | Click **Run constructability review** |
| 7 | Documents classified by discipline and type |
| 8 | Spatial review — clearances, access paths, lifting zones |
| 9 | Rule engine — welding access, valve reach, crane coverage, erection sequence |
| 10 | AI reasoning — site practicality, brownfield constraints, construction sequence |
| 11 | Findings report generated with severity tags |
| 12 | User reviews findings modal — Critical / High / Medium / Low |
| 13 | Report stored with traceability (planned) |
| 14 | Export PDF (planned) |

> **Current status:** Steps 6–11 run as a UI preview with simulated processing and demo findings. Backend AI integration is planned.

---

## Input & Output

### Input

| Item | Details |
|------|---------|
| **Engineering package** | Layouts, 3D models, vendor GAs, piping isometrics, structural steel, construction workpacks |
| **Project stage** | FEED, detailed engineering, 3D model review, IDC/pre-IFC, construction planning, fabrication, brownfield, commissioning |
| **Document category** | Layout & 3D, Piping, Structural, Construction, Vendor, Civil, E&I |
| **Check modules** | Access, crane & lifting, erection sequence, welding & NDT, maintenance, human factors, brownfield, fabrication, temporary works |
| **Project reference** | Job number / project name (free text) |
| **User context** | Authenticated session |

### Output

| Item | Details |
|------|---------|
| **Findings register** | Severity-tagged list — Critical / High / Medium / Low |
| **Finding detail** | Category, location, title, narrative description |
| **Check module coverage** | Which review areas were evaluated |
| **Recommendations** | Suggested design or layout changes |
| **Stored reviews** | History of past constructability runs (planned) |
| **PDF export** | Branded findings report (planned) |

---

## Benefits

- **Fewer field changes** — design issues caught before IFC and fabrication release
- **Safer construction** — crane, access, and lifting constraints validated early
- **Lower rework cost** — welding and maintenance access verified before steel is erected
- **Structured review** — consistent check modules replace ad-hoc senior engineer walkthroughs
- **Brownfield awareness** — tie-in and spatial constraints flagged for revamp projects
- **Traceable findings** — every review linked to project, package, and reviewer
- **Faster IDC** — constructability findings feed directly into interdisciplinary close-out
- **Maintenance planning** — access paths validated for operations and turnaround
