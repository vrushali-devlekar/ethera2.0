const DeploymentLog = require('../models/DeploymentLog');
const { redactText } = require('./logRedactor');

const BATCH_INTERVAL_MS = 150;

// In-memory sequence tracker per deploymentId (seeded from DB on first write)
const seqState = new Map();

const getNextSeq = async (deploymentId) => {
  const key = String(deploymentId);
  if (!seqState.has(key)) {
    const last = await DeploymentLog.findOne({ deploymentId })
      .sort({ seq: -1 })
      .select('seq')
      .lean();
    seqState.set(key, last ? last.seq : 0);
  }
  const next = seqState.get(key) + 1;
  seqState.set(key, next);
  return next;
};

/**
 * Persists a single system/build/runtime log entry into DeploymentLog and emits over Socket.IO.
 */
const appendChunkLog = async (
  deploymentId,
  level,
  message,
  io,
  logType = 'build',
  secrets = []
) => {
  const safeMessage = redactText(message, secrets);
  const stream = level === 'error' ? 'stderr' : logType === 'build' ? 'system' : 'stdout';
  const timestamp = new Date();
  const seq = await getNextSeq(deploymentId);

  try {
    await DeploymentLog.create({
      deploymentId,
      seq,
      stream,
      text: safeMessage,
      timestamp,
    });
  } catch (error) {
    console.error(`[logStreamer] Failed to persist log chunk for ${deploymentId}:`, error.message);
  }

  if (io) {
    io.to(`dep:${deploymentId}`).emit('log:line', {
      seq,
      stream,
      timestamp,
      level,
      message: safeMessage,
      logType,
    });
  }
};

/**
 * Streams childProcess stdout/stderr, redacts secrets, batches DB writes every 150ms,
 * and emits real-time events with monotonic sequence numbers.
 */
const streamLogs = (deploymentId, childProcess, io, logType = 'build', secrets = []) => {
  const roomName = `dep:${deploymentId}`;
  const buffer = [];
  let flushTimer = null;
  let flushing = false;

  const flushBatch = async () => {
    if (flushing || buffer.length === 0) return;
    flushing = true;
    const batch = buffer.splice(0, buffer.length);

    try {
      const docs = [];
      for (const item of batch) {
        const seq = await getNextSeq(deploymentId);
        docs.push({
          deploymentId,
          seq,
          stream: item.stream,
          text: item.text,
          timestamp: item.timestamp,
        });
      }

      if (docs.length > 0) {
        await DeploymentLog.insertMany(docs, { ordered: true });
        if (io) {
          for (const doc of docs) {
            io.to(roomName).emit('log:line', {
              seq: doc.seq,
              stream: doc.stream,
              timestamp: doc.timestamp,
              level: doc.stream === 'stderr' ? 'error' : 'info',
              message: doc.text,
              logType,
            });
          }
        }
      }
    } catch (error) {
      console.error(`[logStreamer] Batch insert failed for ${deploymentId}:`, error.message);
    } finally {
      flushing = false;
      if (buffer.length > 0) {
        scheduleFlush();
      }
    }
  };

  const scheduleFlush = () => {
    if (flushTimer) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      void flushBatch();
    }, BATCH_INTERVAL_MS);
  };

  const enqueueLines = (rawData, stream) => {
    const lines = rawData
      .toString()
      .split(/\r?\n/)
      .filter((line) => line.trim() !== '');

    const now = new Date();
    for (const line of lines) {
      buffer.push({
        stream,
        text: redactText(line, secrets),
        timestamp: now,
      });
    }
    if (buffer.length > 0) {
      scheduleFlush();
    }
  };

  childProcess.stdout?.on('data', (data) => enqueueLines(data, 'stdout'));
  childProcess.stderr?.on('data', (data) => enqueueLines(data, 'stderr'));

  childProcess.on('close', async (code) => {
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
    await flushBatch();
    if (io) {
      io.to(roomName).emit('log:complete', {
        timestamp: new Date(),
        message: `Process exited with code ${code}`,
        logType,
      });
    }
  });
};

module.exports = { streamLogs, appendChunkLog };
