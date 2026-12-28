const { Queue } = require('bullmq');
const IORedis = require('ioredis');

const QUEUE_NAME = 'ethera-deployments';

let redisConnection = null;
let deploymentQueue = null;
let warnedMissingRedis = false;

const getRedisConnection = () => {
  const redisUrl = String(process.env.REDIS_URL || '').trim();
  if (!redisUrl) {
    if (!warnedMissingRedis) {
      warnedMissingRedis = true;
      console.warn(
        '[queue] REDIS_URL is not set — BullMQ queue disabled. Falling back to inline local execution.'
      );
    }
    return null;
  }

  if (!redisConnection) {
    redisConnection = new IORedis(redisUrl, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
    redisConnection.on('error', (err) => {
      console.warn('[queue-redis] Connection error:', err.message);
    });
  }
  return redisConnection;
};

const getDeploymentQueue = () => {
  const conn = getRedisConnection();
  if (!conn) return null;
  if (!deploymentQueue) {
    deploymentQueue = new Queue(QUEUE_NAME, {
      connection: conn,
      defaultJobOptions: {
        attempts: 1,
        removeOnComplete: 200,
        removeOnFail: 200,
      },
    });
  }
  return deploymentQueue;
};

/**
 * Enqueues a deployment or rollback job in BullMQ.
 * Returns { queued: true, jobId } or { queued: false } when REDIS_URL is unset.
 */
const enqueueDeployment = async (payload) => {
  const queue = getDeploymentQueue();
  if (!queue) {
    return { queued: false };
  }

  const job = await queue.add('deploy', payload, {
    jobId: `dep-${payload.deploymentId}`,
  });

  return { queued: true, jobId: job.id };
};

const getRedisHealth = async () => {
  if (!process.env.REDIS_URL) {
    return { configured: false, ok: true };
  }
  try {
    const conn = getRedisConnection();
    const pong = await conn.ping();
    return { configured: true, ok: pong === 'PONG' };
  } catch (err) {
    return { configured: true, ok: false, error: err.message };
  }
};

const closeQueue = async () => {
  if (deploymentQueue) {
    try {
      await deploymentQueue.close();
    } catch {
      // ignore
    }
    deploymentQueue = null;
  }
  if (redisConnection) {
    try {
      await redisConnection.quit();
    } catch {
      redisConnection.disconnect();
    }
    redisConnection = null;
  }
};

module.exports = {
  QUEUE_NAME,
  enqueueDeployment,
  getRedisHealth,
  getRedisConnection,
  closeQueue,
};
