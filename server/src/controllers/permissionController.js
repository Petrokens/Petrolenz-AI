const Permission = require('../models/Permission');
const Role = require('../models/Role');

const getNextPermissionId = async () => {
  const last = await Permission.findOne({}).sort({ id: -1 }).select('id');
  return (last?.id || 0) + 1;
};

const KEY_REGEX = /^[a-z][a-z0-9._-]{1,62}$/;

exports.getPermissions = async (req, res) => {
  try {
    const list = await Permission.find({}).sort({ id: 1 }).select('id key name description createdAt updatedAt').lean();
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch permissions', details: error.message });
  }
};

exports.createPermission = async (req, res) => {
  const { key, name, description } = req.body;
  const k = typeof key === 'string' ? key.trim().toLowerCase() : '';
  const n = typeof name === 'string' ? name.trim() : '';
  if (!k || !n) return res.status(400).json({ error: 'key and name are required' });
  if (!KEY_REGEX.test(k)) {
    return res.status(400).json({
      error: 'Invalid key',
      details: 'Use 2–64 chars: start with a letter, then letters, digits, dot, underscore, or hyphen.',
    });
  }

  try {
    const id = await getNextPermissionId();
    const doc = await Permission.create({
      id,
      key: k,
      name: n,
      description: typeof description === 'string' ? description.trim() : '',
    });
    res.status(201).json(doc);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'A permission with this key already exists' });
    }
    res.status(500).json({ error: 'Failed to create permission', details: error.message });
  }
};

exports.updatePermission = async (req, res) => {
  const { id } = req.params;
  const { key, name, description } = req.body;
  const pid = Number(id);
  if (!Number.isFinite(pid)) return res.status(400).json({ error: 'Invalid id' });

  const updates = {};
  if (name !== undefined) {
    const n = typeof name === 'string' ? name.trim() : '';
    if (!n) return res.status(400).json({ error: 'name cannot be empty' });
    updates.name = n;
  }
  if (description !== undefined) {
    updates.description = typeof description === 'string' ? description.trim() : '';
  }
  if (key !== undefined) {
    const k = typeof key === 'string' ? key.trim().toLowerCase() : '';
    if (!k) return res.status(400).json({ error: 'key cannot be empty' });
    if (!KEY_REGEX.test(k)) {
      return res.status(400).json({
        error: 'Invalid key',
        details: 'Use 2–64 chars: start with a letter, then letters, digits, dot, underscore, or hyphen.',
      });
    }
    updates.key = k;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'Provide at least one of: name, description, key' });
  }

  try {
    const updated = await Permission.findOneAndUpdate({ id: pid }, { $set: updates }, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Permission not found' });
    res.json(updated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'A permission with this key already exists' });
    }
    res.status(500).json({ error: 'Failed to update permission', details: error.message });
  }
};

exports.deletePermission = async (req, res) => {
  const { id } = req.params;
  const pid = Number(id);
  if (!Number.isFinite(pid)) return res.status(400).json({ error: 'Invalid id' });

  try {
    const deleted = await Permission.findOneAndDelete({ id: pid });
    if (!deleted) return res.status(404).json({ error: 'Permission not found' });

    await Role.updateMany({ permission_ids: pid }, { $pull: { permission_ids: pid } });

    res.json({ message: 'Permission deleted', deleted });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete permission', details: error.message });
  }
};
