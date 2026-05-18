import TbeTqRunner from './TbeTqRunner';
import { TBE_REQUIRED_DOCUMENTS } from '../../config/tbeRequiredDocuments';

/** Workspace page: generator only — no reference / how-it-works sections. */
export default function TbeTqDashboard() {
  return (
    <div className="mx-auto w-full max-w-[min(100%,92rem)] pb-8">
      <TbeTqRunner
        reportCategory="TBE / Procurement"
        requiredDocuments={TBE_REQUIRED_DOCUMENTS}
        pageTitle="TBE / TQ"
        introLead="Technical bid evaluation and vendor queries for procurement."
        introBullets={[
          'TBE: compare MRs, datasheets, and specs to the vendor package.',
          'TQ / CQ: numbered questions with clear traceability.',
        ]}
        generateButtonLabel="Run TBE (phase 1)"
        generatingButtonLabel="Generating…"
        initialLogs={['Ready. Run phase 1 (TBE), then phase 2 (TQ) when prompted.']}
      />
    </div>
  );
}
