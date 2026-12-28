const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');
const { githubCallbackUrl } = require('./runtime');

function resolveGithubEmail(profile) {
  const primaryVerified = profile.emails?.find((e) => e.primary && e.verified)?.value;
  const primary = profile.emails?.find((e) => e.primary)?.value;
  const first = profile.emails?.[0]?.value;
  const jsonEmail = profile._json?.email;
  if (primaryVerified || primary || first || jsonEmail) {
    return primaryVerified || primary || first || jsonEmail;
  }
  const id = profile.id;
  const username = profile.username;
  if (id && username) {
    return `${id}+${username}@users.noreply.github.com`;
  }
  return null;
}

function resolveGithubAvatar(profile) {
  return profile.photos?.[0]?.value || profile._json?.avatar_url || undefined;
}

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: githubCallbackUrl,
      scope: ['read:user', 'user:email', 'repo'],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = resolveGithubEmail(profile)?.trim().toLowerCase();
        if (!email) {
          return done(null, false, {
            message:
              'GitHub did not provide an email. Allow email access or set a public email on GitHub.',
          });
        }

        const githubId = String(profile.id);
        let user = await User.findOne({ githubId });
        if (!user) {
          user = await User.findOne({ email });
        }

        if (user) {
          user.githubAccessToken = accessToken;
          user.authProvider = 'github';
          if (!user.githubId) {
            user.githubId = githubId;
          }
          if (profile.username && !user.username) {
            user.username = profile.username;
          }
          const avatarUrl = resolveGithubAvatar(profile);
          if (avatarUrl && user.avatarUrl !== avatarUrl) {
            user.avatarUrl = avatarUrl;
          }
          await user.save();
          return done(null, user);
        }

        const avatarUrl = resolveGithubAvatar(profile);
        user = await User.create({
          username: profile.username || profile.displayName || `github-${profile.id}`,
          email,
          githubId,
          ...(avatarUrl ? { avatarUrl } : {}),
          authProvider: 'github',
          githubAccessToken: accessToken,
        });
        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);
