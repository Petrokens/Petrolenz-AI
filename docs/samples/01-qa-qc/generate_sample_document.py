#!/usr/bin/env python3
"""Generate Module 01 QA/QC demo input — 30-page Process Design Basis (markdown)."""

from pathlib import Path

OUT = Path(__file__).parent / "BC7-GCDU-PR-PROC-DB-0001-Process-Design-Basis-Rev-B.md"

HEADER = """# PROCESS DESIGN BASIS
## Block 7 Gas Compression & Dehydration Upgrade (BC7-GCDU)

| Field | Value |
|-------|-------|
| **Project** | BC7-GCDU — Block 7 Gas Compression & Dehydration Upgrade |
| **Client** | Gulf Coast Energy Partners (GCEP) |
| **EPC Contractor** | Example EPC Contractor |
| **Facility** | Block 7 Central Processing Facility, Onshore UAE |
| **Document No.** | BC7-GCDU-PR-PROC-DB-0001 |
| **Revision** | B |
| **Status** | IFR — Issued for Review |
| **Date** | 15 May 2026 |
| **Discipline** | Process |
| **Document Type** | Process Design Basis |
| **Security** | Confidential — Client Property |

**Prepared by:** A. Rahman, Lead Process Engineer  
**Checked by:** S. Menon, Senior Process Engineer  
**Approved by:** K. Al-Hassan, Engineering Manager (GCEP)

---

"""

PAGES = []

# PAGE 1 — Cover continuation / document control
PAGES.append("""<!-- PAGE 1 -->

## 1. DOCUMENT CONTROL & REVISION HISTORY

| Rev | Date | Description | Prepared | Checked | Approved |
|-----|------|-------------|----------|---------|----------|
| 0 | 10-Jan-2026 | Initial issue for internal review | A. Rahman | S. Menon | — |
| A | 28-Feb-2026 | Incorporated IDC comments from Piping & Mechanical | A. Rahman | S. Menon | K. Al-Hassan |
| B | 15-May-2026 | Updated design pressures per PSV study Rev C; added Section 14 blowdown | A. Rahman | S. Menon | Pending |

### 1.1 Distribution List

| Org | Recipient | Role |
|-----|-----------|------|
| GCEP | K. Al-Hassan | Client Engineering Manager |
| GCEP | M. Okafor | Operations Representative |
| Example Org | A. Rahman | Lead Process |
| Example Org | S. Menon | Process QA Lead |
| Example Org | R. Kapoor | Piping Lead |
| Example Org | L. Fernandez | Mechanical Lead |

### 1.2 Related Documents

| Doc No. | Title | Rev |
|---------|-------|-----|
| BC7-GCDU-PR-PFD-0001 | Process Flow Diagram — Overall | C |
| BC7-GCDU-PR-PID-0001 | P&ID — Compression Train CT-7100 | B |
| BC7-GCDU-PR-HMB-0001 | Heat & Material Balance | B |
| BC7-GCDU-PR-PSV-0001 | PSV / Relief & Blowdown Study | C |
| BC7-GCDU-SPEC-PROC-001 | Project Process Design Specification | A |
| BC7-GCDU-PR-LL-0001 | Line List — Process | A |
| BC7-GCDU-PR-EQL-0001 | Equipment List | B |

### 1.3 Purpose

This Process Design Basis defines the design philosophy, operating envelope, design conditions, and process requirements for the Block 7 Gas Compression & Dehydration Upgrade. It is the primary reference for detailed engineering, simulation, equipment sizing, and P&ID development.

""")

# PAGE 2 — Scope
PAGES.append("""<!-- PAGE 2 -->

## 2. PROJECT SCOPE

### 2.1 Background

GCEP operates the Block 7 Central Processing Facility (CPF) with existing low-pressure production gathering at approximately 12–18 barg. Field decline and tie-in of Block 7B satellite wells require additional compression capacity and improved dehydration to meet sales gas specification (H₂O < 7 lb/MMscf; H₂S < 4 ppmv; total sulfur < 20 ppmv).

### 2.2 Scope of Work — Included

1. One (1) new electric-driven centrifugal export compressor train CT-7100 (3-stage, 18 MW driver).
2. Suction scrubber V-7101 and discharge cooler E-7102 (air-fin).
3. TEG dehydration unit DEH-7200 (regeneration included) downstream of compression.
4. Associated piping, valves, instrumentation, and utilities within battery limits.
5. Integration with existing flare header FH-100 and closed blowdown system.
6. Modification to existing fuel gas header FG-200 for driver fuel take-off.

### 2.3 Scope of Work — Excluded

- Subsea or pipeline export beyond existing custody transfer meter SK-900.
- Civil/structural design (refer BC7-GCDU-CIV- scope).
- HV electrical substation expansion (refer BC7-GCDU-ELE- scope).
- Wellhead and remote manifold modifications.

### 2.4 Battery Limits

| Boundary | Description |
|----------|-------------|
| Inlet | Tie-in on 24" HP separator gas outlet line 24-P-1012-B7 at Node N-7100-IN |
| Outlet | Sales gas to 30" export line 30-P-2001 at Node N-7200-OUT |
| Utilities | CW (if any), instrument air, power at MCC-7100, flare KO drum V-100 |

""")

