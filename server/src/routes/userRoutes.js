const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');

// Catalog + current-user access (before /:user_id)
router.get('/admin-sidebar-catalog', verifyToken, userController.getAdminSidebarCatalog);
router.get('/me/admin-access', verifyToken, userController.getMyAdminAccess);

// GET all users
router.get('/', userController.getUsers);
router.get('/active-sessions', verifyToken, requireRole([1]), userController.getActiveSessions);

// Per-user workspace + Administration access
router.get('/:user_id/admin-access', verifyToken, userController.getUserAdminAccess);
router.put('/:user_id/admin-access', verifyToken, userController.updateUserAdminAccess);

// GET user by user_id (UUID)
router.get('/:user_id', verifyToken, userController.getUserById);

// UPDATE user (optional admin_access checklist)
router.put('/:user_id', verifyToken, userController.updateUser);

// DELETE user
router.delete('/:user_id', verifyToken, userController.deleteUser);

module.exports = router;
