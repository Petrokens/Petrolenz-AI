# Module 04 — Constructability Review — Sample Input Documents

Construction-focused package for **Constructability Review** (UI preview).

**Status:** Reminder only — input files not yet created.

**Module doc:** [04-constructability.md](../../modules/04-constructability.md) · **Master tracker:** [../SAMPLE-INPUT-INDEX.md](../SAMPLE-INPUT-INDEX.md)

---

## Files to create

| Priority | File | Role |
|----------|------|------|
| 1 | `BC7-GCDU-PL-GA-7100-Compressor-Area-Rev-A.md` | Plot plan / layout — crane pad, access roads |
| 2 | `BC7-GCDU-ME-GA-CT7100-Compressor-Rev-0.md` | Vendor GA — lift weight / envelope |
| 3 | `BC7-GCDU-PI-ISO-4-P-7102-Rev-A.md` | Piping isometric — valve / weld access |
| 4 | `BC7-GCDU-CN-WP-7100-Erection-Workpack-Rev-0.md` | Erection sequence, lift plan summary |

---

## Upload in Petrolenz

1. Login → **Constructability** (`/dashboard/constructability`)
2. **Project stage:** Detailed engineering or IDC/pre-IFC
3. **Check modules:** Crane & lifting, Access, Welding & NDT, Maintenance
4. Upload package → run review → review findings modal

---

## Built-in constructability gaps

| Issue | Location | Check module | Severity |
|-------|----------|--------------|----------|
| Main crane hook height insufficient for CT-7100 module lift | Plot plan vs GA | Crane & lifting | Critical |
| V-7101 manway clearance &lt; 800 mm | Layout GA | Maintenance | High |
| Field weld at 4"-P-7102 tie-in — no NDT access | Iso + workpack | Welding & NDT | High |
| Brownfield road width blocks splitter delivery | Plot plan | Brownfield | Medium |

---

## Regenerate

```bash
# After generator is added:
python docs/samples/04-constructability/generate_constructability_package.py
```
