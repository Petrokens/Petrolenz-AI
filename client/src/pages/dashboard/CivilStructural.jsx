import Process from './Process';
import { getReadableDocumentTypesForDepartment } from './departmentChecklistData';

const documentTypes = getReadableDocumentTypesForDepartment('civil-structural');

export default function CivilStructural() {
  return (
    <Process
      pageTitle="Civil & Structural Document QA/QC"
      pageDescription="Upload civil/structural packages — live OCR extracts text from scans, drawings, and calculations."
      documentTypes={documentTypes}
      initialLogs={['Petrolenz Engine v4.2 Ready', 'Awaiting Civil & Structural project document upload.']}
      reportCategory="civil-structural"
    />
  );
}
