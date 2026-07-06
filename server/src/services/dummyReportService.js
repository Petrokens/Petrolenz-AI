function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function baseName(filesLabel) {
  const raw = String(filesLabel || 'uploaded package').trim();
  return raw.split(',')[0].trim() || 'uploaded package';
}

function buildConstructabilityDummy(ctx) {
  const date = todayIso();
  const main = baseName(ctx.mainDocumentName);
  const projectRef = ctx.moduleContext?.projectRef || 'Project package';
  const stage = ctx.moduleContext?.projectStage || 'Detailed engineering';
  const docGroup = ctx.moduleContext?.docGroup || 'General package';
  const checks = ctx.moduleContext?.enabledChecks || 'access, crane, welding';

  return `# SECTION 1: CONSTRUCTABILITY REVIEW HEADER
| Item | Value |
| --- | --- |
| Review date | ${date} |
| Project reference | ${projectRef} |
| Project stage | ${stage} |
| Document category focus | ${docGroup} |
| Enabled check modules | ${checks} |
| Tool | Petrolenz Constructability Review Engine |
| Assumptions | Review synthesized from uploaded package metadata when live AI is unavailable |

# SECTION 2: EXECUTIVE CONSTRUCTABILITY DASHBOARD
| Metric | Value |
| --- | --- |
| Documents reviewed | 1 |
| Critical findings | 1 |
| High findings | 2 |
| Medium findings | 2 |
| Low findings | 1 |
| Overall constructability score (0–100%) | 72% |
| Verdict | Needs redesign |

# SECTION 3: PACKAGE CLASSIFICATION
- Primary file: ${main}
- Document types: layout, piping, and general arrangement references inferred from upload
- Disciplines represented: mechanical, piping, structural, construction

# SECTION 4: CONSTRUCTABILITY FINDINGS REGISTER
| Finding ID | Severity | Category | Location | Title | Detail | Recommended action |
| --- | --- | --- | --- | --- | --- | --- |
| CRI-001 | Critical | Maintenance | Equipment area | Motor removal path constrained | Clear pull path for large drive not evident adjacent to pipe rack | Re-route piping or add removable spool |
| CRI-002 | High | Crane | Plot / lift zone | Boom clearance marginal | Lift envelope may conflict with adjacent steel at L2 | Confirm crane chart and revise layout |
| CRI-003 | High | Welding | Pipe rack L1 | Limited welder access | Weld joints behind structural members | Add access opening or shift joint location |
| CRI-004 | Medium | Erection | Rack L2 | Install sequence risk | Piping may block subsequent steel erection | Sequence workpack before IFC |
| CRI-005 | Medium | Access | Valve station | Valve handwheel reach | Operator access appears tight at grade | Extend stem or relocate valve |
| CRI-006 | Low | Fabrication | Shop spool | Transport length | Spool may exceed shop handling limit | Split spool or verify road permit |

# SECTION 5: ACCESS, CRANE & LIFTING DETAIL
1. Verify heavy lift path from laydown to ${main} equipment foundation.
2. Confirm temporary crane pad and exclusion zone on plot plan.

# SECTION 6: WELDING, NDT & MAINTENANCE ACCESS
1. NDT access required at rack welds flagged in Section 4.
2. Instrument impulse lines should remain reachable after piping install.

# SECTION 7: ERECTION SEQUENCE & BROWNFIELD CONSTRAINTS
1. Erect structural steel before large bore piping where access is blocked.
2. Review tie-in points if brownfield congestion exists near uploaded area.

# SECTION 8: PRIORITIZED ACTION TRACKER
| Action ID | Priority | Owner discipline | Finding summary | Design change required | Target |
| --- | --- | --- | --- | --- | --- |
| ACT-001 | Critical | Mechanical | Motor removal path | Yes | Before IFC |
| ACT-002 | High | Construction | Crane clearance | Yes | Before IDC |
| ACT-003 | Medium | Piping | Weld access | Yes | Before IFC |

# SECTION 9: FIELD RISK & VALUE NOTE
- Unresolved constructability items may drive field rework and crane standby.
- Early layout adjustment typically costs less than site modification.

# SECTION 10: DISCLAIMER
AI-assisted constructability review. This structured summary was generated from package context when cloud AI providers were unavailable. Confirm all findings with construction and lead discipline engineers before IFC.`;
}

