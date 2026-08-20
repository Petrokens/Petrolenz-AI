const { documentModulePaths } = require('./_helpers');
const meta = require('./_moduleMeta')['1. QA/QC'];

/** 1. QA/QC — Document Quality Intelligence */
module.exports = documentModulePaths({
  basePath: '/api/qaqc',
  tag: '1. QA/QC',
  workflow: 'qaqc',
  moduleShort: meta.short,
  extraPaths: {
    '/api/qaqc/dashboard-stats': {
      get: {
        tags: ['1. QA/QC'],
        summary: 'QA/QC dashboard counts',
        description: meta.short,
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Module totals',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    qaqcTotal: { type: 'integer' },
                    tbeTqTotal: { type: 'integer' },
                    crossDocTotal: { type: 'integer' },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
});
