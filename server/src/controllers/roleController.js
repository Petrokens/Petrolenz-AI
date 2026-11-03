const roleRepo = require('../db/repositories/roleRepository');
const permissionRepo = require('../db/repositories/permissionRepository');
const { MASTER_ROLE_ID } = require('../constants/adminSidebarAccess');

exports.getRoles = async (req, res) => {
  try {
    const roles = await roleRepo.findAll();
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch roles', details: error.message });
  }
};

exports.createRole = async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Role name is required' });

  try {
    const id = await roleRepo.findMaxId();
    const role = await roleRepo.create({ id, name, permission_ids: [] });
    res.status(201).json(role);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create role', details: error.message });
  }
};

exports.updateRole = async (req, res) => {
  const { id } = req.params;
  const { name, permission_ids } = req.body;
  const rid = Number(id);
  if (!Number.isFinite(rid)) return res.status(400).json({ error: 'Invalid role id' });

  const updates = {};

  if (name !== undefined && name !== null) {
    const trimmed = String(name).trim();
    if (!trimmed) return res.status(400).json({ error: 'Role name cannot be empty' });
    if (rid === MASTER_ROLE_ID && trimmed.toLowerCase() !== 'master') {
      return res.status(403).json({
        error: 'Master role name is reserved and cannot be changed.',
      });
    }
    updates.name = trimmed;
  }

  if (permission_ids !== undefined) {
    if (!Array.isArray(permission_ids)) {
      return res.status(400).json({ error: 'permission_ids must be an array' });
    }
    const nums = [...new Set(permission_ids.map(Number).filter(Number.isFinite))];
    if (nums.length > 0) {
      const count = await permissionRepo.countByIds(nums);
      if (count !== nums.length) {
        return res.status(400).json({ error: 'One or more permission_ids are invalid' });
      }
    }
    updates.permission_ids = nums;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'Provide name and/or permission_ids' });
  }

  try {
    const updatedRole = await roleRepo.update(rid, updates);

    if (!updatedRole) {
      return res.status(404).json({ error: 'Role not found' });
    }

    res.json(updatedRole);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update role', details: error.message });
  }
};

exports.deleteRole = async (req, res) => {
  const { id } = req.params;
  const rid = Number(id);

  if (rid === MASTER_ROLE_ID) {
    return res.status(403).json({
      error: 'Master role is reserved for masteradmin@petrolenz.com and cannot be deleted.',
    });
  }

  try {
    const deletedRole = await roleRepo.deleteById(rid);

    if (!deletedRole) {
      return res.status(404).json({ error: 'Role not found' });
    }

    res.json({ message: 'Role deleted successfully', deletedRole });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete role', details: error.message });
  }
};
