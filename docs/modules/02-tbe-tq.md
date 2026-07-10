# TBE & TQ — Technical Bid Evaluation & Technical Query

## Description

TBE & TQ automates vendor bid package evaluation for EPC procurement. Users upload a complete bid package (Material Requisition, vendor proposals, datasheets, specs, drawings), and the platform extracts requirements, compares vendor compliance, identifies deviations, generates Technical Queries (TQ) and Commercial Queries (CQ), and produces a final vendor recommendation — all in a single run.

**Route:** `/dashboard/tbe-tq`  
**Status:** Production

---

## Problem

Procurement and technical teams struggle with bid evaluation at scale:

- Vendor packages contain dozens of PDFs across multiple disciplines — manual review is slow
- Requirement traceability from MR to vendor response is error-prone
- Compliance gaps (Partial / Not Compliant) are missed until contract stage
- TQ and CQ letters are drafted manually with inconsistent format
- Deviation logs and vendor ranking lack a single structured output
- Scanned vendor documents cannot be searched without manual OCR

---



## Solution

Petrolenz TBE & TQ delivers end-to-end bid evaluation in one workflow:

- **Package upload** — up to 50 files (MR, proposals, datasheets, specs, P&IDs, GA, AVL, commercial terms)
- **Smart extraction** — fast PDF/Word/Excel parsing with OCR for scanned docs
- **Requirement mapping** — golden requirement list built from MR and project specs
- **AI comparison matrix** — Match / Partial / Not Compliant per requirement per vendor
- **Auto-generated TQ/CQ** — technical and commercial queries for every gap
- **Deviation & risk log** — impact, criticality, and mitigation tracking
- **Editable structured report** — 7 tabs with Excel export and PDF print
- **Stored reports** — full traceability and re-open from Reports page

---



## Workflow

```
User Login → Open TBE & TQ Workspace → Upload Bid Package (MR + Vendor Docs)
  → Client Validation → Content Extraction (OCR for scanned files) → Requirement Mapping
  → TBE Comparison (AI) → Deviation Identification → TQ List Generation
  → TQ Reply Matching → Commercial Query (CQ) Generation → Final Vendor Recommendation
  → Review Structured Report → Edit & Save → Export Excel / PDF → Store with Traceability
```



### Step-by-step


| Step | Action                                                                               |
| ---- | ------------------------------------------------------------------------------------ |
| 1    | User logs in and opens TBE & TQ dashboard                                            |
| 2    | Upload bid package via drag-and-drop, file browse, or folder select (up to 50 files) |
| 3    | Client validates package contains engineering/bid content                            |
| 4    | Files partitioned: 15 main + 35 support for server processing                        |
| 5    | Server extracts text from all documents (fast mode with OCR)                         |
| 6    | AI builds golden requirement list from MR and specs                                  |
| 7    | TBE comparison matrix generated — compliance per vendor per requirement              |
| 8    | Deviations logged with impact and criticality                                        |
| 9    | Technical Queries (TQ) auto-raised for compliance gaps                               |
| 10   | TQ replies matched if vendor responses are in the package                            |
| 11   | Commercial Queries (CQ) generated for procurement team                               |
| 12   | Final vendor recommendation and ranking produced                                     |
| 13   | User reviews 7-tab structured report modal                                           |
| 14   | Edit tables, save changes, export Excel or PDF                                       |
| 15   | Report stored in database — re-open from Reports page                                |


---



## Input & Output



### Input


| Item              | Details                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| **Bid package**   | Up to 50 files — MR, vendor proposals, datasheets, specs, P&IDs, GA, AVL, commercial terms, deviation lists |
| **File formats**  | PDF, DOCX, XLS/XLSX, TXT (80 MB per file)                                                                   |
| **Document type** | Auto-inferred from filenames (e.g. Pump Package, Compressor Package)                                        |
| **User context**  | Authenticated session                                                                                       |




### Output


