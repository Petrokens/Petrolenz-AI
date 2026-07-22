/** User management APIs */
module.exports = {
  '/api/users': {
    get: {
      tags: ['Users'],
      summary: 'List users',
      responses: {
        200: {
          description: 'User list',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: { $ref: '#/components/schemas/UserListItem' },
              },
            },
          },
        },
      },
    },
  },

  '/api/users/active-sessions': {
    get: {
      tags: ['Users'],
      summary: 'Active sessions (admin)',
      security: [{ bearerAuth: [] }],
      description: 'Requires role_id = 1 (admin).',
      responses: {
        200: {
          description: 'Active session summary',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  total_active: { type: 'integer' },
                  users: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'integer' },
                        user_id: { type: 'string', format: 'uuid' },
                        username: { type: 'string' },
                        email: { type: 'string' },
                        role: { type: 'string' },
                        last_login_at: { type: 'string', format: 'date-time' },
                        session_expires_at: { type: 'string', format: 'date-time' },
                        is_active: { type: 'boolean' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        401: { description: 'Unauthorized' },
        403: { description: 'Admin only' },
      },
    },
  },

  '/api/users/{user_id}': {
    get: {
      tags: ['Users'],
      summary: 'Get user by UUID',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'user_id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      ],
      responses: {
        200: {
          description: 'User',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserListItem' },
            },
          },
        },
        404: { description: 'User not found' },
      },
    },
    put: {
      tags: ['Users'],
      summary: 'Update user',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'user_id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                username: { type: 'string' },
                email: { type: 'string', format: 'email' },
                role_id: { type: 'integer' },
                password: { type: 'string' },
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
              schema: {
                type: 'object',
                properties: {
                  message: { type: 'string' },
                  user: { $ref: '#/components/schemas/UserSummary' },
                },
              },
            },
          },
        },
        404: { description: 'User not found' },
      },
    },
    delete: {
      tags: ['Users'],
      summary: 'Delete user',
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'user_id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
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
                  deletedUser: { $ref: '#/components/schemas/UserSummary' },
                },
              },
            },
          },
        },
        404: { description: 'User not found' },
      },
    },
  },
};
