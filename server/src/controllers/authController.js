const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendEmail } = require('../utils/sendEmail');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateTokens');
const userRepo = require('../db/repositories/userRepository');
const userAdminAccessRepo = require('../db/repositories/userAdminAccessRepository');
const {
  isMasterAdminEmail,
  masterRoleAssignmentError,
  normalizeAccessKeys,
  allAccessKeys,
  splitAccessKeys,
  MASTER_ROLE_ID,
} = require('../constants/adminSidebarAccess');
const { refreshCookieOptions, REFRESH_MAX_AGE_MS } = require('../utils/refreshCookie');

// Valid bcrypt hash (password "x") — used only to keep compare work when email is unknown
const DUMMY_PASSWORD_HASH =
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'; // bcrypt hash for password "x"

// Generic message avoids confirming whether an email is registered 
const INVALID_LOGIN_MESSAGE = 'Invalid email or password.'; // used when email is unknown or password is incorrect

// Password strength regex to check if password is strong and meets complexity requirements
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

// =====================
// Register
// =====================
exports.register = async (req, res) => {
  const { username, email, password, role_id, admin_access } = req.body;

  if (
    username == null ||
    email == null ||
    password == null ||
    role_id == null ||
    typeof username !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    return res.status(400).json({ error: 'username, email, password, and role_id are required.' });
  }

  if (!passwordRegex.test(password)) {
    return res.status(400).json({ error: 'Password must be strong and meet complexity requirements.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const assignedRoleId = isMasterAdminEmail(normalizedEmail)
    ? MASTER_ROLE_ID
    : Number(role_id);
  const masterError = masterRoleAssignmentError(normalizedEmail, assignedRoleId);
  if (masterError) {
    return res.status(403).json({ error: masterError });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await userRepo.create({
      username: String(username).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role_id: assignedRoleId,
    });

    const { module_access, access_keys } = req.body;
    let accessKeys = [];
    if (isMasterAdminEmail(user.email)) {
      accessKeys = await userAdminAccessRepo.replaceKeysForUser(user.user_id, allAccessKeys());
    } else {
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
    }

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role_id: user.role_id,
        ...splitAccessKeys(accessKeys),
      },
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Email already registered.' });
    }
    res.status(500).json({ error: 'Registration failed', details: error.message });
  }
};


// =====================
// Login
// =====================
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (
    email == null ||
    password == null ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = await userRepo.findByEmail(normalizedEmail);

    const hashToCompare = user ? user.password : DUMMY_PASSWORD_HASH;
    const isMatch = await bcrypt.compare(password, hashToCompare);

    if (!user || !isMatch) {
      return res.status(401).json({ error: INVALID_LOGIN_MESSAGE });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    const expiresAt = new Date(Date.now() + REFRESH_MAX_AGE_MS);

    await userRepo.updateByUserId(user.user_id, {
      refresh_token: refreshToken,
      refresh_token_expires: expiresAt,
      last_login_at: new Date(),
    });

    res.cookie(
      'refreshToken',
      refreshToken,
      refreshCookieOptions({ maxAge: REFRESH_MAX_AGE_MS }),
    );

    res.json({ message: 'Login successful', accessToken });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed', details: error.message });
    
  }
};

// =====================
// Logout
// =====================
exports.logout = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (token) {
      await userRepo.clearRefreshToken(token);
    }

    res.clearCookie('refreshToken', refreshCookieOptions());
    res.json({ message: 'Logout successful' });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed', details: error.message });
  }
};

// =====================
// Refresh Token
// =====================
exports.refresh = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ error: 'Refresh token missing' });

    const user = await userRepo.findByRefreshToken(token);
    if (!user) return res.status(403).json({ error: 'Invalid or expired refresh token' });

    try {
      jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch {
      return res.status(403).json({ error: 'Invalid refresh token' });
    }

    const accessToken = generateAccessToken(user);
    return res.json({ accessToken });
  } catch (error) {
    res.status(500).json({ error: 'Token refresh failed', details: error.message });
  }
};

// =====================
// Forgot Password
// =====================
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  const genericResponse = {
    message: 'If an account exists for that email, a reset link has been sent.',
  };

  try {
    if (email == null || typeof email !== 'string' || !String(email).trim()) {
      return res.status(400).json({ error: 'A valid email is required.' });
    }

    const user = await userRepo.findByEmail(String(email).trim().toLowerCase());
    if (!user) {
      return res.json(genericResponse);
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 3600000); // 1 hour

    await userRepo.updateByUserId(user.user_id, {
      reset_token: token,
      reset_token_expires: expires,
    });

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;
    await sendEmail(user.email, 'Reset Password', `Click the link to reset your password: ${resetLink}`);

    res.json(genericResponse);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send reset email', details: error.message });
  }
};

// =====================
// Reset Password
// =====================
exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;

  if (!passwordRegex.test(password)) {
    return res.status(400).json({ error: 'Password must be strong (uppercase, lowercase, number, special character).' });
  }

  try {
    const user = await userRepo.findByResetToken(token);
    if (!user) return res.status(400).json({ error: 'Invalid or expired token' });

    const hashed = await bcrypt.hash(password, 10);

    await userRepo.updateByUserId(user.user_id, {
      password: hashed,
      reset_token: null,
      reset_token_expires: null,
    });

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ error: 'Password reset failed', details: error.message });
  }
};
