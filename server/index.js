// index.js
require('dotenv').config({ path: require('path').resolve(__dirname, '.env'), quiet: true });
const app = require('./src/app');
const connectDB = require('./src/config/db');
const ensureMasterUser = require('./src/bootstrap/ensureMasterUser');
const ensureSidebarData = require('./src/bootstrap/ensureSidebarData');
const ensurePermissionsData = require('./src/bootstrap/ensurePermissionsData');
const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  await ensureMasterUser();
  await ensureSidebarData();
  await ensurePermissionsData();
  app.listen(PORT, () => {
    console.log(`✅ Server is running on http://localhost:${PORT}`);
    console.log(`📘 Swagger UI: http://localhost:${PORT}/api-docs`);
    console.log(`📄 OpenAPI JSON: http://localhost:${PORT}/api-docs.json`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
