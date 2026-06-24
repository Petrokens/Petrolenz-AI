# Petrolenz AI — Sample Input Documents (All Modules)

Master tracker for demo / test input packages. **Module 01 is complete**; modules 02–08 use the same **BC7-GCDU** synthetic project so cross-module demos stay consistent.

**Reference template:** [`01-qa-qc/`](./01-qa-qc/) — main doc + support doc(s) + `INPUT-DOCUMENTS.md` + optional `generate_*.py`

---

## Status at a glance

| # | Module | Folder | Status | Files to create |
|---|--------|--------|--------|-----------------|
| 1 | QA / QC | [`01-qa-qc/`](./01-qa-qc/) | **Done** | Main (30 pg) + support spec + generator |
| 2 | TBE & TQ | [`02-tbe-tq/`](./02-tbe-tq/) | **Done** | MR + support spec + 2 vendor bids + datasheet + deviations |
| 3 | Cross-Doc | [`03-cross-doc/`](./03-cross-doc/) | **Todo** | P&ID + line list + equip list + instrument index (min 4) |
| 4 | Constructability | [`04-constructability/`](./04-constructability/) | **Todo** | Plot plan + GA + iso excerpt + workpack |
| 5 | Revision Impact | [`05-revision-impact/`](./05-revision-impact/) | **Todo** | Baseline Rev B + updated Rev C package (paired) |
| 6 | ECI | [`06-eci/`](./06-eci/) | **Todo** | Prompt pack + 1–2 attachable excerpts |
| 7 | PCI | [`07-pci/`](./07-pci/) | **Todo** | Schedule extract + progress report + MDR snippet |
| 8 | PRI | [`08-pri/`](./08-pri/) | **Todo** | Risk register + procurement status + schedule excerpt |

---

## Shared demo project (all modules)

| Field | Value |
|-------|-------|
| **Project** | BC7-GCDU — Block 7 Gas Compression & Dehydration Upgrade |
| **Client** | Gulf Coast Energy Partners (GCEP) |
| **EPC** | Petrokens Engineering FZE |
| **Facility** | Block 7 Central Processing Facility, Onshore UAE |
| **Key equipment** | CT-7100 compressor, V-7101 scrubber, DEH-7200 TEG, PSV-7102 |

Reuse tags, doc numbers, and intentional gaps from Module 01 (PSV set pressure, TEG purity, open HAZOP items) so downstream modules surface the same storyline.

---

## Per-module reminder — what to create

### Module 01 — QA / QC (done)

| Role | File | Notes |
|------|------|-------|
| Main | `BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md` | 30 pages |
| Support | `BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md` | TEG 99.7% spec |
| Generator | `generate_sample_document.py` | Regenerates main doc |

→ [01-qa-qc/INPUT-DOCUMENTS.md](./01-qa-qc/INPUT-DOCUMENTS.md)

---

### Module 02 — TBE & TQ (done)

**Upload:** bid package · **Route:** `/dashboard/tbe-tq`

| Role | File | Notes |
|------|------|-------|
| Main | `BC7-GCDU-MR-COMP-0001-Compressor-Package-MR-Rev-A.md` | Golden requirements |
| Support | `BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md` | Same spec family as Module 01 |
| Vendor A | `BC7-GCDU-VND-A-COMP-*` (4 files) | ABC Turbomachinery — primary gaps |
| Vendor B | `BC7-GCDU-VND-B-COMP-Proposal-Rev-0.md` | Delta Compression — ranking compare |

**Built-in gaps:** 18 MW vs 16.5 MW, NACE, 95 vs 80 barg discharge, spare rotor, ±2% vs ±3%, delivery 52 vs 64 weeks.

→ [02-tbe-tq/INPUT-DOCUMENTS.md](./02-tbe-tq/INPUT-DOCUMENTS.md)

---

### Module 03 — Cross-Document Intelligence (todo)

**Upload:** interconnected package (min 2, target 6–10) · **Route:** `/dashboard/cross-doc`

| # | File to create | Role |
|---|----------------|------|
| 1 | `BC7-GCDU-PR-PID-0001-Compression-Train-Rev-B.md` | P&ID — PSV-7102 @ 28 barg |
| 2 | `BC7-GCDU-PR-LL-0001-Line-List-Rev-A.md` | Line sizes / spec class |
| 3 | `BC7-GCDU-PR-EQL-0001-Equipment-List-Rev-B.md` | Tag master |
| 4 | `BC7-GCDU-IC-IDX-0001-Instrument-Index-Rev-A.md` | Tags vs P&ID |
| 5 | `BC7-GCDU-PI-MTO-0001-Piping-MTO-Rev-A.md` | Procurement quantities |
| 6 | `BC7-GCDU-PR-PFD-0001-Overall-Rev-C.md` | Optional — flow continuity |

**Built-in gaps:** PSV-7102 28 vs 25 barg, line 4"-P-7102 size mismatch, missing FT-7101 on line list.

→ [03-cross-doc/INPUT-DOCUMENTS.md](./03-cross-doc/INPUT-DOCUMENTS.md)

