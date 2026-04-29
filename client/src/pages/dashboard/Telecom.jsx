import Process from './Process';
import { getChecklistItemsForDepartment } from './departmentChecklistData';

const ENGINEERING_DOCUMENT_TYPES = getChecklistItemsForDepartment('telecom')
  .map((item) => item.title)
  // Strip trailing "— ... CHECKLIST" suffix so the dropdown stays readable.
  .map((t) => String(t).replace(/\s*[—-]\s*[^—-]*CHECKLIST\s*$/i, '').trim());

const INITIAL_LOGS = [
  'Petrolenz Engine v4.2 — Ready',
  'Awaiting Telecom project document upload.',
];

export default function Telecom() {
  return (
    <Process
      pageTitle="Telecom Document QA/QC"
      pageDescription="Upload your telecom engineering document and generate a structured QA/QC report."
      documentTypes={ENGINEERING_DOCUMENT_TYPES}
      initialLogs={INITIAL_LOGS}
    />
  );
}

