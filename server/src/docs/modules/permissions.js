/** Permission catalog APIs */
module.exports = {
  '/api/permissions': {
    get: {
      tags: ['Permissions'],
      summary: 'List permissions',
      responses: {
        200: {
          description: 'Permissions',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: { $ref: '#/components/schemas/Permission' },
              },
            },
          },
        },
      },
    },
    post: {
      tags: ['Permissions'],
      summary: 'Create permission',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['key', 'name'],
              properties: {
                key: {
                  type: 'string',
                  description: 'Pattern: /^[a-z][a-z0-9._-]{1,62}$/',
                  example: 'qa.qc.run',
                },
                name: { type: 'string' },
                description: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Created',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Permission' },
            },
          },
        },
      },
    },
  },

  '/api/permissions/{id}': {
    put: {
      tags: ['Permissions'],
      summary: 'Update permission',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
      ],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                key: { type: 'string' },
                name: { type: 'string' },
                description: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Updated',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Permission' },
            },
          },
        },
        404: { description: 'Permission not found' },
      },
    },
    delete: {
      tags: ['Permissions'],
      summary: 'Delete permission',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
      ],
      responses: {
        200: {
          description: 'Deleted',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: { type: 'string' },
                  deleted: { $ref: '#/components/schemas/Permission' },
                },
              },
            },
          },
        },
        404: { description: 'Permission not found' },
      },
    },
  },
};
