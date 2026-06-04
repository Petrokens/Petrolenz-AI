import { Navigate } from 'react-router-dom';
import { CROSS_DOC_UPLOAD } from '@/lib/dashboardPaths';

/** Workflow route → upload workspace. */
export default function CrossDocWorkflow() {
  return <Navigate to={CROSS_DOC_UPLOAD} replace />;
}
