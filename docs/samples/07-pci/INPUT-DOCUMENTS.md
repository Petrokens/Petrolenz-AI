# Module 07 — PCI — Sample Input Documents

Schedule and controls extracts for **Project Controls Intelligence**.

**Status:** Reminder only — input files not yet created.

**Module doc:** [07-pci.md](../../modules/07-pci.md) · **Master tracker:** [../SAMPLE-INPUT-INDEX.md](../SAMPLE-INPUT-INDEX.md)

---

## Files to create

| Priority | File | Role |
|----------|------|------|
| 1 | `BC7-GCDU-PC-P6-Extract-Rev-0.md` | Activities, durations, float, critical path |
| 2 | `BC7-GCDU-PC-Monthly-Progress-Report-May-2026.md` | Physical vs claimed progress |
| 3 | `BC7-GCDU-PC-MDR-Status-Rev-0.md` | IFR/IFA deliverable status |
| 4 | `prompts.md` | Controls analysis prompts |

---

## Suggested prompts (`prompts.md`)

| Mode | Example prompt |
|------|----------------|
| Status assessment | "Assess overall BC7-GCDU schedule health from attached P6 extract." |
| Critical path | "Which near-critical activities threaten compressor mechanical completion?" |
| Progress validation | "Challenge May 2026 progress report — claimed vs earned vs physical." |
| Earned value | "Estimate SPI/CPI trend if procurement slips 6 weeks on CT-7100." |
| Recovery | "Propose recovery plan if P&ID Rev C slips 4 weeks." |
| Executive dashboard | "One-page executive summary for GCEP monthly review." |

---

## Upload in Petrolenz

1. Login → **PCI** (`/dashboard/pci`)
2. **EPC area:** Planning & schedule (or Full lifecycle)
3. Attach relevant extract → send prompt → review KPI output

---

## Built-in controls gaps (for demo)

| Signal | Source | Expected PCI insight |
|--------|--------|----------------------|
| CT-7100 PO at risk | MDR + procurement note | Critical path threat |
| P&ID Rev C not issued | MDR open item | Engineering float erosion |
| Progress overstated on piping | Progress report vs physical | Progress validation flag |
| Low float on commissioning | P6 extract | Recovery recommendation |
