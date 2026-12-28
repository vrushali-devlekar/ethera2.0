const crypto = require('crypto');

const GCM_ALGORITHM = 'aes-256-gcm';
const CBC_ALGORITHM = 'aes-256-cbc';
const KEY_VERSION = 'v1';
const GCM_IV_BYTES = 12;
let warnedAboutDerivedKey = false;

const getMasterKey = () => {
  const rawValue = String(process.env.ENCRYPTION_KEY || '').trim();

  if (!rawValue) {
    throw new Error('Missing ENCRYPTION_KEY');
  }

  const compactValue = rawValue.replace(/\s+/g, '');

  if (/^[0-9a-fA-F]{64}$/.test(compactValue)) {
    return Buffer.from(compactValue, 'hex');
  }

  try {
    const base64Buffer = Buffer.from(rawValue, 'base64');
    if (base64Buffer.length === 32) {
      return base64Buffer;
    }
  } catch {
    // Fall back to deterministic derivation below
  }

  if (!warnedAboutDerivedKey) {
    warnedAboutDerivedKey = true;
    console.warn(
      '[crypto] ENCRYPTION_KEY is not a valid 32-byte hex/base64 key. Deriving a stable 32-byte key from the provided value.'
    );
  }

  return crypto.createHash('sha256').update(rawValue, 'utf8').digest();
};

/**
 * Encrypts plaintext using AES-256-GCM with a random 12-byte IV.
 * Returns a versioned string: v1:<iv_base64>:<tag_base64>:<ciphertext_base64>
 */
const encrypt = (plainText) => {
  if (plainText === undefined || plainText === null) return null;
  const iv = crypto.randomBytes(GCM_IV_BYTES);
  const cipher = crypto.createCipheriv(GCM_ALGORITHM, getMasterKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(String(plainText), 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return `${KEY_VERSION}:${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
};

/**
 * Decrypts a versioned AES-256-GCM payload (`v1:<iv>:<tag>:<ciphertext>`).
 * Also supports legacy 2-argument AES-256-CBC `(encryptedValue, ivBase64)` records.
 */
const decrypt = (payload, legacyIvBase64) => {
  if (!payload) return null;
  try {
    const str = String(payload);

    if (str.startsWith(`${KEY_VERSION}:`)) {
      const parts = str.split(':');
      if (parts.length !== 4) {
        throw new Error('Malformed v1 encrypted payload');
      }
      const [, ivB64, tagB64, cipherB64] = parts;
      const iv = Buffer.from(ivB64, 'base64');
      const tag = Buffer.from(tagB64, 'base64');
      const ciphertext = Buffer.from(cipherB64, 'base64');

      const decipher = crypto.createDecipheriv(GCM_ALGORITHM, getMasterKey(), iv);
      decipher.setAuthTag(tag);

      const decrypted = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final(),
      ]);
      return decrypted.toString('utf8');
    }

    // Legacy AES-256-CBC fallback for unmigrated records
    if (legacyIvBase64 && legacyIvBase64 !== 'gcm-v1') {
      const iv = Buffer.from(legacyIvBase64, 'base64');
      const decipher = crypto.createDecipheriv(CBC_ALGORITHM, getMasterKey(), iv);
      let decrypted = decipher.update(str, 'base64', 'utf8');
      decrypted += decipher.final('utf8');
      return decrypted;
    }

    return null;
  } catch (error) {
    console.error('[crypto] Decryption failed:', error.message);
    return null;
  }
};

const isEncryptedPayload = (value) =>
  typeof value === 'string' && value.startsWith(`${KEY_VERSION}:`) && value.split(':').length === 4;

module.exports = { encrypt, decrypt, isEncryptedPayload };
