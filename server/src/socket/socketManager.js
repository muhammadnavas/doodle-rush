/**
 * socketManager — Initializes Socket.IO and registers all event handlers.
 *
 * Handles:
 *   - Connection / disconnection lifecycle
 *   - Delegating to domain-specific handler modules
 *   - Graceful error boundaries per socket
 */

const { registerRoomHandlers } = require('./handlers/roomHandlers');
const { registerGameHandlers } = require('./handlers/gameHandlers');
const { registerDrawHandlers } = require('./handlers/drawHandlers');
const { registerChatHandlers } = require('./handlers/chatHandlers');
const gameManager = require('../engine/GameManager');
const logger = require('../utils/logger');

/** Milliseconds to wait before permanently removing a disconnected player */
const DISCONNECT_GRACE_MS = 30_000;

/** Map of socketId → timeout handle for deferred removal */
const disconnectTimers = new Map();

/**
 * Attach Socket.IO event listeners to the server.
 * @param {import('socket.io').Server} io
 */
function initSocketManager(io) {
  io.on('connection', (socket) => {
    logger.info('SOCKET', `Socket connected: ${socket.id}`);

    // Register all handler modules
    registerRoomHandlers(socket, io);
    registerGameHandlers(socket, io);
    registerDrawHandlers(socket, io);
    registerChatHandlers(socket, io);

    // ── Disconnect handling ──────────────────────────────────────────────────
    socket.on('disconnect', (reason) => {
      logger.info('SOCKET', `Socket disconnected: ${socket.id}`, { reason });

      // Find which room this socket was in
      const room = _findRoomBySocket(socket.id);
      if (!room) return;

      const player = room.players.get(socket.id);
      room.disconnect(socket.id);

      if (player) {
        // Notify others of temporary disconnect
        io.to(room.roomCode).emit('player_left', {
          socketId: socket.id,
          nickname: player.nickname,
          players: room.getPublicPlayers(),
          hostSocketId: room.hostSocketId,
          temporary: true,
        });
      }

      // Give the player time to reconnect before removing them permanently
      const timer = setTimeout(() => {
        disconnectTimers.delete(socket.id);

        // A room may have been deleted and its code later reused; never let an
        // old disconnect timer mutate or delete a different room instance.
        if (gameManager.getRoom(room.roomCode) !== room) return;

        // Check if they've already reconnected (different socketId)
        const stillDisconnected = room.players.get(socket.id)?.connected === false;
        if (stillDisconnected) {
          room.removePlayer(socket.id);

          if (room.isEmpty()) {
            gameManager.deleteRoom(room.roomCode);
          } else {
            io.to(room.roomCode).emit('player_left', {
              socketId: socket.id,
              nickname: player?.nickname,
              players: room.getPublicPlayers(),
              hostSocketId: room.hostSocketId,
              temporary: false,
            });
          }
        }
      }, DISCONNECT_GRACE_MS);

      disconnectTimers.set(socket.id, timer);
    });

    // ── Global error guard per socket ────────────────────────────────────────
    socket.on('error', (err) => {
      logger.error('SOCKET_ERROR', `Socket error on ${socket.id}`, err);
    });
  });

  logger.info('SOCKET', 'Socket.IO manager initialized');
}

/**
 * Find the room a socket belongs to.
 * @param {string} socketId
 * @returns {import('../engine/GameRoom').GameRoom|undefined}
 */
function _findRoomBySocket(socketId) {
  for (const room of gameManager.rooms.values()) {
    if (room.players.has(socketId)) return room;
  }
  return undefined;
}

module.exports = { initSocketManager };
