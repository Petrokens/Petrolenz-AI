import Process from './Process';
import { getChecklistTitlesForDepartment } from './departmentChecklistData';

const DOCUMENT_TYPES = (() => {
  const types = getChecklistTitlesForDepartment('general-discipline');

  // Ensure the most important "design basis" item is shown first for General Discipline.
  // (User request: show Process/Project Design Basis before the first option.)
  const designBasisIndex = types.findIndex((t) => /PROCESS\s+DESIGN\s+BASIS|PROJECT\s+DESIGN\s+BASIS/i.test(t));
  if (designBasisIndex <= 0) return types;

  const copy = [...types];
  const [picked] = copy.splice(designBasisIndex, 1);
  copy.unshift(picked);
  return copy;
})();

export default function GeneralDeliverables() {
  return (
    <Process
      pageTitle="General Discipline Document QA/QC"
      pageDescription="Upload your general discipline engineering document and generate a structured QA/QC report."
      documentTypes={DOCUMENT_TYPES}
      reportCategory="general-discipline"
    />
  );
}
