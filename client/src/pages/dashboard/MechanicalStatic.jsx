import QcReportPage from './QcReportPage';
import { getChecklistItemsForDepartment } from './departmentChecklistData';

const ENGINEERING_DOCUMENT_TYPES = getChecklistItemsForDepartment('mechanical-static')
  .map((item) => item.title)
  // Strip trailing "— ... CHECKLIST" suffix so the dropdown stays readable.
  .map((t) => String(t).replace(/\s*[—-]\s*[^—-]*CHECKLIST\s*$/i, '').trim());

export default function MechanicalStatic() {
  return (
    <QcReportPage
      title="Mechanical - Static Document QA/QC"
      subtitle="Upload your engineering document and generate a structured QA/QC report."
      engineeringDocumentTypes={ENGINEERING_DOCUMENT_TYPES}
    />
  );
}

