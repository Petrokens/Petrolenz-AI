/** Sidebar / content APIs */
module.exports = {
  '/api/sidebar': {
    get: {
      tags: ['Sidebar'],
      summary: 'Get dashboard sidebar structure',
      responses: {
        200: {
          description: 'Sidebar sections',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: { $ref: '#/components/schemas/SidebarSection' },
              },
            },
          },
        },
      },
    },
  },

  '/api/content/sidebar': {
    get: {
      tags: ['Sidebar'],
      summary: 'Get sidebar structure (content alias)',
      description: 'Same handler as GET /api/sidebar.',
      responses: {
        200: {
          description: 'Sidebar sections',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: { $ref: '#/components/schemas/SidebarSection' },
              },
            },
          },
        },
      },
    },
  },
};
