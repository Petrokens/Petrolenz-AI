/** Shared OpenAPI fragments for document-intelligence modules (1–5). */

function processReportMultipart(extraProperties = {}) {
  return {
    required: true,
    content: {
      'multipart/form-data': {
        schema: {
          type: 'object',
          properties: {
            mainDocument: {
              type: 'array',
              items: { type: 'string', format: 'binary' },
              description: 'Main package files (max 15)',
            },
            supportDocument: {
              type: 'array',
              items: { type: 'string', format: 'binary' },
              description: 'Support files (max 35)',
            },
            documentType: { type: 'string', example: 'process' },
            reportCategory: { type: 'string' },
            ...extraProperties,
          },
        },
      },
    },
  };
}

function documentModulePaths({ basePath, tag, workflow, moduleShort = '', extraPaths = {} }) {
  const about = moduleShort
    ? `${moduleShort}\n\nWorkflow is fixed to \`${workflow}\`.`
    : `Module-wise API. Workflow is fixed to \`${workflow}\`.`;

  return {
    [`${basePath}/process-report`]: {
      post: {
        tags: [tag],
        summary: `Generate ${tag} report (JSON)`,
        description: about,
        security: [{ bearerAuth: [] }],
        requestBody: processReportMultipart(),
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
          400: { description: 'Upload / validation error' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    [`${basePath}/process-report/stream`]: {
      post: {
        tags: [tag],
        summary: `Generate ${tag} report (SSE stream)`,
        description: `${about}\n\nStreams events: log, report, error, done.`,
        security: [{ bearerAuth: [] }],
        requestBody: processReportMultipart(),
        responses: {
          200: {
            description: 'text/event-stream',
            content: {
              'text/event-stream': {
                schema: { type: 'string' },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
    [`${basePath}/reports`]: {
      get: {
        tags: [tag],
        summary: `List ${tag} reports`,
        description: moduleShort || undefined,
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Report history',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    history: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/ReportHistoryItem' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    [`${basePath}/reports/{id}`]: {
      get: {
        tags: [tag],
        summary: `Get ${tag} report by id`,
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: {
            description: 'Report',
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
          404: { description: 'Not found' },
        },
      },
      patch: {
        tags: [tag],
        summary: `Update ${tag} report structured data`,
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['report_structured'],
                properties: { report_structured: { type: 'object' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Updated' },
          404: { description: 'Not found' },
        },
      },
      delete: {
        tags: [tag],
        summary: `Delete ${tag} report`,
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Deleted' },
          404: { description: 'Not found' },
        },
      },
    },
    [`${basePath}/reports/{id}/download`]: {
      get: {
        tags: [tag],
        summary: `Download ${tag} report PDF`,
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: {
            description: 'PDF',
            content: {
              'application/pdf': {
                schema: { type: 'string', format: 'binary' },
              },
            },
          },
        },
      },
    },
    ...extraPaths,
  };
}

function chatModulePaths({ basePath, tag, moduleKey, moduleShort = '' }) {
  const about = moduleShort
    ? `${moduleShort}\n\nOptional \`systemPrompt\`; server applies **${moduleKey.toUpperCase()}** default if omitted.`
    : `Module-wise AI API for **${moduleKey.toUpperCase()}**. Optional systemPrompt; server applies module default if omitted.`;

  return {
    [`${basePath}/chat`]: {
      post: {
        tags: [tag],
        summary: `${tag} chat / analysis`,
        description: about,
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['prompt'],
                properties: {
                  prompt: { type: 'string' },
                  content: { type: 'string', description: 'Optional attached context' },
                  systemPrompt: { type: 'string' },
                  conversationHistory: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        role: { type: 'string' },
                        content: { type: 'string' },
                      },
                    },
                  },
                  maxTokens: { type: 'integer' },
                  contentLimit: { type: 'integer' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Model response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    text: { type: 'string' },
                    model: { type: 'string' },
                    provider: { type: 'string' },
                  },
                },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
  };
}

module.exports = { documentModulePaths, chatModulePaths, processReportMultipart };
