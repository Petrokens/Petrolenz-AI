import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('mechanical-static');

export default function MechanicalStatic() {
  return (
    <Process
      pageTitle="Mechanical Static Document QA/QC"
      pageDescription="Upload static equipment packages — OCR extracts text from scanned PDFs, drawings, and images."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting Mechanical Static project document upload.']}
      reportCategory="mechanical-static"
    />
  );
}
