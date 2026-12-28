const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const IORedis = require('ioredis');
const User = require('./models/User');
const Project = require('./models/Project');
const Deployment = require('./models/Deployment');
const TeamMember = require('./models/TeamMember');
const { isAllowedOrigin } = require('./config/runtime');

const DEPLOYMENT_EVENTS_CHANNEL = 'ethera:deployment-events';

/**
 * Checks whether userId is the project owner or an active TeamMember.
 */
const canAccessProject = async (userId, projectId) => {
  if (!userId || !projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
    return false;
  }

  const project = await Project.findOne({
    _id: projectId,
    isDeleted: { $ne: true },
  }).select('owner');

  if (!project) return false;
  if (String(project.owner) === String(userId)) return true;

  const member = await TeamMember.findOne({
    projectId,
    userId,
    status: 'ACTIVE',
  }).select('_id');

  return Boolean(member);
};

const extractSocketToken = (socket) => {
  const authToken = socket.handshake.auth?.token;
  if (authToken) return String(authToken).replace(/^Bearer\s+/i, '').trim();

  const headerAuth = socket.handshake.headers?.authorization;
  if (headerAuth && headerAuth.startsWith('Bearer ')) {
    return headerAuth.slice(7).trim();
  }
  return '';
};

const initSocket = (server, app) => {
  const io = socketIo(server, {
    pingTimeout: 60000,
    pingInterval: 25000,
    cors: {
      origin: (origin, callback) => {
        if (!origin || isAllowedOrigin(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // 1. Handshake JWT Authentication
  io.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket);
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id || decoded.userId).select('_id email username');
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.userId = String(user._id);
      socket.user = user;
      return next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  // 2. Authorized Room Joins
  io.on('connection', (socket) => {
    const handleJoinDeployment = async (deploymentId) => {
      try {
        if (!deploymentId || !mongoose.Types.ObjectId.isValid(deploymentId)) {
          socket.emit('socket:error', {
            event: 'join:deployment',
            message: 'Invalid deploymentId',
          });
          return;
        }

        const deployment = await Deployment.findById(deploymentId).select('projectId userId');
        if (!deployment) {
          socket.emit('socket:error', {
            event: 'join:deployment',
            message: 'Deployment not found',
          });
          return;
        }

        const authorized =
          String(deployment.userId) === socket.userId ||
          (await canAccessProject(socket.userId, deployment.projectId));

        if (!authorized) {
          socket.emit('socket:error', {
            event: 'join:deployment',
            message: 'Unauthorized access to deployment logs',
          });
          return;
        }

        const roomName = `dep:${deploymentId}`;
        socket.join(roomName);
        socket.emit('joined:deployment', { deploymentId });
      } catch (err) {
        socket.emit('socket:error', {
          event: 'join:deployment',
          message: 'Failed to join deployment room',
        });
      }
    };

    const handleJoinProject = async (projectId) => {
      try {
        const authorized = await canAccessProject(socket.userId, projectId);
        if (!authorized) {
          socket.emit('socket:error', {
            event: 'join:project',
            message: 'Unauthorized access to project room',
          });
          return;
        }
        socket.join(`proj:${projectId}`);
        socket.emit('joined:project', { projectId });
      } catch (err) {
        socket.emit('socket:error', {
          event: 'join:project',
          message: 'Failed to join project room',
        });
      }
    };

    socket.on('join:deployment', handleJoinDeployment);
    socket.on('join-deployment', handleJoinDeployment);
    socket.on('join:project', handleJoinProject);
    socket.on('join-project', handleJoinProject);

    socket.on('leave:deployment', (deploymentId) => {
      socket.leave(`dep:${deploymentId}`);
    });
    socket.on('leave:project', (projectId) => {
      socket.leave(`proj:${projectId}`);
    });
  });

  // 3. Optional Redis Pub/Sub subscriber for standalone BullMQ worker events
  let redisSub = null;
  if (process.env.REDIS_URL) {
    try {
      redisSub = new IORedis(process.env.REDIS_URL, {
        maxRetriesPerRequest: null,
        enableReadyCheck: false,
      });
      redisSub.on('error', (err) => {
        console.warn('[socket-redis] Pub/Sub error:', err.message);
      });
      redisSub.subscribe(DEPLOYMENT_EVENTS_CHANNEL, (err) => {
        if (err) {
          console.warn('[socket-redis] Subscribe failed:', err.message);
        }
      });
      redisSub.on('message', (channel, raw) => {
        if (channel !== DEPLOYMENT_EVENTS_CHANNEL) return;
        try {
          const { room, event, payload } = JSON.parse(raw);
          if (room && event) {
            io.to(room).emit(event, payload);
          }
        } catch {
          // Ignore malformed pub/sub message
        }
      });
    } catch (err) {
      console.warn('[socket-redis] Failed to initialize subscriber:', err.message);
    }
  }

  app.set('io', io);

  return {
    io,
    closeSocket: async () => {
      if (redisSub) {
        try {
          await redisSub.quit();
        } catch {
          redisSub.disconnect();
        }
      }
      await new Promise((resolve) => io.close(() => resolve()));
    },
  };
};

module.exports = { initSocket, canAccessProject, DEPLOYMENT_EVENTS_CHANNEL };
