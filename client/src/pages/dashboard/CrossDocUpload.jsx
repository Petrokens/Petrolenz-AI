import CrossDocRunner from './CrossDocRunner';
import { CROSS_DOC_REQUIRED_DOCUMENTS } from '../../config/crossDocRequiredDocuments';

/** Upload Center — document package upload & analysis run (landing UI). */
export default function CrossDocUpload() {
  return (
    <CrossDocRunner
      reportCategory="Cross-Document Intelligence"
      requiredDocuments={CROSS_DOC_REQUIRED_DOCUMENTS}
      generateButtonLabel="Run cross-document intelligence"
      generatingButtonLabel="Analyzing coordination…"
      initialLogs={['Ready. Upload interconnected project documents (minimum two files) and run consistency analysis.']}
    />
  );
}
