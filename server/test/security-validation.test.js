const test = require('node:test');
const assert = require('node:assert/strict');

const { GameRoom } = require('../src/engine/GameRoom');
const { validateSettings, isValidRoomCode, isValidNickname } = require('../src/utils/validation');
const { allowEvent } = require('../src/utils/rateLimit');
const { generateRoomCode } = require('../src/utils/roomCode');

test('session IDs are cryptographically random and never included in public player snapshots', () => {
  const room = new GameRoom('AB7KQ2M', 'socket-host', 'Host', {});
  const originalSessionId = room.players.get('socket-host').sessionId;

  assert.match(originalSessionId, /^[a-f0-9]{64}$/);
  assert.equal(Object.hasOwn(room.getPublicPlayers()[0], 'sessionId'), false);
  assert.equal(Object.hasOwn(room.getPublicState().players[0], 'sessionId'), false);

  const result = room.reconnect('socket-new', originalSessionId);
  assert.equal(result.success, true);
  assert.notEqual(result.sessionId, originalSessionId);
  assert.equal(room.sessions.has(originalSessionId), false);
  assert.equal(room.sessions.get(result.sessionId), 'socket-new');
  assert.equal(Object.hasOwn(room.getPublicPlayers()[0], 'sessionId'), false);
  room.cleanup();
});

test('disconnected players keep their room during the reconnect grace period', () => {
  const room = new GameRoom('AB7KQ2M', 'socket-host', 'Host', {});
  room.disconnect('socket-host');
  assert.equal(room.isEmpty(), false);
  room.removePlayer('socket-host');
  assert.equal(room.isEmpty(), true);
  room.cleanup();
});

test('reconnect preserves a correct guess and its score', () => {
  const room = new GameRoom('AB7KQ2M', 'socket-host', 'Host', {});
  const oldSessionId = room.players.get('socket-host').sessionId;
  room.currentRound = {
    drawerId: 'socket-drawer',
    playerIds: ['socket-host', 'socket-drawer'],
    guessedPlayers: new Set(['socket-host']),
    roundScores: new Map([['socket-host', 500]]),
    guessLog: [{ playerId: 'socket-host', guess: 'tree', correct: true }],
    cleanup() {},
  };

  const result = room.reconnect('socket-new', oldSessionId);
  assert.equal(result.success, true);
  assert.equal(room.currentRound.guessedPlayers.has('socket-new'), true);
  assert.equal(room.currentRound.guessedPlayers.has('socket-host'), false);
  assert.equal(room.currentRound.roundScores.get('socket-new'), 500);
  assert.equal(room.currentRound.guessLog[0].playerId, 'socket-new');
  room.cleanup();
});

test('room settings validation rejects unsafe values and accepts valid settings', () => {
  assert.equal(validateSettings({ maxPlayers: 99 }).success, false);
  assert.equal(validateSettings({ rounds: 0 }).success, false);
  assert.equal(validateSettings({ difficulty: 'unknown' }).success, false);
  assert.equal(validateSettings({ customWords: ['valid', { injected: true }] }).success, false);

  const result = validateSettings({
    maxPlayers: 8,
    rounds: 3,
    drawTimeSeconds: 60,
    difficulty: 'hard',
    customWords: ['  tree ', 'tree', 'rocket'],
  });
  assert.equal(result.success, true);
  assert.deepEqual(result.settings.customWords, ['tree', 'rocket']);
});

test('generated room codes are seven characters from the unambiguous alphabet', () => {
  const code = generateRoomCode();
  assert.match(code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{7}$/);
});

test('room code and nickname validation reject malformed values', () => {
  assert.equal(isValidRoomCode('AB7KQ2M'), true);
  assert.equal(isValidRoomCode('bad code'), false);
  assert.equal(isValidRoomCode(12345), false);
  assert.equal(isValidNickname('Navas'), true);
  assert.equal(isValidNickname('   '), false);
  assert.equal(isValidNickname('a'.repeat(21)), false);
});

test('rate limiter blocks excess events and emits only one warning per window', () => {
  const emitted = [];
  const socket = { data: {}, emit: (...args) => emitted.push(args) };

  assert.equal(allowEvent(socket, 'test', 2, 60_000), true);
  assert.equal(allowEvent(socket, 'test', 2, 60_000), true);
  assert.equal(allowEvent(socket, 'test', 2, 60_000), false);
  assert.equal(allowEvent(socket, 'test', 2, 60_000), false);
  assert.equal(emitted.length, 1);
  assert.equal(emitted[0][0], 'error');
});
