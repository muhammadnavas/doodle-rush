/**
 * GameRoom — Manages a single room: players, settings, game lifecycle.
 *
 * Game states (top-level):
 *   LOBBY → CHOOSING_WORD → DRAWING → ROUND_END → GAME_END
 *
 * The server owns all state. Clients only receive safe public snapshots.
 */

const crypto = require('crypto');
const { GameRound, ROUND_STATES } = require('./GameRound');
const logger = require('../utils/logger');
const { validateSettings } = require('../utils/validation');

const GAME_STATES = {
  LOBBY: 'LOBBY',
  CHOOSING_WORD: 'CHOOSING_WORD',
  DRAWING: 'DRAWING',
  ROUND_END: 'ROUND_END',
  GAME_END: 'GAME_END',
};

const DEFAULT_SETTINGS = {
  maxPlayers: 10,
  rounds: 3,
  drawTimeSeconds: 50,
  difficulty: 'medium',
  customWords: [],
};

const MIN_PLAYERS = 2;
const ROUND_END_DELAY_MS = 5000;   // 5s to show round results before next round
const BETWEEN_ROUND_DELAY_MS = 3000;

class GameRoom {
  /**
   * @param {string} roomCode
   * @param {string} hostSocketId
   * @param {string} hostNickname
   * @param {object} settings
   */
  constructor(roomCode, hostSocketId, hostNickname, settings = {}) {
    this.roomCode = roomCode;
    this.hostSocketId = hostSocketId;
    this.createdAt = Date.now();

    const validatedSettings = validateSettings(settings, DEFAULT_SETTINGS);
    if (!validatedSettings.success) throw new Error(validatedSettings.error);
    this.settings = validatedSettings.settings;

    /**
     * Active players map: socketId → player object
     * @type {Map<string, {socketId: string, nickname: string, score: number, connected: boolean, sessionId: string}>}
     */
    this.players = new Map();

    /**
     * Session registry for reconnection: sessionId → socketId
     * @type {Map<string, string>}
     */
    this.sessions = new Map();

    this.gameState = GAME_STATES.LOBBY;

    /** @type {GameRound|null} */
    this.currentRound = null;

    this.currentRoundIndex = 0;   // 0-based
    this.drawerQueue = [];         // order in which players will draw
    this.drawerQueueIndex = 0;    // which position in queue we're at

    this._transitionTimer = null;
    this.usedWords = new Set();

    // IO instance injected after construction so GameRoom can emit
    this.io = null;

    // Add host
    this._addPlayer(hostSocketId, hostNickname, this._makeSessionId());
  }

  // ─────────────────────────────────────────────
  // Player management
  // ─────────────────────────────────────────────

