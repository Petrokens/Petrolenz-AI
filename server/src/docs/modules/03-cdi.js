const { documentModulePaths } = require('./_helpers');

/** 3. CDI — Cross Document Intelligence */
module.exports = documentModulePaths({
  basePath: '/api/cdi',
  tag: '3. CDI (Cross-Doc)',
  workflow: 'cross_doc',
  extraPaths: {
    '/api/cdi/dashboard': {
      get: {
        tags: ['3. CDI (Cross-Doc)'],
        summary: 'CDI dashboard KPIs and issue breakdown',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'reportId',
            in: 'query',
            schema: { type: 'string' },
            description: 'Optional report to drive the dashboard',
          },
        ],
        responses: {
          200: {
            description: 'Dashboard payload',
            content: {
              'application/json': {
                schema: { type: 'object', additionalProperties: true },
              },
            },
          },
        },
      },
    },
  },
});
