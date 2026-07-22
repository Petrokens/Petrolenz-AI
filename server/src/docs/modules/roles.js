/** Role management APIs */
module.exports = {
  '/api/roles': {
    get: {
      tags: ['Roles'],
      summary: 'List roles',
      responses: {
        200: {
          description: 'Roles',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: { $ref: '#/components/schemas/Role' },
              },
            },
          },
        },
      },
    },
    post: {
      tags: ['Roles'],
      summary: 'Create role',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: { name: { type: 'string' } },
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Created',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Role' },
            },
          },
        },
      },
    },
  },

  '/api/roles/{id}': {
    put: {
      tags: ['Roles'],
      summary: 'Update role',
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
                name: { type: 'string' },
                permission_ids: {
                  type: 'array',
                  items: { type: 'integer' },
                },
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
              schema: { $ref: '#/components/schemas/Role' },
            },
          },
        },
        404: { description: 'Role not found' },
      },
    },
    delete: {
      tags: ['Roles'],
      summary: 'Delete role',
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
                  deletedRole: { $ref: '#/components/schemas/Role' },
                },
              },
            },
          },
        },
        404: { description: 'Role not found' },
      },
    },
  },
};
