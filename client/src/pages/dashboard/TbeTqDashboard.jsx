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
    <div className="p-4 pb-10 md:p-6">
      <TbeTqRunner
        reportCategory="TBE / Procurement"
        documentTypes={TBE_DOCUMENT_TYPES}
        documentTypeFieldLabel="Package type"
        pageTitle="TBE / TQ"
        pageDescription="Compare vendor offers against your MRs, datasheets, and project specifications. Phase 1 produces a structured technical bid evaluation (TBE) with a compliance matrix and traceable gaps. Phase 2 turns those gaps into numbered technical and commercial queries (TQ / CQ) ready to send back to vendors."
        generateButtonLabel="Run TBE (phase 1)"
        generatingButtonLabel="Generating…"
        initialLogs={['Ready. Run phase 1 (TBE), then phase 2 (TQ) when prompted.']}
      />
    </div>
  );
}
