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

const productTotal =
  c('1. QA/QC') +
  c('2. TBE & TQ') +
  c('3. CDI (Cross-Doc)') +
  c('4. CRI (Constructability)') +
  c('5. RII (Revision Impact)') +
  c('6. ECI (Engineering Copilot)') +
  c('7. PCI (Project Controls)') +
  c('8. PRI (Project Risk)');

const platformTotal =
  c('Health') +
  c('Auth') +
  c('Users') +
  c('Roles') +
  c('Permissions') +
  c('Documents') +
  c('Sidebar') +
  c('Demo Requests');

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Petrolenz AI API',
    version: '1.0.0',
    description: `
# Petrolenz AI — Module APIs

**Overall total APIs: ${overall}**  
(Product modules: **${productTotal}** · Platform modules: **${platformTotal}**)

## 8 Product Modules (${productTotal} APIs)

| # | Module | Base path | APIs |
|---|--------|-----------|------|
| 1 | QA/QC | \`/api/qaqc\` | **${c('1. QA/QC')}** |
| 2 | TBE & TQ | \`/api/tbe-tq\` | **${c('2. TBE & TQ')}** |
| 3 | CDI | \`/api/cdi\` | **${c('3. CDI (Cross-Doc)')}** |
| 4 | CRI | \`/api/cri\` | **${c('4. CRI (Constructability)')}** |
| 5 | RII | \`/api/rii\` | **${c('5. RII (Revision Impact)')}** |
| 6 | ECI | \`/api/eci\` | **${c('6. ECI (Engineering Copilot)')}** |
| 7 | PCI | \`/api/pci\` | **${c('7. PCI (Project Controls)')}** |
| 8 | PRI | \`/api/pri\` | **${c('8. PRI (Project Risk)')}** |
| | **Product subtotal** | | **${productTotal}** |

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

## Auth
1. \`POST /api/auth/login\` → copy \`accessToken\`
2. Click **Authorize** → Bearer token
`.trim(),
  },
  servers: [
    { url: `http://localhost:${PORT}`, description: 'Local' },
    { url: 'https://petrolenz-ai.onrender.com', description: 'Production' },
  ],
  tags: [
    { name: '1. QA/QC', description: `Document Quality Intelligence — ${c('1. QA/QC')} APIs` },
    { name: '2. TBE & TQ', description: `Technical Bid Evaluation & TQ/CQ — ${c('2. TBE & TQ')} APIs` },
    { name: '3. CDI (Cross-Doc)', description: `Cross Document Intelligence — ${c('3. CDI (Cross-Doc)')} APIs` },
    { name: '4. CRI (Constructability)', description: `Construction Review Intelligence — ${c('4. CRI (Constructability)')} APIs` },
    { name: '5. RII (Revision Impact)', description: `Revision Impact Intelligence — ${c('5. RII (Revision Impact)')} APIs` },
    { name: '6. ECI (Engineering Copilot)', description: `Engineering Decision Intelligence chat — ${c('6. ECI (Engineering Copilot)')} APIs` },
    { name: '7. PCI (Project Controls)', description: `Project Controls Intelligence chat — ${c('7. PCI (Project Controls)')} APIs` },
    { name: '8. PRI (Project Risk)', description: `Project Risk Intelligence chat — ${c('8. PRI (Project Risk)')} APIs` },
    { name: 'Health', description: `modules/health.js — ${c('Health')} APIs` },
    { name: 'Auth', description: `modules/auth.js — ${c('Auth')} APIs` },
    { name: 'Users', description: `modules/users.js — ${c('Users')} APIs` },
    { name: 'Roles', description: `modules/roles.js — ${c('Roles')} APIs` },
    { name: 'Permissions', description: `modules/permissions.js — ${c('Permissions')} APIs` },
    { name: 'Documents', description: `modules/documents.js — ${c('Documents')} APIs` },
    { name: 'Sidebar', description: `modules/sidebar.js — ${c('Sidebar')} APIs` },
    { name: 'Demo Requests', description: `modules/demoRequests.js — ${c('Demo Requests')} APIs` },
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
