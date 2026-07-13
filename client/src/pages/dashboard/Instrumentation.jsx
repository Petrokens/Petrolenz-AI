import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('instrumentation');

export default function Instrumentation() {
  return (
    <Process
      pageTitle="Instrumentation Document QA/QC"
      pageDescription="Upload instrumentation packages — live OCR extracts text from P&IDs, loops, and scanned sheets."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting Instrumentation project document upload.']}
      reportCategory="instrumentation"
    />
  );
}
