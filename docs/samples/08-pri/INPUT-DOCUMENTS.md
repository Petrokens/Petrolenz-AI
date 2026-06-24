# Module 08 — PRI — Sample Input Documents

Risk evidence attachments for **Project Risk Intelligence**.

**Status:** Reminder only — input files not yet created.

**Module doc:** [08-pri.md](../../modules/08-pri.md) · **Master tracker:** [../SAMPLE-INPUT-INDEX.md](../SAMPLE-INPUT-INDEX.md)

---

## Files to create

| Priority | File | Role |
|----------|------|------|
| 1 | `BC7-GCDU-RM-Risk-Register-Rev-A.md` | Seed risks with owners |
| 2 | `BC7-GCDU-PR-Procurement-Status-May-2026.md` | Compressor / long-lead status |
| 3 | `BC7-GCDU-PC-Schedule-Risk-Extract.md` | Near-critical path snippet |
| 4 | `prompts.md` | Risk analysis prompts |

---

## Suggested prompts (`prompts.md`)

| Mode | Example prompt |
|------|----------------|
| Health assessment | "Rank BC7-GCDU EPC risk health from attached register and procurement status." |
| Engineering risk | "Top engineering risks linked to open HAZOP and IDC items on BC7-GCDU." |
| Procurement risk | "Assess CT-7100 vendor exposure and mitigation from procurement status." |
| Cascade analysis | "Show cascade if compressor delivery slips 8 weeks." |
| Predictive early warning | "30/60/90-day early warnings not yet in monthly report." |
| Executive dashboard | "Top-20 risks for GCEP steering committee — May 2026." |

---

## Upload in Petrolenz

1. Login → **PRI** (`/dashboard/pri`)
2. **Risk domain:** Full project profile (or per prompt)
3. Attach register + status files → send prompt → review Top-20 + cascade

---

## Built-in risk storyline (aligns with Module 01)

| Risk | Trigger | Cascade |
|------|---------|---------|
| Compressor delivery slip | Vendor proposal / PO delay | MC date, commissioning, revenue |
| PSV / relief inconsistency | Design basis vs P&ID | HAZOP reopen, IFC gate |
| TEG spec deviation | 99.5% vs 99.7% | Performance guarantee, client acceptance |
| Open IDC before IFR | §28 interface matrix | Piping / mechanical rework |
