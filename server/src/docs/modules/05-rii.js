const { documentModulePaths } = require('./_helpers');
const meta = require('./_moduleMeta')['5. RII (Revision Impact)'];

/** 5. RII — Revision Impact Intelligence */
module.exports = documentModulePaths({
  basePath: '/api/rii',
  tag: '5. RII (Revision Impact)',
  workflow: 'revision_impact',
  moduleShort: meta.short,
});
