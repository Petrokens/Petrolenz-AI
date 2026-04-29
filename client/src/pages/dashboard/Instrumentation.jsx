import Process from './Process';
import { getChecklistTitlesForDepartment } from './departmentChecklistData';

const instrumentationDocumentTypes = getChecklistTitlesForDepartment('instrumentation');

export default function Instrumentation() {
  return (
    <Process
      pageTitle="Instrumentation Document QA/QC"
      pageDescription="Upload your instrumentation engineering document and generate a structured QA/QC report."
      documentTypes={instrumentationDocumentTypes}
      initialLogs={[
        'Petrolenz Engine v4.2 — Ready',
        'Awaiting Instrumentation project document upload.',
      ]}
    />
  );
}

