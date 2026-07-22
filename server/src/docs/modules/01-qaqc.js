const { documentModulePaths } = require('./_helpers');

/** 1. QA/QC — Document Quality Intelligence */
module.exports = documentModulePaths({
  basePath: '/api/qaqc',
  tag: '1. QA/QC',
  workflow: 'qaqc',
  extraPaths: {
    '/api/qaqc/dashboard-stats': {
      get: {
        tags: ['1. QA/QC'],
        summary: 'QA/QC dashboard counts',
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
