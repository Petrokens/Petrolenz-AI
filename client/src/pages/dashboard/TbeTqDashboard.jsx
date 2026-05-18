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
          'One run: cover sheet, multi-vendor TBE comparison, TQ/CQ lists, deviations, and ranking.',
          'Full-screen editable report with Excel export per table; saved reports open from Stored reports.',
        ]}
        generateButtonLabel="Run TBE / TQ evaluation"
        generatingButtonLabel="Generating report…"
        initialLogs={['Ready. Upload bid package and run unified TBE / TQ evaluation.']}
      />
    </div>
  );
}
