import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('telecom');

export default function Telecom() {
  return (
    <Process
      pageTitle="Telecom Document QA/QC"
      pageDescription="Upload telecom engineering documents — OCR extracts text from scanned PDFs and drawings."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting Telecom project document upload.']}
      reportCategory="telecom"
    />
  );
}
