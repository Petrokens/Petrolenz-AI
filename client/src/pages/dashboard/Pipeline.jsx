import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('pipeline');

export default function Pipeline() {
  return (
    <Process
      pageTitle="Pipeline Document QA/QC"
      pageDescription="Upload pipeline engineering documents — OCR scanner extracts text from scanned PDFs and drawings."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting Pipeline project document upload.']}
      reportCategory="pipeline"
    />
  );
}
