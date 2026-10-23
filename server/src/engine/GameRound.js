/**
 * GameRound — Manages a single drawing turn within a game.
 *
 * State machine:
 *   CHOOSING_WORD → DRAWING → ROUND_END
 *
 * The server is the ONLY authority on:
 *   - Current word
 *   - Timer
 *   - Correct guesses
 *   - Score changes
 *   - Round end
 */

const { pickWords, maskWord, hintWord } = require('./WordBank');
const { calculateGuesserScore, calculateDrawerBonus } = require('../scoring/Scorer');
const logger = require('../utils/logger');

const ROUND_STATES = {
  CHOOSING_WORD: 'CHOOSING_WORD',
  DRAWING: 'DRAWING',
  ROUND_END: 'ROUND_END',
};

const WORD_CHOICE_COUNT = 3;
const WORD_CHOOSE_TIMEOUT_MS = 15_000; // 15 seconds to pick a word
const HINT_REVEAL_FRACTION = 0.4; // after 40% of time has passed
const MAX_DRAW_OPS = 15_000;
const MAX_GUESS_LOG = 500;
const MAX_CLOSE_MISMATCHES = 2;

/** Levenshtein edit distance: insertions, deletions, or substitutions. */
function editDistance(a, b) {
  const previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    for (let j = 0; j <= b.length; j += 1) previous[j] = current[j];
  }
  return previous[b.length];
}


class GameRound {
  /**
   * @param {object} params
   * @param {string} params.drawerId
   * @param {string[]} params.playerIds - All player IDs in the room
   * @param {number} params.drawTimeMs
   * @param {'easy'|'medium'|'hard'|'all'} params.difficulty
   * @param {string[]} params.customWords
   * @param {number} params.roundIndex
   * @param {number} params.totalRounds
   */
  constructor({ drawerId, playerIds, drawTimeMs, difficulty, customWords, excludeWords, roundIndex, totalRounds }) {
    this.drawerId = drawerId;
    this.playerIds = [...playerIds];
    this.drawTimeMs = drawTimeMs;
    this.difficulty = difficulty;
    this.customWords = customWords || [];
    this.excludeWords = excludeWords || [];
    this.roundIndex = roundIndex;
    this.totalRounds = totalRounds;

    this.state = ROUND_STATES.CHOOSING_WORD;

    /** @type {string[]} Word choices sent only to drawer */
    this.wordChoices = pickWords(WORD_CHOICE_COUNT, difficulty, this.customWords, this.excludeWords);

    /** @type {string|null} The chosen word — never sent to non-drawers */
    this.currentWord = null;

    /** @type {string|null} Masked version shown to guessers */
    this.maskedWord = null;

    /** @type {number|null} When drawing started (epoch ms) */
    this.roundStartTime = null;

    /** @type {number|null} When drawing should end (epoch ms) */
    this.roundEndTime = null;

    /** @type {number|null} Word-selection phase timestamps (epoch ms). */
    this.chooseStartTime = null;
    this.chooseEndTime = null;

    /**
     * Set of playerIds who have already guessed correctly.
     * @type {Set<string>}
     */
    this.guessedPlayers = new Set();

    /**
     * Score delta for this round, keyed by playerId.
     * @type {Map<string, number>}
     */
    this.roundScores = new Map();

    /**
     * Ordered list of guess events for replay/audit.
     * @type {Array<{playerId: string, guess: string, correct: boolean, timestamp: number}>}
     */
    this.guessLog = [];

    /**
     * Canvas drawing operations for late-join sync.
     * @type {Array<object>}
     */
    this.drawingHistory = [];

    /** Internal timers — cleared on cleanup */
    this._drawTimer = null;
    this._chooseTimer = null;
    this._hintTimer = null;

    /** Callback set by GameRoom when round ends */
    this.onRoundEnd = null;

    /** Whether hint has been revealed */
    this._hintRevealed = false;
    /** Current public hint, retained so reconnecting players can restore it. */
    this.hint = null;
  }

  // ─────────────────────────────────────────────
  // Word selection phase
  // ─────────────────────────────────────────────