# PAGE 3 — Design codes
PAGES.append("""<!-- PAGE 3 -->

## 3. CODES, STANDARDS & SPECIFICATIONS

### 3.1 International Codes

| Code | Application |
|------|-------------|
| ASME B31.3 | Process piping |
| API 520 / 521 | Pressure relief sizing and disposal |
| API 614 | Special-purpose gearless centrifugal compressors |
| API 617 | Centrifugal compressors (reference for design review) |
| API 12J | Oil and gas separators |
| API 661 | Air-cooled heat exchangers |
| GPSA Engineering Data Book | Dehydration and compression calculations |
| ISO 23251 / API RP 14C | Safety systems analysis (reference) |

### 3.2 Project Specifications

| Spec No. | Title |
|----------|-------|
| BC7-GCDU-SPEC-PROC-001 | Process Design Specification |
| BC7-GCDU-SPEC-PIP-001 | Piping Material Specification |
| BC7-GCDU-SPEC-MECH-001 | Mechanical Equipment Specification |
| BC7-GCDU-SPEC-SAFE-001 | Safety & Fire Protection |

### 3.3 Client Standards

| Standard | Title |
|----------|-------|
| GCEP-STD-PR-001 | GCEP Process Engineering Standard |
| GCEP-STD-SAFE-004 | H₂S Service Requirements |
| GCEP-STD-QA-001 | Document Control & QA Requirements |

### 3.4 Deviations

| Deviation No. | Description | Status |
|---------------|-------------|--------|
| DEV-PROC-003 | Use of 99.5% TEG vs GCEP standard 99.7% for regeneration | Pending client approval |

""")

# PAGE 4 — Design philosophy
PAGES.append("""<!-- PAGE 4 -->

## 4. DESIGN PHILOSOPHY

### 4.1 General

The upgraded facility shall be designed for safe, reliable, and maintainable operation over a 25-year design life. Design shall maximize reuse of existing infrastructure where technically and economically justified.

### 4.2 Operability

- Single operating train with 100% spare capacity philosophy **not** applied to compressor (one operating train; future spare is project phase 2).
- Automatic startup and shutdown sequences per BC7-GCDU-PR-PHIL-CTRL-001.
- Minimum turndown 60% of design capacity without surge.

### 4.3 Maintainability

- Compressor bundle removal space per vendor layout (minimum 1.5× bundle length).
- Isolation valves for online maintenance of filters and instruments where practicable.
- Common access platforms integrated with existing structure STR-710.

### 4.4 Safety

- SIS integration for HIPPS on export line where required by HAZOP Action HAZ-710-014.
- PSV protection on all blocked-in liquid and gas volumes > 0.5 m³ at design pressure.
- H₂S contingency: facility rated for 50 ppm H₂S in inlet gas (sour service materials per NACE MR0175 / ISO 15156).

### 4.5 Environmental

- Zero routine flaring during normal operation.
- Blowdown gas routed to flare with staged depressuring per API 521.
- Noise limit 85 dBA at 1 m from equipment surface.

""")

# PAGE 5 — Feed conditions
PAGES.append("""<!-- PAGE 5 -->

## 5. FEED GAS CONDITIONS

### 5.1 Design Case — Maximum Throughput (Case A)

| Parameter | Value | Unit |
|-----------|-------|------|
| Mass flow | 185,000 | kg/h |
| Molecular weight | 19.8 | — |
| Compressibility Z | 0.92 | — |
| Inlet pressure (min/normal/max) | 12.0 / 15.5 / 18.0 | barg |
| Inlet temperature | 38 | °C |
| H₂S | 35 | ppmv |
| CO₂ | 2.1 | mol% |
| H₂O | Saturated | — |
| Sand / solids | < 5 | mg/Nm³ |

### 5.2 Turndown Case (Case B)

| Parameter | Value | Unit |
|-----------|-------|------|
| Mass flow | 111,000 | kg/h (60% of design) |
| Inlet pressure | 14.0 | barg |
| Inlet temperature | 35 | °C |

### 5.3 Relief / Upset Case (Case C)

Blocked outlet with simultaneous trip of anti-surge recycle — refer BC7-GCDU-PR-PSV-0001 Rev C for relief load allocation.

### 5.4 Composition — Mole % (Design)

| Component | mol% |
|-----------|------|
| Methane | 82.5 |
| Ethane | 7.2 |
| Propane | 3.1 |
| i-Butane | 0.9 |
| n-Butane | 1.2 |
| Pentanes+ | 0.8 |
| CO₂ | 2.1 |
| N₂ | 1.8 |
| H₂S | 0.0035 |
| H₂O | 0.15 (variable) |

""")

# PAGE 6 — Product specs
PAGES.append("""<!-- PAGE 6 -->

## 6. PRODUCT SPECIFICATIONS

### 6.1 Sales Gas Export

| Parameter | Limit | Unit | Reference |
|-----------|-------|------|-----------|
| Pressure at custody transfer | 78 ± 2 | barg | GCEP export spec |
| Temperature | < 55 | °C | |
| H₂O content | < 7 | lb/MMscf | GCEP-STD-PR-001 |
| H₂S | < 4 | ppmv | |
| Total sulfur | < 20 | ppmv | |
| HC dew point @ 78 barg | < 10 | °C | |
| O₂ | < 10 | ppmv | |

### 6.2 Fuel Gas (Driver)

Fuel gas drawn from FG-200 header at 28 barg min. Heating value 38–42 MJ/Nm³. H₂S < 20 ppmv.

### 6.3 Flare / Blowdown

Routed to existing flare header design pressure 3.5 barg. Maximum blowdown rate per BC7-GCDU-PR-PSV-0001.

### 6.4 TEG Regeneration Overhead

Water vapor to atmosphere from reboiler vent — permit limits per GCEP environmental permit EP-BC7-2019.

""")

