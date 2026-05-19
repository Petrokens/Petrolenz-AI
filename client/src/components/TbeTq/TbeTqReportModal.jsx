import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Loader2, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { updateProcessReport } from '@/services/processReportService';
import { resolveReportStructured } from '@/utils/tbeReportStructured';
import {
  exportCommercialQueries,
  exportCoverSheet,
  exportDeviations,
  exportFinalRecommendation,
  exportTbeComparison,
  exportTqList,
  exportTqReply,
} from '@/utils/exportTbeTableExcel';
import EditableReportTable from './EditableReportTable';
import { COMPLIANCE_OPTIONS, VERDICT_OPTIONS } from '@/utils/tbeComplianceLabels';

const SECTIONS = [
  { id: 'cover', label: '1. Cover Sheet' },
  { id: 'comparison', label: '2. TBE Comparison' },
  { id: 'tq', label: '3. TQ List' },
  { id: 'tqReply', label: '4. TQ Reply' },
  { id: 'cq', label: '5. Commercial Queries' },
  { id: 'deviations', label: '6. Deviations' },
  { id: 'final', label: '7. Final Recommendation' },
];

function SectionHeader({ title, onDownload, downloadLabel = 'Download Excel' }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">{title}</h3>
      {onDownload ? (
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-stone-100 dark:hover:bg-zinc-800"
        >
          <Download className="h-3.5 w-3.5" aria-hidden />
          {downloadLabel}
        </button>
      ) : null}
    </div>
  );
}

