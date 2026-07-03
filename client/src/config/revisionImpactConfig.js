/** Revision Impact Analyzer — comparison modes, disciplines, workflow (UI config). */

export const REVISION_IMPACT_WORKFLOW_STEPS = [
  { key: 'upload', label: 'Upload revisions', detail: 'Baseline & updated package', color: 'amber', re: /upload|pars|extract|ingest|document|baseline|updated/i },
  { key: 'extract', label: 'Extract data', detail: 'Tags, symbols, attributes', color: 'orange', re: /extract|text|tag|symbol|attribute/i },
  { key: 'compare', label: 'Detect changes', detail: 'Geometry, spec, tag deltas', color: 'indigo', re: /compar|delta|change|detect|revision impact/i },
  { key: 'graph', label: 'Propagate impact', detail: 'Engineering knowledge graph', color: 'violet', re: /propagat|cross-discipline|graph|impact/i },
  { key: 'discipline', label: 'Discipline map', detail: 'Cross-discipline deliverables', color: 'sky', re: /discipline|deliverable|SECTION/i },
  { key: 'report', label: 'Impact report', detail: 'Actions, priority, owners', color: 'emerald', re: /report|persist|complete|saved|building structured/i },
];

export const REVISION_COMPARISON_MODES = [
  { id: 'rev01', label: 'Rev 0 vs Rev 1', hint: 'Internal design revisions' },
  { id: 'ifc_afc', label: 'IFC vs AFC', hint: 'Issue-for-construction vs as-built coordination' },
  { id: 'vendor', label: 'Vendor Rev A vs B', hint: 'Equipment GA / vendor submittals' },
  { id: 'asbuilt', label: 'Design vs As-built', hint: 'Site modifications & record updates' },
];

export const REVISION_PROJECT_STAGES = [
  { id: 'feed', label: 'FEED' },
  { id: 'detail', label: 'Detailed engineering' },
  { id: 'procurement', label: 'Procurement' },
  { id: 'construction', label: 'Construction' },
  { id: 'asbuilt', label: 'As-built' },
];

export const REVISION_DISCIPLINES = [
  { id: 'process', label: 'Process' },
  { id: 'piping', label: 'Piping' },
  { id: 'structural', label: 'Structural' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'instrumentation', label: 'Instrumentation' },
  { id: 'civil', label: 'Civil' },
  { id: 'hvac', label: 'HVAC' },
  { id: 'procurement', label: 'Procurement' },
  { id: 'construction', label: 'Construction' },
];

export const REVISION_IMPACT_DEMO_CHANGES = [
  {
    type: 'Equipment',
    item: 'Pump P-101 nozzle elevation',
    from: 'EL +4500',
    to: 'EL +4650',
    severity: 'major',
  },
  {
    type: 'Piping',
    item: 'Line 10"-P-1001',
    from: '10" SCH 40',
    to: '12" SCH 40',
    severity: 'critical',
  },
  {
    type: 'Valve',
    item: 'XV-101 location',
    from: 'Rack L1 east',
    to: 'Rack L2 west',
    severity: 'major',
  },
];

export const REVISION_IMPACT_DEMO_DELIVERABLES = [
  {
    discipline: 'Piping',
    deliverable: 'Isometric ISO-1001',
    action: 'Reroute & update BOM',
    priority: 'critical',
    owner: 'Piping lead',
  },
  {
    discipline: 'Structural',
    deliverable: 'Support S-101',
    action: 'Redesign support & foundation load',
    priority: 'high',
    owner: 'Structural engineer',
  },
  {
    discipline: 'Stress',
    deliverable: 'Line ST-001',
    action: 'Re-run stress analysis',
    priority: 'high',
    owner: 'Stress team',
  },
  {
    discipline: 'Electrical',
    deliverable: 'Cable tray CT-12',
    action: 'Adjust tray routing & length',
    priority: 'medium',
    owner: 'Electrical designer',
  },
  {
    discipline: 'Instrumentation',
    deliverable: 'Impulse tubing IT-44',
    action: 'Update hook-up & loop sheet',
    priority: 'medium',
    owner: 'I&C engineer',
  },
  {
    discipline: 'Procurement',
    deliverable: 'MTO line items',
    action: 'Quantity & PO revision',
    priority: 'critical',
    owner: 'Procurement',
  },
  {
    discipline: 'Construction',
    deliverable: 'Workpack WP-07',
    action: 'Erection sequence & site rework risk',
    priority: 'high',
    owner: 'Construction planner',
  },
];
