/**
 * REST API routes for DoodleRush.
 * Real-time game operations use Socket.IO, not REST.
 */

const express = require('express');
const gameManager = require('../engine/GameManager');

const router = express.Router();

// ── Health check ──────────────────────────────────────────────────────────────
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    ...gameManager.getStats(),
  });
});

// ── Get room info (public snapshot) ──────────────────────────────────────────
router.get('/rooms/:roomCode', (req, res) => {
  const room = gameManager.getRoom(req.params.roomCode);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  // Return only public safe data
  res.json({
    roomCode: room.roomCode,
    playerCount: room.connectedPlayers().length,
    maxPlayers: room.settings.maxPlayers,
    gameState: room.gameState,
  });
});

module.exports = router;
