const bcrypt = require('bcrypt');
const userRepo = require('../db/repositories/userRepository');
const roleRepo = require('../db/repositories/roleRepository');

/** Same rule as auth registration — optional on admin user update. */
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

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
  const { username, email, role_id, password } = req.body;

  if (!username || !email || !role_id) {
    return res.status(400).json({ error: 'Username, email, and role_id are required' });
  }

  const setDoc = {
    username,
    email: String(email).toLowerCase(),
    role_id,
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

    res.status(200).json({
      message: 'User updated successfully',
      user: {
        id: user.id,
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role_id: user.role_id,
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
