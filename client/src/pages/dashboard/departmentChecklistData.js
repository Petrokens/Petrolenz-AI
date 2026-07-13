/** Process deliverables with typical supporting documents / inputs (reference only). */
const processChecklistItems = [
  {
    title:
      'PROCESS DESIGN BASIS (PDB) / BASIS OF DESIGN (BOD) / DESIGN PHILOSOPHY PROCESS CHECKLIST',
    supportDocuments:
      'Client requirements / ITB; FEED package; site data (meteorological, soil, environmental); product specifications; applicable codes and standards (API, ASME, ISO); statutory regulations.',
  },
  {
    title:
      'PROCESS FLOW DIAGRAMS (PFDs) / UTILITY FLOW DIAGRAMS (UFDs) / BLOCK FLOW DIAGRAMS CHECKLIST',
    supportDocuments:
      'Heat and material balance; process simulation models; client process description; FEED PFDs; operating conditions.',
  },
  {
    title:
      'HEAT AND MATERIAL BALANCE (H&MB) TABLES / REPORTS PROCESS CHECKLIST',
    supportDocuments:
      'Process simulation software outputs (HYSYS, UniSim, etc.); thermodynamic data; feed composition; operating scenarios.',
  },
  {
    title:
      'PIPING AND INSTRUMENTATION DIAGRAMS (P&IDs) DEVELOPMENT, ISSUE FOR REVIEW, AFC, AS-BUILT CHECKLIST',
    supportDocuments:
      'PFDs; H&MB; process data sheets; line sizing and hydraulic calculations; equipment datasheets; HAZOP recommendations; client P&ID standard; piping material specification.',
  },
  {
    title:
      'PROCESS DATA SHEETS (FOR EQUIPMENT AND INSTRUMENTS) PROCESS CHECKLIST',
    supportDocuments:
      'P&IDs; H&MB; sizing calculations (vessels, pumps, exchangers, PSVs, etc.); vendor preliminary data.',
  },
  {
    title: 'LINE LIST / LINE DESIGNATION TABLE (LDT) PROCESS CHECKLIST',
    supportDocuments:
      'P&IDs; process calculations; material selection report; piping material specification (PMS); corrosion study.',
  },
  {
    title: 'EQUIPMENT LIST / PROCESS EQUIPMENT LIST PROCESS CHECKLIST',
    supportDocuments: 'P&IDs; mechanical datasheets; vendor data.',
  },
  {
    title:
      'PROCESS DESIGN CALCULATIONS (HYDRAULICS, PUMP SIZING, VESSEL SIZING, HEAT EXCHANGER SIZING, ETC.) CHECKLIST',
    supportDocuments:
      'Simulation results; fluid properties; line list; equipment datasheets; codes (API, TEMA, etc.).',
  },
  {
    title:
      'PRESSURE SAFETY VALVE (PSV) / RELIEF AND BLOWDOWN STUDY / FLARE STUDY PROCESS CHECKLIST',
    supportDocuments:
      'P&IDs; H&MB; overpressure scenarios; API 520/521/537; process design basis; HAZOP.',
  },
  {
    title:
      'OPERATING AND CONTROL PHILOSOPHY / SAFEGUARDING PHILOSOPHY / ESD PHILOSOPHY CHECKLIST',
    supportDocuments:
      'P&IDs; HAZOP/LOPA reports; client operating guidelines; safety requirements.',
  },
  {
    title: 'CAUSE AND EFFECT (C&E) MATRIX (PROCESS PART) PROCESS CHECKLIST',
    supportDocuments: 'HAZOP; P&IDs; control philosophy; SIL study.',
  },
  {
    title: 'PROCESS SIMULATION MODELS / REPORTS PROCESS CHECKLIST',
    supportDocuments: 'Feed data; thermodynamic packages; operating cases.',
  },
  {
    title:
      'PERFORMANCE TEST PROCEDURE / GUARANTEE TEST RUN PROCEDURE PROCESS CHECKLIST',
    supportDocuments: 'Process design basis; equipment datasheets; client specifications.',
  },
];

