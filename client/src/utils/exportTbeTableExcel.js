import * as XLSX from 'xlsx';

function downloadWorkbook(wb, filename) {
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportRowsToExcel({ sheetName = 'Sheet1', filename = 'export.xlsx', headers, rows }) {
  const aoa = [headers, ...rows.map((row) => headers.map((h) => row[h] ?? ''))];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  downloadWorkbook(wb, filename);
}

export function exportCoverSheet(data, filename) {
  exportRowsToExcel({
    sheetName: 'Cover Sheet',
    filename,
    headers: ['Field', 'Value'],
    rows: (data?.coverSheet || []).map((r) => ({ Field: r.field, Value: r.value })),
  });
}

export function exportTbeComparison(data, filename) {
  const vendors = data?.tbeComparison?.vendors || [];
  const headers = ['Category', 'Description'];
  vendors.forEach((v) => {
    headers.push(`${v} — Compliance`, `${v} — Remarks`);
  });
  headers.push('Comments');

  const rows = (data?.tbeComparison?.criteria || []).map((row) => {
    const out = {
      Category: row.category,
      Description: row.description,
    };
    vendors.forEach((v, i) => {
      out[`${v} — Compliance`] = row.vendors?.[i]?.compliance ?? '';
      out[`${v} — Remarks`] = row.vendors?.[i]?.remarks ?? '';
    });
    out.Comments = row.comments ?? '';
    return out;
  });

  exportRowsToExcel({ sheetName: 'TBE Comparison', filename, headers, rows });
}

export function exportTqList(data, filename) {
  exportRowsToExcel({
    sheetName: 'TQ List',
    filename,
    headers: ['No.', 'Technical Query', 'Reference', 'Priority'],
    rows: (data?.tqList || []).map((r) => ({
      'No.': r.no,
      'Technical Query': r.query,
      Reference: r.reference,
      Priority: r.priority,
    })),
  });
}

export function exportTqReply(data, filename) {
  exportRowsToExcel({
    sheetName: 'TQ Reply',
    filename,
    headers: ['No.', 'TQ Ref', 'Vendor Reply', 'Status'],
    rows: (data?.tqReply || []).map((r) => ({
      'No.': r.no,
      'TQ Ref': r.tqRef,
      'Vendor Reply': r.vendorReply,
      Status: r.status,
    })),
  });
}

export function exportCommercialQueries(data, filename) {
  exportRowsToExcel({
    sheetName: 'CQ List',
    filename,
    headers: ['No.', 'Topic', 'Commercial Query'],
    rows: (data?.commercialQueries || []).map((r) => ({
      'No.': r.no,
      Topic: r.topic,
      'Commercial Query': r.query,
    })),
  });
}

export function exportDeviations(data, filename) {
  exportRowsToExcel({
    sheetName: 'Deviations',
    filename,
    headers: ['Deviation ID', 'Requirement', 'Vendor Deviation', 'Impact', 'Recommendation', 'Mitigation'],
    rows: (data?.deviations || []).map((r) => ({
      'Deviation ID': r.id,
      Requirement: r.requirement,
      'Vendor Deviation': r.vendorDeviation,
      Impact: r.impact,
      Recommendation: r.recommendation,
      Mitigation: r.mitigation,
    })),
  });
}

export function exportFinalRecommendation(data, filename) {
  const fr = data?.finalRecommendation || {};
  exportRowsToExcel({
    sheetName: 'Recommendation',
    filename,
    headers: ['Field', 'Value'],
    rows: [
      { Field: 'Recommended Vendor', Value: fr.recommendedVendor },
      { Field: 'Verdict', Value: fr.verdict },
      { Field: 'Summary', Value: fr.summary },
      { Field: 'Ranking', Value: (fr.ranking || []).join('; ') },
      { Field: 'TBE Final Text', Value: data?.tbeComparison?.finalRecommendation },
    ],
  });
}
