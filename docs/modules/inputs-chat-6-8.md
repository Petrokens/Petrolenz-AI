# Petrolenz AI — Chat Modules Input Guide (6–8)

No-file Q&A only. Do **not** attach documents. Use the question text and the create/type options below.

---

## Quick reference


| # | Module | Must have | File |
| --- | --- | --- | --- |
| 6 | ECI | Question + discipline + mode + project type | None |
| 7 | PCI | Question + EPC area + analysis mode + project type | None |
| 8 | PRI | Question + risk domain + analysis mode + project type | None |


---

## 6. ECI — Engineering Copilot

**Route:** `/dashboard/eci`

### Question 1

**Question**

```
What are the key ASME VIII and API 520 checks for PSV sizing and set pressure on a hydrocarbon vessel?
```

| Option | Select |
| --- | --- |
| Discipline | Process |
| Response mode | General Q&A |
| Project type | Oil & Gas |
| File | None |

### Question 2

**Question**

```
Prepare a multidisciplinary coordination checklist for IFC issue across Process, Piping, Mechanical, Electrical, and I&C.
```

| Option | Select |
| --- | --- |
| Discipline | Multidisciplinary |
| Response mode | Deliverable draft |
| Project type | Oil & Gas |
| File | None |

---

## 7. PCI — Project Controls

**Route:** `/dashboard/pci`

### Question 1

**Question**

```
Assess overall project health — engineering, procurement, construction, commissioning, and cost — and explain what green / amber / red usually means in each area.
```

| Option | Select |
| --- | --- |
| EPC area | Full EPC lifecycle |
| Analysis mode | Executive dashboard |
| Project type | Oil & Gas |
| File | None |

### Question 2

**Question**

```
Explain SPI and CPI for management, and what recovery actions apply when SPI is below 0.9 and CPI is below 0.95.
```

| Option | Select |
| --- | --- |
| EPC area | Cost control |
| Analysis mode | Earned value analysis |
| Project type | Oil & Gas |
| File | None |

---

## 8. PRI — Project Risk

**Route:** `/dashboard/pri`

### Question 1

**Question**

```
Identify the top 20 typical EPC project risks with severity, probability, and impact across engineering, procurement, construction, and schedule.
```

| Option | Select |
| --- | --- |
| Risk domain | Full project risk profile |
| Analysis mode | Executive risk dashboard |
| Project type | Oil & Gas |
| File | None |

### Question 2

**Question**

```
Predict 30-day, 60-day, and 90-day early-warning risks for a late FEED / early detailed engineering phase, and recommend mitigation owners.
```

| Option | Select |
| --- | --- |
| Risk domain | Full project risk profile |
| Analysis mode | Predictive early warning |
| Project type | Oil & Gas |
| File | None |

---

## Notes

- Leave attachment empty for all six questions.
- Change **Project type** only if the demo is Refinery, LNG, or Offshore instead of Oil & Gas.
- Avoid prompts that say “this deliverable / this layout / attach schedule” — those require a file upload.
- Full document checklists for all modules remain in `inputs.md`.
