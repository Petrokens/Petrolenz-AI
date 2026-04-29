import Process from './Process';
import { getChecklistTitlesForDepartment } from './departmentChecklistData';

const ENGINEERING_DOCUMENT_TYPES = getChecklistTitlesForDepartment('hse').map((t) => String(t));

export default function HSE() {
  return (
    <Process
      pageTitle="HSE Document QA/QC"
      pageDescription="Upload your HSE engineering document and generate a structured QA/QC report."
      documentTypes={ENGINEERING_DOCUMENT_TYPES}
      initialLogs={[
        'Petrolenz Engine v4.2 — Ready',
        'Awaiting HSE project document upload.',
      ]}
      reportCategory="hse"
    />
  );
}
