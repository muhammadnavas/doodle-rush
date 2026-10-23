/**
 * chatHandlers — Socket.IO handlers for chat messages and guess submission.
 *
 * The server validates all guesses.
 * Correct guesses trigger point awards.
 * The word is never revealed to non-drawers through chat events.
 */

const gameManager = require('../../engine/GameManager');
const logger = require('../../utils/logger');
const { allowEvent } = require('../../utils/rateLimit');

const MAX_MESSAGE_LENGTH = 200;

/**
 * @param {import('socket.io').Socket} socket
 * @param {import('socket.io').Server} io
 */
function registerChatHandlers(socket, io) {
  // Broadcast drawing feedback as a chat event so every player sees who reacted.
  socket.on('drawing_reaction', (payload = {}) => {
    const { roomCode, reaction } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'drawing_reaction', 2, 5000)) return;
    if (typeof roomCode !== 'string' || !['like', 'dislike'].includes(reaction)) return;
    const room = gameManager.getRoom(roomCode);
    if (!room || room.gameState !== 'DRAWING' || !room.currentRound) return;
    if (room.currentRound.drawerId === socket.id) return;
    const player = room.players.get(socket.id);
    if (!player) return;
    io.to(roomCode).emit('chat_message', {
      type: 'reaction', playerId: socket.id, nickname: player.nickname, reaction,
    });
  });

  // ── Submit Guess / Chat Message ──────────────────────────────────────────────
  socket.on('submit_guess', (payload = {}) => {
    const { roomCode, message } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'chat', 8, 5000)) return;
    try {
      if (typeof roomCode !== 'string' || roomCode.length > 12) return;
      if (typeof message !== 'string' || message.length > MAX_MESSAGE_LENGTH) {
        socket.emit('error', { message: `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer` });
        return;
      }

      const clean = message.trim();
      if (!clean) return;

      const room = gameManager.getRoom(roomCode);
      if (!room) return;

      const player = room.players.get(socket.id);
      if (!player) return;

      const isDrawer =
        room.currentRound && room.currentRound.drawerId === socket.id;

      // The drawer cannot submit guesses during an active turn, but can chat
      // during the round-end intermission.
      if (
        isDrawer &&
        (room.gameState === 'CHOOSING_WORD' || room.gameState === 'DRAWING')
      ) {
        socket.emit('chat_message', {
          type: 'system',
          message: "You're drawing — you can't guess!",
        });
        return;
      }

      // Check if already guessed
      if (room.currentRound && room.currentRound.guessedPlayers.has(socket.id)) {
        // Allow chatting after guessing but mark as post-guess
        io.to(roomCode).emit('chat_message', {
          type: 'chat',
          playerId: socket.id,
          nickname: player.nickname,
          message: clean,
          postGuess: true,
        });
        return;
      }

      // Try to process as a guess
      const result = room.processGuess(socket.id, clean);

      if (result.correct) {
        // Don't broadcast the actual message (it would reveal the word)
        // Instead broadcast the "guessed" notification (already done in GameRoom)
        return;
      }

      if (result.close) {
        // Close feedback is private: only the player who made this guess sees it.
        socket.emit('chat_message', {
          type: 'close',
          playerId: socket.id,
          nickname: player.nickname,
          message: clean,
        });
        return;
      }

      // Not correct — broadcast as normal chat
      io.to(roomCode).emit('chat_message', {
        type: 'chat',
        playerId: socket.id,
        nickname: player.nickname,
        message: clean,
        postGuess: false,
      });
    } catch (err) {
      logger.error('SUBMIT_GUESS', 'Error processing guess', err);
    }
  });
}

module.exports = { registerChatHandlers };
