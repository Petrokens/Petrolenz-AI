import { useCallback, useEffect, useState } from 'react';
import { fetchCrossDocDashboard } from '@/services/processReportService';

const EMPTY_DASHBOARD = {
  hasData: false,
  latestReportId: null,
  scanStatus: { status: 'none', label: 'No scan yet', completedAt: null },
  kpis: {
    documentsUploaded: 0,
    entitiesExtracted: 0,
    relationshipsBuilt: 0,
    checksPerformed: 0,
    issuesDetected: 0,
    issuesResolved: 0,
    disciplineCount: 0,
  },
  disciplines: [],
  issueCategories: [],
  topIssues: [],
  revisionTracker: [],
  consistencyChecks: [],
  knowledgeGraph: { center: null, nodes: [] },
  scanSummary: [],
  recentActivity: [],
  recentProjects: [],
  reports: [],
  totalReports: 0,
  executiveDashboard: {},
  actionItems: [],
  reportTitle: '',
  documentType: '',
};

export function useCrossDocDashboard(reportId) {
  const [data, setData] = useState(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const next = await fetchCrossDocDashboard(reportId);
      setData({ ...EMPTY_DASHBOARD, ...next });
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Failed to load dashboard');
      setData(EMPTY_DASHBOARD);
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}

export { EMPTY_DASHBOARD };
