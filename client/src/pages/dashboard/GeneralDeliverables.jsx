import Process from './Process';

export default function GeneralDeliverables() {
  return (
    <Process
      pageTitle="General Discipline Document QA/QC"
      pageDescription="Upload your general discipline engineering document and generate a structured QA/QC report."
      showDocumentTypeSelector={false}
      implicitDocumentType="General Discipline Document"
      reportCategory="general-discipline"
    />
  );
}
