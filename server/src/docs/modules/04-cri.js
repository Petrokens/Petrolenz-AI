const { documentModulePaths, processReportMultipart } = require('./_helpers');

/** 4. CRI — Construction Review Intelligence */
module.exports = {
  ...documentModulePaths({
    basePath: '/api/cri',
    tag: '4. CRI (Constructability)',
    workflow: 'constructability',
  }),
  '/api/cri/process-report': {
    post: {
      tags: ['4. CRI (Constructability)'],
      summary: 'Generate constructability report (JSON)',
      description:
        'Workflow fixed to `constructability`. Optional stage, projectRef, docGroup, enabledChecks.',
      security: [{ bearerAuth: [] }],
      requestBody: processReportMultipart({
        constructabilityStage: { type: 'string' },
        projectStage: { type: 'string' },
        constructabilityProjectRef: { type: 'string' },
        projectRef: { type: 'string' },
        constructabilityDocGroup: { type: 'string' },
        docGroup: { type: 'string' },
        constructabilityChecks: { type: 'string' },
        enabledChecks: { type: 'string' },
      }),
      responses: {
        200: {
          description: 'Report created',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  report: { $ref: '#/components/schemas/ProcessReport' },
                },
              },
            },
          },
        },
      },
    },
  },
};
