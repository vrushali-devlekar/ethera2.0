const REDACTED = '[REDACTED]';

// Pre-compiled token & URI patterns
const SECRET_PATTERNS = [
  /\bBearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
  /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{16,255}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,255}\b/g,
  /\bsk-[A-Za-z0-9\-_]{16,255}\b/g,
  /\bAIza[0-9A-Za-z\-_]{20,64}\b/g,
  /\bmongodb(\+srv)?:\/\/[^\s"'`]+/gi,
  /\brediss?:\/\/:[^\s"'`@]+@[^\s"'`]+/gi,
  /\brediss?:\/\/[^\s"'`:]+:[^\s"'`@]+@[^\s"'`]+/gi,
];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Scrubs known project secrets and common token/URI patterns from a log string.
 */
const redactText = (input, secrets = []) => {
  if (input === undefined || input === null) return '';
  let text = String(input);
  if (!text) return text;

  // Replace longest secrets first to avoid partial-match leaks
  const validSecrets = Array.from(
    new Set(
      (secrets || [])
        .map((s) => (s === undefined || s === null ? '' : String(s).trim()))
        .filter((s) => s.length >= 4)
    )
  ).sort((a, b) => b.length - a.length);

  for (const secret of validSecrets) {
    if (text.includes(secret)) {
      text = text.replace(new RegExp(escapeRegex(secret), 'g'), REDACTED);
    }
  }

  for (const pattern of SECRET_PATTERNS) {
    text = text.replace(pattern, (match) => {
      if (/^Bearer\s+/i.test(match)) return `Bearer ${REDACTED}`;
      if (/^mongodb/i.test(match)) return 'mongodb://[REDACTED]';
      if (/^redis/i.test(match)) return 'redis://[REDACTED]';
      return REDACTED;
    });
  }

  return text;
};

/**
 * Builds a reusable redactor function bound to a project's decrypted secrets.
 */
const createRedactor = (secrets = []) => {
  const cleanSecrets = (secrets || []).filter(Boolean);
  return (text) => redactText(text, cleanSecrets);
};

module.exports = { redactText, createRedactor, REDACTED };
