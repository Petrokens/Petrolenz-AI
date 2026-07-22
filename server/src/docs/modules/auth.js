/** Authentication & session APIs */
module.exports = {
  '/api/auth/register': {
    post: {
      tags: ['Auth'],
      summary: 'Register a user',
      description:
        'Public when AUTH_ALLOW_PUBLIC_REGISTER=true; otherwise requires Bearer token + admin role (role_id=1).',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['username', 'email', 'password', 'role_id'],
              properties: {
                username: { type: 'string' },
                email: { type: 'string', format: 'email' },
                password: {
                  type: 'string',
                  description: 'Min 8 chars with upper, lower, digit, special',
                },
                role_id: { type: 'integer' },
              },
            },
          },
        },
      },
      responses: {
        201: {
          description: 'User created',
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
        400: { description: 'Validation error' },
        401: { description: 'Unauthorized' },
        403: { description: 'Admin only' },
      },
    },
  },

  '/api/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Login',
      description: 'Returns accessToken in body and sets httpOnly refreshToken cookie.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: { type: 'string', format: 'email' },
                password: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Logged in',
          headers: {
            'Set-Cookie': {
              schema: { type: 'string' },
              description: 'refreshToken=...; HttpOnly; Path=/',
            },
          },
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: { type: 'string' },
                  accessToken: { type: 'string' },
                },
              },
            },
          },
        },
        401: { description: 'Invalid credentials' },
        429: { description: 'Too many login attempts' },
      },
    },
  },

  '/api/auth/logout': {
    post: {
      tags: ['Auth'],
      summary: 'Logout',
      description: 'Clears refreshToken cookie (access token may already be expired).',
      responses: {
        200: {
          description: 'Logged out',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { message: { type: 'string' } },
              },
            },
          },
        },
      },
    },
  },

  '/api/auth/refresh': {
    post: {
      tags: ['Auth'],
      summary: 'Refresh access token',
      description: 'Uses httpOnly refreshToken cookie.',
      responses: {
        200: {
          description: 'New access token',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { accessToken: { type: 'string' } },
              },
            },
          },
        },
        401: { description: 'Missing or invalid refresh cookie' },
      },
    },
  },

  '/api/auth/forgot-password': {
    post: {
      tags: ['Auth'],
      summary: 'Request password reset email',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email'],
              properties: { email: { type: 'string', format: 'email' } },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Generic success message (does not reveal if email exists)',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { message: { type: 'string' } },
              },
            },
          },
        },
        429: { description: 'Too many reset requests' },
      },
    },
  },

  '/api/auth/reset-password': {
    post: {
      tags: ['Auth'],
      summary: 'Reset password with token',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['token', 'password'],
              properties: {
                token: { type: 'string' },
                password: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Password updated',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { message: { type: 'string' } },
              },
            },
          },
        },
        400: { description: 'Invalid or expired token' },
      },
    },
  },
};
