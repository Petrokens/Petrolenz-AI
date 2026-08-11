/** Swagger UI options + light Petrolenz branding for /api-docs */
const swaggerUiOptions = {
  customSiteTitle: 'Petrolenz AI — API Docs',
  customfavIcon: '/favicon.ico',
  customCss: `
    .swagger-ui .topbar { background: #0b1f33; border-bottom: 1px solid #1a3a55; }
    .swagger-ui .topbar .download-url-wrapper { display: none; }
    .swagger-ui .info .title { font-family: Georgia, 'Times New Roman', serif; color: #0b1f33; }
    .swagger-ui .info .title small { background: #1a6b4a; }
    .swagger-ui .scheme-container { background: #f4f7fa; box-shadow: none; border-bottom: 1px solid #d7e0e8; }
    .swagger-ui .btn.authorize { border-color: #1a6b4a; color: #1a6b4a; }
    .swagger-ui .btn.authorize svg { fill: #1a6b4a; }
    .swagger-ui .opblock.opblock-post { border-color: #1a6b4a; background: rgba(26,107,74,.05); }
    .swagger-ui .opblock.opblock-post .opblock-summary-method { background: #1a6b4a; }
    .swagger-ui .opblock.opblock-get { border-color: #1e5a8a; background: rgba(30,90,138,.05); }
    .swagger-ui .opblock.opblock-get .opblock-summary-method { background: #1e5a8a; }
    .swagger-ui .opblock.opblock-delete { border-color: #8a2e2e; }
    .swagger-ui .opblock.opblock-patch { border-color: #8a6b1e; }
    .swagger-ui .filter-container .filter input { border: 1px solid #c5d2de; }
  `,
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'list',
    filter: true,
    tryItOutEnabled: true,
    deepLinking: true,
    defaultModelsExpandDepth: 1,
    defaultModelExpandDepth: 2,
    // Tag order comes from OpenAPI `tags` array in swagger.js (1–8 then platform)
  },
};

module.exports = swaggerUiOptions;