| Item                      | Details                                                         |
| ------------------------- | --------------------------------------------------------------- |
| **TBE Cover Sheet**       | Project, package, vendor list, evaluation summary               |
| **TBE Comparison Matrix** | Requirement vs vendor — Match / Partial / Not Compliant         |
| **TQ List Report**        | Technical queries with reference, severity, and vendor target   |
| **TQ Reply Report**       | Reply status per TQ (answered / pending / partial)              |
| **Commercial Queries**    | CQ list for delivery, warranty, LD, payment terms               |
| **Deviation & Risk Log**  | Requirement vs vendor deviation, impact, mitigation             |
| **Final Recommendation**  | Vendor ranking — Approve / Approve with Queries / Reject / Hold |
| **Excel export**          | Per-table download for procurement workflows                    |
| **PDF export**            | Full branded report                                             |
| **Stored history**        | All reports searchable from TBE & TQ Reports page               |


---



## Benefits

- **Single-run evaluation** — TBE, TQ, CQ, deviations, and ranking in one click
- **Faster procurement cycles** — days of manual matrix building reduced to minutes
- **No missed gaps** — every Partial / Not Compliant item traced to a TQ or deviation
- **Consistent correspondence** — standardized TQ and CQ format ready for vendor issue
- **Editable output** — procurement team can refine tables before issuing to vendors
- **Excel-ready** — direct export for client and internal tracking spreadsheets
- **Full traceability** — every evaluation stored with user, package, and timestamp
- **Scanned vendor docs** — OCR handles non-searchable vendor PDFs automatically

---



## Sample Project & Demo Input (TBE Package)

Use this **BC7-GCDU compressor bid package** for demos, procurement workflow testing, and TBE engine validation. Aligns with Module 01 Process Design Basis §27 (vendor ABC Turbomachinery).

### Input files


| Role                      | File                                                           | Location                                                                                               |
| ------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Main (MR)**             | `BC7-GCDU-MR-COMP-0001-Compressor-Package-MR-Rev-A.md`         | `[docs/samples/02-tbe-tq/](../samples/02-tbe-tq/BC7-GCDU-MR-COMP-0001-Compressor-Package-MR-Rev-A.md)` |
| **Support document**      | `BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md`         | `[docs/samples/02-tbe-tq/](../samples/02-tbe-tq/BC7-GCDU-SPEC-PROC-001-Project-Process-Spec-Rev-A.md)` |
| **Vendor A package**      | ABC Turbomachinery proposal, datasheet, deviations, commercial | `[docs/samples/02-tbe-tq/](../samples/02-tbe-tq/)`                                                     |
| **Vendor B proposal**     | `BC7-GCDU-VND-B-COMP-Proposal-Rev-0.md`                        | `[docs/samples/02-tbe-tq/](../samples/02-tbe-tq/BC7-GCDU-VND-B-COMP-Proposal-Rev-0.md)`                |
| **Input documents guide** | Upload instructions + built-in TQ/CQ gaps                      | `[docs/samples/02-tbe-tq/INPUT-DOCUMENTS.md](../samples/02-tbe-tq/INPUT-DOCUMENTS.md)`                 |




### Upload in Petrolenz (Module 02)

1. Login → open **TBE & TQ** (`/dashboard/tbe-tq`)
2. Upload all files from `docs/samples/02-tbe-tq/`
3. Run evaluation → review comparison matrix, TQ list, CQ list, vendor ranking → export Excel/PDF



### Expected TBE output


| Output                | Expected content                                                                  |
| --------------------- | --------------------------------------------------------------------------------- |
| **Comparison matrix** | Match / Partial / Not Compliant on MR-C-001 through MR-C-017                      |
| **TQ list**           | Power, NACE, discharge pressure, spare rotor, performance tolerance               |
| **CQ list**           | Delivery 64 vs 52 weeks, warranty 18 vs 24 months, LD terms                       |
| **Recommendation**    | Vendor B preferred on NACE/spare rotor; Vendor A gaps on discharge P and delivery |


