/**
 * drawHandlers — Socket.IO handlers for canvas drawing operations.
 *
 * Only the current drawer can send draw events.
 * The server validates permission before relaying.
 * Drawing history is stored server-side for late-join sync.
 */

const gameManager = require('../../engine/GameManager');
const logger = require('../../utils/logger');
const { allowEvent } = require('../../utils/rateLimit');

/**
 * @param {import('socket.io').Socket} socket
 * @param {import('socket.io').Server} io
 */
function registerDrawHandlers(socket, io) {
  // ── Draw Start (pen down) ────────────────────────────────────────────────────
  socket.on('draw_start', (payload = {}) => {
    const { roomCode, x, y, color, size, tool } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'drawing', 80, 1000)) return;
    try {
      if (!isValidPoint(x, y) || typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color) ||
          !Number.isFinite(size) || size < 1 || size > 50 || !['brush', 'eraser'].includes(tool)) return;
      const room = gameManager.getRoom(roomCode);
      if (!room) return;

      const event = { type: 'draw_start', x, y, color, size, tool, ts: Date.now() };
      room.relayDrawEvent(socket.id, event);
    } catch (err) {
      logger.error('DRAW_START', 'Error relaying draw_start', err);
    }
  });

  // ── Draw Move (pen drag) ─────────────────────────────────────────────────────
  socket.on('draw_move', (payload = {}) => {
    const { roomCode, x, y } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'drawing', 80, 1000)) return;
    try {
      if (!isValidPoint(x, y)) return;
      const room = gameManager.getRoom(roomCode);
      if (!room) return;

      const event = { type: 'draw_move', x, y, ts: Date.now() };
      room.relayDrawEvent(socket.id, event);
    } catch (err) {
      logger.error('DRAW_MOVE', 'Error relaying draw_move', err);
    }
  });

  // ── Draw End (pen up) ────────────────────────────────────────────────────────
  socket.on('draw_end', (payload = {}) => {
    const { roomCode } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'drawing', 80, 1000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room) return;

      const event = { type: 'draw_end', ts: Date.now() };
      room.relayDrawEvent(socket.id, event);
    } catch (err) {
      logger.error('DRAW_END', 'Error relaying draw_end', err);
    }
  });

  // ── Clear Canvas ─────────────────────────────────────────────────────────────
  socket.on('clear_canvas', (payload = {}) => {
    const { roomCode } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'canvasControl', 5, 1000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room) return;
      room.clearCanvas(socket.id);
    } catch (err) {
      logger.error('CLEAR_CANVAS', 'Error clearing canvas', err);
    }
  });

  // ── Undo Last Stroke ───────────────────────────────────────────────────
  socket.on('undo_stroke', (payload = {}) => {
    const { roomCode } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'canvasControl', 5, 1000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room || !room.currentRound || room.gameState !== 'DRAWING') return;
      if (room.currentRound.drawerId !== socket.id) return;

      const history = room.currentRound.drawingHistory;

      // Find the last 'draw_start' index — everything from there to end is the last stroke
      let lastStartIdx = -1;
      for (let i = history.length - 1; i >= 0; i--) {
        if (history[i].type === 'draw_start') {
          lastStartIdx = i;
          break;
        }
      }

      if (lastStartIdx !== -1) {
        // Trim everything from that stroke onward
        room.currentRound.drawingHistory = history.slice(0, lastStartIdx);
      }

      // Broadcast updated canvas state to everyone in the room
      io.to(room.roomCode).emit('canvas_state', {
        history: room.currentRound.drawingHistory,
        isUndo: true,
      });
    } catch (err) {
      logger.error('UNDO_STROKE', 'Error undoing stroke', err);
    }
  });

  // ── Request Canvas State (for reconnect / new joiner) ───────────────────────
  socket.on('request_canvas_state', (payload = {}) => {
    const { roomCode } = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
    if (!allowEvent(socket, 'canvasState', 5, 10_000)) return;
    try {
      const room = gameManager.getRoom(roomCode);
      if (!room || !room.currentRound || !room.players.has(socket.id)) return;

      socket.emit('canvas_state', {
        history: room.currentRound.drawingHistory,
      });
    } catch (err) {
      logger.error('CANVAS_STATE', 'Error sending canvas state', err);
    }
  });
}

function isValidPoint(x, y) {
  return Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= 1 && y >= 0 && y <= 1;
}

module.exports = { registerDrawHandlers };
