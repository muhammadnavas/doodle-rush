/**
 * DoodleRush Server — Entry point.
 *
 * Sets up Express + Socket.IO, mounts routes, and starts listening.
 */

require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const { initSocketManager } = require('./socket/socketManager');
const apiRoutes = require('./routes/api');
const gameManager = require('./engine/GameManager');
const logger = require('./utils/logger');

const PORT = parseInt(process.env.PORT || '5000', 10);
const NODE_ENV = process.env.NODE_ENV || 'development';
const configuredOrigins = [
  ...(process.env.CLIENT_URLS || '').split(','),
  process.env.CLIENT_URL || '',
  'https://doodle-rush.vercel.app',
  ...(NODE_ENV !== 'production' ? ['http://localhost:5173'] : []),
].map((origin) => origin.trim().replace(/\/$/, '')).filter(Boolean);
const ALLOWED_ORIGINS = [...new Set(configuredOrigins)];

function isAllowedOrigin(origin, callback) {
  // Requests without Origin include health checks and server-to-server calls.
  if (!origin || ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
  return callback(new Error('Origin not allowed by CORS'));
}

// ── Express app ───────────────────────────────────────────────────────────────
const app = express();

app.use(cors({ origin: isAllowedOrigin, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', apiRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  logger.error('EXPRESS', 'Unhandled error', err);
  res.status(500).json({ error: 'Internal server error' });
});

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: isAllowedOrigin,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  maxHttpBufferSize: 64 * 1024,
  pingTimeout: 60_000,
  pingInterval: 25_000,
});

initSocketManager(io);

httpServer.listen(PORT, () => {
  logger.info('SERVER', `DoodleRush server running on port ${PORT}`, {
    env: NODE_ENV,
    allowedOrigins: ALLOWED_ORIGINS,
  });
});

let isShuttingDown = false;

function gracefulShutdown(signal, exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info('SERVER', `Received ${signal} — shutting down`);
  gameManager.shutdown();
  io.close(() => {
    logger.info('SERVER', 'Socket.IO and HTTP server closed');
    process.exit(exitCode);
  });
  const forceExitTimer = setTimeout(() => process.exit(1), 10_000);
  forceExitTimer.unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('uncaughtException', (err) => {
  logger.error('SERVER', 'Uncaught exception — terminating', err);
  gracefulShutdown('uncaughtException', 1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('SERVER', 'Unhandled rejection — terminating', reason);
  gracefulShutdown('unhandledRejection', 1);
});

module.exports = { app, httpServer };
