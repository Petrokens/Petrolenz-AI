const Role = require('../models/Role');

const getNextRoleId = async () => {
  const lastRole = await Role.findOne({}).sort({ id: -1 }).select('id');
  return (lastRole?.id || 0) + 1;
};

// Get all roles (already provided)
exports.getRoles = async (req, res) => {
  try {
    const roles = await Role.find({}).sort({ id: 1 }).select('id name');
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch roles', details: error.message });
  }
};

// Create a new role
exports.createRole = async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Role name is required' });

  try {
    const id = await getNextRoleId();
    const role = await Role.create({ id, name });
    res.status(201).json(role);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create role', details: error.message });
  }
};

// Update a role
exports.updateRole = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Role name is required' });

  try {
    const updatedRole = await Role.findOneAndUpdate(
      { id: Number(id) },
      { $set: { name } },
      { new: true }
    );

    if (!updatedRole) {
      return res.status(404).json({ error: 'Role not found' });
    }

    res.json(updatedRole);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update role', details: error.message });
  }
};

// Delete a role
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