/** Piping deliverables with typical supporting documents / inputs (reference only). */
const pipingChecklistItems = [
  {
    title:
      'PLOT PLAN / OVERALL SITE PLOT PLAN / UNIT PLOT PLANS PIPING CHECKLIST',
    supportDocuments:
      'Process plot plan inputs; equipment arrangement; civil site survey / geotechnical report; client master plot plan; piping design basis.',
  },
  {
    title: 'EQUIPMENT ARRANGEMENT / LAYOUT DRAWINGS PIPING CHECKLIST',
    supportDocuments:
      'Plot plan; P&IDs; mechanical equipment datasheets; nozzle orientation; maintenance and operability requirements.',
  },
  {
    title:
      'PIPING GENERAL ARRANGEMENT DRAWINGS (GADS / PLANS, SECTIONS, DETAILS) CHECKLIST',
    supportDocuments:
      'P&IDs; equipment layout; plot plan; piping material specification (PMS); stress analysis; 3D model.',
  },
  {
    title: 'PIPING 3D MODEL (30% / 60% / 90% MODEL REVIEWS) CHECKLIST',
    supportDocuments:
      'P&IDs; line list; equipment nozzle drawings; civil / structural drawings; cable tray routes.',
  },
  {
    title:
      'PIPING ISOMETRICS / FABRICATION ISOMETRICS WITH BOM PIPING CHECKLIST',
    supportDocuments:
      'Piping layouts / GADs; line list; stress analysis; pipe support drawings; PMS; 3D model extraction.',
  },
  {
    title:
      'PIPING MATERIAL SPECIFICATION (PMS) / PIPING CLASS SHEETS / VALVE DATASHEETS / SPECIALTY ITEMS LIST CHECKLIST',
    supportDocuments:
      'Process line list and conditions; material selection and corrosion study; ASME B31.3; API; client material specifications.',
  },
  {
    title:
      'PIPE WALL THICKNESS CALCULATIONS / STRESS ANALYSIS REPORTS (CAESAR II / AUTOPIPE) CHECKLIST',
    supportDocuments:
      'Line list; operating and design conditions; PMS; support types; nozzle loads; seismic / wind data.',
  },
  {
    title: 'PIPE SUPPORT DRAWINGS / DETAILS / STANDARD SUPPORTS CHECKLIST',
    supportDocuments:
      'Stress analysis; piping layouts; civil / structural drawings; load data.',
  },
  {
    title:
      'MATERIAL TAKE-OFF (MTO) BULK (ZERO / INTERMEDIATE / FINAL) / WEIGHTED MTO PIPING CHECKLIST',
    supportDocuments: '3D model; isometrics; GADs; PMS; vendor data.',
  },
  {
    title: 'TIE-IN LIST / BATTERY LIMIT SCHEDULE PIPING CHECKLIST',
    supportDocuments:
      'P&IDs; plot plan; existing plant data; client interface drawings.',
  },
  {
    title:
      'HYDROTEST / PNEUMATIC TEST PHILOSOPHY / CLEANING AND FLUSHING PROCEDURE CHECKLIST',
    supportDocuments:
      'Line list; PMS; P&IDs; client specifications; ASME B31.3.',
  },
  {
    title: 'PIPING DESIGN BASIS / PIPING PHILOSOPHY CHECKLIST',
    supportDocuments:
      'Process design basis; client specifications; codes and standards.',
  },
];


/** Pipeline deliverables with typical supporting documents / inputs (reference only). */
const pipelineChecklistItems = [
  {
    title:
      'PIPELINE DESIGN BASIS / PHILOSOPHY / ROUTE SELECTION REPORT PIPELINE CHECKLIST',
    supportDocuments:
      'Process design basis; FEED package; client route survey; environmental and statutory requirements; codes (ASME B31.4 / B31.8, API 5L, DNV).',
  },
  {
    title:
      'PIPELINE ALIGNMENT SHEETS / ROUTE MAPS / PROFILE DRAWINGS (LONGITUDINAL AND CROSSING PROFILES) CHECKLIST',
    supportDocuments:
      'Topographical survey; geotechnical / borehole data; obstacle / crossing list; GIS data; process flow requirements.',
  },
  {
    title:
      'PIPELINE MATERIAL SPECIFICATION / LINEPIPE DATASHEETS / VALVE AND FITTINGS DATASHEETS CHECKLIST',
    supportDocuments:
      'Process fluid properties; corrosion study; material selection report; ASME B31.4 / B31.8; API 5L.',
  },
  {
    title:
      'PIPELINE WALL THICKNESS CALCULATION REPORT / ON-BOTTOM STABILITY / BUOYANCY CONTROL CALCULATIONS CHECKLIST',
    supportDocuments:
      'Operating and design conditions; fluid data; soil properties; metocean data (offshore); codes.',
  },
  {
    title:
      'PIPELINE STRESS ANALYSIS REPORT (STATIC + DYNAMIC + SEISMIC) / EXPANSION / ANCHOR BLOCK DESIGN CHECKLIST',
    supportDocuments:
      'Alignment sheets; operating temperatures and pressures; soil data; crossing details; CAESAR II or equivalent.',
  },
  {
    title:
      'PIPELINE CROSSING DESIGN (ROAD, RIVER, RAIL, CABLE) / HDD / MICROTUNNELING DRAWINGS AND CALCULATIONS CHECKLIST',
    supportDocuments:
      'Alignment sheets; geotechnical report; existing utility drawings; regulatory requirements.',
  },
  {
    title:
      'CATHODIC PROTECTION (CP) DESIGN / SACRIFICIAL ANODE OR ICCP DRAWINGS AND CALCULATIONS PIPELINE CHECKLIST',
    supportDocuments:
      'Soil resistivity survey; pipeline material and coating specification; coating damage assumptions; codes.',
  },
  {
    title:
      'PIPELINE COATING SPECIFICATION / FIELD JOINT COATING / INTERNAL LINING SPECIFICATION CHECKLIST',
    supportDocuments:
      'Corrosion study; material specification; environmental conditions; client requirements.',
  },
  {
    title:
      'PIPELINE HYDROSTATIC TEST PHILOSOPHY / PROCEDURE / PIGGING AND CLEANING PHILOSOPHY CHECKLIST',
    supportDocuments:
      'Pipeline material specification; ASME B31.4 / B31.8; line list; client operations philosophy.',
  },
  {
    title:
      'PIPELINE TIE-IN LIST / BATTERY LIMIT SCHEDULE / SLUG CATCHER (IF APPLICABLE) DESIGN CHECKLIST',
    supportDocuments:
      'P&IDs / process data; plot plan / alignment sheets; existing facilities drawings.',
  },
  {
    title:
      'PIPELINE CONSTRUCTION SPECIFICATION / AS-BUILT SURVEY AND DRAWINGS / AS-LAID REPORTS CHECKLIST',
    supportDocuments:
      'Design basis; alignment sheets; welding procedures; NDT specifications; client construction requirements.',
  },
  {
    title:
      'PIPELINE MTO (LINEPIPE, VALVES, FITTINGS, BENDS, COATINGS) / BARRED TEES / PIG TRAPS SPECIFICATIONS CHECKLIST',
    supportDocuments:
      'Alignment sheets; stress analysis; material specification; crossing designs.',
  },
  {
    title:
      'PIPELINE RISK ASSESSMENT / HAZID / QUANTITATIVE RISK ASSESSMENT (QRA) FOR PIPELINE SECTION CHECKLIST',
    supportDocuments:
      'Alignment sheets; process data; population density; environmental sensitivity.',
  },
];


