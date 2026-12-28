const mongoose = require('mongoose');
const { encrypt, decrypt, isEncryptedPayload } = require('../utils/crypto');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    avatarUrl: {
      type: String,
      default: 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
    },
    authProvider: {
      type: String,
      enum: ['github'],
      default: 'github',
      required: true,
    },
    githubId: {
      type: String,
      required: true,
      unique: true,
      sparse: true,
    },
    githubAccessToken: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function () {
  if (
    this.isModified('githubAccessToken') &&
    this.githubAccessToken &&
    !isEncryptedPayload(this.githubAccessToken)
  ) {
    this.githubAccessToken = encrypt(this.githubAccessToken);
  }
});

userSchema.methods.getDecryptedGithubToken = function () {
  if (!this.githubAccessToken) return null;
  if (isEncryptedPayload(this.githubAccessToken)) {
    return decrypt(this.githubAccessToken);
  }
  return this.githubAccessToken;
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.githubAccessToken;
  return obj;
};

const User = mongoose.model('User', userSchema);
module.exports = User;
