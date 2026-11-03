-- =============================================================================
-- Petrolenz AI — PostgreSQL schema, indexes, and seed data
-- Run once:  psql -U postgres -d petrolenz -f sql/schema.sql
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- ROLES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
  id          INTEGER PRIMARY KEY,
  name        VARCHAR(255) NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- PERMISSIONS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS permissions (
  id          INTEGER PRIMARY KEY,
  key         VARCHAR(64) NOT NULL UNIQUE,
  name        VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- ROLE ↔ PERMISSION junction table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id       INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id ON role_permissions (permission_id);

-- -----------------------------------------------------------------------------
-- USERS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id                    SERIAL PRIMARY KEY,
  user_id               UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  username              VARCHAR(255) NOT NULL,
  email                 VARCHAR(255) NOT NULL UNIQUE,
  password              VARCHAR(255) NOT NULL,
  role_id               INTEGER NOT NULL REFERENCES roles(id),
  refresh_token         TEXT,
  refresh_token_expires TIMESTAMPTZ,
  last_login_at         TIMESTAMPTZ,
  reset_token           TEXT,
  reset_token_expires   TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_user_id ON users (user_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_role_id ON users (role_id);
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users (reset_token);
CREATE INDEX IF NOT EXISTS idx_users_refresh_token ON users (refresh_token);

-- -----------------------------------------------------------------------------
-- USER → Administration sidebar access (per-user grants)
-- Master role (id = 1) always receives every Administration item in code.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_admin_sidebar_access (
  user_id    UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  access_key VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, access_key)
);

CREATE INDEX IF NOT EXISTS idx_user_admin_sidebar_access_key
  ON user_admin_sidebar_access (access_key);

-- -----------------------------------------------------------------------------
-- SIDEBAR
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sidebar_sections (
  id            INTEGER PRIMARY KEY,
  name          VARCHAR(255) NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sidebar_sections_display_order ON sidebar_sections (display_order);

CREATE TABLE IF NOT EXISTS sidebar_items (
  id            INTEGER PRIMARY KEY,
  section_id    INTEGER NOT NULL REFERENCES sidebar_sections(id) ON DELETE CASCADE,
  label         VARCHAR(255) NOT NULL,
  path          VARCHAR(512) NOT NULL,
  icon_name     VARCHAR(128) NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sidebar_items_section_id ON sidebar_items (section_id);
CREATE INDEX IF NOT EXISTS idx_sidebar_items_display_order ON sidebar_items (display_order);

-- -----------------------------------------------------------------------------
-- PROCESS REPORTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS process_reports (
  id                    VARCHAR(32) PRIMARY KEY,
  document_type         VARCHAR(255) NOT NULL,
  main_document_name    TEXT NOT NULL,
  support_document_name TEXT NOT NULL DEFAULT '',
  report_markdown       TEXT NOT NULL,
  report_structured     JSONB,
  workflow              VARCHAR(64) NOT NULL DEFAULT 'qaqc',
  report_title          TEXT NOT NULL DEFAULT '',
  checked_by_user_id    VARCHAR(64) NOT NULL DEFAULT '',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_process_reports_workflow ON process_reports (workflow);
CREATE INDEX IF NOT EXISTS idx_process_reports_checked_by ON process_reports (checked_by_user_id);
CREATE INDEX IF NOT EXISTS idx_process_reports_created_at ON process_reports (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_process_reports_structured ON process_reports USING GIN (report_structured);

-- =============================================================================
-- SEED: Master role
-- =============================================================================
INSERT INTO roles (id, name)
VALUES (1, 'Master')
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- SEED: Default permissions
-- =============================================================================
INSERT INTO permissions (id, key, name, description) VALUES
  (1, 'users.view',        'View users',        'Open user directory and profiles'),
  (2, 'users.manage',      'Manage users',      'Create, edit, and remove user accounts'),
  (3, 'roles.view',        'View roles',        'See role definitions'),
  (4, 'roles.manage',      'Manage roles',      'Create, edit, and delete roles'),
  (5, 'permissions.view',  'View permissions',  'See permission catalog'),
  (6, 'permissions.manage','Manage permissions','Edit permissions and role assignments'),
  (7, 'system.settings',   'System settings',   'Environment and platform configuration')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  updated_at = NOW();

-- Assign all permissions to Master role
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions
ON CONFLICT DO NOTHING;

-- =============================================================================
-- SEED: Sidebar sections
-- =============================================================================
INSERT INTO sidebar_sections (id, name, display_order) VALUES
  (1, 'Disciplines',     1),
  (2, 'Workspace',       2),
  (3, 'AI QC',           3),
  (4, 'Documents',       4),
  (5, 'Analytics',       5),
  (6, 'System',          6),
  (7, 'Administration',  7)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

-- =============================================================================
-- SEED: Sidebar items
-- =============================================================================
INSERT INTO sidebar_items (id, section_id, label, path, icon_name, display_order) VALUES
  (1,  1, 'Process',              '/dashboard/qa-qc/process',              'Flame',         1),
  (2,  1, 'Piping',               '/dashboard/qa-qc/piping',               'Wrench',        2),
  (3,  1, 'Pipeline',             '/dashboard/qa-qc/pipeline',             'Route',         3),
  (4,  1, 'Civil & Structural',   '/dashboard/qa-qc/civil-structural',     'Building',      4),
  (5,  1, 'Mechanical - Rotating','/dashboard/qa-qc/mechanical-rotating',  'Cog',           5),
  (6,  1, 'Mechanical - Static',  '/dashboard/qa-qc/mechanical-static',    'Cpu',           6),
  (7,  1, 'Electrical',           '/dashboard/qa-qc/electrical',           'Zap',           7),
  (8,  1, 'HVAC',                 '/dashboard/qa-qc/hvac',                 'Thermometer',   8),
  (9,  1, 'Instrumentation',      '/dashboard/qa-qc/instrumentation',      'Activity',      9),
  (10, 1, 'Telecom',              '/dashboard/qa-qc/telecom',              'RadioTower',   10),
  (11, 1, 'HSE',                  '/dashboard/qa-qc/hse',                  'Shield',       11),
  (12, 1, 'General Discipline',   '/dashboard/qa-qc/general-discipline',   'Layers',        0),
  (13, 2, 'History',              '/dashboard/qa-qc/history',              'Clock',         1),
  (38, 2, 'Info',                 '/dashboard/info',                       'Info',          2),
  (16, 3, 'AI QC Inbox',          '/dashboard/qa-qc/ai-review',            'Brain',         1),
  (17, 3, 'Checklist Manager',    '/dashboard/qa-qc/checklists',           'ClipboardList', 2),
  (18, 3, 'QC Score Analytics',   '/dashboard/qa-qc/qc-analytics',         'BarChart',      3),
  (19, 3, 'AI Feedback',          '/dashboard/qa-qc/feedback',             'MessageSquare', 4),
  (20, 4, 'Document Uploads',     '/dashboard/qa-qc/uploads',              'UploadCloud',   1),
  (21, 4, 'Failed Checks',        '/dashboard/qa-qc/failures',             'AlertCircle',   2),
  (22, 4, 'Version History',      '/dashboard/qa-qc/version-history',      'History',       3),
  (23, 4, 'Report Templates',     '/dashboard/qa-qc/templates',            'FileText',      4),
  (24, 5, 'Score Trends',         '/dashboard/qa-qc/score-trends',         'TrendingUp',    1),
  (25, 5, 'Audit Logs',           '/dashboard/qa-qc/user-activity',        'Clipboard',     2),
  (26, 5, 'Document Stats',       '/dashboard/qa-qc/doc-statistics',       'PieChart',      3),
  (27, 6, 'System Status',        '/dashboard/system-status',              'Server',        1),
  (28, 6, 'Environment Config',   '/dashboard/env-settings',               'Sliders',       2),
  (29, 7, 'User Management',      '/dashboard/users',                      'Users',         1),
  (30, 7, 'Role Management',      '/dashboard/roles',                      'Key',           2),
  (31, 7, 'Access Control',       '/dashboard/permissions',                'Lock',          3),
  (32, 7, 'Audit Reports',        '/dashboard/audit-reports',              'FileSearch',    4),
  (33, 7, 'System Logs',          '/dashboard/system-logs',                'FileCode',      5),
  (34, 7, 'Create User',          '/dashboard/create-user',                'UserPlus',      6),
  (35, 7, 'Audit Log',            '/dashboard/audit-log',                  'History',       7)
ON CONFLICT (id) DO UPDATE SET
  section_id = EXCLUDED.section_id,
  label = EXCLUDED.label,
  path = EXCLUDED.path,
  icon_name = EXCLUDED.icon_name,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

-- Remove legacy sidebar items
DELETE FROM sidebar_items WHERE id IN (14, 15, 36, 37);

-- =============================================================================
-- APPLICATION QUERIES (reference — used by Node.js repositories)
-- =============================================================================

-- AUTH: register
-- INSERT INTO users (username, email, password, role_id) VALUES ($1, $2, $3, $4) RETURNING *;

-- AUTH: login
-- SELECT * FROM users WHERE email = $1 LIMIT 1;

-- AUTH: logout
-- UPDATE users SET refresh_token = NULL, refresh_token_expires = NULL, updated_at = NOW()
-- WHERE refresh_token = $1;

-- AUTH: refresh token
-- SELECT * FROM users WHERE refresh_token = $1 AND refresh_token_expires > NOW() LIMIT 1;

-- AUTH: forgot / reset password
-- SELECT * FROM users WHERE email = $1 LIMIT 1;
-- UPDATE users SET reset_token = $1, reset_token_expires = $2, updated_at = NOW() WHERE user_id = $3;
-- SELECT * FROM users WHERE reset_token = $1 AND reset_token_expires > NOW() LIMIT 1;
-- UPDATE users SET password = $1, reset_token = NULL, reset_token_expires = NULL, updated_at = NOW() WHERE user_id = $2;

-- USERS: list
-- SELECT user_id, username, email, role_id, id, created_at FROM users ORDER BY created_at ASC;

-- USERS: active sessions
-- SELECT * FROM users WHERE refresh_token IS NOT NULL AND refresh_token_expires > NOW()
-- ORDER BY last_login_at DESC NULLS LAST, updated_at DESC;

-- USERS: get by user_id
-- SELECT * FROM users WHERE user_id = $1::uuid LIMIT 1;

-- USERS: update
-- UPDATE users SET username = $1, email = $2, role_id = $3, updated_at = NOW() WHERE user_id = $4::uuid RETURNING *;

-- USERS: delete
-- DELETE FROM users WHERE user_id = $1::uuid RETURNING *;

-- ROLES: list with permission_ids
-- SELECT r.*, COALESCE(array_agg(rp.permission_id ORDER BY rp.permission_id) FILTER (WHERE rp.permission_id IS NOT NULL), '{}') AS permission_ids
-- FROM roles r LEFT JOIN role_permissions rp ON rp.role_id = r.id GROUP BY r.id ORDER BY r.id;

-- ROLES: next id
-- SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM roles;

-- ROLES: create
-- INSERT INTO roles (id, name) VALUES ($1, $2) RETURNING *;

-- ROLES: update
-- UPDATE roles SET name = $1, updated_at = NOW() WHERE id = $2 RETURNING *;
-- DELETE FROM role_permissions WHERE role_id = $1;
-- INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2) ON CONFLICT DO NOTHING;

-- ROLES: delete
-- DELETE FROM roles WHERE id = $1 RETURNING *;

-- PERMISSIONS: list
-- SELECT * FROM permissions ORDER BY id;

-- PERMISSIONS: count by ids
-- SELECT COUNT(*)::int FROM permissions WHERE id = ANY($1::int[]);

-- PERMISSIONS: create / update / delete
-- INSERT INTO permissions (id, key, name, description) VALUES ($1, $2, $3, $4) RETURNING *;
-- UPDATE permissions SET name = $1, description = $2, updated_at = NOW() WHERE id = $3 RETURNING *;
-- DELETE FROM permissions WHERE id = $1 RETURNING *;
-- DELETE FROM role_permissions WHERE permission_id = $1;

-- SIDEBAR: sections
-- SELECT * FROM sidebar_sections ORDER BY display_order ASC;

-- SIDEBAR: items by section
-- SELECT * FROM sidebar_items WHERE section_id = $1 ORDER BY display_order ASC;

-- PROCESS REPORTS: create
-- INSERT INTO process_reports (id, document_type, main_document_name, support_document_name,
--   report_markdown, report_structured, workflow, report_title, checked_by_user_id, created_at)
-- VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10) RETURNING *;

-- PROCESS REPORTS: find by id
-- SELECT * FROM process_reports WHERE id = $1;

-- PROCESS REPORTS: update
-- UPDATE process_reports SET report_structured = $1::jsonb, report_title = $2, updated_at = NOW() WHERE id = $3 RETURNING *;

-- PROCESS REPORTS: delete
-- DELETE FROM process_reports WHERE id = $1;

-- PROCESS REPORTS: dashboard counts (with owner + workflow filters)
-- SELECT COUNT(*)::int FROM process_reports WHERE <owner_clause> AND <workflow_filter>;

-- PROCESS REPORTS: TBE/TQ SQL filter
-- (
--   workflow IN ('tbe_tq', 'tbe', 'tq')
--   OR report_structured IS NOT NULL
--   OR document_type ~* '^(Document Upload|Material Requisition|TBE|TQ|Vendor)'
--   OR report_markdown ~* 'PETROLENS TBE'
--   OR report_markdown ~* 'TBE\s*(?:&|and)\s*TQ\s+Report'
--   OR report_markdown ~* 'TGI/TBR\s+Report'
--   OR report_markdown ~* 'tbe-report-data'
-- )

-- PROCESS REPORTS: Cross-doc SQL filter
-- (
--   workflow IN ('cross_doc', 'crossdoc')
--   OR report_markdown ~* 'PETROLENS CROSS[\s-]*DOCUMENT'
--   OR report_markdown ~* 'Cross[\s-]*Document\s+Intelligence'
--   OR document_type ~* '^Cross[\s-]*Document'
--   OR report_title ~* 'Cross[\s-]*Document'
-- )

-- PROCESS REPORTS: QA/QC filter (exclude TBE and cross-doc)
-- NOT (<tbe_filter>) AND NOT (<cross_doc_filter>)

-- PROCESS REPORTS: history scan
-- SELECT * FROM process_reports ORDER BY created_at DESC LIMIT 500;

-- PROCESS REPORTS: filtered list
-- SELECT * FROM process_reports WHERE <filter> ORDER BY created_at DESC LIMIT $1;

-- USERS: lookup by user_ids
-- SELECT user_id, username FROM users WHERE user_id = ANY($1::uuid[]);
