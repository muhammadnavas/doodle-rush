/**
 * gameHandlers — Socket.IO handlers for game start, word selection.
 */

const gameManager = require('../../engine/GameManager');
const logger = require('../../utils/logger');

/**
 * @param {import('socket.io').Socket} socket
 * @param {import('socket.io').Server} io
 */
function registerGameHandlers(socket, io) {
  // ── Start Game ───────────────────────────────────────────────────────────────
  socket.on('start_game', ({ roomCode } = {}) => {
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
  socket.on('select_word', ({ roomCode, word } = {}) => {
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
  socket.on('request_timer_sync', ({ roomCode } = {}) => {
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room || !room.currentRound) return;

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
  socket.on('restart_game', ({ roomCode, settings } = {}) => {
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
