/** Marketing demo request APIs */
module.exports = {
  '/api/demo-requests': {
    post: {
      tags: ['Demo Requests'],
      summary: 'Submit a demo / contact request',
      description: 'Public endpoint; rate-limited. Writes to Google Sheets or Excel fallback.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'company', 'email'],
              properties: {
                name: { type: 'string' },
                company: { type: 'string' },
                email: { type: 'string', format: 'email' },
                designation: { type: 'string' },
                phone: { type: 'string' },
                country: { type: 'string' },
                industry: { type: 'string' },
                interest: { type: 'string' },
                message: { type: 'string' },
                source: { type: 'string', default: 'website' },
              },
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Stored',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  rowNumber: { type: 'integer' },
                  destination: {
                    type: 'string',
                    enum: ['google-sheets', 'excel'],
                  },
                },
              },
            },
          },
        },
        400: { description: 'Validation error' },
        429: { description: 'Too many requests' },
      },
    },
  },
};
