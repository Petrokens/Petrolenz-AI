/** Document upload APIs */
module.exports = {
  '/api/documents/upload': {
    post: {
      tags: ['Documents'],
      summary: 'Upload a document',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['file'],
              properties: {
                file: {
                  type: 'string',
                  format: 'binary',
                  description: 'Max ~80 MB',
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Uploaded',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: { type: 'string' },
                  file: {
                    type: 'object',
                    properties: {
                      originalname: { type: 'string' },
                      mimetype: { type: 'string' },
                      size: { type: 'integer' },
                    },
                  },
                },
              },
            },
          },
        },
        400: { description: 'Upload failed / file too large' },
        401: { description: 'Unauthorized' },
      },
    },
  },
};
