import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('hvac');

export default function Hvac() {
  return (
    <Process
      pageTitle="HVAC Document QA/QC"
      pageDescription="Upload HVAC engineering documents — OCR scanner extracts text from scans and drawings."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting HVAC project document upload.']}
      reportCategory="hvac"
    />
  );
}