# PAGE 7 — Process description overview
PAGES.append("""<!-- PAGE 7 -->

## 7. PROCESS DESCRIPTION

### 7.1 Overview

Inlet gas from 24" line 24-P-1012-B7 enters suction scrubber V-7101 where liquids and solids are removed. Dry gas proceeds to compressor CT-7100 (3 stages). Interstage cooling is provided by air coolers E-7101 (after 1st stage) and E-7102 (after 2nd stage). Third stage discharge passes through cooler E-7103 before entering TEG contactor T-7201.

Dehydrated gas at < 7 lb/MMscf H₂O exits to 30" export line 30-P-2001. Rich TEG is regenerated in reboiler E-7202 and circulated by pumps P-7201A/B.

### 7.2 Block Flow Summary

```
HP Sep Gas → V-7101 → CT-7100 (3 stages) → E-7103 → T-7201 → Export
                              ↓ intercoolers E-7101, E-7102
Rich TEG → E-7202 (reboiler) → Lean TEG → P-7201 → T-7201
```

### 7.3 Operating Modes

| Mode | Description |
|------|-------------|
| Normal | Continuous export at design or turndown rates |
| Startup | Open path from V-7101 with recycle via anti-surge |
| Shutdown | Staged depressuring to flare; compressor coast-down |
| Emergency | ESD closure of inlet SDV-7101 and export SDV-7200 |

""")

# PAGE 8 — Equipment list excerpt
PAGES.append("""<!-- PAGE 8 -->

## 8. MAJOR EQUIPMENT LIST (PROCESS)

| Tag | Service | Type | Design P/T | Material | Remarks |
|-----|---------|------|------------|----------|---------|
| V-7101 | Suction scrubber | Vertical KO drum | 25 / 65 barg °C | CS + internal coating | API 12J |
| CT-7100 | Export compressor | 3-stage centrifugal | Suction 25 / 65; Disch 95 / 120 | CS / 316SS wet ends | API 614 |
| E-7101 | Intercooler 1 | Air-fin | 45 / 120 barg °C | CS | API 661 |
| E-7102 | Intercooler 2 | Air-fin | 65 / 120 barg °C | CS | API 661 |
| E-7103 | Discharge cooler | Air-fin | 95 / 120 barg °C | CS | API 661 |
| T-7201 | TEG contactor | Packed column | 95 / 120 barg °C | CS | 2.4 m ID |
| E-7202 | TEG reboiler | Fired heater | 1.5 / 204 barg °C | CS | 5.0 GJ/h |
| P-7201A/B | Lean TEG pumps | Centrifugal | 95 / 120 barg °C | 316SS | 1W+1S |
| P-7202 | Rich TEG pump | Centrifugal | 2 / 120 barg °C | 316SS | |
| SDV-7101 | Suction shutdown | Ball valve | 25 / 65 | CS+Inconel trim | SIL-2 |
| SDV-7200 | Export shutdown | Ball valve | 95 / 120 | CS+Inconel trim | SIL-2 |

### 8.1 Equipment Notes

- CT-7100 driver: 18 MW electric motor M-7100, VFD start, 11 kV supply.
- V-7101 liquid boot routed to existing closed drain CD-100.
- Spare impeller not in phase 1 scope.

""")

# PAGE 9 — Design pressures
PAGES.append("""<!-- PAGE 9 -->

## 9. DESIGN PRESSURES & TEMPERATURES

### 9.1 Pressure Design Philosophy

Design pressures per ASME B31.3 and project spec BC7-GCDU-SPEC-PROC-001 Section 4.2:
- Design pressure = max operating pressure × 1.1 or relief set pressure + allowance, whichever governs.
- Minimum design pressure for gas service: 25 barg for suction system.

### 9.2 Pressure / Temperature Table

| System | Max Op P (barg) | Design P (barg) | Min Design P | Max Op T (°C) | Design T (°C) |
|--------|-----------------|-----------------|--------------|---------------|---------------|
| Suction (to CT-7100) | 18.0 | 25 | FV | 38 | 65 |
| 1st stage discharge | 42 | 45 | — | 95 | 120 |
| 2nd stage discharge | 62 | 65 | — | 95 | 120 |
| 3rd stage discharge | 82 | 95 | — | 95 | 120 |
| Export (post-dehy) | 78 | 95 | — | 55 | 120 |
| TEG circuit | 82 | 95 | FV | 204 (reboiler) | 120 / 204 |
| Fuel gas | 28 | 35 | FV | 60 | 85 |

### 9.3 Vacuum Design

Air-fin coolers E-7101/02/03: design for full vacuum on shell side during shutdown.

### 9.4 Note — Open Item

**OI-PROC-012:** Confirm 95 barg design for export system vs 78 barg operating — Piping stress study BC7-GCDU-PIP-STRESS-710 pending.

""")

