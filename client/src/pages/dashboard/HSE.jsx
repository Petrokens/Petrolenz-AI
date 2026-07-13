import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('hse');

export default function HSE() {
  return (
    <Process
      pageTitle="HSE Document QA/QC"
      pageDescription="Upload HSE engineering documents — OCR scanner extracts text from scans and PDFs for QA/QC."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting HSE project document upload.']}
      reportCategory="hse"
    />
  );
}
