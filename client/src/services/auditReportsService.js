/**
 * Audit report catalog. Replace `listAuditReports` with a real API call when
 * `GET /api/audit-reports` (or similar) is available.
 */

const MOCK_REPORTS = [
  {
    id: 'rpt-001',
    name: 'Q1 security summary',
    type: 'security',
    periodLabel: 'Jan 1 – Mar 31, 2026',
    format: 'PDF',
    status: 'ready',
    createdBy: 'system',
    createdAt: '2026-04-02T09:15:00.000Z',
    sizeLabel: '1.2 MB',
  },
  {
    id: 'rpt-002',
    name: 'User activity — March',
    type: 'user_activity',
    periodLabel: 'Mar 1 – Mar 31, 2026',
    format: 'CSV',
    status: 'ready',
    createdBy: 'admin@example.com',
    createdAt: '2026-04-01T14:22:00.000Z',
    sizeLabel: '486 KB',
  },
  {
    id: 'rpt-003',
    name: 'Role & permission delta',
    type: 'access_control',
    periodLabel: 'Last 30 days',
    format: 'PDF',
    status: 'ready',
    createdBy: 'compliance',
    createdAt: '2026-03-28T11:00:00.000Z',
    sizeLabel: '890 KB',
  },
  {
    id: 'rpt-004',
    name: 'Full compliance pack',
    type: 'compliance',
    periodLabel: 'FY 2025',
    format: 'PDF',
    status: 'failed',
    createdBy: 'admin@example.com',
    createdAt: '2026-03-15T08:40:00.000Z',
    sizeLabel: '—',
  },
  {
    id: 'rpt-005',
    name: 'Weekly access review',
    type: 'access_control',
    periodLabel: 'Apr 28 – May 4, 2026',
    format: 'CSV',
    status: 'ready',
    createdBy: 'system',
    createdAt: '2026-05-05T06:00:00.000Z',
    sizeLabel: '112 KB',
  },
];

export async function listAuditReports() {
  await new Promise((r) => setTimeout(r, 350));
  return { reports: MOCK_REPORTS.map((r) => ({ ...r })) };
}
