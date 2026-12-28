const IORedis = require('ioredis');

const DEFAULT_TTL_SECONDS = 300;
const memoryStore = new Map();

let redisClient = null;
if (process.env.REDIS_URL) {
  try {
    redisClient = new IORedis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      enableReadyCheck: false,
    });
    redisClient.on('error', (err) => {
      console.warn('[cache-redis] Error (falling back to memory):', err.message);
    });
  } catch {
    redisClient = null;
  }
}

const nowMs = () => Date.now();

const ttlToExpiresAt = (ttlSeconds = DEFAULT_TTL_SECONDS) => {
  const ttl = Number(ttlSeconds);
  const safeTtl = Number.isFinite(ttl) && ttl > 0 ? ttl : DEFAULT_TTL_SECONDS;
  return nowMs() + safeTtl * 1000;
};

const isExpired = (entry) => !entry || entry.expiresAt <= nowMs();

const get = async (key) => {
  if (redisClient && redisClient.status === 'ready') {
    try {
      const raw = await redisClient.get(key);
      return raw ? JSON.parse(raw) : undefined;
    } catch {
      // fall through to memory store
    }
  }
  const entry = memoryStore.get(key);
  if (isExpired(entry)) {
    memoryStore.delete(key);
    return undefined;
  }
  return entry.value;
};

const set = async (key, value, ttlSeconds = DEFAULT_TTL_SECONDS) => {
  const ttl = Number(ttlSeconds) > 0 ? Number(ttlSeconds) : DEFAULT_TTL_SECONDS;
  if (redisClient && redisClient.status === 'ready') {
    try {
      await redisClient.set(key, JSON.stringify(value), 'EX', Math.ceil(ttl));
      return true;
    } catch {
      // fall through to memory store
    }
  }
  memoryStore.set(key, {
    value,
    expiresAt: ttlToExpiresAt(ttl),
  });
  return true;
};

const del = async (key) => {
  if (redisClient && redisClient.status === 'ready') {
    try {
      return await redisClient.del(key);
    } catch {
      // fall through
    }
  }
  const existed = memoryStore.has(key);
  memoryStore.delete(key);
  return existed ? 1 : 0;
};

const flush = async () => {
  memoryStore.clear();
  if (redisClient && redisClient.status === 'ready') {
    try {
      await redisClient.flushdb();
    } catch {
      // ignore
    }
  }
};

module.exports = { get, set, del, flush };