---

### Module 04 — Constructability Review (todo)

**Upload:** layouts + GAs + workpack · **Route:** `/dashboard/constructability`

| # | File to create | Role |
|---|----------------|------|
| 1 | `BC7-GCDU-PL-GA-7100-Compressor-Area-Rev-A.md` | Plot / layout |
| 2 | `BC7-GCDU-ME-GA-CT7100-Compressor-Rev-0.md` | Vendor GA — crane reach |
| 3 | `BC7-GCDU-PI-ISO-4-P-7102-Rev-A.md` | Piping iso — welding access |
| 4 | `BC7-GCDU-CN-WP-7100-Erection-Workpack-Rev-0.md` | Construction sequence |

**Built-in gaps:** crane hook height vs CT-7100 lift, valve V-7101 maintenance clearance, brownfield tie-in access.

→ [04-constructability/INPUT-DOCUMENTS.md](./04-constructability/INPUT-DOCUMENTS.md)

---

### Module 05 — Revision Impact Analyzer (todo)

**Upload:** baseline + updated (paired) · **Route:** `/dashboard/revision-impact`

| # | File to create | Role |
|---|----------------|------|
| 1 | `baseline/BC7-GCDU-PR-PID-0001-Rev-B.md` | PSV-7102 @ 25 barg, 4" discharge |
| 2 | `updated/BC7-GCDU-PR-PID-0001-Rev-C.md` | PSV @ 28 barg, 6" discharge, new node |
| 3 | `baseline/BC7-GCDU-PR-LL-0001-Rev-A.md` | Matching baseline lines |
| 4 | `updated/BC7-GCDU-PR-LL-0001-Rev-B.md` | Line size / spec changes |
| 5 | `impact-manifest.md` | Expected downstream actions (MTO, PSV calc, construction) |

→ [05-revision-impact/INPUT-DOCUMENTS.md](./05-revision-impact/INPUT-DOCUMENTS.md)

---

### Module 06 — ECI (todo)

**Upload:** optional attachments in chat · **Route:** `/dashboard/eci`

| # | File to create | Role |
|---|----------------|------|
| 1 | `prompts.md` | 8–10 ready-made prompts (review, decision, troubleshooting, draft) |
| 2 | `BC7-GCDU-attach-PSV-excerpt.md` | Short PSV table for attach-and-review demo |
| 3 | `BC7-GCDU-attach-TEG-spec-excerpt.md` | TEG purity conflict excerpt |

→ [06-eci/INPUT-DOCUMENTS.md](./06-eci/INPUT-DOCUMENTS.md)

---

### Module 07 — PCI (todo)

**Upload:** schedule / progress / cost extracts · **Route:** `/dashboard/pci`

| # | File to create | Role |
|---|----------------|------|
| 1 | `BC7-GCDU-PC-P6-Extract-Rev-0.md` | Activity list, float, critical path |
| 2 | `BC7-GCDU-PC-Monthly-Progress-Report-May-2026.md` | Claimed vs physical progress |
| 3 | `BC7-GCDU-PC-MDR-Status-Rev-0.md` | Engineering deliverable register |
| 4 | `prompts.md` | SPI/CPI, recovery, executive dashboard prompts |

→ [07-pci/INPUT-DOCUMENTS.md](./07-pci/INPUT-DOCUMENTS.md)

---

### Module 08 — PRI (todo)

**Upload:** risk evidence attachments · **Route:** `/dashboard/pri`

| # | File to create | Role |
|---|----------------|------|
| 1 | `BC7-GCDU-RM-Risk-Register-Rev-A.md` | Seed risks (vendor, IDC, HAZOP) |
| 2 | `BC7-GCDU-PR-Procurement-Status-May-2026.md` | Long-lead compressor status |
| 3 | `BC7-GCDU-PC-Schedule-Risk-Extract.md` | Near-critical activities |
| 4 | `prompts.md` | Top-20, cascade, 30/60/90-day warning prompts |

→ [08-pri/INPUT-DOCUMENTS.md](./08-pri/INPUT-DOCUMENTS.md)

---

## Standard folder layout (each module)

```
docs/samples/0N-module-name/
├── INPUT-DOCUMENTS.md     # Upload steps + built-in demo issues
├── generate_*.py          # Optional — regenerates markdown inputs
├── <main-input-files>.md
└── support/               # Optional — extra reference files
```

## Creation checklist (copy when starting a module)

- [ ] Create folder `docs/samples/0N-module-name/` (e.g. `02-tbe-tq`)
- [ ] Write `INPUT-DOCUMENTS.md` (project metadata, upload steps, expected findings)
- [ ] Use BC7-GCDU doc numbering and cross-reference Module 01 tags
- [ ] Embed 3–7 intentional gaps for realistic AI output
- [ ] Add module doc section in `docs/modules/0N-*.md` (Sample Project block)
- [ ] Link folder from `docs/modules/README.md` module index
- [ ] Optional: add `generate_*.py` if document is long or regenerated often

---

*Synthetic demo data only — not for construction or client submission.*
