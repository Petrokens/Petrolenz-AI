const bcrypt = require('bcrypt');
const userRepo = require('../db/repositories/userRepository');
const roleRepo = require('../db/repositories/roleRepository');
const userAdminAccessRepo = require('../db/repositories/userAdminAccessRepository');
const {
  ADMIN_SIDEBAR_ITEMS,
  MODULE_ACCESS_ITEMS,
  isMasterAdminEmail,
  masterRoleAssignmentError,
  normalizeAccessKeys,
  allAccessKeys,
  splitAccessKeys,
  MASTER_ROLE_ID,
} = require('../constants/adminSidebarAccess');

/** Same rule as auth registration — optional on admin user update. */
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

function accessPayload(user, access) {
  return {
    user_id: user.user_id,
    username: user.username,
    email: user.email,
    role_id: user.role_id,
    ...access,
    items: ADMIN_SIDEBAR_ITEMS,
  };
}

// ------------------------------
// GET workspace + Administration access catalog
// ------------------------------
exports.getAdminSidebarCatalog = async (_req, res) => {
  res.status(200).json({
    modules: MODULE_ACCESS_ITEMS,
    admin_items: ADMIN_SIDEBAR_ITEMS,
    items: ADMIN_SIDEBAR_ITEMS,
  });
};

