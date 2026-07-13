import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('piping');

export default function Piping() {
  return (
    <Process
      pageTitle="Piping Document QA/QC"
      pageDescription="Upload piping drawings, specs, and calculations — OCR extracts text from scans and PDFs for QA/QC."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting Piping project document upload.']}
      reportCategory="piping"
    />
  );
}
