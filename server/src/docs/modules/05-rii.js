const { documentModulePaths, processReportMultipart } = require('./_helpers');

/** 5. RII — Revision Impact Intelligence */
module.exports = {
  ...documentModulePaths({
    basePath: '/api/rii',
    tag: '5. RII (Revision Impact)',
    workflow: 'revision_impact',
  }),
  '/api/rii/process-report': {
    post: {
      tags: ['5. RII (Revision Impact)'],
      summary: 'Generate revision impact report (JSON)',
      description:
        'Workflow fixed to `revision_impact`. Upload baseline + updated packages as main/support files.',
      security: [{ bearerAuth: [] }],
      requestBody: processReportMultipart({
        revisionImpactStage: { type: 'string' },
        projectStage: { type: 'string' },
        revisionImpactProjectRef: { type: 'string' },
        projectRef: { type: 'string' },
        revisionImpactComparisonMode: { type: 'string' },
        comparisonMode: { type: 'string' },
        revisionImpactDisciplines: { type: 'string' },
        disciplines: { type: 'string' },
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
