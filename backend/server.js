// server.js
const path = require('path');
const dotenv = require('dotenv');

const nodeEnv = process.env.NODE_ENV || 'development';
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({
  path: path.resolve(__dirname, `.env.${nodeEnv}`),
  override: true,
});

const http = require('http');
const mongoose = require('mongoose');
const app = require('./src/app.js');
const connectDB = require('./src/config/db');
const { initSocket } = require('./src/socket');
const { closeQueue } = require('./src/queues/deploymentQueue');

const PORT = process.env.PORT || 5000;

connectDB();

const server = http.createServer(app);
const { closeSocket } = initSocket(server, app);

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[server] Port ${PORT} is already in use. Close the existing process using port ${PORT} or change PORT in backend/.env.`);
    process.exit(1);
  }
  console.error('[server] HTTP server error:', err);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Server & WebSockets running on port ${PORT}`);
});

let isShuttingDown = false;
const gracefulShutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`[server] Received ${signal}. Starting graceful shutdown...`);

  const forceTimer = setTimeout(() => {
    console.error('[server] Forced exit after 10s shutdown timeout');
    process.exit(1);
  }, 10000);
  forceTimer.unref();

  try {
    await new Promise((resolve) => server.close(() => resolve()));
    await closeSocket();
    await closeQueue();
    await mongoose.connection.close();
    console.log('[server] Shutdown complete.');
    process.exit(0);
  } catch (err) {
    console.error('[server] Error during shutdown:', err.message);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.once('SIGUSR2', () => gracefulShutdown('SIGUSR2'));
