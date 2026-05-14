const SidebarSection = require('../../models/SidebarSection');
const SidebarItem = require('../../models/SidebarItem');

/** Map legacy flat /dashboard/* paths to product namespaces (Mongo may still have old values). */
function normalizeDashboardItemPath(path) {
  if (!path || typeof path !== 'string') return path;
  let t = path.trim();
  if (t.startsWith('/dashboard/tgi-tbr')) {
    t = t.replace(/^\/dashboard\/tgi-tbr/i, '/dashboard/tbe-tq');
  }
  if (t === '/dashboard') return '/dashboard';

  const accountFromQaQc = {
    '/dashboard/qa-qc/profile': '/dashboard/profile',
    '/dashboard/qa-qc/settings': '/dashboard/settings',
    '/dashboard/qa-qc/info': '/dashboard/info',
    '/dashboard/qa-qc/forgot-password': '/dashboard/forgot-password',
  };
  if (accountFromQaQc[t]) return accountFromQaQc[t];
  if (/^\/dashboard\/(profile|settings|info|forgot-password)(\/|$)/.test(t)) return t;

  if (t.startsWith('/dashboard/qa-qc/') || t.startsWith('/dashboard/tbe-tq/')) return t;
  if (t === '/dashboard/tbe-tq') return t;
  if (/^\/dashboard\/QA-QC(\/|$)/i.test(t)) {
    return t.replace(/^\/dashboard\/QA-QC/i, '/dashboard/qa-qc');
  }
  if (/^\/dashboard\/TGI-TBR(\/|$)/i.test(t) || /^\/dashboard\/TGR-TBR(\/|$)/i.test(t)) {
    return t
      .replace(/^\/dashboard\/TGI-TBR/i, '/dashboard/tbe-tq')
      .replace(/^\/dashboard\/TGR-TBR/i, '/dashboard/tbe-tq');
  }
  if (t === '/dashboard/product-tgi-tbr' || t.startsWith('/dashboard/product-tgi-tbr/')) {
    return '/dashboard/tbe-tq/dashboard';
  }
  if (t.startsWith('/dashboard/')) {
    const suffix = t.slice('/dashboard/'.length).replace(/^\/+/, '');
    if (!suffix) return '/dashboard';
    return `/dashboard/qa-qc/${suffix}`;
  }
  return path;
}

exports.getSidebarStructure = async (req, res) => {
  try {
    const sectionsResult = await SidebarSection.find({}).sort({ display_order: 1 });
    const sections = [];

    for (const section of sectionsResult) {
      const itemsResult = await SidebarItem.find({ section_id: section.id }).sort({ display_order: 1 });

      sections.push({
        title: section.name,
        items: itemsResult.map((item) => {
          let path = item.path;
          if (path === '/dashboard/civil-&-structural') {
            path = '/dashboard/civil-structural';
          }
          path = normalizeDashboardItemPath(path);
          return {
            label: item.label,
            path,
            icon: item.icon_name,
            icon_key: item.icon_name,
          };
        }),
      });
    }

    res.json(sections);
  } catch (error) {
    console.error('Failed to fetch sidebar:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};