/** Civil and structural deliverables with typical supporting documents / inputs (reference only). */
const civilChecklistItems = [
  {
    title:
      'GEOTECHNICAL / SOIL INVESTIGATION REPORT (INPUT) CIVIL AND STRUCTURAL CHECKLIST',
    supportDocuments: 'Site survey; borehole data; laboratory tests.',
  },
  {
    title:
      'CIVIL AND STRUCTURAL DESIGN BASIS / CRITERIA CIVIL AND STRUCTURAL CHECKLIST',
    supportDocuments:
      'Geotechnical report; plot plan; wind / seismic data (IS / ASCE); client specifications; codes (ACI, AISC, IS 456 / 800).',
  },
  {
    title:
      'FOUNDATION LOCATION PLAN / FOUNDATION DRAWINGS (PILES, RAFT, ISOLATED, ETC.) CHECKLIST',
    supportDocuments:
      'Equipment arrangement; load data from mechanical / piping (static and dynamic); geotechnical report.',
  },
  {
    title:
      'STRUCTURAL STEEL DESIGN AND ANALYSIS / GA DRAWINGS / FABRICATION DRAWINGS / DETAILS CHECKLIST',
    supportDocuments:
      'Plot plan; piping support loads; equipment loads; cable tray and pipe rack loads; wind / seismic analysis.',
  },
  {
    title:
      'CONCRETE DESIGN AND DETAILING (REBAR SCHEDULES, FORMWORK DRAWINGS) CIVIL AND STRUCTURAL CHECKLIST',
    supportDocuments:
      'Foundation drawings; structural analysis; codes (ACI / IS).',
  },
  {
    title:
      'BUILDING / CONTROL ROOM / SUBSTATION ARCHITECTURAL AND STRUCTURAL PLANS, ELEVATIONS, SECTIONS CHECKLIST',
    supportDocuments:
      'Equipment layout; piping GA; electrical / instrument requirements; HVAC loads; fire proofing specifications.',
  },
  {
    title:
      'PIPE RACK / EQUIPMENT SUPPORT STRUCTURES / PLATFORMS, LADDERS, STAIRWAYS DRAWINGS CHECKLIST',
    supportDocuments:
      'Piping layouts; stress analysis; maintenance access requirements.',
  },
  {
    title:
      'ROADS, PAVING, GRADING, DRAINAGE, UNDERGROUND SERVICES (OILY WATER, SEWER, FIREWATER) LAYOUTS CHECKLIST',
    supportDocuments:
      'Plot plan; civil design basis; hydrological data; utility requirements.',
  },
  {
    title:
      'EARTHWORKS / EXCAVATION DRAWINGS / BACKFILLING SPECIFICATIONS CIVIL AND STRUCTURAL CHECKLIST',
    supportDocuments: 'Site survey; geotechnical report; grading plan.',
  },
  {
    title:
      'STRUCTURAL BILL OF QUANTITIES (BOQ) / MTO CIVIL AND STRUCTURAL CHECKLIST',
    supportDocuments: 'Structural drawings; analysis reports.',
  },
];

