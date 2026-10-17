/**
 * Generates unique, human-readable 7-character room codes.
 * Uses cryptographic randomness and avoids ambiguous chars (0, O, I, 1).
 */

const crypto = require('crypto');
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 7;

/**
 * @returns {string} A random room code like "AB7KQ"
 */
function generateRoomCode() {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CHARS[crypto.randomInt(CHARS.length)];
  }
  return code;
}

/**
 * Generate a room code that doesn't collide with existing codes.
 * @param {Set<string>} existingCodes
 * @returns {string}
 */
function generateUniqueRoomCode(existingCodes) {
  let code;
  let attempts = 0;
  do {
    code = generateRoomCode();
    attempts++;
    if (attempts > 1000) {
      throw new Error('Unable to generate unique room code — too many rooms active');
    }
  } while (existingCodes.has(code));
  return code;
}

module.exports = { generateRoomCode, generateUniqueRoomCode };
