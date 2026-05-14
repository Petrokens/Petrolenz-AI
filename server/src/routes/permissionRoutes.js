const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permissionController');
const verifyToken = require('../middleware/verifyToken');

router.get('/', permissionController.getPermissions);
router.post('/', verifyToken, permissionController.createPermission);
router.put('/:id', verifyToken, permissionController.updatePermission);
router.delete('/:id', verifyToken, permissionController.deletePermission);

module.exports = router;