export default function TbeTqReportModal({ report, onClose, onSaved }) {
  const [data, setData] = useState(() => resolveReportStructured(report));
  const [activeSection, setActiveSection] = useState('cover');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setData(resolveReportStructured(report));
    setDirty(false);
  }, [report?.id]);

  const fileBase = useMemo(() => {
    const proj = data?.meta?.project || 'TBE';
    const pkg = data?.meta?.package || 'Report';
    return `${proj}-${pkg}`.replace(/[^\w\-]+/g, '_').slice(0, 60);
  }, [data]);

  const patch = useCallback((updater) => {
    setData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    setDirty(true);
  }, []);

  const handleSave = async () => {
    if (!report?.id) return;
    setSaving(true);
    try {
      const updated = await updateProcessReport(report.id, data);
      setDirty(false);
      toast.success('Report saved.');
      onSaved?.(updated);
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || 'Save failed';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const vendors = data?.tbeComparison?.vendors || [];

  const comparisonFlatRows = useMemo(() => {
    return (data?.tbeComparison?.criteria || []).map((row, i) => {
      const flat = {
        _key: `c-${i}`,
        category: row.category,
        description: row.description,
        comments: row.comments,
      };
      vendors.forEach((v, vi) => {
        flat[`${v}_compliance`] = row.vendors?.[vi]?.compliance ?? '';
        flat[`${v}_remarks`] = row.vendors?.[vi]?.remarks ?? '';
      });
      return flat;
    });
  }, [data?.tbeComparison?.criteria, vendors]);

  const comparisonColumns = useMemo(() => {
    const cols = [
      { key: 'category', label: 'MR Requirement / Criteria' },
      { key: 'description', label: 'Description' },
    ];
    vendors.forEach((v) => {
      cols.push({
        key: `${v}_compliance`,
        label: `${v} — Compliance`,
        type: 'select',
        options: COMPLIANCE_OPTIONS,
      });
      cols.push({ key: `${v}_remarks`, label: `${v} — Remarks` });
    });
    cols.push({ key: 'comments', label: 'Remarks / Comments' });
    return cols;
  }, [vendors]);

  const onComparisonCell = (rowIndex, key, value) => {
    patch((prev) => {
      const next = structuredClone(prev);
      const row = next.tbeComparison.criteria[rowIndex];
      if (!row) return prev;
      if (key === 'category') row.category = value;
      else if (key === 'description') row.description = value;
      else if (key === 'comments') row.comments = value;
      else {
        vendors.forEach((v, vi) => {
          if (key === `${v}_compliance`) row.vendors[vi].compliance = value;
          if (key === `${v}_remarks`) row.vendors[vi].remarks = value;
        });
      }
      return next;
    });
  };

  if (!report) return null;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-stone-900/60 backdrop-blur-[2px]">
      <div className="flex min-h-0 flex-1 flex-col bg-white dark:bg-zinc-950">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 dark:border-zinc-800 sm:px-6">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-stone-900 dark:text-stone-50">
              TBE / TQ Output Report
            </h2>
            <p className="truncate text-xs text-stone-500 dark:text-zinc-400">
              {data?.meta?.project || 'Project'} · {data?.meta?.package || 'Package'} · ID {report.id}
              {dirty ? ' · Unsaved changes' : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !dirty}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-amber-600"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-stone-300 p-2 text-stone-700 hover:bg-stone-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <nav className="hidden w-52 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-stone-200 bg-stone-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/50 md:flex">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSection(s.id)}
                className={`rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                  activeSection === s.id
                    ? 'bg-amber-100 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100'
                    : 'text-stone-600 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                {s.label}
              </button>
            ))}
          </nav>

          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="mb-4 flex gap-1 overflow-x-auto md:hidden">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSection(s.id)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold ${
                    activeSection === s.id
                      ? 'bg-amber-700 text-white'
                      : 'bg-stone-200 text-stone-700 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {activeSection === 'cover' ? (
              <section>
                <SectionHeader
                  title="TBE Cover Sheet"
                  onDownload={() => exportCoverSheet(data, `${fileBase}-cover-sheet.xlsx`)}
                />
                <EditableReportTable
                  columns={[
                    { key: 'field', label: 'Field' },
                    { key: 'value', label: 'Value' },
                  ]}
                  rows={(data.coverSheet || []).map((r, i) => ({ ...r, _key: `cv-${i}` }))}
                  onCellChange={(ri, key, val) =>
                    patch((prev) => {
                      const next = structuredClone(prev);
                      next.coverSheet[ri][key] = val;
                      if (key === 'field' && val === 'Project') next.meta.project = next.coverSheet[ri].value;
                      if (key === 'value' && next.coverSheet[ri].field === 'Project') next.meta.project = val;
                      if (key === 'value' && next.coverSheet[ri].field === 'Package') next.meta.package = val;
                      return next;
                    })
                  }
                  onAddRow={() =>
                    patch((prev) => ({
                      ...prev,
                      coverSheet: [...prev.coverSheet, { field: '', value: '' }],
                    }))
                  }
                  onRemoveRow={(ri) =>
                    patch((prev) => ({
                      ...prev,
                      coverSheet: prev.coverSheet.filter((_, i) => i !== ri),
                    }))
                  }
                />
              </section>
            ) : null}

            {activeSection === 'comparison' ? (
              <section>
                <SectionHeader
                  title="TBE Comparison Table"
                  onDownload={() => exportTbeComparison(data, `${fileBase}-tbe-comparison.xlsx`)}
                />
                <EditableReportTable
                  columns={comparisonColumns}
                  rows={comparisonFlatRows}
                  onCellChange={onComparisonCell}
                  onAddRow={() =>
                    patch((prev) => {
                      const next = structuredClone(prev);
                      next.tbeComparison.criteria.push({
                        category: '',
                        description: '',
                        vendors: vendors.map(() => ({ compliance: '—', remarks: '' })),
                        comments: '',
                      });
                      return next;
                    })
                  }
                  onRemoveRow={(ri) =>
                    patch((prev) => ({
                      ...prev,
                      tbeComparison: {
                        ...prev.tbeComparison,
                        criteria: prev.tbeComparison.criteria.filter((_, i) => i !== ri),
                      },
                    }))
                  }
                />
                <div className="mt-4 space-y-2">
                  <label className="text-xs font-semibold text-stone-600 dark:text-zinc-400">Final recommendation (footer)</label>
                  <textarea
                    value={data.tbeComparison?.finalRecommendation || ''}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        tbeComparison: { ...prev.tbeComparison, finalRecommendation: e.target.value },
                      }))
                    }
                    rows={3}
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
                  />
                </div>
              </section>
            ) : null}

            {activeSection === 'tq' ? (
              <section>
                <SectionHeader
                  title="TQ List Report"
                  onDownload={() => exportTqList(data, `${fileBase}-tq-list.xlsx`)}
                />
                <EditableReportTable
                  columns={[
                    { key: 'no', label: 'No.', readOnly: false },
                    { key: 'query', label: 'Technical Query' },
                    { key: 'reference', label: 'Reference' },
                    { key: 'priority', label: 'Priority' },
                  ]}
                  rows={(data.tqList || []).map((r, i) => ({ ...r, no: String(r.no ?? i + 1), _key: `tq-${i}` }))}
                  onCellChange={(ri, key, val) =>
                    patch((prev) => {
                      const next = structuredClone(prev);
                      next.tqList[ri][key] = key === 'no' ? Number(val) || ri + 1 : val;
                      return next;
                    })
                  }
                  onAddRow={() =>
                    patch((prev) => ({
                      ...prev,
                      tqList: [...prev.tqList, { no: prev.tqList.length + 1, query: '', reference: '', priority: 'Important' }],
                    }))
                  }
                  onRemoveRow={(ri) =>
                    patch((prev) => ({ ...prev, tqList: prev.tqList.filter((_, i) => i !== ri) }))
                  }
                  emptyLabel="No technical queries generated."
                />
              </section>
            ) : null}

            {activeSection === 'tqReply' ? (
              <section>
                <SectionHeader
                  title="TQ Reply Report"
                  onDownload={() => exportTqReply(data, `${fileBase}-tq-reply.xlsx`)}
                />
                <EditableReportTable
                  columns={[
                    { key: 'no', label: 'No.' },
                    { key: 'tqRef', label: 'TQ Ref' },
                    { key: 'vendorReply', label: 'Vendor Reply' },
                    { key: 'status', label: 'Status' },
                  ]}
                  rows={(data.tqReply || []).map((r, i) => ({ ...r, _key: `tqr-${i}` }))}
                  onCellChange={(ri, key, val) =>
                    patch((prev) => {
                      const next = structuredClone(prev);
                      next.tqReply[ri][key] = val;
                      return next;
                    })
                  }
                  onAddRow={() =>
                    patch((prev) => ({
                      ...prev,
                      tqReply: [...prev.tqReply, { no: prev.tqReply.length + 1, tqRef: '', vendorReply: '', status: 'Open' }],
                    }))
                  }
                  onRemoveRow={(ri) =>
                    patch((prev) => ({ ...prev, tqReply: prev.tqReply.filter((_, i) => i !== ri) }))
                  }
                  emptyLabel="No TQ replies in package."
                />
              </section>
            ) : null}

            {activeSection === 'cq' ? (
              <section>
                <SectionHeader
                  title="Commercial Queries (CQ) List"
                  onDownload={() => exportCommercialQueries(data, `${fileBase}-cq-list.xlsx`)}
                />
                <EditableReportTable
                  columns={[
                    { key: 'no', label: 'No.' },
                    { key: 'topic', label: 'Topic' },
                    { key: 'query', label: 'Commercial Query' },
                  ]}
                  rows={(data.commercialQueries || []).map((r, i) => ({ ...r, _key: `cq-${i}` }))}
                  onCellChange={(ri, key, val) =>
                    patch((prev) => {
                      const next = structuredClone(prev);
                      next.commercialQueries[ri][key] = key === 'no' ? Number(val) || ri + 1 : val;
                      return next;
                    })
                  }
                  onAddRow={() =>
                    patch((prev) => ({
                      ...prev,
                      commercialQueries: [
                        ...prev.commercialQueries,
                        { no: prev.commercialQueries.length + 1, topic: '', query: '' },
                      ],
                    }))
                  }
                  onRemoveRow={(ri) =>
                    patch((prev) => ({
                      ...prev,
                      commercialQueries: prev.commercialQueries.filter((_, i) => i !== ri),
                    }))
                  }
                  emptyLabel="No commercial queries."
                />
              </section>
            ) : null}

            {activeSection === 'deviations' ? (
              <section>
                <SectionHeader
                  title="Deviation & Risk Log"
                  onDownload={() => exportDeviations(data, `${fileBase}-deviations.xlsx`)}
                />
                <EditableReportTable
                  columns={[
                    { key: 'id', label: 'Deviation ID' },
                    { key: 'requirement', label: 'Requirement' },
                    { key: 'vendorDeviation', label: 'Vendor Deviation' },
                    { key: 'impact', label: 'Impact' },
                    { key: 'recommendation', label: 'Recommendation' },
                    { key: 'mitigation', label: 'Mitigation' },
                  ]}
                  rows={(data.deviations || []).map((r, i) => ({ ...r, _key: `dev-${i}` }))}
                  onCellChange={(ri, key, val) =>
                    patch((prev) => {
                      const next = structuredClone(prev);
                      next.deviations[ri][key] = val;
                      return next;
                    })
                  }
                  onAddRow={() =>
                    patch((prev) => ({
                      ...prev,
                      deviations: [
                        ...prev.deviations,
                        {
                          id: `DEV-${String(prev.deviations.length + 1).padStart(3, '0')}`,
                          requirement: '',
                          vendorDeviation: '',
                          impact: '',
                          recommendation: '',
                          mitigation: '',
                        },
                      ],
                    }))
                  }
                  onRemoveRow={(ri) =>
                    patch((prev) => ({
                      ...prev,
                      deviations: prev.deviations.filter((_, i) => i !== ri),
                    }))
                  }
                  emptyLabel="No deviations recorded."
                />
              </section>
            ) : null}

            {activeSection === 'final' ? (
              <section>
                <SectionHeader
                  title="Final Recommendation"
                  onDownload={() => exportFinalRecommendation(data, `${fileBase}-final-recommendation.xlsx`)}
                />
                <div className="space-y-3 rounded-lg border border-stone-200 p-4 dark:border-zinc-700">
                  {[
                    ['recommendedVendor', 'Recommended vendor', 'text'],
                    ['verdict', 'Verdict', 'select'],
                  ].map(([key, label, fieldType = 'text']) => (
                    <div key={key}>
                      <label className="mb-1 block text-xs font-semibold text-stone-600 dark:text-zinc-400">{label}</label>
                      {fieldType === 'select' ? (
                        <select
                          value={data.finalRecommendation?.[key] || ''}
                          onChange={(e) =>
                            patch((prev) => ({
                              ...prev,
                              finalRecommendation: { ...prev.finalRecommendation, [key]: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
                        >
                          <option value="">Select verdict</option>
                          {VERDICT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={data.finalRecommendation?.[key] || ''}
                          onChange={(e) =>
                            patch((prev) => ({
                              ...prev,
                              finalRecommendation: { ...prev.finalRecommendation, [key]: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
                        />
                      )}
                    </div>
                  ))}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-600 dark:text-zinc-400">Summary</label>
                    <textarea
                      value={data.finalRecommendation?.summary || ''}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          finalRecommendation: { ...prev.finalRecommendation, summary: e.target.value },
                        }))
                      }
                      rows={4}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-600 dark:text-zinc-400">
                      Ranking (one per line)
                    </label>
                    <textarea
                      value={(data.finalRecommendation?.ranking || []).join('\n')}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          finalRecommendation: {
                            ...prev.finalRecommendation,
                            ranking: e.target.value.split('\n').map((l) => l.trim()).filter(Boolean),
                          },
                        }))
                      }
                      rows={3}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
                    />
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
