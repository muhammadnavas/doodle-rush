/**
 * roomHandlers — Socket.IO handlers for room creation, joining, leaving, reconnecting.
 */

const gameManager = require('../../engine/GameManager');
const { GAME_STATES } = require('../../engine/GameRoom');
const logger = require('../../utils/logger');
const { allowEvent } = require('../../utils/rateLimit');

/**
 * Register room-related socket event handlers.
 * @param {import('socket.io').Socket} socket
 * @param {import('socket.io').Server} io
 */
function registerRoomHandlers(socket, io) {
  // ── Create Room ──────────────────────────────────────────────────────────────
  socket.on('create_room', ({ nickname, settings } = {}) => {
    if (!allowEvent(socket, 'createRoom', 3, 60_000)) return;
    try {
      if (!nickname || typeof nickname !== 'string' || nickname.trim().length === 0) {
        socket.emit('error', { message: 'Nickname is required' });
        return;
      }

      const cleanNickname = nickname.trim().slice(0, 20);
      const room = gameManager.createRoom(socket.id, cleanNickname, settings || {}, io);

      socket.join(room.roomCode);

      socket.emit('room_created', {
        roomCode: room.roomCode,
        room: room.getPublicState(),
        sessionId: room.players.get(socket.id)?.sessionId,
      });

      logger.info('ROOM_CREATED', `Socket ${socket.id} created room ${room.roomCode}`);
    } catch (err) {
      logger.error('ROOM_CREATED', 'Error creating room', err);
      socket.emit('error', { message: 'Failed to create room. Please try again.' });
    }
  });

  // ── Join Room ────────────────────────────────────────────────────────────────
  socket.on('join_room', ({ roomCode, nickname } = {}) => {
    if (!allowEvent(socket, 'joinRoom', 10, 60_000)) return;
    try {
      if (!nickname || typeof nickname !== 'string' || nickname.trim().length === 0) {
        socket.emit('error', { message: 'Nickname is required' });
        return;
      }
      if (!roomCode || typeof roomCode !== 'string') {
        socket.emit('error', { message: 'Room code is required' });
        return;
      }

      const cleanNickname = nickname.trim().slice(0, 20);
      const cleanCode = roomCode.trim().toUpperCase();

      const room = gameManager.getRoom(cleanCode);
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      const result = room.join(socket.id, cleanNickname);
      if (!result.success) {
        socket.emit('error', { message: result.error });
        return;
      }

      socket.join(room.roomCode);

      // Confirm to the joiner
      const response = {
        roomCode: room.roomCode,
        room: room.getPublicState(),
        sessionId: result.sessionId,
      };

      if (room.currentRound && room.currentRound.drawingHistory.length > 0) {
        response.canvasHistory = room.currentRound.drawingHistory;
      }

      socket.emit('room_joined', response);

      // Notify others
      socket.to(room.roomCode).emit('player_joined', {
        player: {
          socketId: socket.id,
          nickname: cleanNickname,
          score: 0,
          connected: true,
        },
        players: room.getPublicPlayers(),
      });

      logger.info('PLAYER_JOINED', `${cleanNickname} joined room ${cleanCode}`);
    } catch (err) {
      logger.error('JOIN_ROOM', 'Error joining room', err);
      socket.emit('error', { message: 'Failed to join room. Please try again.' });
    }
  });

  // ── Leave Room ───────────────────────────────────────────────────────────────
  socket.on('leave_room', ({ roomCode } = {}) => {
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room) return;

      const player = room.players.get(socket.id);
      socket.leave(room.roomCode);
      room.removePlayer(socket.id);

      if (room.isEmpty()) {
        gameManager.deleteRoom(room.roomCode);
      } else {
        io.to(room.roomCode).emit('player_left', {
          socketId: socket.id,
          nickname: player?.nickname,
          players: room.getPublicPlayers(),
          hostSocketId: room.hostSocketId,
        });
      }
    } catch (err) {
      logger.error('LEAVE_ROOM', 'Error leaving room', err);
    }
  });

  // ── Reconnect Player ─────────────────────────────────────────────────────────
  socket.on('reconnect_player', ({ roomCode, sessionId } = {}) => {
    if (!allowEvent(socket, 'reconnectPlayer', 10, 60_000)) return;
    try {
      if (!roomCode || !sessionId) {
        socket.emit('error', { message: 'Cannot reconnect: missing data' });
        return;
      }

      const room = gameManager.getRoom(roomCode);
      if (!room) {
        socket.emit('error', { message: 'Room no longer exists' });
        return;
      }

      const result = room.reconnect(socket.id, sessionId);
      if (!result.success) {
        socket.emit('error', { message: result.error || 'Reconnection failed' });
        return;
      }

      socket.join(room.roomCode);

      // Send full current state to the reconnecting player
      const statePayload = {
        room: room.getPublicState(),
        sessionId,
      };

      // If there's an active round and drawing history, include it for canvas sync
      if (room.currentRound && room.currentRound.drawingHistory.length > 0) {
        statePayload.canvasHistory = room.currentRound.drawingHistory;
      }

      // Send round state (safe — no word exposed)
      if (room.currentRound) {
        const isDrawer = room.currentRound.drawerId === socket.id;
        statePayload.roundState = isDrawer
          ? room.currentRound.getDrawerState()
          : room.currentRound.getPublicState();
      }

      socket.emit('reconnected', statePayload);

      // Notify others
      // Never broadcast the internal player object: it contains the private session token.
      socket.to(room.roomCode).emit('player_joined', {
        player: room.getPublicPlayers().find((player) => player.socketId === socket.id),
        players: room.getPublicPlayers(),
      });

      logger.info('PLAYER_RECONNECTED', `Player reconnected to ${roomCode}`, {
        socketId: socket.id,
      });
    } catch (err) {
      logger.error('RECONNECT', 'Error during reconnection', err);
      socket.emit('error', { message: 'Reconnection failed' });
    }
  });

  // ── Update Settings (host only) ──────────────────────────────────────────────
  socket.on('update_settings', ({ roomCode, settings } = {}) => {
    if (!allowEvent(socket, 'updateSettings', 10, 10_000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room) return;
      if (room.hostSocketId !== socket.id) {
        socket.emit('error', { message: 'Only the host can change settings' });
        return;
      }
      room.updateSettings(settings);
      io.to(roomCode).emit('settings_updated', { settings: room.settings });
    } catch (err) {
      logger.error('UPDATE_SETTINGS', 'Error updating settings', err);
    }
  });
}

module.exports = { registerRoomHandlers };