  _makeSessionId() {
    // Session IDs are bearer credentials: use cryptographically secure randomness.
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Add a new player to the room.
   * @param {string} socketId
   * @param {string} nickname
   * @param {string} sessionId
   * @returns {object} player
   */
  _addPlayer(socketId, nickname, sessionId) {
    const player = {
      socketId,
      nickname,
      score: 0,
      connected: true,
      sessionId,
      joinedAt: Date.now(),
    };
    this.players.set(socketId, player);
    this.sessions.set(sessionId, socketId);
    return player;
  }

  /**
   * Attempt to join the room.
   * @param {string} socketId
   * @param {string} nickname
   * @returns {{ success: boolean, error?: string, sessionId?: string, player?: object }}
   */
  join(socketId, nickname) {
    if (this.gameState !== GAME_STATES.LOBBY) {
      return { success: false, error: 'Game is already in progress or has ended' };
    }

    // Clean up old disconnected entry with the same nickname to allow rejoining
    const disconnectedPlayer = [...this.players.values()].find(
      (p) => p.nickname.toLowerCase() === nickname.toLowerCase() && !p.connected
    );
    if (disconnectedPlayer) {
      this.removePlayer(disconnectedPlayer.socketId);
    }

    if (this.players.size >= this.settings.maxPlayers) {
      return { success: false, error: 'Room is full' };
    }
    const nicknameInUse = [...this.players.values()].some(
      (p) => p.nickname.toLowerCase() === nickname.toLowerCase() && p.connected
    );
    if (nicknameInUse) {
      return { success: false, error: 'Nickname already taken' };
    }

    const sessionId = this._makeSessionId();
    const player = this._addPlayer(socketId, nickname, sessionId);

    // If the previous host is disconnected or missing, do not make a new
    // connected player wait for the disconnect grace timer to gain authority.
    const currentHost = this.players.get(this.hostSocketId);
    if (!currentHost || !currentHost.connected) this._migrateHost();

    logger.info('PLAYER_JOINED', `${nickname} joined room ${this.roomCode}`, { socketId });
    return { success: true, sessionId, player };
  }

  /**
   * Handle player disconnect (may be temporary).
   * @param {string} socketId
   */
  disconnect(socketId) {
    const player = this.players.get(socketId);
    if (!player) return;

    player.connected = false;
    logger.info('PLAYER_DISCONNECTED', `${player.nickname} disconnected from ${this.roomCode}`);

    // Handle host migration
    if (socketId === this.hostSocketId) {
      this._migrateHost();
    }

    // Keep the current turn alive during the reconnect grace period.
  }

  /**
   * Permanently remove a player (after disconnect timeout).
   * @param {string} socketId
   */
  removePlayer(socketId) {
    const player = this.players.get(socketId);
    if (!player) return;
    this.sessions.delete(player.sessionId);
    this.players.delete(socketId);
    logger.info('PLAYER_LEFT', `${player.nickname} removed from ${this.roomCode}`);

    // A host may leave intentionally, not only disconnect. Move authority to
    // another room member so the room never points at a removed socket.
    if (socketId === this.hostSocketId) this._migrateHost();

    // Keep the turn queue fixed while a game is running; missing players are skipped.
    if (this.gameState === GAME_STATES.LOBBY || this.gameState === GAME_STATES.GAME_END) {
      this.drawerQueue = this.drawerQueue.filter((id) => id !== socketId);
    }
    if (this.currentRound) {
      this.currentRound.playerIds = this.currentRound.playerIds.filter((id) => id !== socketId);
    }

    // If room is now empty, flag for cleanup
    if (this.players.size === 0) return;

    // If too few connected players remain during game, end it.
    const connected = this.connectedPlayers();
    if (
      this.gameState !== GAME_STATES.LOBBY &&
      this.gameState !== GAME_STATES.GAME_END &&
      connected.length < MIN_PLAYERS
    ) {
      logger.warn('GAME', 'Too few players — ending game', { roomCode: this.roomCode });
      this._endGame();
      return;
    }

    // Only end the drawer's turn after their reconnect grace period has expired.
    if (
      this.currentRound &&
      this.currentRound.drawerId === socketId &&
      (this.gameState === GAME_STATES.DRAWING || this.gameState === GAME_STATES.CHOOSING_WORD)
    ) {
      logger.warn('ROUND', 'Drawer did not reconnect — ending round', { socketId });
      this._endRound('drawer_disconnected');
      return;
    }

    if (
      this.currentRound &&
      this.gameState === GAME_STATES.DRAWING &&
      this.currentRound.allGuessed()
    ) {
      this._endRound('all_guessed');
    }
  }

  /**
   * Reconnect a returning player by sessionId.
   * @param {string} newSocketId
   * @param {string} sessionId
   * @returns {{ success: boolean, player?: object, sessionId?: string, error?: string }}
   */
  reconnect(newSocketId, sessionId) {
    const oldSocketId = this.sessions.get(sessionId);
    if (!oldSocketId) return { success: false, error: 'Session not found' };

    const player = this.players.get(oldSocketId);
    if (!player) return { success: false, error: 'Player not found' };

    // Rotate the bearer token after use so an old token cannot be replayed.
    const nextSessionId = this._makeSessionId();
    this.sessions.delete(sessionId);
    player.sessionId = nextSessionId;

    // Move player entry to new socket ID.
    player.socketId = newSocketId;
    player.connected = true;
    this.players.delete(oldSocketId);
    this.players.set(newSocketId, player);
    this.sessions.set(nextSessionId, newSocketId);

    // If this was the host
    if (this.hostSocketId === oldSocketId) {
      this.hostSocketId = newSocketId;
    }

    // Update drawer queue entry
    const qi = this.drawerQueue.indexOf(oldSocketId);
    if (qi !== -1) this.drawerQueue[qi] = newSocketId;

    // Update current round's drawerId if applicable
    if (this.currentRound && this.currentRound.drawerId === oldSocketId) {
      this.currentRound.drawerId = newSocketId;
    }

    // Update all round references so reconnecting cannot guess twice or lose points.
    if (this.currentRound) {
      const pi = this.currentRound.playerIds.indexOf(oldSocketId);
      if (pi !== -1) this.currentRound.playerIds[pi] = newSocketId;

      if (this.currentRound.guessedPlayers.delete(oldSocketId)) {
        this.currentRound.guessedPlayers.add(newSocketId);
      }

      if (this.currentRound.roundScores.has(oldSocketId)) {
        const score = this.currentRound.roundScores.get(oldSocketId);
        this.currentRound.roundScores.delete(oldSocketId);
        this.currentRound.roundScores.set(newSocketId, score);
      }

      for (const guessEntry of this.currentRound.guessLog) {
        if (guessEntry.playerId === oldSocketId) guessEntry.playerId = newSocketId;
      }
    }

    logger.info('PLAYER_RECONNECTED', `${player.nickname} reconnected to ${this.roomCode}`, {
      newSocketId,
    });

    return { success: true, player, sessionId: nextSessionId };
  }

  _migrateHost() {
    const candidates = [...this.players.values()].filter(
      (p) => p.socketId !== this.hostSocketId
    );
    // Prefer an online host, but retain a valid host identity if everyone else
    // is temporarily disconnected so that their reconnect can restore authority.
    const nextHost = candidates.find((p) => p.connected) || candidates[0];
    if (nextHost) {
      this.hostSocketId = nextHost.socketId;
      logger.info('HOST_CHANGED', `Host migrated to ${nextHost.nickname}`, {
        roomCode: this.roomCode,
      });
      this._emit('host_changed', { hostSocketId: nextHost.socketId, nickname: nextHost.nickname });
    }
  }

  // ─────────────────────────────────────────────
  // Settings update (host only — validated in handler)
  // ─────────────────────────────────────────────

  updateSettings(settings) {
    if (this.gameState !== GAME_STATES.LOBBY) return false;
    const validated = validateSettings(settings, this.settings);
    if (!validated.success || validated.settings.maxPlayers < this.players.size) return false;
    this.settings = validated.settings;
    return true;
  }

  // ─────────────────────────────────────────────
  // Game lifecycle
  // ─────────────────────────────────────────────

  /**
   * Start the game. Returns error string or null.
   * @param {string} requestingSocketId
   * @returns {string|null}
   */
  startGame(requestingSocketId) {
    if (requestingSocketId !== this.hostSocketId) return 'Only the host can start the game';
    if (this.gameState !== GAME_STATES.LOBBY) return 'Game is not in lobby';
    const connected = this.connectedPlayers();
    if (connected.length < MIN_PLAYERS) return `Need at least ${MIN_PLAYERS} players to start`;

    // Build a uniformly shuffled drawer order using cryptographic randomness.
    this.drawerQueue = connected.map((player) => player.socketId);
    for (let i = this.drawerQueue.length - 1; i > 0; i -= 1) {
      const j = crypto.randomInt(i + 1);
      [this.drawerQueue[i], this.drawerQueue[j]] = [this.drawerQueue[j], this.drawerQueue[i]];
    }
    this.drawerQueueIndex = 0;
    this.currentRoundIndex = 0;
    this.usedWords = new Set();

    logger.info('GAME_STARTED', `Game started in room ${this.roomCode}`, {
      players: connected.length,
      rounds: this.settings.rounds,
    });

    this._emit('game_started', {
      players: this.getPublicPlayers(),
      settings: this.settings,
    });

    this._startNextTurn();
    return null;
  }

  _startNextTurn() {
    // Check if we've exhausted all rounds
    const totalTurns = this.settings.rounds * this.drawerQueue.length;
    const turnNumber = this.currentRoundIndex * this.drawerQueue.length + this.drawerQueueIndex;

    if (turnNumber >= totalTurns) {
      this._endGame();
      return;
    }

    // Capture the round number before advancing the queue indexes.
    const roundDisplayIndex = this.currentRoundIndex + 1;
    const drawerId = this.drawerQueue[this.drawerQueueIndex % this.drawerQueue.length];

    // Advance indices for the next turn.
    this.drawerQueueIndex++;
    if (this.drawerQueueIndex >= this.drawerQueue.length) {
      this.drawerQueueIndex = 0;
      this.currentRoundIndex++;
    }

    // Skip disconnected drawer.
    const drawer = this.players.get(drawerId);
    if (!drawer || !drawer.connected) {
      this._startNextTurn();
      return;
    }

    this._startTurn(drawerId, roundDisplayIndex);
  }

  _startTurn(drawerId, roundDisplayIndex = this.currentRoundIndex + 1) {
    const playerIds = this.connectedPlayers().map((player) => player.socketId);

    this.currentRound = new GameRound({
      drawerId,
      playerIds,
      drawTimeMs: this.settings.drawTimeSeconds * 1000,
      difficulty: this.settings.difficulty,
      customWords: this.settings.customWords,
      // Exclude every word already shown as a choice in this game session,
      // not just words that were selected by a drawer.
      excludeWords: [...this.usedWords],
      roundIndex: roundDisplayIndex,
      totalRounds: this.settings.rounds,
    });

    // Reserve all three displayed choices immediately. This prevents a word
    // that was offered but not selected from appearing again later in the game.
    for (const choice of this.currentRound.wordChoices) {
      this.usedWords.add(choice.trim().toLocaleLowerCase());
    }

    this.gameState = GAME_STATES.CHOOSING_WORD;

    const drawer = this.players.get(drawerId);
    logger.info('ROUND_STARTED', `Round ${roundDisplayIndex} — Drawer: ${drawer?.nickname}`, {
      roomCode: this.roomCode,
    });

    // Start the choose timer before broadcasting its server-authoritative deadline.
    this.currentRound.startChoosing((autoWord) => {
      // Auto-selected word — start drawing
      this._onWordSelected(autoWord);
    });

    // Notify everyone of the new drawer and word-selection countdown.
    this._emit('drawer_selected', {
      drawerId,
      drawerNickname: drawer?.nickname,
      roundIndex: roundDisplayIndex,
      totalRounds: this.settings.rounds,
      chooseStartTime: this.currentRound.chooseStartTime,
      chooseEndTime: this.currentRound.chooseEndTime,
    });

    // Send word choices ONLY to drawer
    this._emitTo(drawerId, 'word_choices', {
      choices: this.currentRound.wordChoices,
    });

    // Tell everyone else to wait
    this._emitExcept(drawerId, 'waiting_for_word', {
      drawerNickname: drawer?.nickname,
    });
  }

  selectWord(socketId, word) {
    if (!this.currentRound) return 'No active round';
    if (socketId !== this.currentRound.drawerId) return 'You are not the drawer';
    if (this.gameState !== GAME_STATES.CHOOSING_WORD) return 'Not in word-selection phase';

    const accepted = this.currentRound.selectWord(word);
    if (!accepted) return 'Invalid word choice';

    this._onWordSelected(word);
    return null;
  }

  _onWordSelected(word) {
    this.gameState = GAME_STATES.DRAWING;

    if (this.usedWords && word) {
      this.usedWords.add(word.toLowerCase());
    }

    const round = this.currentRound;

    // Tell non-drawers the masked word and timer info
    this._emitExcept(round.drawerId, 'round_started', {
      maskedWord: round.maskedWord,
      roundStartTime: round.roundStartTime,
      roundEndTime: round.roundEndTime,
      roundIndex: round.roundIndex,
      totalRounds: round.totalRounds,
      drawerId: round.drawerId,
    });

    // Tell drawer the actual word and start info
    this._emitTo(round.drawerId, 'round_started', {
      currentWord: word,
      maskedWord: round.maskedWord,
      roundStartTime: round.roundStartTime,
      roundEndTime: round.roundEndTime,
      roundIndex: round.roundIndex,
      totalRounds: round.totalRounds,
      drawerId: round.drawerId,
    });

    // Start the server-side draw timer
    round.startDrawTimer(
      () => this._endRound('time_up'),
      (hint) => {
        this._emit('hint_revealed', { hint });
      }
    );
  }

  processGuess(socketId, guess) {
    if (!this.currentRound) return { correct: false, alreadyGuessed: false, points: 0 };
    if (this.gameState !== GAME_STATES.DRAWING) return { correct: false, alreadyGuessed: false, points: 0 };

    const result = this.currentRound.processGuess(socketId, guess);

    if (result.correct) {
      const player = this.players.get(socketId);
      player.score += result.points;

      // Emit to the guesser: private confirmation
      this._emitTo(socketId, 'your_guess_correct', {
        points: result.points,
        word: this.currentRound.currentWord,
      });

      // Emit to everyone else: masked notification
      this._emitExcept(socketId, 'player_guessed', {
        playerId: socketId,
        nickname: player?.nickname,
        points: result.points,
      });

      // Also emit to guesser the public event
      this._emitTo(socketId, 'player_guessed', {
        playerId: socketId,
        nickname: player?.nickname,
        points: result.points,
      });

      // Broadcast updated scores
      this._emit('score_updated', { players: this.getPublicPlayers() });

      // End round if everyone guessed
      if (this.currentRound.allGuessed()) {
        this._endRound('all_guessed');
      }
    }

    return result;
  }

  // ─────────────────────────────────────────────
  // Draw event relay
  // ─────────────────────────────────────────────

  relayDrawEvent(socketId, event) {
    if (!this.currentRound) return false;
    if (this.gameState !== GAME_STATES.DRAWING) return false;
    if (socketId !== this.currentRound.drawerId) return false;

    if (!this.currentRound.addDrawOp(event)) return false;
    this._emitExcept(socketId, 'draw_event', event);
    return true;
  }

  clearCanvas(socketId) {
    if (!this.currentRound || this.gameState !== GAME_STATES.DRAWING) return false;
    if (socketId !== this.currentRound.drawerId) return false;
    this.currentRound.clearDrawHistory();
    this._emit('canvas_cleared', {});
    return true;
  }

  // ─────────────────────────────────────────────
  // Round end
  // ─────────────────────────────────────────────

  _endRound(reason) {
    if (this.gameState === GAME_STATES.ROUND_END || this.gameState === GAME_STATES.GAME_END) return;
    if (!this.currentRound) return;

    this.gameState = GAME_STATES.ROUND_END;

    const roundScores = this.currentRound.finalize();

    // Apply drawer bonus to server scores
    roundScores.forEach((delta, playerId) => {
      const p = this.players.get(playerId);
      if (p) {
        // Guesser scores already applied on correct guess; only apply drawer bonus here
        if (playerId === this.currentRound.drawerId) {
          p.score += delta;
        }
      }
    });

    const word = this.currentRound.currentWord;

    logger.info('ROUND_ENDED', `Round ended: ${reason}`, {
      roomCode: this.roomCode,
      word: process.env.NODE_ENV !== 'production' ? word : '[redacted]',
    });

    const roundScoresObj = {};
    roundScores.forEach((v, k) => (roundScoresObj[k] = v));

    this._emit('round_ended', {
      word,
      reason,
      roundScores: roundScoresObj,
      players: this.getPublicPlayers(),
    });

    // Wait, then start next turn
    clearTimeout(this._transitionTimer);
    this._transitionTimer = setTimeout(() => {
      if (this.gameState !== GAME_STATES.ROUND_END) return;
      this._startNextTurn();
    }, ROUND_END_DELAY_MS);
  }

  _endGame() {
    this.gameState = GAME_STATES.GAME_END;
    if (this.currentRound) this.currentRound.cleanup();
    clearTimeout(this._transitionTimer);

    const sorted = this.getPublicPlayers().sort((a, b) => b.score - a.score);

    logger.info('GAME_ENDED', `Game over in room ${this.roomCode}`, {
      winner: sorted[0]?.nickname,
    });

    this._emit('game_ended', { players: sorted });
  }

  /**
   * Reset the room back to LOBBY state for a new game.
   * Keeps all current players but resets scores, queues and game data.
   * Optionally merges new settings provided by the host.
   * @param {string} requestingSocketId
   * @param {object} [newSettings]
   * @returns {string|null} error message, or null on success
   */
  restartGame(requestingSocketId, newSettings = {}) {
    if (requestingSocketId !== this.hostSocketId) return 'Only the host can restart the game';
    if (this.gameState !== GAME_STATES.GAME_END) return 'Game has not ended yet';

    // Validate settings before changing any game state.
    const validatedSettings = validateSettings(newSettings, this.settings);
    if (!validatedSettings.success) return validatedSettings.error;
    if (validatedSettings.settings.maxPlayers < this.players.size) {
      return 'Max players cannot be lower than the current number of players';
    }
    this.settings = validatedSettings.settings;

    // Reset scores for all players
    for (const player of this.players.values()) {
      player.score = 0;
    }

    // Reset game state
    this.gameState = GAME_STATES.LOBBY;
    this.currentRound = null;
    this.currentRoundIndex = 0;
    this.drawerQueue = [];
    this.drawerQueueIndex = 0;
    this.usedWords = new Set();
    clearTimeout(this._transitionTimer);

    logger.info('GAME_RESTARTED', `Room ${this.roomCode} reset to lobby`);

    this._emit('game_restarted', {
      room: this.getPublicState(),
    });

    return null;
  }

  // ─────────────────────────────────────────────
  // Helpers
  // ─────────────────────────────────────────────

  connectedPlayers() {
    return [...this.players.values()].filter((p) => p.connected);
  }

  getPublicPlayers() {
    return [...this.players.values()].map((p) => ({
      socketId: p.socketId,
      nickname: p.nickname,
      characterId: p.characterId || 'sunny',
      score: p.score,
      connected: p.connected,
    }));
  }

  getPublicState() {
    return {
      roomCode: this.roomCode,
      hostSocketId: this.hostSocketId,
      settings: this.settings,
      players: this.getPublicPlayers(),
      gameState: this.gameState,
      currentRound: this.currentRound ? this.currentRound.getPublicState() : null,
    };
  }

  isEmpty() {
    // Disconnected players still own a session during the reconnect grace period.
    return this.players.size === 0;
  }

  cleanup() {
    if (this.currentRound) this.currentRound.cleanup();
    clearTimeout(this._transitionTimer);
  }

  // ─────────────────────────────────────────────
  // Emission helpers (require io to be set)
  // ─────────────────────────────────────────────

  _emit(event, data) {
    if (this.io) {
      this.io.to(this.roomCode).emit(event, data);
    }
  }

  _emitTo(socketId, event, data) {
    if (this.io) {
      this.io.to(socketId).emit(event, data);
    }
  }

  _emitExcept(excludeSocketId, event, data) {
    if (this.io) {
      this.io.to(this.roomCode).except(excludeSocketId).emit(event, data);
    }
  }
}

module.exports = { GameRoom, GAME_STATES, DEFAULT_SETTINGS, MIN_PLAYERS };
