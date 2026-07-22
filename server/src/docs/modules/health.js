/** Health / system status APIs */
module.exports = {
  '/api/health': {
    get: {
      tags: ['Health'],
      summary: 'API and integration health check',
      description:
        'Lightweight status for load balancers and the dashboard System Status page. No auth required.',
      responses: {
        200: {
          description: 'Health payload',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['ok', 'degraded'] },
                  timestamp: { type: 'string', format: 'date-time' },
                  uptimeSeconds: { type: 'integer' },
                  environment: { type: 'string' },
                  runtime: {
                    type: 'object',
                    properties: {
                      node: { type: 'string' },
                      platform: { type: 'string' },
                      pid: { type: 'integer' },
                      memoryMb: {
                        type: 'object',
                        properties: {
                          rss: { type: 'number' },
                          heapUsed: { type: 'number' },
                          heapTotal: { type: 'number' },
                        },
                      },
                    },
                  },
                  integrations: {
                    type: 'object',
                    properties: {
                      openai: { type: 'boolean' },
                      groq: { type: 'boolean' },
                      aiReady: { type: 'boolean' },
                      supabase: { type: 'boolean' },
                      supabaseDatabase: { type: 'boolean' },
                    },
                  },
                  services: {
                    type: 'object',
                    properties: {
                      api: { type: 'object' },
                      database: { type: 'object' },
                      supabase: { type: 'object' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};