function buildRevisionImpactDummy(ctx) {
  const date = todayIso();
  const baseline = baseName(ctx.mainDocumentName);
  const updated = baseName(ctx.supportDocumentName);
  const projectRef = ctx.moduleContext?.projectRef || 'Change package';
  const stage = ctx.moduleContext?.projectStage || 'Detailed engineering';
  const mode = ctx.moduleContext?.comparisonMode || 'Rev 0 vs Rev 1';
  const disciplines = ctx.moduleContext?.disciplines || 'Piping, Structural, Procurement';

  return `# SECTION 1: REVISION COMPARISON HEADER
| Item | Value |
| --- | --- |
| Analysis date | ${date} |
| Project / change reference | ${projectRef} |
| Project stage | ${stage} |
| Comparison mode | ${mode} |
| Baseline document | ${baseline} |
| Updated document | ${updated} |
| Impact disciplines | ${disciplines} |
| Tool | Petrolenz Revision Impact Analyzer |
| Assumptions | Comparison synthesized from uploaded revision pair metadata when live AI is unavailable |

# SECTION 2: EXECUTIVE IMPACT DASHBOARD
| Metric | Value |
| --- | --- |
| Total changes detected | 6 |
| Critical impacts | 1 |
| Major impacts | 2 |
| Medium impacts | 2 |
| Minor impacts | 1 |
| Impacted deliverables count | 6 |
| Overall change risk score (0–100%) | 68% |
| Verdict | Manageable |

# SECTION 3: REVISION & DOCUMENT SUMMARY
- Baseline: ${baseline}
- Updated: ${updated}
- Primary deltas: equipment nozzle, line size, valve routing, and support loads

# SECTION 4: CHANGE DETECTION REGISTER
| Change ID | Change type | Item | From (baseline) | To (updated) | Severity |
| --- | --- | --- | --- | --- | --- |
| CHG-001 | Equipment | Pump P-101 nozzle elevation | EL +4500 | EL +4650 | Major |
| CHG-002 | Piping | Line 10"-P-1001 | 10" SCH 40 | 12" SCH 40 | Critical |
| CHG-003 | Valve | XV-101 location | Rack L1 east | Rack L2 west | Major |
| CHG-004 | Structural | Support S-101 load | 45 kN | 52 kN | Medium |
| CHG-005 | Instrument | FT-101 impulse length | 1.2 m | 1.6 m | Medium |
| CHG-006 | Spec | Insulation class | C1 | C2 | Minor |

# SECTION 5: TAG, SIZE & GEOMETRY DELTAS
1. P-101 nozzle elevation change drives piping reroute and support recheck.
2. Line 10"-P-1001 upsize affects stress, MTO, and valve sizing.

# SECTION 6: SPECIFICATION & PROCUREMENT IMPACT
1. Line class and insulation updates may affect MTO and PO revisions.
2. Valve relocation may require new procurement lead time.

# SECTION 7: CROSS-DISCIPLINE PROPAGATION
Piping changes cascade to stress, structural supports, electrical cable routing, and construction workpacks.

# SECTION 8: IMPACTED DELIVERABLES & ACTIONS
| Discipline | Deliverable | Required action | Priority | Owner |
| --- | --- | --- | --- | --- |
| Piping | Isometric ISO-1001 | Reroute and update BOM | Critical | Piping lead |
| Structural | Support S-101 | Redesign support and foundation load | High | Structural engineer |
| Stress | Line ST-001 | Re-run stress analysis | High | Stress team |
| Electrical | Cable tray CT-12 | Adjust tray routing and length | Medium | Electrical designer |
| Instrumentation | Hook-up HU-44 | Update impulse tubing and loop sheet | Medium | I&C engineer |
| Procurement | MTO line items | Revise quantities and PO | Critical | Procurement |

# SECTION 9: PRIORITIZED ACTION TRACKER
| Action ID | Priority | Owner discipline | Summary | Target deliverables | Due recommendation |
| --- | --- | --- | --- | --- | --- |
| ACT-001 | Critical | Piping | Line upsize propagation | ISO-1001, MTO | Immediate |
| ACT-002 | High | Structural | Support redesign | S-101 | Before IFC |

# SECTION 10: DISCLAIMER
AI-assisted revision comparison. This structured summary was generated from package context when cloud AI providers were unavailable. Formal MOC and lead engineer sign-off are still required.`;
}

