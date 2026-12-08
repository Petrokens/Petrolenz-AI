# PSV / Relief Valve Summary Excerpt
## Block 7 Gas Compression & Dehydration Upgrade (BC7-GCDU)

| Field | Value |
|-------|-------|
| **Document No.** | BC7-GCDU-PR-PSV-TAB-0001 |
| **Source** | Process Design Basis Rev B — Section 12 (excerpt) |
| **Revision** | B |
| **Discipline** | Process / Safety |
| **Client** | Gulf Coast Energy Partners (GCEP) |
| **EPC** | Example EPC Contractor |
| **Purpose** | Attachment for Petrolenz ECI engineering review / decision support |

---

## 1. Equipment protected

| Tag | Equipment | Service | Design pressure (barg) | Operating pressure (barg) |
|-----|-----------|---------|------------------------|---------------------------|
| V-7101 | Inlet scrubber | Sour wet gas | 28 | 18–22 |
| CT-7100 | Export compressor | Export gas | 110 | 85–95 |
| DEH-7200 | TEG contactor | Wet gas / lean TEG | 35 | 22–28 |

---

## 2. PSV summary table (excerpt)

| PSV tag | Protected equipment | Set pressure (barg) | Relieving case | Orifice | Discharge to | Notes |
|---------|---------------------|---------------------|----------------|---------|--------------|-------|
| PSV-7101 | V-7101 | 28 | Fire + blocked outlet | G | Flare header FH-7100 | Matches vessel design pressure |
| **PSV-7102** | **V-7101 / suction header** | **25** | Blocked outlet | H | Flare header FH-7100 | **Conflict:** P&ID Rev B shows **28 barg** |
| PSV-7103 | CT-7100 discharge | 105 | Blocked outlet | J | Flare header FH-7100 | Accumulation 10% |
| PSV-7201 | DEH-7200 | 35 | Fire | G | Flare header FH-7200 | TEG side |

---

## 3. Known open items (for ECI review)

1. **PSV-7102 set pressure inconsistency** — Design Basis table lists **25 barg**; P&ID BC7-GCDU-PR-PID-0001 Rev B shows **28 barg**. Which governs before IFC?
2. **Anti-surge credit** — Vendor sketch applied anti-surge credit for blocked-outlet sizing on CT-7100. Project Spec BC7-GCDU-SPEC-PROC-001 §8 forbids anti-surge credit unless GCEP Safety approves.
3. **HAZOP action HAZ-712** — “Confirm PSV-7102 set pressure vs vessel design and P&ID” remains **Open**.

---

## 4. Suggested ECI prompt (attach this file)

```
Review the attached PSV excerpt for BC7-GCDU. Identify conflicts between set pressure, design pressure, and P&ID; assess API 520/521 conservatism for blocked outlet; and recommend actions before IFC, including owners.
```

| Option | Select |
|--------|--------|
| Discipline | Process |
| Response mode | Engineering review |
| Project type | Oil & Gas |

---

*Synthetic demo attachment for Petrolenz Module 06 ECI — not for construction.*
