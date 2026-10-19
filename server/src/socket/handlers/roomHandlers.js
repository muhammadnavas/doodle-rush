/**
 * roomHandlers — Socket.IO handlers for room creation, joining, leaving, reconnecting.
 */

const gameManager = require('../../engine/GameManager');
const logger = require('../../utils/logger');
const { allowEvent } = require('../../utils/rateLimit');
const { validateSettings, isValidRoomCode, isValidNickname } = require('../../utils/validation');

/**
 * Register room-related socket event handlers.
 * @param {import('socket.io').Socket} socket
 * @param {import('socket.io').Server} io
 */
function registerRoomHandlers(socket, io) {
  // ── Create Room ──────────────────────────────────────────────────────────────
  socket.on('create_room', (payload = {}) => {
    const { nickname, settings, characterId } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'createRoom', 3, 60_000)) return;
    try {
      if (_findRoomForSocket(socket.id)) {
        socket.emit('error', { message: 'You are already in a room. Leave it before creating another.' });
        return;
      }
      if (!isValidNickname(nickname)) {
        socket.emit('error', { message: 'Nickname is required' });
        return;
      }

      const cleanNickname = nickname.trim();
      const settingsValidation = validateSettings(settings);
      if (!settingsValidation.success) {
        socket.emit('error', { message: settingsValidation.error });
        return;
      }
      const room = gameManager.createRoom(socket.id, cleanNickname, settingsValidation.settings, io);
      room.players.get(socket.id).characterId = normalizeCharacterId(characterId);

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
  socket.on('join_room', (payload = {}) => {
    const { roomCode, nickname, characterId } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'joinRoom', 10, 60_000)) return;
    try {
      if (_findRoomForSocket(socket.id)) {
        socket.emit('error', { message: 'You are already in a room. Leave it before joining another.' });
        return;
      }
      if (!isValidNickname(nickname)) {
        socket.emit('error', { message: 'Nickname is required' });
        return;
      }
      if (!isValidRoomCode(roomCode)) {
        socket.emit('error', { message: 'Room code is required' });
        return;
      }

      const cleanNickname = nickname.trim();
      const cleanCode = roomCode.trim().toUpperCase();

      const room = gameManager.getRoom(cleanCode);
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      const result = room.join(socket.id, cleanNickname);
      if (result.success && result.player) result.player.characterId = normalizeCharacterId(characterId);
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
          characterId: normalizeCharacterId(characterId),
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
  socket.on('leave_room', (payload = {}) => {
    const { roomCode } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'leaveRoom', 5, 10_000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room) return;

      const player = room.players.get(socket.id);
      if (!player) return;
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
  socket.on('reconnect_player', (payload = {}) => {
    const { roomCode, sessionId } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'reconnectPlayer', 10, 60_000)) return;
    try {
      if (_findRoomForSocket(socket.id)) {
        socket.emit('error', { message: 'This connection is already in a room.' });
        return;
      }
      if (!isValidRoomCode(roomCode) || typeof sessionId !== 'string' || sessionId.length < 16 || sessionId.length > 128) {
        socket.emit('error', { message: 'Cannot reconnect: missing data' });
        return;
      }

      const room = gameManager.getRoom(roomCode);
      if (!room) {
        socket.emit('error', { message: 'Room no longer exists' });
        return;
      }

      // Capture the previous socket before the session registry is rotated.
      // If that connection is still alive, evict it so a reused/stolen token
      // cannot leave two sockets subscribed to the same player's room traffic.
      const previousSocketId = room.sessions.get(sessionId);
      const result = room.reconnect(socket.id, sessionId);
      if (!result.success) {
        socket.emit('error', { message: result.error || 'Reconnection failed' });
        return;
      }

      socket.join(room.roomCode);

      if (previousSocketId && previousSocketId !== socket.id) {
        const previousSocket = io.sockets?.sockets?.get(previousSocketId);
        if (previousSocket && previousSocket.connected) {
          previousSocket.disconnect(true);
        }
      }

      // Send full current state to the reconnecting player
      const statePayload = {
        room: room.getPublicState(),
        sessionId: result.sessionId,
      };

      // If there's an active round and drawing history, include it for canvas sync
      if (room.currentRound && room.currentRound.drawingHistory.length > 0) {
        statePayload.canvasHistory = room.currentRound.drawingHistory;
      }

      // Send role-appropriate round state; only the drawer receives the current word.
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
        guessedPlayers: room.currentRound ? [...room.currentRound.guessedPlayers] : [],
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
  socket.on('update_settings', (payload = {}) => {
    const { roomCode, settings } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'updateSettings', 10, 10_000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room) return;
      if (room.hostSocketId !== socket.id) {
        socket.emit('error', { message: 'Only the host can change settings' });
        return;
      }
      const settingsValidation = validateSettings(settings, room.settings);
      if (!settingsValidation.success) {
        socket.emit('error', { message: settingsValidation.error });
        return;
      }
      if (settingsValidation.settings.maxPlayers < room.players.size) {
        socket.emit('error', { message: 'Max players cannot be lower than the current number of players' });
        return;
      }
      if (!room.updateSettings(settingsValidation.settings)) {
        socket.emit('error', { message: 'Settings can only be changed while the game is in the lobby' });
        return;
      }
      io.to(room.roomCode).emit('settings_updated', { settings: room.settings });
    } catch (err) {
      logger.error('UPDATE_SETTINGS', 'Error updating settings', err);
    }
  });
}

const VALID_CHARACTER_IDS = new Set(['sunny', 'blaze', 'aqua', 'mochi', 'leafy', 'cosmo', 'puffy', 'shadow']);
function normalizeCharacterId(value) {
  return typeof value === 'string' && VALID_CHARACTER_IDS.has(value) ? value : 'sunny';
}

function _findRoomForSocket(socketId) {
  for (const room of gameManager.rooms.values()) {
    if (room.players.has(socketId)) return room;
  }
  return undefined;
}

module.exports = { registerRoomHandlers };