/** Mechanical rotating equipment deliverables with supporting documents / inputs (reference only). */
const mechanicalRotatingChecklistItems = [
  {
    title:
      'MECHANICAL DATA SHEETS (MDS) / SPECIFICATIONS FOR PUMPS, COMPRESSORS, TURBINES, FANS, BLOWERS ROTATING CHECKLIST',
    supportDocuments:
      'Process data sheets; P&IDs; utility requirements; API standards (610, 617, 674, etc.); vendor preliminary data.',
  },
  {
    title: 'EQUIPMENT LIST / ROTATING EQUIPMENT LIST MECHANICAL ROTATING CHECKLIST',
    supportDocuments: 'P&IDs; mechanical datasheets.',
  },
  {
    title:
      'DRIVER (MOTOR / TURBINE) SELECTION AND DATASHEETS MECHANICAL ROTATING CHECKLIST',
    supportDocuments:
      'Electrical motor list; power requirements; mechanical MDS.',
  },
  {
    title:
      'VENDOR DRAWINGS / CERTIFIED DRAWINGS / GA DRAWINGS REVIEW MECHANICAL ROTATING CHECKLIST',
    supportDocuments:
      'MDS; piping interface; electrical and instrument hook-ups.',
  },
  {
    title:
      'ALIGNMENT AND INSTALLATION DRAWINGS / FOUNDATION INTERFACE MECHANICAL ROTATING CHECKLIST',
    supportDocuments: 'Civil foundation drawings; vendor data.',
  },
  {
    title:
      'EQUIPMENT OPERATING AND MAINTENANCE (O&M / IOM) MANUALS REVIEW MECHANICAL ROTATING CHECKLIST',
    supportDocuments:
      'Vendor data; MDS; site conditions; client philosophy.',
  },
  {
    title:
      'PERFORMANCE TEST PROCEDURE / FAT / SAT PROCEDURES MECHANICAL ROTATING CHECKLIST',
    supportDocuments: 'MDS; process guarantees; API standards.',
  },
];

/** Mechanical static equipment deliverables with supporting documents / inputs (reference only). */
const mechanicalStaticChecklistItems = [
  {
    title:
      'MECHANICAL DESIGN BASIS / EQUIPMENT DESIGN PHILOSOPHY MECHANICAL STATIC CHECKLIST',
    supportDocuments:
      'Process design basis; client specifications; codes (ASME VIII, API 650 / 620 / 653).',
  },
  {
    title:
      'MECHANICAL DATA SHEETS (MDS) FOR VESSELS, COLUMNS, TANKS, HEAT EXCHANGERS, FILTERS, ETC. CHECKLIST',
    supportDocuments:
      'Process data sheets; P&IDs; sizing calculations; material selection; nozzle loads.',
  },
  {
    title:
      'VESSEL / TANK NOZZLE ORIENTATION AND PLATFORM DRAWINGS MECHANICAL STATIC CHECKLIST',
    supportDocuments: 'P&IDs; piping layouts; maintenance requirements.',
  },
  {
    title:
      'EQUIPMENT FABRICATION / SHOP DRAWINGS (VENDOR) REVIEW AND APPROVAL MECHANICAL STATIC CHECKLIST',
    supportDocuments: 'MDS; process datasheets; client specifications; codes.',
  },
  {
    title:
      'EQUIPMENT INSTALLATION / TRIM / ASSEMBLY DRAWINGS MECHANICAL STATIC CHECKLIST',
    supportDocuments:
      'Civil foundation drawings; piping isometrics; plot plan.',
  },
  {
    title:
      'PRESSURE VESSEL CALCULATIONS / DESIGN REPORTS MECHANICAL STATIC CHECKLIST',
    supportDocuments:
      'MDS; process conditions; ASME code software outputs.',
  },
];

const mechanicalChecklistTitles = [
  'MECHANICAL EQUIPMENT LIST CHECKLIST',
  'ROTATING EQUIPMENT DATA CHECKLIST',
  'STATIC EQUIPMENT DATA CHECKLIST',
  'MECHANICAL DATASHEET CHECKLIST',
  'NOZZLE ORIENTATION CHECKLIST',
  'MECHANICAL VENDOR DOCUMENT CHECKLIST',
  'MECHANICAL INSTALLATION CHECKLIST',
  'MECHANICAL CALCULATION CHECKLIST',
  'MECHANICAL SPECIFICATION CHECKLIST',
  'MECHANICAL INTERFACE CHECKLIST',
  'MECHANICAL MTO CHECKLIST',
  'MECHANICAL COMMISSIONING CHECKLIST',
  'LUBE OIL SYSTEM CHECKLIST',
  'SEALING SYSTEM ROTATING CHECKLIST',
  'COUPLING AND ALIGNMENT CHECKLIST',
  'BASEPLATE AND GROUTING CHECKLIST',
  'ANTI-VIBRATION MOUNT CHECKLIST',
  'MECHANICAL SPARE PARTS LIST CHECKLIST',
  'LONG-TERM STORAGE PRESERVATION CHECKLIST',
  'FACTORY ACCEPTANCE TEST CHECKLIST',
  'SITE ACCEPTANCE TEST CHECKLIST',
  'MECHANICAL PERFORMANCE TEST CHECKLIST',
  'TURBINE STEAM SYSTEM CHECKLIST',
  'GAS TURBINE PACKAGE CHECKLIST',
  'RECIPROCATING COMPRESSOR CHECKLIST',
  'CENTRIFUGAL COMPRESSOR CHECKLIST',
  'COOLING TOWER MECHANICAL CHECKLIST',
  'AIR COOLER MECHANICAL CHECKLIST',
  'SHELL AND TUBE EXCHANGER CHECKLIST',
  'PLATE EXCHANGER CHECKLIST',
  'FIRED HEATER MECHANICAL CHECKLIST',
  'BOILER MECHANICAL CHECKLIST',
  'PRESSURE VESSEL U-STAMP CHECKLIST',
  'STORAGE TANK API CHECKLIST',
  'COLUMN INTERNALS MECHANICAL CHECKLIST',
  'AGITATOR AND MIXER CHECKLIST',
  'CONVEYOR SYSTEM CHECKLIST',
  'CRANE AND HOIST CHECKLIST',
  'ELEVATOR AND LIFT CHECKLIST',
  'HVAC EQUIPMENT MECHANICAL INTERFACE CHECKLIST',
  'PACKAGE UNIT SKID CHECKLIST',
  'MECHANICAL LIFTING PLAN CHECKLIST',
  'RIGGING AND HANDLING CHECKLIST',
  'MAINTENANCE ACCESS MECHANICAL CHECKLIST',
  'NOISE AND VIBRATION MECHANICAL CHECKLIST',
  'MECHANICAL GUARDING CHECKLIST',
  'LOCKOUT/TAGOUT MECHANICAL CHECKLIST',
  'MECHANICAL AS-BUILT CHECKLIST',
  'WARRANTY AND O&M MANUAL CHECKLIST',
  'MECHANICAL TURNOVER DOSSIER CHECKLIST',
  'MECHANICAL RELIABILITY REVIEW CHECKLIST',
];

