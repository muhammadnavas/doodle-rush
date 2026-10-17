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
const CLIENT_URL = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
const NODE_ENV = process.env.NODE_ENV || 'development';

// ── Express app ───────────────────────────────────────────────────────────────
const app = express();

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());

app.use('/api', apiRoutes);

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  logger.error('EXPRESS', 'Unhandled error', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ── HTTP + Socket.IO server ───────────────────────────────────────────────────
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  // Keep individual event payloads small; drawing/chat operations need only a few KB.
  maxHttpBufferSize: 64 * 1024,
  // Reconnection handled at application level with session IDs
  pingTimeout: 60_000,
  pingInterval: 25_000,
});

initSocketManager(io);

// ── Start listening ───────────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
  logger.info('SERVER', `DoodleRush server running on port ${PORT}`, {
    env: NODE_ENV,
    clientUrl: CLIENT_URL,
  });
});

// ── Graceful shutdown ─────────────────────────────────────────────────────────
let isShuttingDown = false;

function gracefulShutdown(signal, exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info('SERVER', `Received ${signal} — shutting down`);
  gameManager.shutdown();
  // Close Socket.IO first so active WebSocket connections cannot hold the
  // HTTP server open until the forced-exit timeout.
  io.close(() => {
    logger.info('SERVER', 'Socket.IO and HTTP server closed');
    process.exit(exitCode);
  });
  const forceExitTimer = setTimeout(() => process.exit(1), 10_000);
  forceExitTimer.unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// An uncaught exception or unhandled rejection can leave in-memory game state
// inconsistent. Log it and terminate cleanly so the process manager can restart.
process.on('uncaughtException', (err) => {
  logger.error('SERVER', 'Uncaught exception — terminating', err);
  gracefulShutdown('uncaughtException', 1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('SERVER', 'Unhandled rejection — terminating', reason);
  gracefulShutdown('unhandledRejection', 1);
});

module.exports = { app, httpServer };
