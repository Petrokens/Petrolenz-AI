# Module 05 — Revision Impact Analyzer — Sample Input Documents

Paired baseline vs updated revisions for **Revision Impact Analyzer** (UI preview).

**Status:** Reminder only — input files not yet created.

**Module doc:** [05-revision-impact.md](../../modules/05-revision-impact.md) · **Master tracker:** [../SAMPLE-INPUT-INDEX.md](../SAMPLE-INPUT-INDEX.md)

---

## Files to create

| Priority | File | Role |
|----------|------|------|
| 1 | `baseline/BC7-GCDU-PR-PID-0001-Rev-B.md` | PSV-7102 @ 25 barg, 4" discharge |
| 2 | `updated/BC7-GCDU-PR-PID-0001-Rev-C.md` | PSV @ 28 barg, 6" discharge, new bleed |
| 3 | `baseline/BC7-GCDU-PR-LL-0001-Rev-A.md` | 4"-P-7102, spec 1SA0S11 |
| 4 | `updated/BC7-GCDU-PR-LL-0001-Rev-B.md` | 6"-P-7102, spec 1SA0S16 |
| 5 | `impact-manifest.md` | Expected deliverable impacts (authoring aid) |

Optional: paired equipment list Rev B → Rev C.

---

## Upload in Petrolenz

1. Login → **Revision Impact** (`/dashboard/revision-impact`)
2. **Comparison mode:** Rev B vs Rev C (IFR → IFA)
3. **Baseline:** upload `baseline/` folder files
4. **Updated:** upload `updated/` folder files
5. Run analysis → review change list + affected deliverables

---

## Expected impact storyline

| Change | From | To | Downstream actions |
|--------|------|-----|-------------------|
| PSV-7102 set pressure | 25 barg | 28 barg | PSV calc, relief study, procurement |
| Discharge line size | 4" | 6" | Line list, iso, MTO, stress calc |
| Piping spec class | 1SA0S11 | 1SA0S16 | Material requisition, welding procedure |
| New bleed valve | — | XV-7103 | I&C index, cause & effect |

---

## Regenerate

```bash
# After generator is added:
python docs/samples/05-revision-impact/generate_revision_impact_package.py
```