/** Electrical deliverables with typical supporting documents / inputs (reference only). */
const electricalChecklistItems = [
  {
    title:
      'ELECTRICAL DESIGN BASIS / PHILOSOPHY / LOAD PHILOSOPHY ELECTRICAL CHECKLIST',
    supportDocuments:
      'Process power requirements; mechanical datasheets; client electrical specifications; area classification.',
  },
  {
    title:
      'ELECTRICAL LOAD LIST / MOTOR LIST / POWER DISTRIBUTION LIST ELECTRICAL CHECKLIST',
    supportDocuments:
      'Process equipment list; mechanical rotating MDS; utility consumption.',
  },
  {
    title:
      'SINGLE LINE DIAGRAMS (SLDS) MAIN / AUXILIARY / EMERGENCY ELECTRICAL CHECKLIST',
    supportDocuments:
      'Load list; SLD philosophy; codes (IEC, NEC, IS); short circuit and load flow studies.',
  },
  {
    title:
      'ELECTRICAL EQUIPMENT DATASHEETS / SPECIFICATIONS (TRANSFORMERS, SWITCHGEAR, MCC, UPS, DG SETS) ELECTRICAL CHECKLIST',
    supportDocuments:
      'Load list; SLDs; hazardous area classification; vendor data.',
  },
  {
    title:
      'CABLE SIZING CALCULATIONS / VOLTAGE DROP / SHORT CIRCUIT STUDIES ELECTRICAL CHECKLIST',
    supportDocuments: 'Load list; cable philosophy; routing drawings.',
  },
  {
    title:
      'CABLE TRAY / LADDER / CONDUIT ROUTING LAYOUTS / SCHEDULES ELECTRICAL CHECKLIST',
    supportDocuments:
      'Piping and equipment layouts; instrument cable requirements; civil buildings.',
  },
  {
    title:
      'GROUNDING / EARTHING LAYOUTS AND DETAILS / LIGHTNING PROTECTION ELECTRICAL CHECKLIST',
    supportDocuments:
      'Plot plan; electrical design basis; IS / IEC standards.',
  },
  {
    title:
      'LIGHTING AND SMALL POWER LAYOUTS / ILLUMINATION CALCULATIONS ELECTRICAL CHECKLIST',
    supportDocuments:
      'Plot plan; area classification; client lighting specifications.',
  },
  {
    title:
      'AREA CLASSIFICATION DRAWINGS (HAZARDOUS AREA) ELECTRICAL CHECKLIST',
    supportDocuments:
      'P&IDs; process data; IP rating; IEC / NEC standards.',
  },
  {
    title:
      'SUBSTATION LAYOUTS / ROOM LAYOUTS / BATTERY ROOM / CONTROL ROOM LAYOUTS ELECTRICAL CHECKLIST',
    supportDocuments: 'Plot plan; civil drawings; equipment sizes.',
  },
  {
    title:
      'HEAT TRACING SCHEDULES / POWER DISTRIBUTION FOR HEAT TRACING ELECTRICAL CHECKLIST',
    supportDocuments: 'Piping line list (winterization); P&IDs.',
  },
];

