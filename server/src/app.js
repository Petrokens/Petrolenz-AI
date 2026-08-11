const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env'), quiet: true });

//All Routes import statements
const documentRoutes = require('./routes/documentRoutes');
const authRoutes  = require('./routes/authRoutes');
const roleRoutes = require('./routes/roleRoutes');
const permissionRoutes = require('./routes/permissionRoutes');
const qcRoutes = require('./routes/qcRoutes');
const userRoutes = require('./routes/userRoutes');
const sidebarRoutes = require('./routes/content/sidebarRoutes');
const healthRoutes = require('./routes/healthRoutes');
const aiRoutes = require('./routes/aiRoutes');
const demoRequestRoutes = require('./routes/demoRequestRoutes');
const {
  qaqcRouter,
  tbeTqRouter,
  cdiRouter,
  criRouter,
  riiRouter,
  eciRouter,
  pciRouter,
  priRouter,
} = require('./routes/modules');

const app = express();

// Render / reverse proxies — required for secure cookies and correct client IP
app.set('trust proxy', 1);

// FRONTEND_URL: comma-separated list, e.g. https://petrolenz.com,https://www.petrolenz.com
// Must match the browser Origin exactly (scheme + host); trailing slashes are ignored.
const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

const corsOrigin =
  allowedOrigins.length === 0
    ? process.env.NODE_ENV !== 'production' || false
    : (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, '');
        if (allowedOrigins.includes(normalized)) return callback(null, origin);
        // Allow local Vite dev server when API runs on the same machine (not on Render).
        if (
          !process.env.RENDER &&
          /^https?:\/\/localhost(:\d+)?$/.test(normalized)
        ) {
          return callback(null, origin);
        }
        return callback(null, false);
      };

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(
  express.json({
    limit: '10mb',
    strict: true,
  })
);
app.use(cookieParser());

// Optional Swagger UI (server should run even if docs missing)
try {
  // eslint-disable-next-line global-require, import/no-extraneous-dependencies
  const swaggerUi = require('swagger-ui-express');
  // eslint-disable-next-line global-require
  const swaggerSpec = require('./docs/swagger');
  // eslint-disable-next-line global-require
  const swaggerUiOptions = require('./docs/swaggerUiOptions');
  app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));
} catch (e) {
  // Swagger is optional (missing ./docs/swagger or dependency)
}

app.use('/api/health', healthRoutes);
app.use('/api/demo-requests', demoRequestRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/auth',authRoutes );
app.use('/api/documents', documentRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/qc', qcRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sidebar', sidebarRoutes);
app.use('/api/content/sidebar', sidebarRoutes);

// 8 Petrolenz product modules (module-wise APIs)
app.use('/api/qaqc', qaqcRouter);
app.use('/api/tbe-tq', tbeTqRouter);
app.use('/api/cdi', cdiRouter);
app.use('/api/cri', criRouter);
app.use('/api/rii', riiRouter);
app.use('/api/eci', eciRouter);
app.use('/api/pci', pciRouter);
app.use('/api/pri', priRouter);

const path = require('path');
app.use('/reports', express.static(path.join(__dirname, 'reports')));

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  return next(err);
});

module.exports = app;