  /**
   * Start the word-choosing phase. If drawer doesn't choose in time, auto-pick.
   * @param {Function} onTimeout - Called when drawer fails to choose in time
   */
  startChoosing(onTimeout) {
    this.state = ROUND_STATES.CHOOSING_WORD;
    this.chooseStartTime = Date.now();
    this.chooseEndTime = this.chooseStartTime + WORD_CHOOSE_TIMEOUT_MS;
    this._chooseTimer = setTimeout(() => {
      if (this.state === ROUND_STATES.CHOOSING_WORD) {
        logger.warn('ROUND', 'Drawer timed out choosing word — auto-selecting', {
          drawerId: this.drawerId,
        });
        // Auto-pick the first word
        this.selectWord(this.wordChoices[0]);
        if (onTimeout) onTimeout(this.wordChoices[0]);
      }
    }, Math.max(0, this.chooseEndTime - Date.now()));
  }

  /**
   * Drawer selects a word. Validates it's in the choices list.
   * @param {string} word
   * @returns {boolean} true if accepted
   */
  selectWord(word) {
    if (this.state !== ROUND_STATES.CHOOSING_WORD) return false;
    if (!this.wordChoices.includes(word)) return false;

    clearTimeout(this._chooseTimer);
    this.currentWord = word;
    this.maskedWord = maskWord(word);
    this.state = ROUND_STATES.DRAWING;

    this.roundStartTime = Date.now();
    this.roundEndTime = this.roundStartTime + this.drawTimeMs;

    logger.info('WORD_SELECTED', 'Word selected', { drawerId: this.drawerId });

    return true;
  }

  // ─────────────────────────────────────────────
  // Drawing phase
  // ─────────────────────────────────────────────

  /**
   * Kick off the server-side draw timer and optional hint timer.
   * @param {Function} onExpire - Called when time runs out
   * @param {Function} onHint - Called when hint should be revealed
   */
  startDrawTimer(onExpire, onHint) {
    if (this.state !== ROUND_STATES.DRAWING) return;

    // Clear any stale timer
    clearTimeout(this._drawTimer);
    clearTimeout(this._hintTimer);

    const remaining = this.roundEndTime - Date.now();
    if (remaining <= 0) {
      this._expireRound(onExpire);
      return;
    }

    // Hint fires after HINT_REVEAL_FRACTION of time has passed
    const hintDelay = this.drawTimeMs * HINT_REVEAL_FRACTION;
    this._hintTimer = setTimeout(() => {
      if (this.state === ROUND_STATES.DRAWING && !this._hintRevealed) {
        this._hintRevealed = true;
        this.hint = hintWord(this.currentWord, 0.35);
        if (onHint) onHint(this.hint);
      }
    }, hintDelay);

    this._drawTimer = setTimeout(() => {
      this._expireRound(onExpire);
    }, remaining);
  }

  _expireRound(onExpire) {
    if (this.state === ROUND_STATES.ROUND_END) return;
    this.state = ROUND_STATES.ROUND_END;
    clearTimeout(this._hintTimer);
    logger.info('ROUND', 'Round timer expired', { drawerId: this.drawerId });
    if (onExpire) onExpire();
  }

  // ─────────────────────────────────────────────
  // Guess handling
  // ─────────────────────────────────────────────

  /**
   * Process a guess from a player.
   * @param {string} playerId
   * @param {string} guess
   * @returns {{ correct: boolean, alreadyGuessed: boolean, points: number }}
   */
  processGuess(playerId, guess) {
    if (this.state !== ROUND_STATES.DRAWING || typeof guess !== 'string') {
      return { correct: false, alreadyGuessed: false, points: 0 };
    }

    // Only players present when this turn began (minus anyone removed later)
    // are eligible to guess and score in this round.
    if (!this.playerIds.includes(playerId)) {
      return { correct: false, alreadyGuessed: false, points: 0 };
    }

    if (playerId === this.drawerId) {
      return { correct: false, alreadyGuessed: false, points: 0 };
    }

    if (this.guessedPlayers.has(playerId)) {
      return { correct: false, alreadyGuessed: true, points: 0 };
    }

    const normalizedGuess = guess.trim().toLowerCase();
    const normalizedWord = this.currentWord.trim().toLowerCase();
    const correct = normalizedGuess === normalizedWord;
    // Show a gentle close hint for guesses within two character edits.
    // Avoid tiny words where the threshold would create too many false positives.
    const close = !correct && normalizedGuess.length >= 3 && normalizedWord.length >= 3
      && editDistance(normalizedGuess, normalizedWord) <= MAX_CLOSE_MISMATCHES;

    if (this.guessLog.length < MAX_GUESS_LOG) {
      this.guessLog.push({ playerId, guess, correct, timestamp: Date.now() });
    }

    if (correct) {
      this.guessedPlayers.add(playerId);

      const timeRemaining = Math.max(0, this.roundEndTime - Date.now());
      const nonDrawerCount = this.playerIds.filter((id) => id !== this.drawerId).length;
      const guessOrder = this.guessedPlayers.size;

      const points = calculateGuesserScore(
        timeRemaining,
        this.drawTimeMs,
        guessOrder,
        nonDrawerCount
      );

      this.roundScores.set(playerId, (this.roundScores.get(playerId) || 0) + points);
      logger.info('PLAYER_GUESSED', 'Correct guess', { playerId, points });

      return { correct: true, alreadyGuessed: false, points };
    }

    return { correct: false, close, alreadyGuessed: false, points: 0 };
  }

