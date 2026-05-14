const Role = require('../models/Role');
const Permission = require('../models/Permission');

const getNextRoleId = async () => {
  const lastRole = await Role.findOne({}).sort({ id: -1 }).select('id');
  return (lastRole?.id || 0) + 1;
};

exports.getRoles = async (req, res) => {
  try {
    const roles = await Role.find({})
      .sort({ id: 1 })
      .select('id name permission_ids createdAt updatedAt')
      .lean();
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch roles', details: error.message });
  }
};

exports.createRole = async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Role name is required' });

  try {
    const id = await getNextRoleId();
    const role = await Role.create({ id, name, permission_ids: [] });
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
    updates.name = trimmed;
  }

  if (permission_ids !== undefined) {
    if (!Array.isArray(permission_ids)) {
      return res.status(400).json({ error: 'permission_ids must be an array' });
    }
    const nums = [...new Set(permission_ids.map(Number).filter(Number.isFinite))];
    if (nums.length > 0) {
      const count = await Permission.countDocuments({ id: { $in: nums } });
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
    const updatedRole = await Role.findOneAndUpdate({ id: rid }, { $set: updates }, { new: true }).lean();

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

  try {
    const deletedRole = await Role.findOneAndDelete({ id: Number(id) });

    if (!deletedRole) {
      return res.status(404).json({ error: 'Role not found' });
    }

    res.json({ message: 'Role deleted successfully', deletedRole });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete role', details: error.message });
  }
};
