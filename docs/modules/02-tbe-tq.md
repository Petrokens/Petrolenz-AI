# Module 2 — TBE & TQ

**Full name:** Technical Bid Evaluation & Technical Query  
**Route:** `/dashboard/tbe-tq`  
**Status:** Production  
**Legacy aliases:** TGI-TBR, TGR-TBR

---

## What it does

Evaluates vendor bid packages against Material Requisition (MR) requirements. Produces compliance matrices, deviation logs, Technical Queries (TQ), Commercial Queries (CQ), and a final vendor recommendation — all in one run.

---

## Workflow — Upload → Extract → Compare → TQ/CQ → Recommendation

```
Bid package upload → Validate → Text extraction → Requirement mapping → TBE comparison
  → Deviation log → TQ list → TQ reply → Commercial queries → Final recommendation
```

| Step | What happens |
|------|----------------|
| **1. Bid package upload** | Drop folder/files: MR, vendor proposals, datasheets, specs, P&IDs, GA, AVL, commercial terms. Up to **50 files** (15 main + 35 support). |
| **2. Client validation** | `tbeUploadValidation.js` peeks PDF text — blocks run if no engineering/bid content detected. |
| **3. Data extraction** | PDF, Word, Excel parsed; OCR for scans (`tbe_fast` mode). Text budget ~140k chars total. |
| **4. Requirement mapping** | Golden requirement list built from MR and specs. |
| **5. TBE comparison** | Match / Partial / Not Compliant matrix per requirement per vendor. |
| **6. Deviation identification** | Gaps, impact, and criticality logged. |
| **7. TQ list** | Technical queries raised for compliance gaps. |
| **8. TQ reply** | Reply status if vendor responses are in the package. |
| **9. Commercial queries** | CQ list for procurement team. |
| **10. Final recommendation** | Vendor ranking and procurement go/no-go. |

Progress UI tracks phases by matching streaming log messages (`TbeTqRunner.jsx`).

### Expected package contents

Material Requisition (MR), Vendor Proposal, Equipment Datasheet, Project Specs, P&ID, GA, AVL, Commercial Terms, Deviation List — auto-grouped in upload panel.

---

## How it works (technical)

| Layer | Detail |
|-------|--------|
| **Client** | `TbeTqDashboard.jsx` → `TbeTqRunner.jsx` |
| **API** | `POST /api/qc/process-report/stream` with `workflow=tbe_tq` |
| **Upload** | `partitionPackageUpload.js` — PDFs/larger files prioritized as main |
| **AI** | `TBE_TQ_MASTER_PROMPT` — single-pass unified TBE + TQ + CQ + deviations |
| **Structured JSON** | Parsed into `report_structured`: cover, comparison, TQ list, TQ reply, CQ, deviations, recommendation |
| **Editable UI** | `TbeTqReportModal` — 7 tabs, save via PATCH |

### API endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/qc/process-report/stream` | Primary TBE/TQ run (SSE) |
| GET | `/api/qc/process-report/:id` | Fetch full report |
| PATCH | `/api/qc/process-report/:id` | Save edited structured tables |
| GET | `/api/qc/process-report/:id/download` | PDF print |
| GET | `/api/qc/tbe-reports` | TBE/TQ history list |
| DELETE | `/api/qc/process-report/:id` | Delete report |

---

## Routes

| Path | Purpose |
|------|---------|
| `/dashboard/tbe-tq/dashboard` | Upload & run evaluation |
| `/dashboard/tbe-tq/reports` | Stored TBE/TQ reports |

---

## How to get output

| Output | Where |
|--------|-------|
| Structured report modal | `TbeTqReportModal` — 7 editable tabs |
| Excel export | Per-table via `exportTbeTableExcel.js` |
| Save edits | PATCH with updated `report_structured` |
| PDF print | Download endpoint |
| Stored reports | `/dashboard/tbe-tq/reports` |
| Live progress | Right-rail log panel during generation |

### Report tabs

1. Cover Sheet  
2. TBE Comparison  
3. TQ List  
4. TQ Reply  
5. Commercial Queries  
6. Deviations  
7. Final Recommendation  

---

## How to find issues

There is no separate "Issues" module — gaps surface inside the report:

| Issue type | Where | Meaning |
|------------|-------|---------|
| **Compliance gaps** | TBE Comparison | Partial / Not Compliant / Not Stated vs MR/specs |
| **Technical Queries** | TQ List tab | Auto-generated questions for vendor gaps |
| **TQ replies** | TQ Reply tab | Vendor response status or "pending" |
| **Commercial queries** | CQ tab | Delivery, warranty, LD, payment gaps |
| **Deviations / risks** | Deviations tab | Requirement vs vendor deviation, impact, mitigation |
| **Final verdict** | Recommendation tab | Approve / Approve with Queries / Reject / Hold |

---

## Key files

| File | Role |
|------|------|
| `client/src/pages/dashboard/TbeTqRunner.jsx` | Upload & run UI |
| `client/src/components/TbeTq/TbeTqReportModal.jsx` | Structured report viewer |
| `client/src/config/tbeRequiredDocuments.js` | Required doc list + limits |
| `client/src/utils/tbeReportStructured.js` | Structured report parsing |
| `server/src/utils/tbeReportStructured.js` | Server-side JSON parse |
| `server/src/services/openaiService.js` | TBE/TQ AI prompts |
