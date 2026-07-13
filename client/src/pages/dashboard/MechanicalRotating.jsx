import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('mechanical-rotating');

export default function MechanicalRotating() {
  return (
    <Process
      pageTitle="Mechanical Rotating Document QA/QC"
      pageDescription="Upload rotating equipment packages — OCR scanner extracts text from datasheets, drawings, and scans."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting Mechanical Rotating project document upload.']}
      reportCategory="mechanical-rotating"
    />
  );
}
