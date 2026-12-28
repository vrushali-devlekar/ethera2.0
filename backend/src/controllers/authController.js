const User = require('../models/User');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../middlewares/asyncHandler');
const {
  frontendUrl,
  sessionCookieSameSite,
  sessionCookieSecure,
} = require('../config/runtime');

const serializeUser = (user) => ({
  id: user._id || user.id,
  name: user.username,
  username: user.username,
  email: user.email,
  avatar: user.avatarUrl,
  avatarUrl: user.avatarUrl,
  authProvider: user.authProvider,
  githubId: user.githubId || null,
  githubConnected: Boolean(user.githubId),
});

const generateToken = (id) =>
  jwt.sign({ id, userId: id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });

// GitHub OAuth Success Callback
exports.oauthSuccess = (req, res) => {
  if (!req.user) {
    return res.redirect(`${frontendUrl}/login?error=github_auth_failed`);
  }

  const token = generateToken(req.user._id);

  res.cookie('token', token, {
    secure: sessionCookieSecure,
    httpOnly: true,
    sameSite: sessionCookieSameSite,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return res.redirect(`${frontendUrl}/auth/callback?token=${encodeURIComponent(token)}`);
};

// Logout (clears HttpOnly token cookie and any Express session)
exports.logout = (req, res) => {
  res.clearCookie('token', {
    secure: sessionCookieSecure,
    httpOnly: true,
    sameSite: sessionCookieSameSite,
  });

  if (req.session) {
    req.session.destroy(() => {});
  }

  return res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// Get Current User
exports.getMe = asyncHandler(async (req, res) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized');
  }

  res.status(200).json({
    success: true,
    user: serializeUser(req.user),
  });
});

// Update Current User Profile
exports.updateMe = asyncHandler(async (req, res) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized');
  }

  const { username, email, avatarUrl } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (typeof username === 'string' && username.trim()) {
    user.username = username.trim();
  }

  if (typeof email === 'string' && email.trim()) {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
    if (existing) {
      res.status(400);
      throw new Error('Email already in use');
    }
    user.email = normalizedEmail;
  }

  if (typeof avatarUrl === 'string' && avatarUrl.trim()) {
    user.avatarUrl = avatarUrl.trim();
  }

  const updated = await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: serializeUser(updated),
  });
});
