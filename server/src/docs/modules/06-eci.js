const { chatModulePaths } = require('./_helpers');
const meta = require('./_moduleMeta')['6. ECI (Engineering Copilot)'];

/** 6. ECI — Engineering Copilot Intelligence */
module.exports = chatModulePaths({
  basePath: '/api/eci',
  tag: '6. ECI (Engineering Copilot)',
  moduleKey: 'eci',
  moduleShort: meta.short,
});
