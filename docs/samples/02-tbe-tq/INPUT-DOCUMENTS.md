# Module 02 — TBE & TQ — Sample Input Documents

Demo bid package for **Technical Bid Evaluation & Technical Query**. Same **BC7-GCDU** compressor procurement storyline as Module 01 §27.

**Status:** Complete · **All modules tracker:** [../SAMPLE-INPUT-INDEX.md](../SAMPLE-INPUT-INDEX.md)

---

## Files

| File | Role |
|------|------|
| [BC7-GCDU-MR-COMP-0001-Compressor-Package-MR-Rev-A.md](./BC7-GCDU-MR-COMP-0001-Compressor-Package-MR-Rev-A.md) | **Main / golden** — Material requisition |
| [BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md](./BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md) | **Support document** — Project process specification |
| [BC7-GCDU-VND-A-COMP-Proposal-Rev-0.md](./BC7-GCDU-VND-A-COMP-Proposal-Rev-0.md) | Vendor A — ABC Turbomachinery proposal |
| [BC7-GCDU-VND-B-COMP-Proposal-Rev-0.md](./BC7-GCDU-VND-B-COMP-Proposal-Rev-0.md) | Vendor B — Delta Compression proposal |
| [BC7-GCDU-VND-A-COMP-Datasheet-CT7100.md](./BC7-GCDU-VND-A-COMP-Datasheet-CT7100.md) | Vendor A datasheet |
| [BC7-GCDU-VND-A-COMP-Deviation-List.md](./BC7-GCDU-VND-A-COMP-Deviation-List.md) | Vendor A deviations |
| [BC7-GCDU-VND-A-COMP-Commercial-Terms.md](./BC7-GCDU-VND-A-COMP-Commercial-Terms.md) | Vendor A commercial — CQ source |

## Demo project

| Field | Value |
|-------|-------|
| **Project** | BC7-GCDU — Block 7 Gas Compression & Dehydration Upgrade |
| **Client** | Gulf Coast Energy Partners (GCEP) |
| **EPC** | Petrokens Engineering FZE |
| **Package** | CT-7100 Export Compressor (API 614) |
| **Vendors** | ABC Turbomachinery (A) · Delta Compression Systems (B) |

---

## Upload in Petrolenz

1. Login → **TBE & TQ** (`/dashboard/tbe-tq`)
2. Upload **all files** in this folder (MR + support spec + both vendor packages)
3. Run evaluation → review 7-tab report → export Excel/PDF

Recommended upload order: MR → support spec → Vendor A set → Vendor B proposal.

---

## Built-in gaps (for demo TQs / deviations)

| Gap | MR vs Vendor A | Expected output |
|-----|----------------|-----------------|
| Driver rated power 18 MW vs 16.5 MW | Partial | TQ on power / API 614 |
| NACE MR0175 vs “sour service suitable” | Partial | TQ on material certs |
| Discharge 95 barg vs 80 barg | Not Compliant | TQ + critical deviation |
| Spare rotor — required vs optional | Not Compliant | TQ + deviation log |
| Performance guarantee ±2% vs ±3% | Partial | TQ + risk |
| Delivery 52 vs 64 weeks | Commercial | CQ |
| Warranty 24 vs 18 months | Commercial | CQ |

Vendor B provides alternate gaps (capacity 182k, 17.2 MW, 58 weeks) for ranking comparison.

---

*Synthetic demo data — not for construction or client submission.*