// ------------------------------
// GET current user's workspace + Administration access
// ------------------------------
exports.getMyAdminAccess = async (req, res) => {
  try {
    const user = await userRepo.findByUserId(req.user.user_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const access = await userAdminAccessRepo.resolveAccessForUser(user);
    res.status(200).json(accessPayload(user, access));
  } catch (error) {
    console.error('Error fetching admin access:', error);
    res.status(500).json({ error: 'Failed to fetch admin access' });
  }
};

// ------------------------------
// GET one user's workspace + Administration access
// ------------------------------
exports.getUserAdminAccess = async (req, res) => {
  const { user_id } = req.params;

  try {
    const user = await userRepo.findByUserId(user_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const access = await userAdminAccessRepo.resolveAccessForUser(user);
    res.status(200).json(accessPayload(user, access));
  } catch (error) {
    console.error('Error fetching user admin access:', error);
    res.status(500).json({ error: 'Failed to fetch user admin access' });
  }
};

// ------------------------------
// PUT one user's workspace + Administration access
// ------------------------------
exports.updateUserAdminAccess = async (req, res) => {
  const { user_id } = req.params;
  const { access_keys, admin_access, module_access } = req.body || {};

  try {
    const user = await userRepo.findByUserId(user_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let keys;
    if (isMasterAdminEmail(user.email)) {
      keys = allAccessKeys();
    } else if (Array.isArray(access_keys)) {
      keys = normalizeAccessKeys(access_keys);
    } else {
      keys = normalizeAccessKeys([
        ...(Array.isArray(module_access) ? module_access : []),
        ...(Array.isArray(admin_access) ? admin_access : []),
      ]);
    }

    await userAdminAccessRepo.replaceKeysForUser(user.user_id, keys);
    const access = await userAdminAccessRepo.resolveAccessForUser(user);
    res.status(200).json({
      message: 'User access updated successfully',
      ...accessPayload(user, access),
    });
  } catch (error) {
    console.error('Error updating user admin access:', error);
    res.status(500).json({ error: 'Failed to update user access' });
  }
};

// ------------------------------
// GET all users
// ------------------------------
exports.getUsers = async (req, res) => {
  try {
    const users = await userRepo.findAllSorted();
    const roles = await roleRepo.findAll();
    const roleMap = new Map(roles.map((role) => [role.id, role.name]));

    const payload = users.map((user) => ({
      id: user.id,
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role_id: user.role_id,
      role: roleMap.get(user.role_id) || null,
    }));

    res.status(200).json(payload);
  } catch (error) {
    console.error('Error fetching Users Data: ', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

// ------------------------------
// GET active sessions/users
// ------------------------------
exports.getActiveSessions = async (req, res) => {
  try {
    const activeUsers = await userRepo.findActiveSessions();
    const roles = await roleRepo.findAll();
    const roleMap = new Map(roles.map((role) => [role.id, role.name]));

    const payload = activeUsers.map((user) => ({
      id: user.id,
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: roleMap.get(user.role_id) || null,
      last_login_at: user.last_login_at || user.updated_at || null,
      session_expires_at: user.refresh_token_expires || null,
      is_active: true,
    }));

    res.status(200).json({
      total_active: payload.length,
      users: payload,
    });
  } catch (error) {
    console.error('Error fetching active sessions: ', error);
    res.status(500).json({ error: 'Failed to fetch active sessions' });
  }
};

// ------------------------------
// GET user by ID (UUID)
// ------------------------------
exports.getUserById = async (req, res) => {
  const { user_id } = req.params;

  try {
    const user = await userRepo.findByUserId(user_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const role = await roleRepo.findById(user.role_id);

    res.status(200).json({
      id: user.id,
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: role?.name || null,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

// ------------------------------
// UPDATE user
// ------------------------------
exports.updateUser = async (req, res) => {
  const { user_id } = req.params;
  const { username, email, role_id, password, admin_access, module_access, access_keys } = req.body;

  if (!username || !email || !role_id) {
    return res.status(400).json({ error: 'Username, email, and role_id are required' });
  }

  const normalizedEmail = String(email).toLowerCase();
  const assignedRoleId = isMasterAdminEmail(normalizedEmail)
    ? MASTER_ROLE_ID
    : Number(role_id);
  const masterError = masterRoleAssignmentError(normalizedEmail, assignedRoleId);
  if (masterError) {
    return res.status(403).json({ error: masterError });
  }

  const setDoc = {
    username,
    email: normalizedEmail,
    role_id: assignedRoleId,
  };

  if (password != null && String(password).trim() !== '') {
    const raw = String(password);
    if (!passwordRegex.test(raw)) {
      return res.status(400).json({ error: 'Password must be strong and meet complexity requirements.' });
    }
    setDoc.password = await bcrypt.hash(raw, 10);
    setDoc.refresh_token = null;
    setDoc.refresh_token_expires = null;
  }

  try {
    const user = await userRepo.updateByUserId(user_id, setDoc);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let accessKeys = [];
    if (isMasterAdminEmail(user.email)) {
      accessKeys = await userAdminAccessRepo.replaceKeysForUser(user.user_id, allAccessKeys());
    } else if (access_keys !== undefined || admin_access !== undefined || module_access !== undefined) {
      const merged =
        access_keys !== undefined
          ? access_keys
          : [
              ...(Array.isArray(module_access) ? module_access : []),
              ...(Array.isArray(admin_access) ? admin_access : []),
            ];
      accessKeys = await userAdminAccessRepo.replaceKeysForUser(
        user.user_id,
        normalizeAccessKeys(merged)
      );
    } else {
      accessKeys = await userAdminAccessRepo.findKeysByUserId(user.user_id);
    }

    const split = splitAccessKeys(accessKeys);
    res.status(200).json({
      message: 'User updated successfully',
      user: {
        id: user.id,
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role_id: user.role_id,
        ...split,
      },
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
};

// ------------------------------
// DELETE user
// ------------------------------
exports.deleteUser = async (req, res) => {
  const { user_id } = req.params;

  try {
    const existing = await userRepo.findByUserId(user_id);
    if (!existing) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (isMasterAdminEmail(existing.email)) {
      return res.status(403).json({
        error: 'masteradmin@petrolenz.com cannot be deleted.',
      });
    }

    const deletedUser = await userRepo.deleteByUserId(user_id);
    if (!deletedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      message: 'User deleted successfully',
      deletedUser: {
        id: deletedUser.id,
        user_id: deletedUser.user_id,
        username: deletedUser.username,
        email: deletedUser.email,
        role_id: deletedUser.role_id,
      },
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};
