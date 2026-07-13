import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('electrical');

export default function Electrical() {
  return (
    <Process
      pageTitle="Electrical Document QA/QC"
      pageDescription="Upload electrical SLDs, datasheets, and calcs — OCR extracts text from scanned PDFs and images."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting Electrical project document upload.']}
      reportCategory="electrical"
    />
  );
}