/** Instrumentation deliverables with typical supporting documents / inputs (reference only). */
const instrumentationChecklistItems = [
  {
    title:
      'INSTRUMENTATION AND CONTROL DESIGN BASIS / PHILOSOPHY INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'Process design basis; P&IDs; client I&C specifications; safety and SIL requirements.',
  },
  {
    title:
      'INSTRUMENT INDEX / INSTRUMENT LIST / I/O LIST / ASSIGNMENT SHEETS INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'P&IDs; process data sheets; control philosophy.',
  },
  {
    title:
      'INSTRUMENT DATASHEETS (FIELD INSTRUMENTS, ANALYZERS, CONTROL VALVES, SAFETY VALVES) INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'P&IDs; process data; sizing calculations; vendor catalogs.',
  },
  {
    title:
      'INSTRUMENT LOCATION PLANS / LAYOUTS INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'Piping GADs / isometrics; equipment layouts; plot plan.',
  },
  {
    title:
      'INSTRUMENT HOOK-UP DRAWINGS / INSTALLATION DETAILS / MOUNTING DETAILS INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'Instrument datasheets; piping layouts; material specifications.',
  },
  {
    title:
      'LOOP DIAGRAMS / WIRING / TERMINATION DRAWINGS INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'Instrument index; I/O list; junction box schedules; cable schedules.',
  },
  {
    title:
      'CONTROL NARRATIVES / FUNCTIONAL DESCRIPTIONS / LOGIC DIAGRAMS INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'P&IDs; cause and effect; HAZOP; process control philosophy.',
  },
  {
    title:
      'CAUSE AND EFFECT DIAGRAMS / MATRICES (FULL) INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'HAZOP / LOPA; P&IDs; safety philosophy; SIL study.',
  },
  {
    title:
      'ALARM AND SETPOINT PHILOSOPHY / ALARM MANAGEMENT SCHEDULE INSTRUMENTATION CHECKLIST',
    supportDocuments: 'Control philosophy; operator requirements.',
  },
  {
    title:
      'CABLE / JUNCTION BOX / TRAY ROUTING / SCHEDULES / TERMINATION DRAWINGS INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'Electrical cable tray layouts; instrument location plans; piping layouts.',
  },
  {
    title:
      'DISTRIBUTED CONTROL SYSTEM (DCS) / PLC / SIS ARCHITECTURE / NETWORK DIAGRAMS / I/O ALLOCATION INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'I/O list; control narratives; SIL requirements; vendor system specifications.',
  },
  {
    title:
      'SAFETY INSTRUMENTED SYSTEM (SIS) / SAFETY REQUIREMENTS SPECIFICATION (SRS) / SIL VERIFICATION INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'HAZOP; LOPA; IEC 61511; cause and effect.',
  },
  {
    title:
      'FIRE AND GAS DETECTION LAYOUTS / MAPPING / PHILOSOPHY INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'P&IDs; fire and gas philosophy; plot plan.',
  },
  {
    title:
      'SIZING CALCULATIONS (CONTROL VALVES, ORIFICE PLATES, FLOW ELEMENTS, RELIEF VALVES INSTRUMENTATION PART) INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'Process data; line list; fluid properties; ISA / API standards.',
  },
  {
    title:
      'BULK MATERIAL TAKE-OFF (MTO) FOR INSTRUMENTS AND CABLES INSTRUMENTATION CHECKLIST',
    supportDocuments:
      'Instrument index; location plans; cable schedules.',
  },
];

const hvacChecklistTitles = [
  'HVAC DESIGN BASIS CHECKLIST',
  'HEAT LOAD CALCULATION CHECKLIST',
  'AIRFLOW CALCULATION CHECKLIST',
  'DUCT LAYOUT CHECKLIST',
  'HVAC EQUIPMENT SCHEDULE CHECKLIST',
  'VENTILATION PHILOSOPHY CHECKLIST',
  'HVAC CONTROL SCHEMATIC CHECKLIST',
  'HVAC NOISE REVIEW CHECKLIST',
  'HVAC MATERIAL SPEC CHECKLIST',
  'HVAC MTO CHECKLIST',
  'HVAC INSTALLATION CHECKLIST',
  'HVAC TESTING CHECKLIST',
  'OUTDOOR AIR REQUIREMENT CHECKLIST',
  'PRESSURE RELIEF LOUVER CHECKLIST',
  'SMOKE CONTROL STRATEGY CHECKLIST',
  'FIRE DAMPER LOCATION CHECKLIST',
  'AIR HANDLING UNIT SELECTION CHECKLIST',
  'CHILLED WATER SYSTEM CHECKLIST',
  'HEATING WATER SYSTEM CHECKLIST',
  'STEAM HEATING COIL CHECKLIST',
  'DX COOLING APPLICATION CHECKLIST',
  'HUMIDIFICATION SYSTEM CHECKLIST',
  'DEHUMIDIFICATION DESIGN CHECKLIST',
  'FAN COIL UNIT CHECKLIST',
  'VAV BOX SCHEDULE CHECKLIST',
  'KITCHEN EXHAUST HOOD CHECKLIST',
  'LAB VENTILATION CHECKLIST',
  'FUME CUPBOARD EXHAUST CHECKLIST',
  'COMPRESSED AIR ROOM VENTILATION CHECKLIST',
  'BATTERY ROOM VENTILATION CHECKLIST',
  'ELECTRICAL ROOM COOLING CHECKLIST',
  'SERVER ROOM CRAC CHECKLIST',
  'DUCT INSULATION SPECIFICATION CHECKLIST',
  'DUCT LEAKAGE TEST CHECKLIST',
  'BALANCING REPORT CHECKLIST',
  'FILTER SELECTION CHECKLIST',
  'COIL FREEZE PROTECTION CHECKLIST',
  'CONDENSATE DRAIN DESIGN CHECKLIST',
  'OUTDOOR EQUIPMENT WEATHERPROOF CHECKLIST',
  'HVAC ENERGY CODE COMPLIANCE CHECKLIST',
  'THERMAL COMFORT CRITERIA CHECKLIST',
  'ACOUSTIC SILENCER CHECKLIST',
  'HVAC COMMISSIONING CHECKLIST',
  'HVAC AS-BUILT CHECKLIST',
  'HVAC O&M MANUAL CHECKLIST',
  'HVAC SPARE PARTS CHECKLIST',
  'HVAC STATUTORY COMPLIANCE CHECKLIST',
  'HVAC TURNOVER PACKAGE CHECKLIST',
  'HVAC EX ZONE VENTILATION CHECKLIST',
  'HVAC REDUNDANCY N+1 CHECKLIST',
];

