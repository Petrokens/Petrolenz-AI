import Process from './Process';
import { getChecklistTitlesForDepartment } from './departmentChecklistData';

const hvacDocumentTypes = getChecklistTitlesForDepartment('hvac');

export default function Hvac() {
  return (
    <Process
      pageTitle="HVAC Document QA/QC"
      pageDescription="Upload your HVAC engineering document and generate a structured QA/QC report."
      documentTypes={hvacDocumentTypes}
      initialLogs={[
        'Petrolenz Engine v4.2 — Ready',
        'Awaiting HVAC project document upload.',
      ]}
    />
  );
}