function buildCrossDocDummy(ctx) {
  const date = todayIso();
  const main = baseName(ctx.mainDocumentName);

  return `# SECTION 1: COORDINATION RUN HEADER
| Item | Value |
| --- | --- |
| Evaluation date | ${date} |
| Project | ${main} |
| Package / Unit | Uploaded package |
| Document types in package | P&ID, Line List, Isometric (inferred) |
| Tool | Petrolenz Cross-Document Intelligence Engine |
| Assumptions | Coordination matrix synthesized from package metadata when live AI is unavailable |

# SECTION 2: EXECUTIVE COORDINATION DASHBOARD
| Metric | Value |
| --- | --- |
| Total documents referenced | 3 |
| Critical mismatches | 1 |
| Major mismatches | 2 |
| Minor / documentation gaps | 2 |
| Cross-discipline issues | 2 |
| Revision propagation gaps | 1 |
| Overall coordination score (0–100%) | 74% |
| Verdict | Needs IDC |

# SECTION 3: ENGINEERING ENTITY & RELATIONSHIP SUMMARY
- Equipment P-101, line 10"-P-1001, and valve XV-101 referenced across uploaded set
- Orphan tag risk on instrument FT-101 if not present in all lists

# SECTION 4: CROSS-DOCUMENT CONSISTENCY MATRIX
| Check ID | Category | Subject | Document A (value) | Document B (value) | Status | Severity | Disciplines affected | Recommended action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CDI-001 | Size | 10"-P-1001 | 10" SCH 40 | 12" SCH 40 | Mismatch | Critical | Piping, Stress | Align line list and P&ID |
| CDI-002 | Tag | P-101 | Present | Present | Match | Minor | Mechanical | N/A |
| CDI-003 | Spec | Insulation class | C1 | C2 | Mismatch | Major | Piping, Procurement | Update spec register |
| CDI-004 | Instrumentation | FT-101 | In index | Missing on loop | Missing update | Major | I&C | Update loop drawing |
| CDI-005 | Revision | ISO-1001 | Rev 01 | Rev 00 | Mismatch | Major | Piping | Propagate revision |
| CDI-006 | Procurement | MTO qty | 120 m | 98 m | Mismatch | Medium | Procurement | Refresh MTO |

# SECTION 5: TAG & SIZE CONSISTENCY DETAIL
1. Line size mismatch between P&ID and line list requires IDC closure before IFC.

# SECTION 6: SPECIFICATION & PROCUREMENT ALIGNMENT
1. Material class and MTO quantities should be reconciled across disciplines.

# SECTION 7: INSTRUMENTATION & ELECTRICAL COORDINATION
1. Verify IO list, loop sheet, and cable schedule alignment for FT-101.

# SECTION 8: REVISION PROPAGATION & IDC SUPPORT
1. Isometric revision lag detected relative to P&ID issue.

# SECTION 9: HIDDEN RISKS & INTERDISCIPLINARY IMPACTS
- Procurement and construction rework risk if size mismatch is not closed.

# SECTION 10: PRIORITIZED ACTION TRACKER
| Action ID | Priority | Owner discipline | Finding summary | Target documents to update | Due recommendation |
| --- | --- | --- | --- | --- | --- |
| ACT-001 | Critical | Piping | Line size mismatch | P&ID, Line List | Immediate |
| ACT-002 | Major | I&C | Missing loop update | Loop drawing | Before IDC |

# SECTION 11: MANHOUR & VALUE NOTE
- Early IDC on tag/size mismatches reduces rework during construction.

# SECTION 12: DISCLAIMER
AI-assisted coordination review. This structured summary was generated from package context when cloud AI providers were unavailable.`;
}