  /**
   * Returns true if all non-drawer players have guessed.
   */
  allGuessed() {
    const nonDrawers = this.playerIds.filter((id) => id !== this.drawerId);
    return nonDrawers.length > 0 && nonDrawers.every((id) => this.guessedPlayers.has(id));
  }

  // ─────────────────────────────────────────────
  // Drawing history (for reconnect sync)
  // ─────────────────────────────────────────────

  /**
   * Record a drawing operation.
   * @param {object} op
   */
  addDrawOp(op) {
    if (this.drawingHistory.length >= MAX_DRAW_OPS) return false;
    this.drawingHistory.push(op);
    return true;
  }

  undoLastStroke() {
    // Stroke boundaries are represented by draw_start events. Remove the
    // most recent stroke, including its start, moves and end marker.
    for (let i = this.drawingHistory.length - 1; i >= 0; i -= 1) {
      if (this.drawingHistory[i]?.type === 'draw_start') {
        this.drawingHistory = this.drawingHistory.slice(0, i);
        return true;
      }
    }
    return false;
  }

  clearDrawHistory() {
    this.drawingHistory = [];
  }

  // ─────────────────────────────────────────────
  // Round end
  // ─────────────────────────────────────────────

  /**
   * Finalize the round. Applies drawer bonus.
   * @returns {Map<string, number>} Final score deltas for this round
   */
  finalize() {
    this.state = ROUND_STATES.ROUND_END;
    clearTimeout(this._drawTimer);
    clearTimeout(this._chooseTimer);
    clearTimeout(this._hintTimer);

    // Award drawer bonus
    const drawerBonus = calculateDrawerBonus(this.guessedPlayers.size);
    if (drawerBonus > 0) {
      this.roundScores.set(this.drawerId, (this.roundScores.get(this.drawerId) || 0) + drawerBonus);
    }

    logger.info('ROUND_ENDED', 'Round finalized', {
      drawerId: this.drawerId,
      guessedCount: this.guessedPlayers.size,
      drawerBonus,
    });

    return this.roundScores;
  }

  /**
   * Safe cleanup of all timers.
   */
  cleanup() {
    clearTimeout(this._drawTimer);
    clearTimeout(this._chooseTimer);
    clearTimeout(this._hintTimer);
  }

  // ─────────────────────────────────────────────
  // Public state snapshots (safe to send to clients)
  // ─────────────────────────────────────────────

  /**
   * Safe state for non-drawer clients (never includes currentWord).
   */
  getPublicState() {
    return {
      state: this.state,
      drawerId: this.drawerId,
      maskedWord: this.maskedWord,
      hint: this.hint,
      roundStartTime: this.roundStartTime ?? this.chooseStartTime,
      roundEndTime: this.roundEndTime ?? this.chooseEndTime,
      roundIndex: this.roundIndex,
      totalRounds: this.totalRounds,
      guessedPlayers: [...this.guessedPlayers],
    };
  }

  /**
   * State for the drawer (includes word choices during CHOOSING_WORD).
   */
  getDrawerState() {
    return {
      ...this.getPublicState(),
      currentWord: this.currentWord,
      wordChoices: this.state === ROUND_STATES.CHOOSING_WORD ? this.wordChoices : undefined,
    };
  }
}

module.exports = { GameRound, ROUND_STATES, WORD_CHOOSE_TIMEOUT_MS };
