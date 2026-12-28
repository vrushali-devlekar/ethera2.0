const path = require('path');
const dotenv = require('dotenv');

const nodeEnv = process.env.NODE_ENV || 'development';
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({
  path: path.resolve(__dirname, `../../.env.${nodeEnv}`),
  override: true,
});

const { Worker } = require('bullmq');
const IORedis = require('ioredis');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { executeDeployment, executeRollback } = require('../services/deploymentService');
const { QUEUE_NAME } = require('../queues/deploymentQueue');
const { DEPLOYMENT_EVENTS_CHANNEL } = require('../socket');

const BUILD_TIMEOUT_MS = Number(process.env.BUILD_TIMEOUT_MS || 10 * 60 * 1000);

const createPubSubEmitter = (redisPub) => ({
  to: (room) => ({
    emit: (event, payload) => {
      if (!redisPub) return;
      redisPub
        .publish(
          DEPLOYMENT_EVENTS_CHANNEL,
          JSON.stringify({ room, event, payload })
        )
        .catch(() => {});
    },
  }),
});

const runWithTimeout = (promise, timeoutMs) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Build timed out after ${Math.round(timeoutMs / 1000)}s`));
    }, timeoutMs);

    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });

const startWorker = async () => {
  const redisUrl = String(process.env.REDIS_URL || '').trim();
  if (!redisUrl) {
    console.warn('[worker] REDIS_URL is not set. Exiting worker cleanly.');
    process.exit(0);
  }

  await connectDB();

  const workerConnection = new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });
  const redisPub = new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });

  const ioProxy = createPubSubEmitter(redisPub);

  const worker = new Worker(
    QUEUE_NAME,
    async (job) => {
      const { deploymentId, type, targetDeploymentId } = job.data;
      console.log(`[worker] Processing ${type || 'deploy'} job ${job.id} for deployment ${deploymentId}`);

      if (type === 'rollback' && targetDeploymentId) {
        await runWithTimeout(
          executeRollback(deploymentId, targetDeploymentId, ioProxy),
          BUILD_TIMEOUT_MS
        );
      } else {
        await runWithTimeout(
          executeDeployment(deploymentId, ioProxy),
          BUILD_TIMEOUT_MS
        );
      }
    },
    {
      connection: workerConnection,
      concurrency: Number(process.env.WORKER_CONCURRENCY || 2),
    }
  );

  worker.on('completed', (job) => {
    console.log(`[worker] Completed job ${job.id}`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[worker] Job ${job?.id} failed:`, err.message);
  });

  const shutdown = async (signal) => {
    console.log(`[worker] Received ${signal}. Shutting down gracefully...`);
    const forceTimer = setTimeout(() => {
      console.error('[worker] Forced exit after 10s shutdown timeout');
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    try {
      await worker.close();
      await redisPub.quit();
      await workerConnection.quit();
      await mongoose.connection.close();
      process.exit(0);
    } catch (err) {
      console.error('[worker] Shutdown error:', err.message);
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  console.log(`[worker] Listening on queue "${QUEUE_NAME}" (timeout=${BUILD_TIMEOUT_MS}ms)`);
};

if (require.main === module) {
  startWorker().catch((err) => {
    console.error('[worker] Fatal startup error:', err);
    process.exit(1);
  });
}

module.exports = { startWorker };