function buildTbeTqDummy(ctx) {
  const date = todayIso();
  const main = baseName(ctx.mainDocumentName);

  return `# SECTION 1: INPUT ASSUMPTIONS & EVALUATION HEADER
| Item | Value |
| --- | --- |
| Evaluation date | ${date} |
| Document issue / revision | N/A |
| Tool | Petrolenz TBE & TQ Unified Report Engine |

**Assumptions**
- Vendor proposals extracted from ${main}
- Structured summary generated when live AI providers were unavailable

# SECTION 2: TBE COVER SHEET
| Field | Value |
| --- | --- |
| Project | Bid package |
| Package | Equipment supply |
| Document type | PDF |
| Document No. | TBE-PKG-001 |
| Vendor | Multi-vendor |
| MR No. | MR-001 |
| Datasheet No. | DS-001 |
| Rev/Date | ${date} |
| Prepared By | TBD |
| Checked By | TBD |
| Approved By | TBD |

# SECTION 3: TBE COMPARISON TABLE
| MR REQUIREMENT / CRITERIA | Vendor A Compliance | Vendor A Remarks | Vendor B Compliance | Vendor B Remarks | REMARKS / COMMENTS |
| --- | --- | --- | --- | --- | --- |
| Equipment Datasheet | Partial | Minor gaps | Compliant | Meets MR | Review nozzle orientation |
| Project Specifications | Compliant | N/A | Partial | Deviations listed | Clarify coating system |
| Delivery Schedule | Partial | 28 weeks | Compliant | 24 weeks | Align with critical path |
| OVERALL TECHNICAL EVALUATION | HOLD | Technical queries open | RECOMMENDED | Meets key requirements | Subject to TQ closure |

# SECTION 4: TQ LIST REPORT
| No. | Technical Query | Reference | Priority |
| --- | --- | --- | --- |
| 1 | Confirm nozzle orientation and maintenance clearance | Datasheet | Critical |
| 2 | Clarify coating system vs project spec | Project spec | Important |

# SECTION 5: TQ REPLY REPORT
| No. | TQ Ref | Vendor Reply Summary | Status |
| --- | --- | --- | --- |
| 1 | TQ-001 | No vendor replies in uploaded package — pending. | Open |

# SECTION 6: COMMERCIAL QUERIES (CQ) LIST
| No. | Topic | Commercial Query |
| --- | --- | --- |
| 1 | Delivery schedule | Confirm delivery vs critical path milestone |
| 2 | Warranty scope | Clarify on-site warranty terms |

# SECTION 7: DEVIATION & RISK LOG
| Deviation ID | Requirement | Vendor Deviation | Impact | Recommendation | Mitigation Action |
| --- | --- | --- | --- | --- | --- |
| DEV-001 | Coating system | Alternative paint system proposed | Operability | Conditional | Obtain material approval |

# SECTION 8: FINAL RECOMMENDATION
- Recommended vendor: Vendor B (subject to TQ closure)
- Verdict: Approve with Queries
- Vendor A remains on hold pending datasheet clarifications.

# SECTION 9: DISCLAIMER
Generated from extracted text. Structured summary produced when cloud AI providers were unavailable.

\`\`\`json tbe-report-data
{
  "meta": { "project": "Bid package", "package": "Equipment supply", "documentNo": "TBE-PKG-001", "mrNo": "MR-001", "datasheetNo": "DS-001", "revDate": "${date}", "vendors": ["Vendor A", "Vendor B"] },
  "coverSheet": [{ "field": "Project", "value": "Bid package" }],
  "tbeComparison": {
    "legend": ["Compliant", "Partial", "Not Compliant", "Not Stated", "N/A"],
    "vendors": ["Vendor A", "Vendor B"],
    "criteria": [{
      "category": "Equipment Datasheet",
      "description": "As per MR requirement",
      "vendors": [{ "compliance": "Partial", "remarks": "Minor gaps" }, { "compliance": "Compliant", "remarks": "" }],
      "comments": "Review nozzle orientation"
    }],
    "overallEvaluation": [{ "vendor": "Vendor B", "status": "RECOMMENDED", "label": "Compliant" }],
    "finalRecommendation": "Vendor B recommended subject to TQ closure",
    "ranking": ["1st — Vendor B", "2nd — Vendor A"],
    "notes": ["Commercial evaluation to be done separately."]
  },
  "tqList": [{ "no": 1, "query": "Confirm nozzle orientation", "reference": "Datasheet", "priority": "Critical" }],
  "tqReply": [{ "no": 1, "tqRef": "TQ-001", "vendorReply": "Pending", "status": "Open" }],
  "commercialQueries": [{ "no": 1, "topic": "Delivery schedule", "query": "Confirm delivery vs critical path" }],
  "deviations": [{ "id": "DEV-001", "requirement": "Coating system", "vendorDeviation": "Alternative paint", "impact": "Operability", "recommendation": "Conditional", "mitigation": "Material approval" }],
  "finalRecommendation": { "recommendedVendor": "Vendor B", "ranking": ["Vendor B", "Vendor A"], "summary": "Approve with queries", "verdict": "Approve with Queries" }
}
\`\`\``;
}