/** Telecom deliverables with typical supporting documents / inputs (reference only). */
const telecomChecklistItems = [
  {
    title:
      'TELECOMMUNICATION DESIGN BASIS / PHILOSOPHY / SYSTEM ARCHITECTURE TELECOM CHECKLIST',
    supportDocuments:
      'Overall project philosophy; client telecom requirements; instrument / control topology; site survey.',
  },
  {
    title:
      'TELECOM BLOCK DIAGRAMS / FUNCTIONAL SPECIFICATIONS / SYSTEM TOPOLOGY DRAWINGS TELECOM CHECKLIST',
    supportDocuments:
      'Instrument and electrical drawings; P&IDs; control system architecture.',
  },
  {
    title:
      'TELECOM EQUIPMENT DATASHEETS / SPECIFICATIONS (PABX, CCTV, PA/GA, RADIO, FIBER OPTIC, DATA NETWORKS) TELECOM CHECKLIST',
    supportDocuments:
      'Client requirements; area classification; vendor data.',
  },
  {
    title:
      'TELECOM EQUIPMENT LOCATION / LAYOUT DRAWINGS TELECOM CHECKLIST',
    supportDocuments:
      'Plot plan; civil building plans; instrument and electrical layouts.',
  },
  {
    title:
      'TELECOM CABLE ROUTING / SCHEDULES / TERMINATION / JUNCTION BOX DRAWINGS TELECOM CHECKLIST',
    supportDocuments:
      'Cable tray layouts (electrical / instrument); building plans.',
  },
  {
    title:
      'PUBLIC ADDRESS AND GENERAL ALARM (PA/GA) LAYOUTS / SPEAKER COVERAGE CALCULATIONS TELECOM CHECKLIST',
    supportDocuments:
      'Plot plan; hazardous area; acoustic study.',
  },
  {
    title:
      'CCTV / ACCESS CONTROL / INTRUSION DETECTION LAYOUTS AND BLOCK DIAGRAMS TELECOM CHECKLIST',
    supportDocuments:
      'Security philosophy; plot plan; building plans.',
  },
  {
    title:
      'FIBER OPTIC / DATA NETWORK / TELEPHONE / RADIO SYSTEM DRAWINGS TELECOM CHECKLIST',
    supportDocuments: 'Network architecture; client IT specifications.',
  },
];

const hseChecklistTitles = [
  'HSE DESIGN BASIS CHECKLIST',
  'HAZID CHECKLIST',
  'HAZOP ACTION CHECKLIST',
  'SAFETY PHILOSOPHY CHECKLIST',
  'FIRE FIGHTING PHILOSOPHY CHECKLIST',
  'EMERGENCY RESPONSE CHECKLIST',
  'RISK REGISTER CHECKLIST',
  'SIL VERIFICATION CHECKLIST',
  'HSE STATUTORY COMPLIANCE CHECKLIST',
  'WORKPLACE SAFETY CHECKLIST',
  'HSE PERMIT REQUIREMENT CHECKLIST',
  'HSE AUDIT CHECKLIST',
  'LOPA STUDY CHECKLIST',
  'BOWTIE ANALYSIS CHECKLIST',
  'QRA SUMMARY CHECKLIST',
  'CONSEQUENCE MODELLING CHECKLIST',
  'ESD PHILOSOPHY CHECKLIST',
  'FIRE AND GAS DETECTION CHECKLIST',
  'FIRE WATER DEMAND CHECKLIST',
  'FOAM SYSTEM DESIGN CHECKLIST',
  'DELUGE SYSTEM CHECKLIST',
  'SPRINKLER COVERAGE CHECKLIST',
  'PORTABLE EXTINGUISHER PLACEMENT CHECKLIST',
  'EVACUATION ROUTE CHECKLIST',
  'ASSEMBLY POINT CHECKLIST',
  'PPE MATRIX CHECKLIST',
  'CONFINED SPACE REGISTER CHECKLIST',
  'HOT WORK PROCEDURE CHECKLIST',
  'WORK AT HEIGHT CHECKLIST',
  'LIFTING PLAN HSE REVIEW CHECKLIST',
  'CHEMICAL REGISTER MSDS CHECKLIST',
  'ERGONOMICS ASSESSMENT CHECKLIST',
  'NOISE EXPOSURE CHECKLIST',
  'RADIATION SAFETY CHECKLIST',
  'BIOLOGICAL HAZARD CHECKLIST',
  'WASTE MANAGEMENT HSE CHECKLIST',
  'SPILL RESPONSE CHECKLIST',
  'FIRST AID PROVISION CHECKLIST',
  'INCIDENT REPORTING PROCEDURE CHECKLIST',
  'HSE TRAINING MATRIX CHECKLIST',
  'CONTRACTOR HSE ORIENTATION CHECKLIST',
  'EMERGENCY DRILL CHECKLIST',
  'HSE KPI DASHBOARD CHECKLIST',
  'REGULATORY INSPECTION READINESS CHECKLIST',
  'HSE AS-BUILT AND RECORDS CHECKLIST',
  'HSE HANDOVER DOSSIER CHECKLIST',
  'PROCESS SAFETY MANAGEMENT CHECKLIST',
  'MAJOR ACCIDENT HAZARD CHECKLIST',
  'HSE INTERFACE OTHER DISCIPLINES CHECKLIST',
  'HSE LESSONS LEARNED CHECKLIST',
];

