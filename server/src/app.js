const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env'), quiet: true });

//All Routes import statements
const documentRoutes = require('./routes/documentRoutes');
const authRoutes  = require('./routes/authRoutes');
const roleRoutes = require('./routes/roleRoutes');
const qcRoutes = require('./routes/qcRoutes');
const userRoutes = require('./routes/userRoutes');
const sidebarRoutes = require('./routes/content/sidebarRoutes');


const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Optional Swagger (server should run even if docs missing)
try {
  // eslint-disable-next-line global-require, import/no-extraneous-dependencies
  const swaggerUi = require('swagger-ui-express');
  // eslint-disable-next-line global-require
  const swaggerSpec = require('./docs/swagger');
  app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
} catch (e) {
  // Swagger is optional (missing ./docs/swagger or dependency)
}

app.use('/api/auth',authRoutes );
app.use('/api/documents', documentRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/qc', qcRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sidebar', sidebarRoutes);
app.use('/api/content/sidebar', sidebarRoutes);

const path = require('path');
app.use('/reports', express.static(path.join(__dirname, 'reports')));

module.exports = app;
