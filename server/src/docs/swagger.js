/**
 * Petrolenz AI — OpenAPI 3.0
 * 8 product modules + platform modules (auth, users, roles, etc.)
 * UI: /api-docs   JSON: /api-docs.json
 */
const qaqc = require('./modules/01-qaqc');
const tbeTq = require('./modules/02-tbe-tq');
const cdi = require('./modules/03-cdi');
const cri = require('./modules/04-cri');
const rii = require('./modules/05-rii');
const eci = require('./modules/06-eci');
const pci = require('./modules/07-pci');
const pri = require('./modules/08-pri');

const health = require('./modules/health');
const auth = require('./modules/auth');
const users = require('./modules/users');
const roles = require('./modules/roles');
const permissions = require('./modules/permissions');
const documents = require('./modules/documents');
const sidebar = require('./modules/sidebar');
const demoRequests = require('./modules/demoRequests');
const moduleMeta = require('./modules/_moduleMeta');

const PORT = process.env.PORT || 5000;

const paths = {
  ...qaqc,
  ...tbeTq,
  ...cdi,
  ...cri,
  ...rii,
  ...eci,
  ...pci,
  ...pri,
  ...health,
  ...auth,
  ...users,
  ...roles,
  ...permissions,
  ...documents,
  ...sidebar,
  ...demoRequests,
};

/** Count HTTP operations per tag (and overall unique operations). */
function countApisByTag(pathMap) {
  const byTag = {};
  let overall = 0;
  for (const methods of Object.values(pathMap)) {
    for (const [method, op] of Object.entries(methods)) {
      if (!op || typeof op !== 'object' || !Array.isArray(op.tags)) continue;
      if (!['get', 'post', 'put', 'patch', 'delete', 'options', 'head'].includes(method)) {
        continue;
      }
      overall += 1;
      for (const tag of op.tags) {
        byTag[tag] = (byTag[tag] || 0) + 1;
      }
    }
  }
  return { byTag, overall };
}

const { byTag, overall } = countApisByTag(paths);
const c = (tag) => byTag[tag] || 0;

const PRODUCT_TAGS = [
  '1. QA/QC',
  '2. TBE & TQ',
  '3. CDI (Cross-Doc)',
  '4. CRI (Constructability)',
  '5. RII (Revision Impact)',
  '6. ECI (Engineering Copilot)',
  '7. PCI (Project Controls)',
  '8. PRI (Project Risk)',
];

const PLATFORM_TAGS = [
  'Health',
  'Auth',
  'Users',
  'Roles',
  'Permissions',
  'Documents',
  'Sidebar',
  'Demo Requests',
];

const productTotal = PRODUCT_TAGS.reduce((sum, tag) => sum + c(tag), 0);
const platformTotal = PLATFORM_TAGS.reduce((sum, tag) => sum + c(tag), 0);

const productRows = PRODUCT_TAGS.map((tag, i) => {
  const m = moduleMeta[tag];
  return `| ${i + 1} | ${m.title} | \`${m.basePath}\` | **${c(tag)}** |`;
}).join('\n');

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Petrolenz AI API',
    version: '1.0.0',
    contact: {
      name: 'Petrolenz AI',
      url: 'https://petrolenz-ai.onrender.com',
    },
    description: `
# Petrolenz AI — Module APIs

Interactive OpenAPI docs for the 8 product modules and platform services.

**Overall total APIs: ${overall}**  
(Product modules: **${productTotal}** · Platform modules: **${platformTotal}**)

## 8 Product Modules (${productTotal} APIs)

| # | Module | Base path | APIs |
|---|--------|-----------|------|
${productRows}
| | **Product subtotal** | | **${productTotal}** |

### What each module does

${PRODUCT_TAGS.map((tag) => {
  const m = moduleMeta[tag];
  return `**${m.title}** (\`${m.basePath}\`) — ${m.short}`;
}).join('\n\n')}

## Platform Modules (${platformTotal} APIs)

| Module | File | APIs |
|--------|------|------|
| Health | \`modules/health.js\` | **${c('Health')}** |
| Auth | \`modules/auth.js\` | **${c('Auth')}** |
| Users | \`modules/users.js\` | **${c('Users')}** |
| Roles | \`modules/roles.js\` | **${c('Roles')}** |
| Permissions | \`modules/permissions.js\` | **${c('Permissions')}** |
| Documents | \`modules/documents.js\` | **${c('Documents')}** |
| Sidebar | \`modules/sidebar.js\` | **${c('Sidebar')}** |
| Demo Requests | \`modules/demoRequests.js\` | **${c('Demo Requests')}** |
| **Platform subtotal** | | **${platformTotal}** |

## Grand total

| Group | APIs |
|-------|------|
| 8 Product Modules | **${productTotal}** |
| Platform Modules | **${platformTotal}** |
| **Overall total** | **${overall}** |

## How to authorize

1. Expand **Auth** → \`POST /api/auth/login\`
2. Try it out with email + password → copy \`accessToken\`
3. Click **Authorize** (lock icon) → paste token as Bearer
4. Protected module APIs will send the token automatically
`.trim(),
  },
  servers: [
    { url: `http://localhost:${PORT}`, description: 'Local' },
    { url: 'https://petrolenz-ai.onrender.com', description: 'Production' },
  ],
  tags: [
    ...PRODUCT_TAGS.map((tag) => {
      const m = moduleMeta[tag];
      return {
        name: tag,
        description: `**${m.title}** — ${m.short}\n\nBase path: \`${m.basePath}\` · **${c(tag)}** APIs`,
      };
    }),
    { name: 'Health', description: `Server health check — **${c('Health')}** API` },
    { name: 'Auth', description: `Login, refresh, password reset — **${c('Auth')}** APIs` },
    { name: 'Users', description: `User management — **${c('Users')}** APIs` },
    { name: 'Roles', description: `Role management — **${c('Roles')}** APIs` },
    { name: 'Permissions', description: `Permission catalog — **${c('Permissions')}** APIs` },
    { name: 'Documents', description: `Document upload — **${c('Documents')}** API` },
    { name: 'Sidebar', description: `App sidebar content — **${c('Sidebar')}** APIs` },
    { name: 'Demo Requests', description: `Public demo request form — **${c('Demo Requests')}** API` },
  ],
  paths,
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Access token from POST /api/auth/login',
      },
    },
    schemas: {
      UserSummary: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          user_id: { type: 'string', format: 'uuid' },
          username: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role_id: { type: 'integer' },
        },
      },
      UserListItem: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          user_id: { type: 'string', format: 'uuid' },
          username: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role_id: { type: 'integer' },
          role: { type: 'string' },
        },
      },
      Role: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          permission_ids: { type: 'array', items: { type: 'integer' } },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Permission: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          key: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      SidebarSection: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                path: { type: 'string' },
                icon: { type: 'string' },
                icon_key: { type: 'string' },
              },
            },
          },
        },
      },
      ProcessReport: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          document_type: { type: 'string' },
          main_document_name: { type: 'string' },
          support_document_name: { type: 'string' },
          checked_by_user_id: { type: 'string' },
          report_markdown: { type: 'string' },
          report_structured: { type: 'object' },
          workflow: {
            type: 'string',
            enum: ['qaqc', 'tbe_tq', 'cross_doc', 'constructability', 'revision_impact'],
          },
          report_title: { type: 'string' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      ReportHistoryItem: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          document_type: { type: 'string' },
          file_name: { type: 'string' },
          report_title: { type: 'string' },
          checked_by: { type: 'string' },
          workflow: { type: 'string' },
          created_at: { type: 'string', format: 'date-time' },
          has_structured: { type: 'boolean' },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