const generalChecklistTitles = [
  'DOCUMENT CONTROL CHECKLIST',
  'PROJECT DESIGN BASIS CHECKLIST',
  'INTERDISCIPLINE INTERFACE CHECKLIST',
  'MASTER DELIVERABLE REGISTER CHECKLIST',
  'QUALITY PLAN CHECKLIST',
  'PROJECT SCHEDULE CHECKLIST',
  'LESSONS LEARNED CHECKLIST',
  'CLIENT COMMENT RESOLUTION CHECKLIST',
  'DESIGN REVIEW MEETING CHECKLIST',
  'CONSTRUCTABILITY REVIEW CHECKLIST',
  'PRE-COMMISSIONING DOSSIER CHECKLIST',
  'FINAL HANDOVER CHECKLIST',
  'PROJECT CHARTER CHECKLIST',
  'STAKEHOLDER REGISTER CHECKLIST',
  'COMMUNICATION PLAN CHECKLIST',
  'CHANGE MANAGEMENT CHECKLIST',
  'CONFIGURATION MANAGEMENT CHECKLIST',
  'DOCUMENT NUMBERING CHECKLIST',
  'REVISION CONTROL CHECKLIST',
  'TRANSMITTAL REGISTER CHECKLIST',
  'RFI LOG CHECKLIST',
  'TECHNICAL QUERY LOG CHECKLIST',
  'DEVIATION REQUEST CHECKLIST',
  'WAIVER REGISTER CHECKLIST',
  'MEETING MINUTES ACTION CHECKLIST',
  'DESIGN FREEZE CHECKLIST',
  'PEER REVIEW CHECKLIST',
  'INDEPENDENT DESIGN REVIEW CHECKLIST',
  'VALUE ENGINEERING CHECKLIST',
  'RISK MANAGEMENT PLAN CHECKLIST',
  'INSURANCE TECHNICAL REVIEW CHECKLIST',
  'BUDGET AND COST REPORT CHECKLIST',
  'PROGRESS REPORTING CHECKLIST',
  'MANPOWER LOADING CHECKLIST',
  'SUBCONTRACTOR SCOPE CHECKLIST',
  'PURCHASE REQUISITION CHECKLIST',
  'LONG LEAD ITEM TRACKING CHECKLIST',
  'SITE SURVEY DATA CHECKLIST',
  'AS-BUILT COORDINATION CHECKLIST',
  'TRAINING AND HANDOVER PLAN CHECKLIST',
  'WARRANTY AND DEFECT PERIOD CHECKLIST',
  'ARCHIVE AND RETENTION CHECKLIST',
  'REGULATORY SUBMISSION PACKAGE CHECKLIST',
  'PERMIT TO CONSTRUCT CHECKLIST',
  'STATUTORY AUTHORITY CORRESPONDENCE CHECKLIST',
  'CLIENT ACCEPTANCE CRITERIA CHECKLIST',
  'PROJECT CLOSEOUT CHECKLIST',
  'POST-PROJECT REVIEW CHECKLIST',
  'KNOWLEDGE TRANSFER CHECKLIST',
  'GENERAL TURNOVER INDEX CHECKLIST',
];

export const departmentChecklistMap = {
  process: processChecklistItems,
  piping: pipingChecklistItems,
  pipeline: pipelineChecklistItems,
  civil: civilChecklistItems,
  'civil-structural': civilChecklistItems,
  mechanical: mechanicalChecklistTitles,
  'mechanical-rotating': mechanicalRotatingChecklistItems,
  'mechanical-static': mechanicalStaticChecklistItems,
  electrical: electricalChecklistItems,
  instrumentation: instrumentationChecklistItems,
  hvac: hvacChecklistTitles,
  telecom: telecomChecklistItems,
  hse: hseChecklistTitles,
  general: generalChecklistTitles,
  'general-discipline': generalChecklistTitles,
};

const normalizeChecklistEntry = (entry) =>
  typeof entry === 'string' ? { title: entry } : { title: entry.title, supportDocuments: entry.supportDocuments };

export const getChecklistItemsForDepartment = (departmentKey) => {
  const raw = departmentChecklistMap[departmentKey] || processChecklistItems;
  return raw.map(normalizeChecklistEntry);
};

export const getChecklistTitlesForDepartment = (departmentKey) =>
  getChecklistItemsForDepartment(departmentKey).map((item) => item.title);

/** Dropdown-friendly titles (strip trailing checklist suffixes). */
export const getReadableDocumentTypesForDepartment = (departmentKey) =>
  getChecklistTitlesForDepartment(departmentKey).map((t) =>
    String(t)
      .replace(/\s*[–-]\s*[^–-]*CHECKLIST\s*$/i, '')
      .replace(/\s+CHECKLIST\s*$/i, '')
      .trim(),
  );
