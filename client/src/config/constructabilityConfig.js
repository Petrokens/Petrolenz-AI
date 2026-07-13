/** Constructability review — document buckets, check modules, stages (UI config). */

export const CONSTRUCTABILITY_WORKFLOW_STEPS = [
  { key: 'upload', label: 'Upload package', detail: 'Layouts, models, vendor GAs', color: 'teal', re: /upload|pars|extract|ingest|document/i },
  { key: 'ocr', label: 'OCR scan', detail: 'Plot plan / layout drawing OCR', color: 'cyan', re: /OCR|raster|vision|plot plan|layout drawing|scanner/i },
  { key: 'classify', label: 'Classify', detail: 'Discipline & doc type', color: 'sky', re: /classif|discipline|document type|package|SECTION 3/i },
  { key: 'spatial', label: 'Spatial review', detail: 'Plot clearances & access', color: 'violet', re: /spatial|clearance|access|layout|crane|plot/i },
  { key: 'rules', label: 'Rule engine', detail: 'Welding, valve, crane rules', color: 'amber', re: /rule|welding|crane|valve|lift/i },
  { key: 'reason', label: 'AI reasoning', detail: 'Site practicality & sequence', color: 'rose', re: /AI engine|reason|constructability|reviewing/i },
  { key: 'report', label: 'Report', detail: 'Findings & recommendations', color: 'emerald', re: /report|persist|SECTION|complete|saved/i },
];

export const CONSTRUCTABILITY_DOC_GROUPS = [
  {
    id: 'layout',
    label: 'Layout & 3D',
    hint: 'Plot plans, equipment layout, GA, model exports',
    accent: 'teal',
  },
  {
    id: 'piping',
    label: 'Piping',
    hint: 'Isometrics, supports, stress',
    accent: 'sky',
  },
  {
    id: 'structural',
    label: 'Structural',
    hint: 'Steel, platforms, foundations',
    accent: 'violet',
  },
  {
    id: 'construction',
    label: 'Construction',
    hint: 'Workpacks, erection, lifting plans',
    accent: 'amber',
  },
  {
    id: 'vendor',
    label: 'Vendor',
    hint: 'Equipment GA, weights, maintenance clearances',
    accent: 'rose',
  },
  {
    id: 'civil',
    label: 'Civil',
    hint: 'Roads, access routes, undergrounds',
    accent: 'emerald',
  },
  {
    id: 'ei',
    label: 'E & I',
    hint: 'Cable trays, JB & instrument access',
    accent: 'indigo',
  },
];

export const CONSTRUCTABILITY_CHECK_MODULES = [
  { id: 'access', label: 'Construction access', desc: 'Reach welds, install supports, working space' },
  { id: 'crane', label: 'Crane & lifting', desc: 'Boom clearance, lift path, heavy removal' },
  { id: 'erection', label: 'Erection sequence', desc: 'Steel/pipe order, blocked access after install' },
  { id: 'welding', label: 'Welding & NDT', desc: 'Welder clearance, tool & NDT access' },
  { id: 'maint', label: 'Maintenance', desc: 'Valves, pump/motor removal, instrument access' },
  { id: 'ergo', label: 'Human factors', desc: 'Ladders, reachability, safe posture' },
  { id: 'brownfield', label: 'Brownfield / shutdown', desc: 'Live plant, bypass, temporary removal' },
  { id: 'fab', label: 'Fabrication', desc: 'Spool transport, shop feasibility, module lift' },
  { id: 'temp', label: 'Temporary works', desc: 'Temp supports, access, openings' },
];

export const CONSTRUCTABILITY_PROJECT_STAGES = [
  { id: 'feed', label: 'FEED' },
  { id: 'detail', label: 'Detailed engineering' },
  { id: 'model3d', label: '3D model review' },
  { id: 'idc', label: 'IDC / pre-IFC' },
  { id: 'construction', label: 'Construction planning' },
  { id: 'fabrication', label: 'Fabrication' },
  { id: 'brownfield', label: 'Brownfield / shutdown' },
  { id: 'commissioning', label: 'Commissioning' },
];

export const CONSTRUCTABILITY_DEMO_FINDINGS = [
  {
    severity: 'critical',
    category: 'Maintenance',
    title: 'Motor removal path blocked',
    location: 'P-401A / pipe rack L2',
    detail: 'Large motor behind rack — no clear pull path for future replacement.',
  },
  {
    severity: 'high',
    category: 'Welding',
    title: 'Welding access insufficient',
    location: 'Line 6"-P-1201, north wall',
    detail: 'Pipe–wall gap below minimum welder clearance; NDT access also constrained.',
  },
  {
    severity: 'high',
    category: 'Operability',
    title: 'Valve handwheel obstructed',
    location: 'V-2103 / structural beam',
    detail: 'Operator cannot rotate handwheel without repositioning.',
  },
  {
    severity: 'medium',
    category: 'Crane',
    title: 'Exchanger lift path conflict',
    location: 'E-301 / overhead piping',
    detail: 'Future removal may require partial pipe dismantling — verify crane stand.',
  },
  {
    severity: 'medium',
    category: 'Brownfield',
    title: 'Shutdown sequence risk',
    location: 'Tie-in at existing header',
    detail: 'Temporary bypass and isolation clearance not shown on layout.',
  },
  {
    severity: 'low',
    category: 'Fabrication',
    title: 'Spool transport length',
    location: 'Spool SP-44B',
    detail: 'Shop-to-site transport may exceed road envelope — consider split.',
  },
];
