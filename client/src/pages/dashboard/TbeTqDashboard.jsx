import TbeTqRunner from './TbeTqRunner';

const TBE_DOCUMENT_TYPES = [
  'Vendor technical + commercial proposal',
  'Material requisition (MR) / scope & specifications',
  'Equipment datasheet (process, design, MOC)',
  'Project / client specifications (codes & standards)',
  'P&ID / GA / interface drawings',
  'AVL / sub-supplier requirements',
  'Commercial terms (delivery, payment, warranty, Incoterms, LDs)',
  'Bid tabulation / clarification bundle (multi-vendor)',
  'Technical correspondence / TQ register extract',
];

/** Workspace page: generator only — no reference / how-it-works sections. */
export default function TbeTqDashboard() {
  return (
    <div className="mx-auto w-full max-w-[min(100%,92rem)] pb-8">
      <TbeTqRunner
        reportCategory="TBE / Procurement"
        documentTypes={TBE_DOCUMENT_TYPES}
        documentTypeFieldLabel="Package type"
        pageTitle="TBE / TQ"
        introLead="Structured technical bid evaluation and vendor-ready queries — built for procurement and engineering."
        introBullets={[
          'TBE: matrix your MRs, datasheets, and specs against the vendor package.',
          'TQ / CQ: numbered questions you can send back with clear traceability.',
        ]}
        generateButtonLabel="Run TBE (phase 1)"
        generatingButtonLabel="Generating…"
        initialLogs={['Ready. Run phase 1 (TBE), then phase 2 (TQ) when prompted.']}
      />
    </div>
  ) ;
}