# PAGE 10 — HMB summary
PAGES.append("""<!-- PAGE 10 -->

## 10. HEAT & MATERIAL BALANCE SUMMARY

*Reference: BC7-GCDU-PR-HMB-0001 Rev B. Stream numbers per PFD-0001.*

### 10.1 Design Case A — Stream Table (selected)

| Stream | Description | kg/h | barg | °C | MW | Key Components |
|--------|-------------|------|------|-----|-----|----------------|
| S-7101 | V-7101 outlet gas | 185,000 | 15.2 | 37 | 19.8 | See §5.4 |
| S-7102 | CT-7100 1st disch | 185,000 | 41.5 | 94 | 19.8 | — |
| S-7103 | E-7101 outlet | 185,000 | 40.8 | 45 | 19.8 | — |
| S-7104 | CT-7100 2nd disch | 185,000 | 61.2 | 93 | 19.8 | — |
| S-7105 | E-7102 outlet | 185,000 | 60.5 | 44 | 19.8 | — |
| S-7106 | CT-7100 3rd disch | 185,000 | 81.0 | 92 | 19.8 | — |
| S-7107 | E-7103 outlet | 185,000 | 80.5 | 48 | 19.8 | — |
| S-7201 | Dehydrated export | 185,000 | 80.0 | 45 | 19.8 | H₂O 4 lb/MMscf |
| S-7202 | Rich TEG to regen | 12,500 | 1.2 | 45 | — | 98.2 wt% TEG |
| S-7203 | Lean TEG to contactor | 12,500 | 82.0 | 45 | — | 99.5 wt% TEG |

### 10.2 Power Demand

| Item | Value |
|------|-------|
| Compressor shaft power | 15.8 MW |
| Driver rated power | 18.0 MW |
| Margin | 12% |

### 10.3 Material Balance Closure

Overall hydrocarbon balance closure: 99.6% (within ±1% target per GCEP-STD-PR-001).

""")

# PAGE 11 — Compression
PAGES.append("""<!-- PAGE 11 -->

## 11. COMPRESSION SYSTEM DESIGN

### 11.1 Compressor Performance Requirements

| Parameter | Requirement |
|-----------|-------------|
| Capacity | 185,000 kg/h at 15.5 barg suction, 80 barg discharge |
| Polytropic efficiency | ≥ 82% per stage |
| Surge margin | ≥ 10% at all operating points |
| Speed range | Vendor to confirm with VFD |
| API 614 compliance | Mandatory |
| NACE | Wet H₂S service per MR0175 |

### 11.2 Anti-Surge

Recycling from discharge to suction via anti-surge valve ASV-7100. Control by compressor vendor antisurge controller integrated with DCS.

### 11.3 Performance Curves

Vendor to provide curves at min/normal/max suction pressures for Cases A and B. Curves due TBE milestone M-7100-03.

### 11.4 Interstage Cooling

Approach temperature to ambient: 10°C design ambient 45°C (summer). Winter case 20°C ambient — verify turndown with vendor.

### 11.5 Open Issue

**OI-PROC-018:** Discharge temperature 92°C at 3rd stage — confirm within driver gas seal limits (vendor data pending).

""")

# PAGE 12 — Dehydration
PAGES.append("""<!-- PAGE 12 -->

## 12. TEG DEHYDRATION SYSTEM

### 12.1 Design Basis

- Inlet water content: saturated at suction conditions (~120 lb/MMscf estimated).
- Outlet specification: < 7 lb/MMscf at 80 barg.
- TEG circulation rate: 12.5 m³/h lean TEG.
- TEG concentration: 99.5 wt% lean (DEV-PROC-003 pending for 99.7%).

### 12.2 Contactor T-7201

| Parameter | Value |
|-----------|-------|
| Type | Structured packing |
| Design pressure | 95 barg |
| Number of trays / HETP | 4 theoretical stages |
| Diameter | 2.4 m |

### 12.3 Regeneration

Reboiler duty 5.0 GJ/h. Still column overhead condensed in E-7203. Stripping gas rate 2.5 Nm³/h fuel gas.

### 12.4 Chemicals

- TEG inhibitor: per vendor recommendation.
- Foam inhibitor: injection at contactor inlet — rate TBD during commissioning.

### 12.5 Performance Guarantee

Vendor guarantee: outlet H₂O < 5 lb/MMscf at design case (stricter than sales spec for margin).

""")

# PAGE 13 — Relief
PAGES.append("""<!-- PAGE 13 -->

## 13. PRESSURE RELIEF & BLOWDOWN

*Reference: BC7-GCDU-PR-PSV-0001 Rev C*

### 13.1 Protected Equipment

| Equipment | PSV Tag | Set Pressure (barg) | Relieving Case | Load (kg/h) |
|-----------|---------|---------------------|----------------|-------------|
| V-7101 | PSV-7101 | 25 | External fire | 42,000 |
| CT-7100 suction | PSV-7102 | 25 | Blocked discharge | 98,500 |
| CT-7100 1st stage | PSV-7103 | 45 | Blocked outlet | 95,000 |
| CT-7100 2nd stage | PSV-7104 | 65 | Blocked outlet | 92,000 |
| CT-7100 3rd stage | PSV-7105 | 95 | Blocked outlet | 88,000 |
| T-7201 | PSV-7201 | 95 | External fire | 12,000 |
| E-7202 | PSV-7202 | 1.5 | Thermal expansion | 800 |

### 13.2 Blowdown

Compressor blowdown to flare via BDV-7100. Depressuring time target < 15 minutes to 50% of design pressure per GCEP-STD-SAFE-004.

### 13.3 Flare Load Summary

Cumulative credible flare load (not simultaneous): 285,000 kg/h — within existing flare capacity per Flare Study FS-100 Rev D.

### 13.4 Discrepancy — QA Note

PSV-7102 set pressure shown as 25 barg in this document Table 13.1 but 28 barg in P&ID BC7-GCDU-PR-PID-0001 Rev B Sheet 3. **Requires reconciliation before IFC.**

""")

