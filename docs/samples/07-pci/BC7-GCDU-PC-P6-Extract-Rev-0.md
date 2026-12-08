# Primavera P6 Schedule Extract (Summary)
## Block 7 Gas Compression & Dehydration Upgrade (BC7-GCDU)

| Field | Value |
|-------|-------|
| **Document No.** | BC7-GCDU-PC-P6-0001 |
| **Revision** | 0 |
| **Data date** | 15-May-2026 |
| **Baseline** | BL-01 (IFA freeze) |
| **Client** | Gulf Coast Energy Partners (GCEP) |
| **EPC** | Example EPC Contractor |
| **Purpose** | Attachment for Petrolenz PCI schedule / critical path analysis |

---

## 1. Project milestones

| Milestone | Baseline | Forecast | Variance (days) | Status |
|-----------|----------|----------|-----------------|--------|
| FEED complete | 15-Jan-2026 | 15-Jan-2026 | 0 | Complete |
| Detailed engineering IFR gate | 30-Apr-2026 | 18-May-2026 | −18 | Late |
| CT-7100 PO placement | 01-May-2026 | 12-Jun-2026 | −42 | At risk |
| Mechanical completion (MC) | 15-Dec-2026 | 28-Jan-2027 | −44 | At risk |
| Ready for start-up (RFSU) | 28-Feb-2027 | 20-Mar-2027 | −20 | Watch |

---

## 2. Near-critical / critical activities (excerpt)

| Activity ID | Description | Remaining duration (d) | Total float (d) | % Complete | Critical? |
|-------------|-------------|------------------------|-----------------|------------|-----------|
| ENG-PID-C | P&ID Compression Train Rev C IFR | 12 | 2 | 65% | Near-critical |
| ENG-PSV | PSV study close-out (PSV-7102) | 8 | 3 | 40% | Near-critical |
| PRC-CT7100 | CT-7100 compressor PO + vendor kickoff | 20 | 0 | 15% | **Critical** |
| ENG-TEG-CALC | TEG calc BC7-GCDU-PR-CALC-TEG-0001 | 10 | 5 | 0% | Watch |
| PIP-ISO-7102 | Isometrics package 4"-P-7102 family | 25 | 4 | 20% | Near-critical |
| COM-PRECOM | Pre-commissioning procedure IFR | 15 | 12 | 0% | Non-critical |
| CST-FOUND | Compressor foundation pour | 18 | 0 | 0% | **Critical** (successor to PO) |

---

## 3. Float burn (last 30 days)

| WBS | Float start (d) | Float now (d) | Burn (d) | Driver |
|-----|-----------------|---------------|----------|--------|
| Engineering — Process | 18 | 6 | 12 | IDC / PSV conflict |
| Procurement — Rotating | 25 | 0 | 25 | CT-7100 bid clarification |
| Piping — Detailed | 14 | 4 | 10 | Waiting Rev C P&ID |
| Construction — Civil | 10 | 0 | 10 | Tied to CT-7100 delivery logic |

---

## 4. Built-in controls signals (for PCI)

1. **Critical path through CT-7100 PO** — zero float; 42-day slip vs baseline PO date.
2. **P&ID Rev C** — only 2 days float; threatens iso IFR and construction start.
3. **PSV-7102 open HAZOP** — soft constraint not modeled as hard logic but delays IFC quality gate.
4. **Commissioning float thin** — MC slip cascades into RFSU.

---

## 5. Suggested PCI prompt (attach this file)

```
Assess BC7-GCDU schedule health from the attached P6 extract. Identify critical and near-critical threats to compressor mechanical completion, quantify float burn, and propose a recovery plan with owners and decision dates.
```

| Option | Select |
|--------|--------|
| EPC area | Planning & schedule |
| Analysis mode | Critical path / recovery |
| Project type | Oil & Gas |

---

*Synthetic demo attachment for Petrolenz Module 07 PCI — not for construction.*
