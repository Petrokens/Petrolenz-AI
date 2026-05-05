import Process from './Process';

export default function GeneralDeliverables() {
  return (
    <Process
      pageTitle="General Document QA/QC"
      pageDescription="Upload your general engineering document and generate a structured QA/QC report."
      showDocumentTypeSelector={false}
      implicitDocumentType="General Document"
      reportCategory="general-discipline"
    />
  );
}
