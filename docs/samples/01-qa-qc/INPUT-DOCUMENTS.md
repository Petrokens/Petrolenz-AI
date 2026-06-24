# Module 01 — QA / QC — Sample Input Documents

Demo package for Petrolenz QA/QC (Module 01): upload, video recording, Synthesia B-roll, and AI review testing.

**Status:** Complete · **All modules tracker:** [../SAMPLE-INPUT-INDEX.md](../SAMPLE-INPUT-INDEX.md)

## Files

| File | Pages | Role |
|------|-------|------|
| [BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md](./BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md) | **30** | **Main document** — Process Design Basis |
| [BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md](./BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md) | 2 | **Support document** — Project Process Specification |

## Demo project

| Field | Value |
|-------|-------|
| **Project** | BC7-GCDU — Block 7 Gas Compression & Dehydration Upgrade |
| **Client** | Gulf Coast Energy Partners (GCEP) |
| **EPC** | Petrokens Engineering FZE |
| **Facility** | Block 7 Central Processing Facility, Onshore UAE |
| **Discipline** | Process |
| **Document type** | Process Design Basis |

## How to run in Petrolenz

1. Log in → **QA/QC** hub → **Process** workspace (`/dashboard/qa-qc/process`)
2. **Document type:** `Process Design Basis`
3. **Main upload:** `BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md`
4. **Support upload (optional):** `BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md`
5. Click **Start QA/QC Analysis**

## Built-in QA issues (for demo findings)

The sample main document intentionally contains realistic engineering gaps:

| Issue | Location | Expected finding |
|-------|----------|------------------|
| PSV-7102 set pressure mismatch | §13.1 vs P&ID | Major — cross-doc inconsistency |
| TEG purity 99.5% vs spec 99.7% | §12.1 vs support spec | Major — spec deviation |
| Missing TEG calculation | §25.4 | Major — referenced doc not issued |
| Export design P vs operating P | §9.4 OI-PROC-012 | Minor / Major — open interface |
| Unapproved vendor data | §27 | Minor — IFR status |
| HAZOP actions open | §17 | Minor — completeness |

## Regenerate main document

```bash
python docs/samples/01-qa-qc/generate_sample_document.py
```

---

*Synthetic demo data — not for construction or client submission.*
