/**
 * gameHandlers — Socket.IO handlers for game start, word selection.
 */

const gameManager = require('../../engine/GameManager');
const logger = require('../../utils/logger');
const { allowEvent } = require('../../utils/rateLimit');

/**
 * @param {import('socket.io').Socket} socket
 * @param {import('socket.io').Server} io
 */
function registerGameHandlers(socket, io) {
  // ── Start Game ───────────────────────────────────────────────────────────────
  socket.on('start_game', (payload = {}) => {
    const { roomCode } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'startGame', 5, 60_000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      const error = room.startGame(socket.id);
      if (error) {
        socket.emit('error', { message: error });
      }
    } catch (err) {
      logger.error('GAME_STARTED', 'Error starting game', err);
      socket.emit('error', { message: 'Failed to start game' });
    }
  });

  // ── Select Word ──────────────────────────────────────────────────────────────
  socket.on('select_word', (payload = {}) => {
    const { roomCode, word } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'selectWord', 10, 10_000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      const error = room.selectWord(socket.id, word);
      if (error) {
        socket.emit('error', { message: error });
      }
    } catch (err) {
      logger.error('WORD_SELECTED', 'Error selecting word', err);
      socket.emit('error', { message: 'Failed to select word' });
    }
  });

  // ── Timer sync request (client can request current timer) ────────────────────
  socket.on('request_timer_sync', (payload = {}) => {
    const { roomCode } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'timerSync', 10, 10_000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room || !room.currentRound || !room.players.has(socket.id)) return;

      socket.emit('timer_sync', {
        roundStartTime: room.currentRound.roundStartTime,
        roundEndTime: room.currentRound.roundEndTime,
        serverTime: Date.now(),
      });
    } catch (err) {
      logger.error('TIMER_SYNC', 'Error syncing timer', err);
    }
  });

  // ── Restart Game ─────────────────────────────────────────────────────────────
  socket.on('restart_game', (payload = {}) => {
    const { roomCode, settings } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'restartGame', 3, 60_000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      const error = room.restartGame(socket.id, settings || {});
      if (error) {
        socket.emit('error', { message: error });
      }
    } catch (err) {
      logger.error('RESTART_GAME', 'Error restarting game', err);
      socket.emit('error', { message: 'Failed to restart game' });
    }
  });
}

module.exports = { registerGameHandlers };