# PAGE 14 — Control
PAGES.append("""<!-- PAGE 14 -->

## 14. PROCESS CONTROL & INSTRUMENTATION (PROCESS SCOPE)

### 14.1 Control Philosophy Reference

BC7-GCDU-PR-PHIL-CTRL-001 Rev A governs control layer allocation (BPCS vs SIS).

### 14.2 Primary Control Loops

| Loop | Variable | Transmitter | Final Element | Setpoint |
|------|----------|-------------|---------------|----------|
| PIC-7100 | Compressor discharge pressure | PT-7100 | Speed / guide vanes | 80 barg |
| FIC-7101 | Anti-surge flow | FT-7101 | ASV-7100 | Vendor curve |
| LIC-7102 | V-7101 liquid level | LT-7102 | LCV-7102 | 50% |
| TIC-7201 | TEG reboiler temperature | TT-7201 | Fuel gas valve | 204°C |
| AIC-7201 | TEG outlet H₂O (analyzer) | AT-7201 | Trim TEG flow | < 7 lb/MMscf |

### 14.3 SIS Functions

| Function | Tag | SIL | Action |
|----------|-----|-----|--------|
| Compressor high discharge P | SIS-7101 | 2 | Trip CT-7100, close SDV-7101 |
| Export high P | SIS-7201 | 2 | Close SDV-7200 |
| V-7101 high-high level | SIS-7102 | 2 | Trip suction, close SDV-7101 |

### 14.4 Alarms (subset)

| Tag | Priority | Limit |
|-----|----------|-------|
| PAH-7100 | High | 85 barg |
| PAL-7100 | Low | 70 barg |
| LAH-7102 | High-High | 85% → SIS |

""")

# PAGE 15 — Piping interfaces
PAGES.append("""<!-- PAGE 15 -->

## 15. PIPING & LINE LIST EXCERPT

*Reference: BC7-GCDU-PR-LL-0001 Rev A*

| Line No. | Service | From | To | Size | Spec | Design P/T |
|----------|---------|------|-----|------|------|------------|
| 24-P-7101-B7 | Suction gas | N-7100-IN | V-7101 | 24" | B7-G1 | 25/65 |
| 12-P-7102-B7 | Scrubber gas out | V-7101 | CT-7100 | 12" | B7-G2 | 25/65 |
| 10-P-7103-B7 | 1st stage disch | CT-7100 | E-7101 | 10" | B7-G3 | 45/120 |
| 8-P-7104-B7 | 2nd stage disch | CT-7100 | E-7102 | 8" | B7-G4 | 65/120 |
| 6-P-7105-B7 | 3rd stage disch | CT-7100 | E-7103 | 6" | B7-G5 | 95/120 |
| 6-P-7200-B7 | Export gas | E-7103 | N-7200-OUT | 6" | B7-G5 | 95/120 |
| 3-P-7201-B7 | Lean TEG | P-7201 | T-7201 | 3" | B7-L1 | 95/120 |
| 4-P-7202-B7 | Rich TEG | T-7201 | P-7202 | 4" | B7-L2 | 2/120 |

### 15.1 Line Class B7-G5 Notes

- Material: ASTM A106 Gr B / API 5L X52 as applicable.
- Corrosion allowance: 3 mm sour service.
- NDE: 100% RT on critical welds per GCEP-STD-PIP-002.

### 15.2 Missing Data

Line 6-P-7200-B7 insulation spec not defined — **OI-PIP-044**.

""")

# PAGE 16 — Utilities
PAGES.append("""<!-- PAGE 16 -->

## 16. UTILITIES & CONSUMABLES

### 16.1 Electrical Power

| Consumer | Normal (MW) | Peak (MW) |
|----------|-------------|-----------|
| CT-7100 driver M-7100 | 15.8 | 17.5 |
| TEG pumps P-7201A/B | 0.15 | 0.30 |
| Air coolers fans | 0.45 | 0.50 |
| **Total** | **16.4** | **18.3** |

Supply: 11 kV from MCC-7100 (new feeder BC7-GCDU-ELE-SLD-710).

### 16.2 Instrument Air

Quality per ISA 7.0.01. Demand 25 Nm³/h continuous, 40 Nm³/h peak (valve stroking).

### 16.3 Fuel Gas

| User | Flow (Nm³/h) | Pressure (barg) |
|------|--------------|-----------------|
| TEG reboiler | 120 | 28 min |
| Stripping gas | 2.5 | 28 min |

### 16.4 Chemicals

| Chemical | Estimated Rate |
|----------|----------------|
| TEG makeup | 50 L/week |
| Foam inhibitor | 5 L/month |

""")

