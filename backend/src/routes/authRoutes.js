const express = require('express');
const passport = require('passport');
const {
  logout,
  oauthSuccess,
  getMe,
  updateMe,
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');
const { frontendUrl } = require('../config/runtime');

const router = express.Router();
const isProduction = process.env.NODE_ENV === 'production';
const buildCallbackUrl = (req, provider) =>
  `${req.protocol}://${req.get('host')}/api/auth/${provider}/callback`;

router.get('/github', (req, res, next) =>
  passport.authenticate('github', {
    session: false,
    scope: ['read:user', 'user:email', 'repo'],
    ...(isProduction ? {} : { callbackURL: buildCallbackUrl(req, 'github') }),
  })(req, res, next)
);

router.get(
  '/github/callback',
  (req, res, next) =>
    passport.authenticate('github', {
      session: false,
      failureRedirect: `${frontendUrl}/login?error=github_auth_failed`,
      ...(isProduction ? {} : { callbackURL: buildCallbackUrl(req, 'github') }),
    })(req, res, next),
  oauthSuccess
);

router.post('/logout', logout);
router.get('/logout', logout);
router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);

module.exports = router;