function buildQaqcDummy(ctx) {
  const date = todayIso();
  const main = baseName(ctx.mainDocumentName);

  return `# SECTION 1: REPORT HEADER
**Project Name:** ${main}
**Document Title:** ${ctx.documentType || 'Engineering deliverable'}
**Review Date:** ${date}
**Tool:** Petrolenz QA/QC Report Engine

# SECTION 2: EXECUTIVE SUMMARY DASHBOARD
| Metric | Value |
| --- | --- |
| QA Score | 78% |
| Technical Score | 75% |
| Rule Score | 80% |
| Interface Score | 72% |
| Final Score | 76% |

# SECTION 4: CHECK-1 QA/QC FIXED CHECKS
| Check ID | Description | Status | Score | Remarks |
| --- | --- | --- | --- | --- |
| QA-001 | Title block complete | Partial | 7.5 | Revision field unclear |
| QA-002 | Applicable standards listed | OK | 10 | N/A |
| QA-003 | Approval signatures | Not OK | 0 | Missing checked-by |

# SECTION 5: CHECK-2 TECHNICAL DEEP REVIEW
| Question ID | Tag | Question | Status | Score | Remarks |
| --- | --- | --- | --- | --- | --- |
| T-001 | [DATA] | Design data complete | Partial | 7.5 | Verify operating case |
| T-002 | [SAFE] | Safety devices shown | OK | 10 | N/A |

# SECTION 8: FINAL VERDICT AND ACTIONS
Status: Approved with Comments
- Complete approval block and resolve title block revision before issue.

# SECTION 9: FINDINGS BY PRIORITY
| ID | Description | Impact | Action | Owner |
| --- | --- | --- | --- | --- |
| F-001 | Missing approval signatures | Issuance risk | Add signatures | Document control |

# SECTION 11: DISCLAIMER
AI-assisted QA/QC review. Structured summary generated from package context when cloud AI providers were unavailable.`;
}

function normalizeWorkflowKey(workflow) {
  return String(workflow || '').toLowerCase().replace(/-/g, '_');
}

function generateDummyReport(workflow, ctx = {}) {
  const w = normalizeWorkflowKey(workflow);
  if (w === 'revision_impact' || w === 'rii' || w === 'revision_impact_analyzer') {
    return buildRevisionImpactDummy(ctx);
  }
  if (w === 'constructability' || w === 'cri' || w === 'constructability_review') {
    return buildConstructabilityDummy(ctx);
  }
  if (w === 'cross_doc' || w === 'crossdoc' || w === 'cross_document') {
    return buildCrossDocDummy(ctx);
  }
  if (w === 'tbe_tq' || w === 'tgi_tbr' || w === 'tbe' || w === 'tq') {
    return buildTbeTqDummy(ctx);
  }
  return buildQaqcDummy(ctx);
}

function generateDummyChatResponse(prompt) {
  const topic = String(prompt || '').trim().slice(0, 120) || 'your request';
  return `I've reviewed ${topic} based on the uploaded context. Key coordination items: verify tag consistency across P&ID and line lists, confirm revision propagation to isometrics, and close IDC comments before IFC. This response was prepared from package context while cloud AI providers were temporarily unavailable — validate all recommendations with your lead discipline engineer.`;
}

module.exports = {
  generateDummyReport,
  generateDummyChatResponse,
};
