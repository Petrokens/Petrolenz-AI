# Module 03 — Cross-Document Intelligence — Sample Input Documents

Interconnected EPC package for **Cross-Document Intelligence**. Aligns with Module 01 PSV / line / tag issues.

**Status:** Reminder only — input files not yet created.

**Module doc:** [03-cross-doc.md](../../modules/03-cross-doc.md) · **Master tracker:** [../SAMPLE-INPUT-INDEX.md](../SAMPLE-INPUT-INDEX.md)

---

## Files to create (minimum 4, target 6)

| Priority | File | Role |
|----------|------|------|
| 1 | `BC7-GCDU-PR-PID-0001-Compression-Train-Rev-B.md` | P&ID — PSV-7102 set 28 barg |
| 2 | `BC7-GCDU-PR-LL-0001-Line-List-Rev-A.md` | Line 4"-P-7102 vs 6" on P&ID |
| 3 | `BC7-GCDU-PR-EQL-0001-Equipment-List-Rev-B.md` | CT-7100, V-7101, DEH-7200 |
| 4 | `BC7-GCDU-IC-IDX-0001-Instrument-Index-Rev-A.md` | FT-7101, PT-7102, PSV-7102 |
| 5 | `BC7-GCDU-PI-MTO-0001-Piping-MTO-Rev-A.md` | Line quantities / spec |
| 6 | `BC7-GCDU-PR-PFD-0001-Overall-Rev-C.md` | Optional flow sheet |

---

## Upload in Petrolenz

1. Login → **Cross-Document Intelligence** (`/dashboard/cross-doc`)
2. Upload 4+ interconnected files
3. **Run cross-document intelligence** → review dashboard → export PDF

---

## Built-in coordination gaps

| Issue | Doc A | Doc B | Severity |
|-------|-------|-------|----------|
| PSV-7102 set pressure | P&ID 28 barg | Design basis §13.1 → 25 barg | Major |
| Line 4"-P-7102 size | Line list 4" | P&ID 6" | Major |
| FT-7101 missing | P&ID shown | Instrument index absent | Minor |
| CT-7100 design P | Equip list 95 barg | Line list 78 barg class | Major |

---

## Regenerate

```bash
# After generator is added:
python docs/samples/03-cross-doc/generate_cross_doc_package.py
```
