const { documentModulePaths, processReportMultipart } = require('./_helpers');
const meta = require('./_moduleMeta')['2. TBE & TQ'];

/** 2. TBE & TQ — Technical Evaluation Intelligence */
module.exports = documentModulePaths({
  basePath: '/api/tbe-tq',
  tag: '2. TBE & TQ',
  workflow: 'tbe_tq',
  moduleShort: meta.short,
  extraPaths: {
    '/api/tbe-tq/process-report': {
      post: {
        tags: ['2. TBE & TQ'],
        summary: 'Generate TBE & TQ report (JSON)',
        description: `${meta.short}\n\nWorkflow fixed to \`tbe_tq\`. Optional \`tbePriorMarkdown\` for TQ follow-up on a prior TBE.`,
        security: [{ bearerAuth: [] }],
        requestBody: processReportMultipart({
          tbePriorMarkdown: {
            type: 'string',
            description: 'Prior TBE markdown for TQ follow-up',
          },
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
  },
});
