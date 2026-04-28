const SidebarSection = require('../../models/SidebarSection');
const SidebarItem = require('../../models/SidebarItem');

exports.getSidebarStructure = async (req, res) => {
  try {
    const sectionsResult = await SidebarSection.find({}).sort({ display_order: 1 });
    const sections = [];

    for (const section of sectionsResult) {
      const itemsResult = await SidebarItem.find({ section_id: section.id }).sort({ display_order: 1 });

      sections.push({
        title: section.name,
        items: itemsResult.map((item) => ({
          label: item.label,
          // Legacy seed used "&" in the path, which breaks URL parsing (query string delimiter).
          path:
            item.path === '/dashboard/civil-&-structural'
              ? '/dashboard/civil-structural'
              : item.path,
          icon: item.icon_name,
          icon_key: item.icon_name,
        }))
      });
    }

    res.json(sections);
  } catch (error) {
    console.error('Failed to fetch sidebar:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};
