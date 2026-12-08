# Petrolenz AI — Module Documentation

**Short summary (all 8 in one file):** [all-modules-summary.md](./all-modules-summary.md)

**PDF documentation (single combined pack):** [Petrolenz-AI-All-8-Modules.pdf](./pdf/Petrolenz-AI-All-8-Modules.pdf)  
**PDF documentation (per module):** [pdf/](./pdf/)

This folder contains workflow documentation for all **8 Petrolenz AI dashboard modules**. Each document follows the same structure:

| Section | Purpose |
|---------|---------|
| **Title** | Module name and short description |
| **Description** | What the module does |
| **Problem** | Business pain points it solves |
| **Solution** | How Petrolenz AI addresses the problem |
| **Workflow** | End-to-end step chain (arrow format) |
| **Input & Output** | What goes in and what comes out |
| **Benefits** | Value to engineering, procurement, and project teams |

**Input documents (what to upload):** [inputs.md](./inputs.md)

---

## Module index

| # | Module | Markdown | PDF | Demo input | Route | Status |
|---|--------|----------|-----|------------|-------|--------|
| 1 | **QA / QC** | [01-qa-qc.md](./01-qa-qc.md) | [01-qa-qc.pdf](./pdf/01-qa-qc.pdf) | [01-qa-qc](../samples/01-qa-qc/) **done** | `/dashboard/qa-qc` | Production |
| 2 | **TBE & TQ** | [02-tbe-tq.md](./02-tbe-tq.md) | [02-tbe-tq.pdf](./pdf/02-tbe-tq.pdf) | [02-tbe-tq](../samples/02-tbe-tq/) **done** | `/dashboard/tbe-tq` | Production |
| 3 | **Cross-Document Intelligence** | [03-cross-doc.md](./03-cross-doc.md) | [03-cross-doc.pdf](./pdf/03-cross-doc.pdf) | [03-cross-doc](../samples/03-cross-doc/) todo | `/dashboard/cross-doc` | Production |
| 4 | **Constructability Review** | [04-constructability.md](./04-constructability.md) | [04-constructability.pdf](./pdf/04-constructability.pdf) | [04-constructability](../samples/04-constructability/) todo | `/dashboard/constructability` | Production |
| 5 | **Revision Impact Analyzer** | [05-revision-impact.md](./05-revision-impact.md) | [05-revision-impact.pdf](./pdf/05-revision-impact.pdf) | [05-revision-impact](../samples/05-revision-impact/) todo | `/dashboard/revision-impact` | Production |
| 6 | **ECI** | [06-eci.md](./06-eci.md) | [06-eci.pdf](./pdf/06-eci.pdf) | [06-eci](../samples/06-eci/) todo | `/dashboard/eci` | Production |
| 7 | **PCI** | [07-pci.md](./07-pci.md) | [07-pci.pdf](./pdf/07-pci.pdf) | [07-pci](../samples/07-pci/) todo | `/dashboard/pci` | Production |
| 8 | **PRI** | [08-pri.md](./08-pri.md) | [08-pri.pdf](./pdf/08-pri.pdf) | [08-pri](../samples/08-pri/) todo | `/dashboard/pri` | Production |

**Sample input master tracker:** [docs/samples/SAMPLE-INPUT-INDEX.md](../samples/SAMPLE-INPUT-INDEX.md)

---

## Workflow patterns

### Pattern A — Upload → AI Report (Modules 1–3)

```
User Login → Upload Document(s) → Content Extraction → AI Processing
  → Report Generation → Review → Store → Export PDF
```

Used by: **QA/QC**, **TBE & TQ**, **Cross-Document Intelligence**

### Pattern B — Upload → AI Review (Modules 4–5)

```
User Login → Configure Scope → Upload Package → AI Processing
  → Findings / Impact Report → Review → Store → Export PDF
```

Used by: **Constructability Review**, **Revision Impact Analyzer**

### Pattern C — Configure → Chat → Save (Modules 6–8)

```
User Login → Open Workspace → Configure Mode → Attach Data (Optional)
  → AI Chat → Structured Response → Auto-Save Session
```

Used by: **ECI**, **PCI**, **PRI**

---

## Quick workflow reference

| Module | Workflow (summary) |
|--------|-------------------|
| **QA/QC** | Login → Select Discipline → Upload → Extract → QA Engine → ~4K Rules → AI → Report → Store → PDF |
| **TBE & TQ** | Login → Upload Bid Package → Extract → Requirement Mapping → TBE Compare → TQ/CQ → Recommendation → Store → PDF/Excel |
| **Cross-Doc** | Login → Upload Package (2+ docs) → Extract → Entity Graph → Validate → AI Report → Dashboard → Store → PDF |
| **Constructability** | Login → Configure Checks → Upload Package → Classify → Spatial → Rules → AI → Findings → Store → PDF |
| **Revision Impact** | Login → Upload Baseline + Updated → Extract → Detect Changes → Propagate → Impact Map → Report → Store → PDF |
| **ECI** | Login → Workspace → Set Discipline/Mode → Attach (Optional) → AI Chat → Save Session |
| **PCI** | Login → Workspace → Set Area/Mode → Attach Data (Optional) → AI Analysis → Save Session |
| **PRI** | Login → Workspace → Set Domain/Mode → Attach Data (Optional) → AI Risk Analysis → Save Session |