# PAGE 17 — Safety / HAZOP
PAGES.append("""<!-- PAGE 17 -->

## 17. SAFETY & HAZOP SUMMARY

### 17.1 HAZOP Sessions

| Session | Date | Nodes Covered | Status |
|---------|------|---------------|--------|
| HAZOP-710-01 | 12-Mar-2026 | Compression | Closed |
| HAZOP-710-02 | 19-Mar-2026 | Dehydration | Closed |
| HAZOP-710-03 | 26-Mar-2026 | Utilities & integration | Open actions 3 |

### 17.2 Selected HAZOP Actions (Process)

| Action No. | Description | Responsible | Due | Status |
|------------|-------------|-------------|-----|--------|
| HAZ-710-014 | Confirm HIPPS requirement on export | Process | 30-Jun-2026 | Open |
| HAZ-710-022 | Verify blowdown valve fail position | Piping | 15-May-2026 | Closed |
| HAZ-710-031 | Add low suction pressure trip logic | I&C | 01-Jul-2026 | Open |

### 17.3 SIL Target

Compressor trip functions SIS-7101, SIS-7102: SIL-2 target per LOPA BC7-GCDU-SAFE-LOPA-007.

### 17.4 Fire & Gas

Gas detectors at compressor deck (2×) and TEG area (1×). Manual call points per NFPA 72 layout drawing BC7-GCDU-SAFE-FG-710.

""")

# PAGE 18 — Materials
PAGES.append("""<!-- PAGE 18 -->

## 18. MATERIALS OF CONSTRUCTION (PROCESS)

### 18.1 Sour Service

H₂S partial pressure exceeds 0.05 psia threshold — NACE MR0175 / ISO 15156 applies to:
- All wetted compressor internals below first stage discharge cooler outlet.
- V-7101 internals and trim.
- SDV-7101, SDV-7200 body and trim.

### 18.2 Material Summary

| Service | Material |
|---------|----------|
| Dry gas suction | CS ASTM A516 Gr 70 |
| Wet gas / condensate | CS + epoxy coating or 316L wetted |
| TEG wetted | 316L SS |
| Compressor rotor | Vendor standard sour service alloy |

### 18.3 Chloride Stress Corrosion

TEG circuit: chloride content in makeup water < 10 ppm per vendor spec.

### 18.4 Welding

PWHT per B31.3 for wall thickness > 19 mm and sour service welds.

""")

# PAGE 19 — Simulation
PAGES.append("""<!-- PAGE 19 -->

## 19. PROCESS SIMULATION

### 19.1 Software

Aspen HYSYS v14.0 — model file BC7-GCDU-PR-SIM-0001.hys.

### 19.2 Equation of State

Peng-Robinson (PR) with binary interaction parameters from HYSYS database. Validated against field composition sample SP-BC7-2025-12.

### 19.3 Model Scope

Includes compression, intercooling, dehydration (glycol package unit op). Excludes detailed hydraulic line modeling.

### 19.4 Validation Results

| Parameter | Field / Spec | Simulation | Deviation |
|-----------|--------------|------------|-----------|
| Compressor power | Vendor est. 16.2 MW | 15.8 MW | -2.5% |
| Outlet H₂O | < 7 lb/MMscf | 4.1 lb/MMscf | OK |
| Stage 1 discharge T | — | 94°C | — |

### 19.5 Limitations

Model not updated for Rev B turndown Case B — **update scheduled 01-Jun-2026**.

""")

# PAGE 20 — Constructability
PAGES.append("""<!-- PAGE 20 -->

## 20. CONSTRUCTABILITY & OPERATIONS INTERFACES

### 20.1 Modularization

Compressor skid vendor package — single lift max 85 tonnes. Transport route survey BC7-GCDU-CIV-LOG-003 approved.

### 20.2 Tie-in Philosophy

Hot tap not permitted on 24" suction line — shutdown window required per GCEP operations bulletin OPS-2026-04 (72 h max).

### 20.3 Commissioning

| Phase | Activity |
|-------|----------|
| Pre-commissioning | Line blowing, leak test per BC7-GCDU-SPEC-PIP-001 |
| Cold commissioning | Motor bump, lube oil flush |
| Hot commissioning | Nitrogen purge, fuel gas introduction, performance test |

### 20.4 Performance Test

3×8 h runs at design capacity per API 614 test procedure. Acceptance: power within +5% of guarantee curve.

""")

# PAGE 21 — Environmental
PAGES.append("""<!-- PAGE 21 -->

## 21. ENVIRONMENTAL & EMISSIONS

### 21.1 Atmospheric Emissions

| Source | Pollutant | Estimate |
|--------|-----------|----------|
| TEG reboiler | CO₂ | 12 t/d |
| Flare (upset) | CO₂ equiv | Event basis |
| Compressor vents | Methane | Zero routine |

### 21.2 Noise

Predicted 84 dBA at 1 m from compressor package — within 85 dBA limit.

### 21.3 Liquid Effluent

V-7101 boot drain to closed drain system CD-100 — no direct soil discharge.

### 21.4 Waste

Spent TEG filters to hazardous waste contractor per GCEP waste management plan.

""")

