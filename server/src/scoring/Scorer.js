/**
 * Scorer — Server-authoritative scoring logic.
 *
 * All scoring happens exclusively on the server.
 * Clients never compute or submit scores.
 *
 * Scoring model:
 *   - Base score: 500 points
 *   - Time multiplier: linear from 1.0 (guess at last second) to 2.0 (instant guess)
 *   - Drawer bonus: +100 per successful guesser
 *   - Penalty: none (wrong guesses don't subtract)
 */

const BASE_SCORE = 500;
const MAX_TIME_BONUS_MULTIPLIER = 2.0;
const MIN_TIME_BONUS_MULTIPLIER = 1.0;
const DRAWER_BONUS_PER_GUESSER = 100;

/**
 * Calculate points awarded to a guesser.
 *
 * @param {number} timeRemainingMs - Milliseconds left on the clock when guess was made
 * @param {number} totalTimeMs - Total round duration in milliseconds
 * @param {number} guessOrder - 1-based order (1st guesser, 2nd guesser, etc.)
 * @param {number} totalPlayers - Total number of non-drawer players
 * @returns {number} Points to award (integer)
 */
function calculateGuesserScore(timeRemainingMs, totalTimeMs, guessOrder, totalPlayers) {
  if (totalTimeMs <= 0) return BASE_SCORE;

  // Time fraction remaining (0 = guessed at very end, 1 = guessed instantly)
  const timeFraction = Math.max(0, Math.min(1, timeRemainingMs / totalTimeMs));

  // Interpolate between min and max multipliers
  const multiplier =
    MIN_TIME_BONUS_MULTIPLIER +
    (MAX_TIME_BONUS_MULTIPLIER - MIN_TIME_BONUS_MULTIPLIER) * timeFraction;

  // Small penalty for guessing later (order bonus degrades slowly)
  const orderPenaltyFactor = totalPlayers > 1 ? 1 - ((guessOrder - 1) / totalPlayers) * 0.2 : 1;

  const rawScore = BASE_SCORE * multiplier * orderPenaltyFactor;
  // Round to the nearest 50 points (e.g., 50, 100, 150, 200...)
  return Math.round(rawScore / 50) * 50;
}

/**
 * Calculate bonus awarded to the drawer at round end.
 * @param {number} successfulGuessers - Number of players who guessed correctly
 * @returns {number}
 */
function calculateDrawerBonus(successfulGuessers) {
  return successfulGuessers * DRAWER_BONUS_PER_GUESSER;
}

module.exports = {
  calculateGuesserScore,
  calculateDrawerBonus,
  BASE_SCORE,
  DRAWER_BONUS_PER_GUESSER,
};
