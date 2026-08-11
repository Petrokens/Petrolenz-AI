const { chatModulePaths } = require('./_helpers');
const meta = require('./_moduleMeta')['7. PCI (Project Controls)'];

/** 7. PCI — Project Controls Intelligence */
module.exports = chatModulePaths({
  basePath: '/api/pci',
  tag: '7. PCI (Project Controls)',
  moduleKey: 'pci',
  moduleShort: meta.short,
});
