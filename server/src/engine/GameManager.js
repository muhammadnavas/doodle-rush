/**
 * GameManager — Singleton registry of all active GameRoom instances.
 *
 * Handles:
 *   - Room creation/lookup/deletion
 *   - Empty room cleanup
 *   - Code collision prevention
 */

const { GameRoom } = require('./GameRoom');
const { generateUniqueRoomCode } = require('../utils/roomCode');
const logger = require('../utils/logger');

/** How long to keep an empty room before deleting it (ms) */
const EMPTY_ROOM_TTL_MS = 30_000;
const MAX_ACTIVE_ROOMS = 500;

class GameManager {
  constructor() {
    /** @type {Map<string, GameRoom>} roomCode → GameRoom */
    this.rooms = new Map();
    this._emptySince = new Map();

    /** Cleanup interval for stale rooms */
    this._cleanupInterval = setInterval(() => this._cleanupEmptyRooms(), 60_000);
    // The maintenance timer should not keep test processes or a shutting-down
    // server alive by itself.
    this._cleanupInterval.unref();
  }

  /**
   * Create a new room and return it.
   * @param {string} hostSocketId
   * @param {string} hostNickname
   * @param {object} settings
   * @param {object} io - Socket.IO server instance
   * @returns {GameRoom}
   */
  createRoom(hostSocketId, hostNickname, settings, io) {
    if (this.rooms.size >= MAX_ACTIVE_ROOMS) {
      throw new Error('Server is at room capacity. Please try again later.');
    }
    const existingCodes = new Set(this.rooms.keys());
    const code = generateUniqueRoomCode(existingCodes);

    const room = new GameRoom(code, hostSocketId, hostNickname, settings);
    room.io = io;

    this.rooms.set(code, room);

    logger.info('ROOM_CREATED', `Room ${code} created by ${hostNickname}`, { hostSocketId });

    return room;
  }

  /**
   * Look up a room by code.
   * @param {string} code
   * @returns {GameRoom|undefined}
   */
  getRoom(code) {
    if (typeof code !== 'string') return undefined;
    return this.rooms.get(code.trim().toUpperCase());
  }

  /**
   * Delete a room and clean up.
   * @param {string} code
   */
  deleteRoom(code) {
    const room = this.rooms.get(code);
    if (room) {
      room.cleanup();
      this.rooms.delete(code);
      this._emptySince.delete(code);
      logger.info('ROOM_DELETED', `Room ${code} deleted`);
    }
  }

  /**
   * Remove empty rooms that have been abandoned.
   */
  _cleanupEmptyRooms() {
    const now = Date.now();
    for (const [code, room] of this.rooms.entries()) {
      // Treat a room with disconnected players as temporarily empty, not deleted immediately.
      if (room.connectedPlayers().length > 0) {
        this._emptySince.delete(code);
        continue;
      }

      const emptySince = this._emptySince.get(code) ?? now;
      this._emptySince.set(code, emptySince);
      if (now - emptySince >= EMPTY_ROOM_TTL_MS) {
        logger.info('ROOM_CLEANUP', `Removing empty room ${code}`);
        this.deleteRoom(code);
      }
    }
  }

  /**
   * Get public stats (for API / debugging).
   */
  getStats() {
    return {
      activeRooms: this.rooms.size,
      totalPlayers: [...this.rooms.values()].reduce(
        (sum, r) => sum + r.connectedPlayers().length,
        0
      ),
    };
  }

  /**
   * Stop the cleanup interval (for graceful shutdown).
   */
  shutdown() {
    clearInterval(this._cleanupInterval);
    for (const room of this.rooms.values()) {
      room.cleanup();
    }
    this.rooms.clear();
    this._emptySince.clear();
  }
}

// Export singleton
const gameManager = new GameManager();
module.exports = gameManager;