# PAGE 22 — QA requirements
PAGES.append("""<!-- PAGE 22 -->

## 22. DOCUMENTATION & QA REQUIREMENTS

### 22.1 Deliverables from Process Discipline

| Deliverable | Doc No. Pattern | Status (Rev B) |
|-------------|-----------------|----------------|
| Process Design Basis | BC7-GCDU-PR-PROC-DB-0001 | IFR |
| PFD | BC7-GCDU-PR-PFD-0001 | IFC |
| P&ID | BC7-GCDU-PR-PID-0001 | IFR |
| HMB | BC7-GCDU-PR-HMB-0001 | IFR |
| Line List | BC7-GCDU-PR-LL-0001 | IFR |
| Equipment List | BC7-GCDU-PR-EQL-0001 | IFR |
| PSV Study | BC7-GCDU-PR-PSV-0001 | IFR |
| Control Philosophy | BC7-GCDU-PR-PHIL-CTRL-001 | IFR |
| Cause & Effect | BC7-GCDU-PR-C&E-0001 | Draft |

### 22.2 Review Gates

| Gate | Requirement |
|------|-------------|
| IFR | IDC completion, no open Category 1 actions |
| IFA | Client approval, HAZOP actions closed |
| IFC | As-built red lines incorporated |

### 22.3 Petrolenz QA/QC

This document subject to Petrolenz Module 01 Deliverable Quality Intelligence review per GCEP-PETROLENZ-WF-001.

""")

# PAGE 23 — Assumptions
PAGES.append("""<!-- PAGE 23 -->

## 23. ASSUMPTIONS & DEPENDENCIES

### 23.1 Assumptions

1. Inlet gas composition per §5.4 remains representative for 10-year design period.
2. Existing flare capacity adequate per FS-100 Rev D (not revalidated in this rev).
3. 11 kV power available Q3 2027.
4. TEG vendor package includes reboiler and pumps within single battery limit.
5. Ambient design temperature 45°C for air cooler sizing.

### 23.2 Dependencies

| Dependency | Owner | Impact |
|------------|-------|--------|
| PSV study Rev C approval | Process | Design pressures §9 |
| Compressor TBE award | Procurement | Performance §11 |
| Piping stress BC7-GCDU-PIP-STRESS-710 | Piping | Export line design P |
| HIPPS decision HAZ-710-014 | Client Safety | Export valve spec |

### 23.3 Exclusions from Warranty

Performance at turndown below 60% not guaranteed unless vendor confirms in TBE.

""")

# PAGE 24 — Calculations appendix start
PAGES.append("""<!-- PAGE 24 -->

## 24. APPENDIX A — COMPRESSOR POWER CALCULATION (SUMMARY)

### 24.1 Method

Polytropic head method per GPSA Section 13. Adiabatic efficiency from vendor preliminary data η_p = 0.82.

### 24.2 Stage Summary — Design Case A

| Stage | P_in (barg) | P_out (barg) | T_in (°C) | T_out (°C) | H_p (kJ/kg) | Power (MW) |
|-------|-------------|--------------|-----------|------------|-------------|------------|
| 1 | 15.2 | 41.5 | 37 | 94 | 198 | 5.9 |
| 2 | 40.8 | 61.2 | 45 | 93 | 112 | 3.4 |
| 3 | 60.5 | 81.0 | 44 | 92 | 98 | 3.0 |
| **Total** | | | | | | **12.3** |

*Shaft power including losses 15.8 MW per vendor API 614 estimate.*

### 24.3 Formula Reference

W = m × H_p / (η_m × η_p) where m = mass flow kg/s.

### 24.4 Calculation Sheet

Full calculation: BC7-GCDU-PR-CALC-COMP-0001 Rev A (separate controlled document).

""")

# PAGE 25 — TEG calc
PAGES.append("""<!-- PAGE 25 -->

## 25. APPENDIX B — TEG DEHYDRATION CALCULATION (SUMMARY)

### 25.1 Water Removal Duty

Inlet water: 120 lb/MMscf × 185 MMscf/d equivalent ≈ 22,200 lb H₂O/d removed to 4 lb/MMscf.

### 25.2 TEG Circulation

Using Kremser equation with 4 theoretical stages, 99.5 wt% lean TEG:
- Circulation rate: 12.5 m³/h
- Rich TEG loading: 98.2 wt%

### 25.3 Reboiler Duty

| Component | Duty (GJ/h) |
|-----------|-------------|
| Sensible heat | 0.8 |
| Water vaporization | 3.6 |
| Reflux | 0.6 |
| **Total** | **5.0** |

### 25.4 Full Calculation

BC7-GCDU-PR-CALC-TEG-0001 Rev 0 — **not yet issued** (referenced but missing from document register — **QA finding candidate**).

""")

# PAGE 26 — PSV calc excerpt
PAGES.append("""<!-- PAGE 26 -->

## 26. APPENDIX C — PSV SIZING EXCERPT (PSV-7102)

### 26.1 Protected System

Compressor CT-7100 suction volume including V-7101 gas space and connected 12" piping to first block valve.

### 26.2 Relieving Scenario

Blocked discharge with compressor operating at rated speed — crediting anti-surge **not** applied per conservative client requirement GCEP-STD-SAFE-004 §6.3.

### 26.3 Required Relief Rate

| Parameter | Value |
|-----------|-------|
| Relieving pressure | 27.5 barg (110% of 25 barg set) |
| Temperature | 65°C |
| Required capacity | 98,500 kg/h |
| Selected orifice | API Orifice T — adequate |

### 26.4 Disposal

Routed to flare header FH-100 via 12" relief header 12-R-7101-B7.

### 26.5 Inconsistency

Calculation uses set pressure 25 barg; P&ID Rev B shows 28 barg — recalculation required.

""")

