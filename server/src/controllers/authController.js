const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendEmail } = require('../utils/sendEmail');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateTokens');
const User = require('../models/User');

// Valid bcrypt hash (password "x") — used only to keep compare work when email is unknown
const DUMMY_PASSWORD_HASH =
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

// Generic message avoids confirming whether an email is registered
const INVALID_LOGIN_MESSAGE = 'Invalid email or password.';

// Password strength regex
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

// =====================
// Register
// =====================
exports.register = async (req, res) => {
  const { username, email, password, role_id } = req.body;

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

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: String(username).trim(),
      email: String(email).trim().toLowerCase(),
      password: hashedPassword,
      role_id,
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user._id,
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role_id: user.role_id,
      },
    });
  } catch (error) {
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
    const user = await User.findOne({ email: normalizedEmail });

    const hashToCompare = user ? user.password : DUMMY_PASSWORD_HASH;
    const isMatch = await bcrypt.compare(password, hashToCompare);

    if (!user || !isMatch) {
      return res.status(401).json({ error: INVALID_LOGIN_MESSAGE });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    // Store refresh token in DB
    user.refresh_token = refreshToken;
    user.refresh_token_expires = expiresAt;
    user.last_login_at = new Date();
    await user.save();

    // Set HTTP-only secure cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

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
      await User.updateOne(
        { refresh_token: token },
        { $set: { refresh_token: null, refresh_token_expires: null } }
      );
    }

    res.clearCookie('refreshToken', {
      httpOnly: true,
      sameSite: 'Strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });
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

    const user = await User.findOne({
      refresh_token: token,
      refresh_token_expires: { $gt: new Date() },
    });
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

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return res.json(genericResponse);
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 3600000); // 1 hour

    user.reset_token = token;
    user.reset_token_expires = expires;
    await user.save();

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
    const user = await User.findOne({
      reset_token: token,
      reset_token_expires: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ error: 'Invalid or expired token' });

    const hashed = await bcrypt.hash(password, 10);

    user.password = hashed;
    user.reset_token = null;
    user.reset_token_expires = null;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ error: 'Password reset failed', details: error.message });
  }
};

