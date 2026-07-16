import {
  BarChart3,
  FileSearch,
  GitBranch,
  HardHat,
  Layers,
  Lightbulb,
  Shield,
  TrendingUp,
} from 'lucide-react';

/** Canonical 8-module order aligned with intelligenceModules (01–08). */
export const CASE_STUDY_SLUGS = [
  'dqi',
  'tei',
  'cdi',
  'cri',
  'rii',
  'edi',
  'pci',
  'pri',
];

const caseStudiesBySlug = [
  {
    slug: 'dqi',
    num: '01',
    moduleKind: 'QA / QC',
    title: 'Deliverable Quality Intelligence (DQI)',
    shortTitle: 'Deliverable Quality Intelligence',
    icon: FileSearch,
    accent: 'blue',
    status: 'Production',
    projectCaseStudy: true,
    purpose:
      'HMEL – 300 KLPD Ethanol Plant | Punjab, India · Detailed Engineering — automated technical reviews across 2,400+ deliverables prior to IFC release.',
    metric: '₹3.18 Crore value delivered',
    marketingQuote:
      '633 engineering quality issues identified before IFC release, generating ₹3.18 Crore in project value.',
    projectMeta: {
      client: 'HMEL',
      project: '300 KLPD Ethanol Plant',
      location: 'Punjab, India',
      phase: 'Detailed Engineering',
    },
    projectBackground: {
      intro:
        'The project team was responsible for multidisciplinary detailed engineering for a 300 KLPD Ethanol Plant covering:',
      disciplines: [
        'Process Engineering',
        'Mechanical Engineering',
        'Piping Engineering',
        'Civil & Structural Engineering',
        'Electrical Engineering',
        'Instrumentation Engineering',
        'HSE Engineering',
        '3D Plant Modelling',
      ],
      deliverablesNote:
        'The project involved over 2,400 engineering deliverables issued across multiple disciplines during the detailed engineering phase.',
      closure:
        'Prior to IFC issue, HMEL required enhanced quality assurance to minimize engineering errors that could affect procurement, construction and commissioning activities.',
    },
    challenge: {
      intro:
        'Engineering reviews were being performed manually across hundreds of interconnected deliverables. Typical concerns included:',
      bullets: [
        'P&ID and datasheet inconsistencies',
        'Missing design basis references',
        'Instrument sizing discrepancies',
        'Line list mismatches',
        'Incomplete vendor data incorporation',
        'Design compliance verification',
      ],
      footnote:
        'A conventional review would require approximately 4,200 engineering review manhours.',
    },
    implementation: {
      intro:
        'Petrolenz Product deployed Deliverable Quality Intelligence (DQI) to perform automated technical reviews across:',
      deliverables: [
        { label: 'P&IDs', count: 82 },
        { label: 'Datasheets', count: '1,135' },
        { label: 'Specifications', count: 268 },
        { label: 'Calculations', count: 194 },
        { label: 'Drawings', count: 741 },
      ],
      reviews: [
        'Technical completeness review',
        'Engineering logic validation',
        'Standards compliance verification',
        'Cross-reference verification',
        'Design consistency assessment',
      ],
    },
    findings: {
      rows: [
        { category: 'Missing Design Inputs', count: 214 },
        { category: 'Datasheet Inconsistencies', count: 167 },
        { category: 'Instrument Configuration Issues', count: 88 },
        { category: 'Piping Specification Deviations', count: 61 },
        { category: 'Calculation Reference Errors', count: 47 },
        { category: 'Vendor Data Incorporation Gaps', count: 56 },
      ],
      total: 633,
    },
    businessImpact: {
      reviewEffort: {
        conventional: '4,200',
        enabled: '1,650',
        reduction: '61%',
        costSaving: '₹51 Lakhs',
      },
      reworkAvoidance: {
        highImpact: 74,
        mediumImpact: 212,
        costAvoided: '₹1.92 Crore',
      },
      scheduleBenefits: [
        'IFC approval cycle reduced by 18 days',
        'Vendor clarification cycle reduced by 32%',
        'Procurement package approval accelerated by 2.5 weeks',
      ],
      valueTable: [
        { area: 'Engineering Savings', value: '₹51 Lakhs' },
        { area: 'Rework Avoidance', value: '₹1.92 Crore' },
        { area: 'Procurement Efficiency', value: '₹34 Lakhs' },
        { area: 'Schedule Benefit', value: '₹41 Lakhs' },
      ],
      totalValue: '₹3.18 Crore',
    },
    clientOutcome:
      'The project team achieved improved engineering quality prior to IFC release, significantly reducing downstream corrections and improving procurement readiness.',
  },
  {
    slug: 'tei',
    num: '02',
    moduleKind: 'TBE / TQ',
    title: 'Technical Evaluation Intelligence (TEI)',
    shortTitle: 'Technical Evaluation Intelligence',
    icon: BarChart3,
    accent: 'emerald',
    status: 'Production',
    projectCaseStudy: true,
    purpose:
      'ONGC Offshore – Revival of GS23-1 Monopod Platform | Kakinada, India · Detailed Engineering — 39 offshore vendor offers evaluated across 7 major procurement packages in 8 days.',
    metric: '₹3.70 Crore value delivered',
    marketingQuote:
      '39 offshore vendor offers evaluated in 8 days, protecting ₹3.7 Crore in project value.',
    projectMeta: {
      client: 'ONGC Offshore',
      project: 'Revival of GS23-1 Monopod Platform',
      location: 'Kakinada, India',
      phase: 'Detailed Engineering',
    },
    projectBackground: {
      intro:
        'The project involved the revival and life extension of an offshore monopod platform in the Eastern Offshore Asset. Major procurement packages included:',
      disciplines: [
        'Offshore Structural Components',
        'Instrumentation Systems',
        'Electrical Equipment',
        'Corrosion Protection Systems',
        'Mechanical Equipment',
      ],
    },
    challenge: {
      intro:
        'Procurement evaluations involved multiple vendors and strict offshore standards. Technical compliance verification was highly resource-intensive.',
    },
    implementation: {
      title: 'TEI deployment',
      intro: 'Technical Evaluation Intelligence reviewed:',
      deliverables: [
        { label: 'Vendor Offers', count: 39 },
        { label: 'Major Procurement Packages', count: 7 },
        { label: 'Compliance Requirements', count: '4,300' },
      ],
    },
    findings: {
      rows: [
        { category: 'Technical Deviations', count: 276 },
        { category: 'Missing Compliance Requirements', count: 91 },
        { category: 'Vendor Clarifications Generated', count: 163 },
        { category: 'Procurement Risks Identified', count: 34 },
      ],
      total: 564,
      footerLabel: 'Total Assessment Outputs',
    },
    businessImpact: {
      reviewEffort: {
        title: 'Evaluation time reduction',
        rowLabel: 'Vendor evaluation duration',
        conventional: '5 Weeks',
        enabled: '8 Days',
        reduction: '77%',
        savingsLabel: 'Engineering savings',
        costSaving: '₹46 Lakhs',
      },
      reworkAvoidance: {
        title: 'Procurement risk avoidance',
        summary: 'Potential offshore procurement risks avoided:',
        costAvoided: '₹2.42 Crore',
        inlineCost: true,
      },
      scheduleBenefits: ['Technical evaluation effort reduced by 71%'],
      valueTable: [
        { area: 'Procurement Risk Avoidance', value: '₹2.42 Crore' },
        { area: 'Engineering Savings', value: '₹46 Lakhs' },
        { area: 'Schedule Benefits', value: '₹54 Lakhs' },
        { area: 'Vendor Management Efficiency', value: '₹28 Lakhs' },
      ],
      totalValue: '₹3.70 Crore',
    },
    clientOutcome:
      'Vendor evaluation was compressed from 5 weeks to 8 days across 39 offshore vendor offers, with 276 technical deviations and 91 compliance gaps identified before award — reducing evaluation effort by 71% and avoiding an estimated ₹2.42 Crore in procurement risk.',
  },
  {
    slug: 'cdi',
    num: '03',
    moduleKind: 'CDI',
    title: 'Cross Document Intelligence (CDI)',
    shortTitle: 'Cross Document Intelligence',
    icon: Layers,
    accent: 'violet',
    status: 'Production',
    projectCaseStudy: true,
    purpose:
      'ONGC – Borholla Life Extension Project | Assam, India · Detailed Engineering — Cross Document Intelligence applied to verify consistency across multidisciplinary engineering packages before construction.',
    metric: '₹4.23 Crore value delivered',
    marketingQuote:
      'More than 1,000 multidisciplinary inconsistencies identified before construction, avoiding ₹4.23 Crore in project risk.',
    projectMeta: {
      client: 'ONGC',
      project: 'Borholla Life Extension Project',
      location: 'Assam, India',
      phase: 'Detailed Engineering',
    },
    projectBackground: {
      intro:
        'The Borholla Life Extension Project involved multidisciplinary brownfield engineering for extending the operational life of aging oil and gas production facilities. Project scope covered:',
      disciplines: [
        'Process',
        'Mechanical',
        'Piping',
        'Civil & Structural',
        'Electrical',
        'Instrumentation',
        'HSE',
      ],
      deliverablesNote:
        'The project contained substantial legacy documentation accumulated over several years.',
    },
    challenge: {
      intro: 'Engineering information was distributed across:',
      bullets: [
        '73 P&IDs',
        '4,860 Pipeline Records',
        '1,248 Instrument Tags',
        '1,540 Vendor Documents',
        '2,900 Equipment References',
      ],
      footnote:
        'Manual verification of consistency between documents represented a major engineering risk.',
    },
    implementation: {
      title: 'CDI deployment',
      intro: 'Cross Document Intelligence was applied to verify consistency across:',
      deliverables: [
        { label: 'P&IDs' },
        { label: 'Datasheets' },
        { label: 'Vendor Documents' },
        { label: 'Line Lists' },
        { label: 'Instrument Index' },
        { label: 'Cable Schedules' },
        { label: 'Cause & Effect Diagrams' },
      ],
    },
    findings: {
      rows: [
        { category: 'Instrument Tag Conflicts', count: 241 },
        { category: 'Line List Mismatches', count: 316 },
        { category: 'Equipment Data Conflicts', count: 118 },
        { category: 'Valve Specification Conflicts', count: 127 },
        { category: 'Vendor Data Mismatches', count: 94 },
        { category: 'Missing Engineering References', count: 176 },
      ],
      total: 1072,
    },
    businessImpact: {
      reviewEffort: {
        title: 'Coordination efficiency',
        conventional: '2,850',
        enabled: '920',
        unit: 'MH',
        reduction: '68%',
        costSaving: '₹38 Lakhs',
      },
      reworkAvoidance: {
        summary: 'Potential field rework prevented across multidisciplinary interface conflicts.',
        costAvoided: '₹2.84 Crore',
      },
      scheduleBenefits: [
        'IDC cycles reduced from 5 to 2',
        'Engineering approval cycle reduced by 29 days',
      ],
      valueTable: [
        { area: 'Engineering Savings', value: '₹38 Lakhs' },
        { area: 'Rework Avoidance', value: '₹2.84 Crore' },
        { area: 'Schedule Benefits', value: '₹72 Lakhs' },
        { area: 'Procurement Efficiency', value: '₹29 Lakhs' },
      ],
      totalValue: '₹4.23 Crore',
    },
    clientOutcome:
      'More than 1,000 multidisciplinary inconsistencies were identified and resolved before construction, significantly reducing IDC effort, field rework risk, and schedule exposure across the brownfield life extension scope.',
  },
  {
    slug: 'rii',
    num: '05',
    moduleKind: 'RII',
    title: 'Revision Impact Intelligence (RII)',
    shortTitle: 'Revision Impact Intelligence',
    icon: GitBranch,
    accent: 'amber',
    status: 'Production',
    projectCaseStudy: true,
    purpose:
      'ADNOC – Block UC01 Wellsite & Pipeline Development | Abu Dhabi, UAE · Detailed Engineering — automated revision impact mapping across 1,780 documents and 7,200 tags during multidisciplinary design changes.',
    metric: 'USD 1.36 Million value delivered',
    marketingQuote:
      '396 downstream impacts identified within hours, protecting over USD 1.3 Million in project value.',
    projectMeta: {
      client: 'ADNOC',
      project: 'Block UC01 Wellsite & Pipeline Development',
      location: 'Abu Dhabi, UAE',
      phase: 'Detailed Engineering',
    },
    projectBackground: {
      intro:
        'The project involved detailed engineering for wellsite facilities and associated pipeline infrastructure supporting ADNOC upstream operations. The engineering package included:',
      disciplines: [
        'Pipeline Systems',
        'Wellhead Facilities',
        'Instrumentation',
        'Telecom',
        'Electrical Systems',
        'Structural Systems',
      ],
    },
    challenge: {
      intro: 'During engineering execution, ADNOC issued multiple revisions associated with:',
      bullets: [
        'Pipeline rerouting',
        'Pressure rating changes',
        'Shutdown philosophy updates',
        'Wellsite modifications',
      ],
      footnote: 'Each revision impacted multiple engineering disciplines.',
    },
    implementation: {
      title: 'RII analysis',
      intro: 'Revision Impact Intelligence automatically mapped dependencies across:',
      deliverables: [
        { label: 'Engineering documents', count: '1,780' },
        { label: 'Tags', count: '7,200' },
        { label: 'Vendor documents', count: 312 },
      ],
    },
    findings: {
      footerLabel: 'Total Impacted Deliverables',
      rows: [
        { category: 'Impacted Drawings', count: 214 },
        { category: 'Impacted Datasheets', count: 118 },
        { category: 'Impacted Calculations', count: 41 },
        { category: 'Impacted Vendor Packages', count: 23 },
      ],
      total: 396,
    },
    businessImpact: {
      reviewEffort: {
        title: 'Engineering coordination',
        rowLabel: 'Revision assessment duration',
        conventional: '14 Days',
        enabled: '2 Days',
        reduction: '86%',
      },
      costAvoidance: {
        title: 'Cost avoidance',
        summary: 'Potential downstream engineering and construction impacts avoided:',
        costAvoided: 'USD 615,000',
      },
      procurementBenefits: {
        summary: 'Potential procurement errors avoided:',
        value: 'USD 180,000',
      },
      constructionBenefits: {
        summary: 'Potential site modification costs avoided:',
        value: 'USD 420,000',
      },
      valueTable: [
        { area: 'Engineering Savings', value: 'USD 145,000' },
        { area: 'Procurement Savings', value: 'USD 180,000' },
        { area: 'Construction Savings', value: 'USD 420,000' },
        { area: 'Risk Avoidance', value: 'USD 615,000' },
      ],
      totalValue: 'USD 1.36 Million',
    },
    clientOutcome:
      'Revision impact assessment was compressed from 14 days to 2 days, with 396 downstream deliverable impacts identified within hours — protecting over USD 1.3 Million in engineering, procurement, and construction value across the wellsite and pipeline scope.',
  },
  {
    slug: 'cri',
    num: '04',
    moduleKind: 'CRI',
    title: 'Construction Review Intelligence (CRI)',
    shortTitle: 'Construction Review Intelligence',
    icon: HardHat,
    accent: 'slate',
    status: 'Production',
    projectCaseStudy: true,
    purpose:
      'ONGC – Assam Geleki Compressor Station Project | Assam, India · Detailed Engineering — constructability review across 3D models, IFC drawings, and routing layouts prior to site execution.',
    metric: '₹3.63 Crore value delivered',
    marketingQuote:
      '467 constructability issues identified before site execution, preventing ₹3.63 Crore of construction risk.',
    projectMeta: {
      client: 'ONGC',
      project: 'Assam Geleki Compressor Station Project',
      location: 'Assam, India',
      phase: 'Detailed Engineering',
    },
    projectBackground: {
      intro:
        'The project team executed multidisciplinary detailed engineering for a new compressor station facility comprising:',
      disciplines: [
        'Process Systems',
        'Compression Facilities',
        'Mechanical Equipment',
        'Piping Networks',
        'Structural Facilities',
        'Electrical Systems',
        'Instrumentation Systems',
        'Fire & Gas Systems',
      ],
      closure:
        'The project involved extensive brownfield tie-ins with existing ONGC facilities, making constructability and execution planning critical to project success.',
    },
    challenge: {
      intro:
        'During IFC preparation, ONGC required assurance that engineering deliverables were fully constructible without generating excessive field modifications. Key risks included:',
      bullets: [
        'Equipment access constraints',
        'Crane handling restrictions',
        'Pipe rack congestion',
        'Maintenance clearance violations',
        'Structural interferences',
        'Electrical routing conflicts',
      ],
    },
    implementation: {
      title: 'CRI deployment',
      intro: 'Construction Review Intelligence analyzed:',
      deliverables: [
        { label: '3D Model' },
        { label: 'IFC Drawings' },
        { label: 'Plot Plans' },
        { label: 'Equipment Layouts' },
        { label: 'Pipe Routing Models' },
        { label: 'Cable Routing Layouts' },
        { label: 'Structural Models' },
      ],
    },
    findings: {
      rows: [
        { category: 'Pipe Routing Conflicts', count: 162 },
        { category: 'Equipment Access Issues', count: 74 },
        { category: 'Maintenance Clearance Violations', count: 51 },
        { category: 'Structural Interferences', count: 68 },
        { category: 'Cable Tray Congestions', count: 83 },
        { category: 'Construction Sequencing Risks', count: 29 },
      ],
      total: 467,
    },
    businessImpact: {
      reworkAvoidance: {
        title: 'Construction rework prevention',
        summary: 'Potential field modifications avoided:',
        costAvoided: '₹2.15 Crore',
      },
      productivityImprovement: {
        title: 'Construction productivity improvement',
        summary: 'Estimated reduction in site disruption:',
        reduction: '31%',
        value: '₹42 Lakhs',
      },
      scheduleImpact: {
        title: 'Schedule impact',
        summary: 'Potential construction delay avoided:',
        days: '24 Days',
        equivalentValue: '₹78 Lakhs',
      },
      safetyBenefits: [
        'Reduced work-at-height rework',
        'Reduced hot work modifications',
        'Reduced lifting operation risks',
      ],
      valueTable: [
        { area: 'Construction Rework Avoidance', value: '₹2.15 Crore' },
        { area: 'Schedule Savings', value: '₹78 Lakhs' },
        { area: 'Productivity Improvement', value: '₹42 Lakhs' },
        { area: 'Site Coordination Savings', value: '₹28 Lakhs' },
      ],
      totalValue: '₹3.63 Crore',
    },
    clientOutcome:
      '467 constructability issues were identified and resolved before site execution — preventing ₹2.15 Crore in field rework, avoiding 24 days of construction delay, and improving site productivity by an estimated 31% across the brownfield compressor station scope.',
  },
  {
    slug: 'pri',
    num: '08',
    moduleKind: 'PRI',
    title: 'Project Risk Intelligence (PRI)',
    shortTitle: 'Project Risk Intelligence',
    icon: Shield,
    accent: 'rose',
    status: 'Production',
    projectCaseStudy: true,
    purpose:
      'Gazprom – Sarqala 2 & 5 Wellhead and Pipeline Project | Iraq · Detailed Engineering — predictive risk intelligence across engineering, procurement, schedule, and vendor performance.',
    metric: 'USD 1.69 Million value delivered',
    marketingQuote:
      '59 project risks predicted before they became schedule delays, protecting USD 1.69 Million in project value.',
    projectMeta: {
      client: 'Gazprom',
      project: 'Sarqala 2 & 5 Wellhead and Pipeline Project',
      location: 'Iraq',
      phase: 'Detailed Engineering',
    },
    projectBackground: {
      intro: 'The project involved engineering of:',
      disciplines: [
        'Wellhead Facilities',
        'Flowlines',
        'Gathering Systems',
        'Electrical Systems',
        'Instrumentation',
        'Telecom Infrastructure',
      ],
      closure:
        'The project schedule was highly aggressive due to production startup commitments.',
    },
    challenge: {
      intro: 'Project management required early visibility of:',
      bullets: [
        'Engineering bottlenecks',
        'Procurement delays',
        'Critical path slippages',
        'Vendor performance risks',
      ],
      footnote: 'Traditional reporting was reactive rather than predictive.',
    },
    implementation: {
      title: 'PRI deployment',
      intro: 'Project Risk Intelligence analyzed:',
      deliverables: [
        { label: 'Engineering Progress Reports' },
        { label: 'Procurement Status Reports' },
        { label: 'Vendor Data Tracking' },
        { label: 'Project Schedule' },
        { label: 'Resource Histograms' },
      ],
    },
    findings: {
      title: 'AI predictions',
      footerLabel: 'Total Early Warnings',
      rows: [
        { category: 'Critical Path Risks', count: 11 },
        { category: 'Vendor Delay Risks', count: 8 },
        { category: 'Engineering Bottlenecks', count: 14 },
        { category: 'Procurement Risks', count: 17 },
        { category: 'Interface Risks', count: 9 },
      ],
      total: 59,
    },
    businessImpact: {
      scheduleImpact: {
        title: 'Delay prevention',
        summary: 'Potential project delay avoided:',
        days: '38 Days',
      },
      costAvoidance: {
        title: 'Cost avoidance',
        summary: 'Avoided delay-related project costs:',
        costAvoided: 'USD 1.12 Million',
      },
      reviewEffort: {
        title: 'Management visibility',
        rowLabel: 'Project reporting cycle',
        conventional: '10 Days',
        enabled: '2 Days',
        reduction: '80%',
      },
      valueTable: [
        { area: 'Delay Avoidance', value: 'USD 1.12 Million' },
        { area: 'Resource Optimization', value: 'USD 185,000' },
        { area: 'Procurement Recovery', value: 'USD 290,000' },
        { area: 'Management Efficiency', value: 'USD 95,000' },
      ],
      totalValue: 'USD 1.69 Million',
    },
    clientOutcome:
      '59 project risks were predicted before they became schedule delays — avoiding 38 days of potential slippage, compressing the reporting cycle from 10 days to 2 days, and protecting USD 1.69 Million in project value across the Sarqala 2 & 5 wellhead and pipeline scope.',
  },
  {
    slug: 'edi',
    num: '06',
    moduleKind: 'EDI',
    title: 'Engineering Decision Intelligence (EDI)',
    shortTitle: 'Engineering Decision Intelligence',
    icon: Lightbulb,
    accent: 'indigo',
    status: 'Production',
    projectCaseStudy: true,
    purpose:
      'BIOLAB – Concept Engineering of Chemical Blending Facility | Saudi Arabia · Concept Engineering — 34 engineering alternatives evaluated in days instead of weeks.',
    metric: 'USD 2.11 Million value delivered',
    demoVideoUrl: 'https://youtu.be/S1-bKjYP3uk',
    marketingQuote:
      '34 engineering alternatives evaluated in days instead of weeks, generating USD 2.11 Million in project value.',
    projectMeta: {
      client: 'BIOLAB',
      project: 'Concept Engineering of Chemical Blending Facility',
      location: 'Saudi Arabia',
      phase: 'Concept Engineering',
    },
    projectBackground: {
      intro:
        'The project team executed concept engineering for a new chemical blending facility involving:',
      disciplines: [
        'Process Design',
        'Equipment Sizing',
        'Utility Systems',
        'Tank Farm Design',
        'Instrumentation Philosophy',
        'HSE Studies',
      ],
      closure:
        'The project required rapid evaluation of multiple design alternatives before FEED approval.',
    },
    challenge: {
      intro:
        'The client wanted faster engineering decision-making during concept development. Key questions included:',
      bullets: [
        'Tank sizing alternatives',
        'Pump selection strategies',
        'Utility optimization',
        'Plot plan options',
        'CAPEX optimization opportunities',
      ],
      footnote:
        'Traditionally these decisions require multiple engineering workshops and weeks of analysis.',
    },
    implementation: {
      title: 'EDI deployment',
      intro: 'Engineering Decision Intelligence provided:',
      deliverables: [
        { label: 'Design alternative generation' },
        { label: 'Equipment selection guidance' },
        { label: 'CAPEX comparison' },
        { label: 'Utility optimization studies' },
        { label: 'Process design recommendations' },
      ],
    },
    findings: {
      title: 'AI recommendations generated',
      footerLabel: 'Total Recommendations',
      rows: [
        { category: 'Design Alternatives Evaluated', count: 34 },
        { category: 'Equipment Selection Studies', count: 18 },
        { category: 'Utility Optimization Opportunities', count: 11 },
        { category: 'CAPEX Reduction Recommendations', count: 22 },
        { category: 'Engineering Decision Packages', count: 41 },
      ],
      total: 126,
    },
    businessImpact: {
      reviewEffort: {
        title: 'Engineering productivity',
        rowLabel: 'Concept development duration',
        conventional: '14 Weeks',
        enabled: '9 Weeks',
        reduction: '36%',
      },
      costAvoidance: {
        title: 'CAPEX optimization',
        summary: 'Identified savings through equipment and layout optimization:',
        costAvoided: 'USD 1.45 Million',
      },
      resourceOptimization: {
        title: 'Engineering efficiency',
        summary: 'Engineering manhours reduced:',
        reduction: '4,600 MH',
        value: 'USD 230,000',
      },
      scheduleBenefits: ['Client approval cycle reduced by 5 weeks'],
      valueTable: [
        { area: 'CAPEX Optimization', value: 'USD 1.45 Million' },
        { area: 'Engineering Savings', value: 'USD 230,000' },
        { area: 'Schedule Acceleration', value: 'USD 310,000' },
        { area: 'Decision-Making Efficiency', value: 'USD 120,000' },
      ],
      totalValue: 'USD 2.11 Million',
    },
    clientOutcome:
      'Concept development was compressed from 14 weeks to 9 weeks with 34 design alternatives and 22 CAPEX reduction recommendations evaluated before FEED approval — saving USD 1.45 Million in capital costs and 4,600 engineering manhours across the chemical blending facility scope.',
  },
  {
    slug: 'pci',
    num: '07',
    moduleKind: 'PCI',
    title: 'Project Controls Intelligence (PCI)',
    shortTitle: 'Project Controls Intelligence',
    icon: TrendingUp,
    accent: 'cyan',
    status: 'Production',
    projectCaseStudy: true,
    purpose:
      'Sumitomo SHI FW – Liquid Air Energy Storage (LAES) Project | Finland · Concept & Detailed Engineering Support — AI-driven project controls and predictive planning across schedule, resources, and deliverable progress.',
    metric: 'USD 1.23 Million value delivered',
    marketingQuote:
      '94% forecast accuracy achieved through AI-driven project controls and predictive planning.',
    projectMeta: {
      client: 'Sumitomo SHI FW',
      project: 'Liquid Air Energy Storage (LAES) Project',
      location: 'Finland',
      phase: 'Concept & Detailed Engineering Support',
    },
    projectBackground: {
      intro:
        'The LAES project involved innovative energy storage technology requiring close monitoring of engineering progress, deliverable status, and resource utilization.',
      closure:
        'The client required enhanced forecasting capability to support investment decisions and milestone planning.',
    },
    challenge: {
      intro: 'Management faced difficulties in:',
      bullets: [
        'Forecasting engineering completion',
        'Resource allocation',
        'Schedule performance measurement',
        'Recovery planning',
      ],
      footnote:
        'Traditional project controls reports were backward-looking and manually intensive.',
    },
    implementation: {
      title: 'PCI deployment',
      intro: 'Project Controls Intelligence integrated:',
      deliverables: [
        { label: 'Primavera Schedule' },
        { label: 'Resource Reports' },
        { label: 'Progress Reports' },
        { label: 'Deliverable Registers' },
        { label: 'Engineering Status Reports' },
      ],
    },
    findings: {
      title: 'Analysis results',
      footerLabel: 'Total Analysis Outputs',
      rows: [
        { category: 'Critical Path Activities Monitored', count: 287 },
        { category: 'Forecasted Delays Identified', count: 16 },
        { category: 'Resource Overloads Detected', count: 12 },
        { category: 'Recovery Opportunities Generated', count: 24 },
      ],
      total: 339,
    },
    businessImpact: {
      reviewEffort: {
        title: 'Planning efficiency',
        rowLabel: 'Project controls effort',
        conventional: 'Baseline',
        enabled: 'PCI-assisted',
        reduction: '58%',
        savingsLabel: 'Value',
        costSaving: 'USD 140,000',
      },
      forecastAccuracy: {
        title: 'Forecast accuracy',
        summary: 'Schedule forecast accuracy improved from:',
        from: '68%',
        to: '94%',
      },
      resourceOptimization: {
        title: 'Resource optimization',
        summary: 'Reduction in non-productive engineering hours:',
        reduction: '3,200 MH',
        value: 'USD 320,000',
      },
      scheduleImpact: {
        title: 'Delay mitigation',
        summary: 'Potential schedule slippage prevented:',
        days: '21 Days',
        equivalentValue: 'USD 680,000',
      },
      valueTable: [
        { area: 'Resource Optimization', value: 'USD 320,000' },
        { area: 'Delay Avoidance', value: 'USD 680,000' },
        { area: 'Planning Efficiency', value: 'USD 140,000' },
        { area: 'Management Reporting', value: 'USD 90,000' },
      ],
      totalValue: 'USD 1.23 Million',
    },
    clientOutcome:
      'Project controls effort was reduced by 58%, schedule forecast accuracy improved from 68% to 94%, and 21 days of potential schedule slippage were mitigated — generating USD 1.23 Million in value across resource optimization, delay avoidance, and management reporting for the LAES concept and detailed engineering scope.',
  },
];

/** Ordered 01–08; throws in dev if a platform module is missing a case study. */
export const caseStudies = CASE_STUDY_SLUGS.map((slug) => {
  const study = caseStudiesBySlug.find((item) => item.slug === slug);
  if (!study) {
    throw new Error(`Missing case study for module "${slug}"`);
  }
  return study;
});

export function getCaseStudyBySlug(slug) {
  return caseStudies.find((study) => study.slug === slug) ?? null;
}
