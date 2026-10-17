/**
 * Validation helpers for untrusted Socket.IO payloads.
 */

const DEFAULT_SETTINGS = Object.freeze({
  maxPlayers: 10,
  rounds: 3,
  drawTimeSeconds: 50,
  difficulty: 'medium',
  customWords: [],
});

const DIFFICULTIES = new Set(['easy', 'medium', 'hard', 'all']);

function validateSettings(input, current = DEFAULT_SETTINGS) {
  if (input == null) input = {};
  if (typeof input !== 'object' || Array.isArray(input)) {
    return { success: false, error: 'Settings must be an object' };
  }

  const settings = { ...current };
  const integerFields = {
    maxPlayers: { min: 2, max: 10 },
    rounds: { min: 1, max: 10 },
    drawTimeSeconds: { min: 15, max: 180 },
  };

  for (const [field, bounds] of Object.entries(integerFields)) {
    if (!Object.prototype.hasOwnProperty.call(input, field)) continue;
    const value = input[field];
    if (!Number.isInteger(value) || value < bounds.min || value > bounds.max) {
      return {
        success: false,
        error: `${field} must be an integer between ${bounds.min} and ${bounds.max}`,
      };
    }
    settings[field] = value;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'difficulty')) {
    if (typeof input.difficulty !== 'string' || !DIFFICULTIES.has(input.difficulty)) {
      return { success: false, error: 'difficulty must be easy, medium, hard, or all' };
    }
    settings.difficulty = input.difficulty;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'customWords')) {
    if (!Array.isArray(input.customWords) || input.customWords.length > 100) {
      return { success: false, error: 'customWords must be an array of at most 100 words' };
    }

    const words = [];
    const seen = new Set();
    for (const rawWord of input.customWords) {
      if (typeof rawWord !== 'string') {
        return { success: false, error: 'Each custom word must be text' };
      }
      const word = rawWord.trim();
      if (!word || word.length > 40 || /[\u0000-\u001f\u007f]/.test(word)) {
        return { success: false, error: 'Custom words must be 1–40 printable characters' };
      }
      const key = word.toLocaleLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        words.push(word);
      }
    }
    settings.customWords = words;
  }

  return { success: true, settings };
}

function isValidRoomCode(value) {
  return typeof value === 'string' && /^(?:[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}|[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{7})$/i.test(value.trim());
}

function isValidNickname(value) {
  return typeof value === 'string' &&
    value.trim().length >= 1 &&
    value.trim().length <= 20 &&
    !/[\u0000-\u001f\u007f]/.test(value);
}

module.exports = { validateSettings, isValidRoomCode, isValidNickname, DEFAULT_SETTINGS };
