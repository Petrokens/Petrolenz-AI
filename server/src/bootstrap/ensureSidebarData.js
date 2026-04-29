const SidebarSection = require('../models/SidebarSection');
const SidebarItem = require('../models/SidebarItem');

const SIDEBAR_SECTIONS = [
  { id: 1, name: 'Disciplines', display_order: 1 },
  { id: 2, name: 'Workspace', display_order: 2 },
  { id: 3, name: 'AI QC', display_order: 3 },
  { id: 4, name: 'Documents', display_order: 4 },
  { id: 5, name: 'Analytics', display_order: 5 },
  { id: 6, name: 'System', display_order: 6 },
  { id: 7, name: 'Administration', display_order: 7 },
];

const SIDEBAR_ITEMS = [
  { id: 1, section_id: 1, label: 'Process', path: '/dashboard/process', icon_name: 'Flame', display_order: 1 },
  { id: 2, section_id: 1, label: 'Piping', path: '/dashboard/piping', icon_name: 'Wrench', display_order: 2 },
  { id: 3, section_id: 1, label: 'Pipeline', path: '/dashboard/pipeline', icon_name: 'Route', display_order: 3 },
  { id: 4, section_id: 1, label: 'Civil & Structural', path: '/dashboard/civil-structural', icon_name: 'Building', display_order: 4 },
  { id: 5, section_id: 1, label: 'Mechanical - Rotating', path: '/dashboard/mechanical-rotating', icon_name: 'Cog', display_order: 5 },
  { id: 6, section_id: 1, label: 'Mechanical - Static', path: '/dashboard/mechanical-static', icon_name: 'Cpu', display_order: 6 },
  { id: 7, section_id: 1, label: 'Electrical', path: '/dashboard/electrical', icon_name: 'Zap', display_order: 7 },
  { id: 8, section_id: 1, label: 'HVAC', path: '/dashboard/hvac', icon_name: 'Thermometer', display_order: 8 },
  { id: 9, section_id: 1, label: 'Instrumentation', path: '/dashboard/instrumentation', icon_name: 'Activity', display_order: 9 },
  { id: 10, section_id: 1, label: 'Telecom', path: '/dashboard/telecom', icon_name: 'RadioTower', display_order: 10 },
  { id: 11, section_id: 1, label: 'HSE', path: '/dashboard/hse', icon_name: 'Shield', display_order: 11 },
  // Show General Discipline first under "Disciplines"
  { id: 12, section_id: 1, label: 'General Discipline', path: '/dashboard/general-discipline', icon_name: 'Layers', display_order: 0 },
  { id: 13, section_id: 2, label: 'History', path: '/dashboard/history', icon_name: 'Clock', display_order: 1 },
  { id: 14, section_id: 2, label: 'Profile', path: '/dashboard/profile', icon_name: 'User', display_order: 2 },
  { id: 15, section_id: 2, label: 'Settings', path: '/dashboard/settings', icon_name: 'Settings', display_order: 3 },
  { id: 16, section_id: 3, label: 'AI QC Inbox', path: '/dashboard/ai-review', icon_name: 'Brain', display_order: 1 },
  { id: 17, section_id: 3, label: 'Checklist Manager', path: '/dashboard/checklists', icon_name: 'ClipboardList', display_order: 2 },
  { id: 18, section_id: 3, label: 'QC Score Analytics', path: '/dashboard/qc-analytics', icon_name: 'BarChart', display_order: 3 },
  { id: 19, section_id: 3, label: 'AI Feedback', path: '/dashboard/feedback', icon_name: 'MessageSquare', display_order: 4 },
  { id: 20, section_id: 4, label: 'Document Uploads', path: '/dashboard/uploads', icon_name: 'UploadCloud', display_order: 1 },
  { id: 21, section_id: 4, label: 'Failed Checks', path: '/dashboard/failures', icon_name: 'AlertCircle', display_order: 2 },
  { id: 22, section_id: 4, label: 'Version History', path: '/dashboard/version-history', icon_name: 'History', display_order: 3 },
  { id: 23, section_id: 4, label: 'Report Templates', path: '/dashboard/templates', icon_name: 'FileText', display_order: 4 },
  { id: 24, section_id: 5, label: 'Score Trends', path: '/dashboard/score-trends', icon_name: 'TrendingUp', display_order: 1 },
  { id: 25, section_id: 5, label: 'Audit Logs', path: '/dashboard/user-activity', icon_name: 'Clipboard', display_order: 2 },
  { id: 26, section_id: 5, label: 'Document Stats', path: '/dashboard/doc-statistics', icon_name: 'PieChart', display_order: 3 },
  { id: 27, section_id: 6, label: 'System Status', path: '/dashboard/system-status', icon_name: 'Server', display_order: 1 },
  { id: 28, section_id: 6, label: 'Environment Config', path: '/dashboard/env-settings', icon_name: 'Sliders', display_order: 2 },
  { id: 29, section_id: 7, label: 'User Management', path: '/dashboard/users', icon_name: 'Users', display_order: 1 },
  { id: 30, section_id: 7, label: 'Role Management', path: '/dashboard/roles', icon_name: 'Key', display_order: 2 },
  { id: 31, section_id: 7, label: 'Access Control', path: '/dashboard/permissions', icon_name: 'Lock', display_order: 3 },
  { id: 32, section_id: 7, label: 'Audit Reports', path: '/dashboard/audit-reports', icon_name: 'FileSearch', display_order: 4 },
  { id: 33, section_id: 7, label: 'System Logs', path: '/dashboard/system-logs', icon_name: 'FileCode', display_order: 5 },
  { id: 34, section_id: 7, label: 'Create User', path: '/dashboard/create-user', icon_name: 'UserPlus', display_order: 6 },
];

async function ensureSidebarData() {
  for (const section of SIDEBAR_SECTIONS) {
    await SidebarSection.updateOne({ id: section.id }, { $set: section }, { upsert: true });
  }

  for (const item of SIDEBAR_ITEMS) {
    await SidebarItem.updateOne({ id: item.id }, { $set: item }, { upsert: true });
  }

  console.log('Sidebar data ensured in MongoDB');
}

module.exports = ensureSidebarData;