# PAGE 27 — Vendor data
PAGES.append("""<!-- PAGE 27 -->

## 27. APPENDIX D — PRELIMINARY VENDOR DATA (COMPRESSOR)

*Source: Vendor ABC Turbomachinery — Proposal VT-BC7-2026-014 Rev 0 (TBE pending)*

| Parameter | Guarantee |
|-----------|-----------|
| Rated capacity | 185,000 kg/h |
| Suction pressure range | 12–18 barg |
| Discharge pressure | 80 barg |
| Power | 15.8 MW |
| Efficiency | 82% min per stage |
| Weight (package) | 78 tonnes |
| Delivery | 54 weeks ARO |

### 27.1 Exceptions

Vendor exception VE-014: coupling guard material — carbon steel vs client 316 SS preference.

### 27.2 Data Status

**Unapproved vendor data** — not for construction. IFC requires awarded vendor certified curves.

""")

# PAGE 28 — Interface matrix
PAGES.append("""<!-- PAGE 28 -->

## 28. APPENDIX E — DISCIPLINE INTERFACE MATRIX (EXTRACT)

| Interface | Process Provides | Receives From | Status |
|-----------|------------------|---------------|--------|
| Mechanical | Equipment datasheets, design P/T | Layout, vendor GA | Partial |
| Piping | Line list, P&ID | Stress, isometrics | IFR |
| I&C | C&E, control philosophy | Hook-up, loop diagrams | Draft |
| Electrical | Load list | SLD, MCC sizing | IFR |
| Civil | Equipment loads, foundation loads | Plot plan | Pending |
| HSE | HAZOP actions, SIL targets | Fire & gas layout | Open |
| Telecom | — | Fiber route to MCC | N/A |

### 28.1 IDC Comments Log (Open)

| Comment | From | Description |
|---------|------|-------------|
| IDC-PR-088 | Piping | Confirm export line design pressure 95 vs 78 barg |
| IDC-PR-091 | I&C | Add low suction trip to C&E |
| IDC-PR-095 | Client | Reconcile PSV-7102 set pressure across docs |

""")

# PAGE 29 — Glossary
PAGES.append("""<!-- PAGE 29 -->

## 29. GLOSSARY & ABBREVIATIONS

| Term | Definition |
|------|------------|
| ASV | Anti-surge valve |
| BPCS | Basic process control system |
| CPF | Central processing facility |
| CT | Compressor train |
| DEH | Dehydration unit |
| ESD | Emergency shutdown |
| GCEP | Gulf Coast Energy Partners (Client) |
| HMB | Heat and material balance |
| IFR / IFA / IFC | Issued for Review / Approval / Construction |
| KO | Knock-out (scrubber) |
| LOPA | Layer of protection analysis |
| PSV | Pressure safety valve |
| SDV | Shutdown valve |
| SIS | Safety instrumented system |
| TEG | Triethylene glycol |
| TBE | Technical bid evaluation |

### 29.1 Units

SI units unless noted: pressure barg, temperature °C, flow kg/h for gas, Nm³/h for standard gas volume.

""")

# PAGE 30 — Closing
PAGES.append("""<!-- PAGE 30 -->

## 30. REFERENCES & CLOSING

### 30.1 Normative References

1. ASME B31.3-2022 — Process Piping  
2. API 520 Part I — Sizing and Selection of Pressure-Relieving Devices  
3. API 521-2014 — Pressure-Relieving and Depressuring Systems  
4. API 614-5th — Special-purpose Gearless Centrifugal Compressors  
5. GPSA Engineering Data Book, Section 20 — Glycol Dehydration  
6. GCEP-STD-PR-001 Rev 4 — Process Engineering Standard  
7. BC7-GCDU-SPEC-PROC-001 Rev A — Project Process Design Specification  

### 30.2 Document Completion Checklist

| Item | Complete |
|------|----------|
| Title page & doc control | Yes |
| Scope & battery limits | Yes |
| Design conditions | Yes |
| Equipment list | Yes |
| Relief summary | Yes — with open reconciliation |
| HMB summary | Yes |
| Appendices | Partial — TEG calc missing |
| Approval signature | Pending |

### 30.3 Confidentiality

This document contains proprietary information of Gulf Coast Energy Partners and Example EPC Contractor. Unauthorized reproduction or disclosure is prohibited.

---

**END OF DOCUMENT**

BC7-GCDU-PR-PROC-DB-0001 | Process Design Basis | Revision B | Page 30 of 30

*Prepared for Petrolenz AI Module 01 — QA/QC demonstration and engineering review testing.*
*Synthetic project data for product demo, training, and Synthesia video production — not for construction use.*
""")

def main():
    content = HEADER + "\n".join(PAGES)
    OUT.write_text(content, encoding="utf-8")
    page_count = content.count("<!-- PAGE")
    lines = content.count("\n") + 1
    print(f"Written: {OUT}")
    print(f"Pages: {page_count}")
    print(f"Lines: {lines}")
    print(f"Size: {OUT.stat().st_size:,} bytes")

if __name__ == "__main__":
    main()
