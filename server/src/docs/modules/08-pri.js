const { chatModulePaths } = require('./_helpers');
const meta = require('./_moduleMeta')['8. PRI (Project Risk)'];

/** 8. PRI — Project Risk Intelligence */
module.exports = chatModulePaths({
  basePath: '/api/pri',
  tag: '8. PRI (Project Risk)',
  moduleKey: 'pri',
  moduleShort: meta.short,
});
