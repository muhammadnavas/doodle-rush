const test = require('node:test');
const assert = require('node:assert/strict');

const { GameRoom } = require('../src/engine/GameRoom');
const { GameRound } = require('../src/engine/GameRound');
const { pickWords, WORDS } = require('../src/engine/WordBank');
const { validateSettings, isValidRoomCode, isValidNickname } = require('../src/utils/validation');
const { allowEvent } = require('../src/utils/rateLimit');
const { generateRoomCode } = require('../src/utils/roomCode');
const gameManager = require('../src/engine/GameManager');
const { registerRoomHandlers } = require('../src/socket/handlers/roomHandlers');
const { registerChatHandlers } = require('../src/socket/handlers/chatHandlers');



test('drawer can send chat during the round-end intermission', () => {
  const handlers = new Map();
  const socketEmitted = [];
  const roomEmitted = [];
  const io = {
    to(roomCode) {
      return { emit(event, payload) { roomEmitted.push({ roomCode, event, payload }); } };
    },
  };
  const socket = {
    id: 'socket-drawer',
    data: {},
    on(event, handler) { handlers.set(event, handler); },
    emit(event, payload) { socketEmitted.push({ event, payload }); },
  };
  const room = gameManager.createRoom('socket-drawer', 'Drawer', {}, io);
  room.gameState = 'ROUND_END';
  room.currentRound = { drawerId: 'socket-drawer', cleanup() {} };

  registerChatHandlers(socket, io);
  handlers.get('submit_guess')({ roomCode: room.roomCode, message: 'Good round!' });

  assert.ok(roomEmitted.some((entry) =>
    entry.event === 'chat_message' && entry.payload.message === 'Good round!'
  ));
  assert.equal(socketEmitted.some((entry) =>
    entry.event === 'chat_message' && entry.payload.type === 'system'
  ), false);
  gameManager.deleteRoom(room.roomCode);
});

test('a socket cannot create or join multiple rooms', () => {
  const handlers = new Map();
  const emitted = [];
  const socket = {
    id: 'socket-multi-room',
    data: {},
    on(event, handler) { handlers.set(event, handler); },
    emit(event, payload) { emitted.push({ event, payload }); },
    join() {},
    leave() {},
    to() { return { emit() {} }; },
  };
  const io = {
    to() {
      return {
        emit() {},
        except() { return this; },
      };
    },
  };

  registerRoomHandlers(socket, io);
  handlers.get('create_room')({ nickname: 'Host' });
  const created = emitted.find((entry) => entry.event === 'room_created');
  assert.ok(created);
  const roomCode = created.payload.roomCode;
  const roomCount = gameManager.rooms.size;

  handlers.get('create_room')({ nickname: 'Second Room' });
  assert.equal(gameManager.rooms.size, roomCount);
  assert.ok(emitted.some((entry) =>
    entry.event === 'error' && entry.payload.message.includes('already in a room')
  ));

  const secondRoom = gameManager.createRoom('other-host', 'Other Host', {}, io);
  handlers.get('join_room')({ roomCode: secondRoom.roomCode, nickname: 'Guest' });
  assert.equal(secondRoom.players.has(socket.id), false);
  assert.ok(emitted.some((entry) =>
    entry.event === 'error' && entry.payload.message.includes('already in a room')
  ));

  const otherSessionId = secondRoom.players.get('other-host').sessionId;
  handlers.get('reconnect_player')({
    roomCode: secondRoom.roomCode,
    sessionId: otherSessionId,
  });
  assert.equal(secondRoom.players.has(socket.id), false);

  gameManager.deleteRoom(roomCode);
  gameManager.deleteRoom(secondRoom.roomCode);
});


test('reconnecting with a rotated session evicts the previous live socket', () => {
  const handlers = new Map();
  const emitted = [];
  const broadcasts = [];
  let disconnected = false;
  const previousSocket = {
    connected: true,
    disconnect(force) {
      assert.equal(force, true);
      disconnected = true;
      this.connected = false;
    },
  };
  const sockets = new Map([['old-socket', previousSocket]]);
  const io = {
    sockets: { sockets },
    to() {
      return {
        emit() {},
        except() { return this; },
      };
    },
  };
  const socket = {
    id: 'new-socket',
    data: {},
    on(event, handler) { handlers.set(event, handler); },
    emit(event, payload) { emitted.push({ event, payload }); },
    join() {},
    to() { return { emit(event, payload) { broadcasts.push({ event, payload }); } }; },
  };

  const room = gameManager.createRoom('old-socket', 'Host', {}, io);
  const oldSessionId = room.players.get('old-socket').sessionId;
  room.currentRound = new GameRound({
    drawerId: 'other-drawer',
    playerIds: ['old-socket', 'other-drawer'],
    drawTimeMs: 50_000,
    difficulty: 'easy',
    customWords: [],
    excludeWords: [],
    roundIndex: 1,
    totalRounds: 1,
  });
  room.currentRound.guessedPlayers.add('old-socket');
  room.gameState = 'DRAWING';
  registerRoomHandlers(socket, io);
  handlers.get('reconnect_player')({ roomCode: room.roomCode, sessionId: oldSessionId });

  assert.equal(disconnected, true);
  assert.equal(room.players.has('old-socket'), false);
  assert.equal(room.players.has('new-socket'), true);
  assert.ok(emitted.some((entry) => entry.event === 'reconnected'));
  const rejoinedBroadcast = broadcasts.find((entry) => entry.event === 'player_joined');
  assert.ok(rejoinedBroadcast);
  assert.deepEqual(rejoinedBroadcast.payload.guessedPlayers, ['new-socket']);
  gameManager.deleteRoom(room.roomCode);
});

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

test('host leaving voluntarily migrates authority to a remaining player', () => {
  const room = new GameRoom('AB7KQ2M', 'socket-host', 'Host', {});
  room.join('socket-guest', 'Guest');
  room.join('socket-guest-2', 'Guest Two');
  room.io = {
    to() {
      return {
        emit() {},
        except() { return this; },
      };
    },
  };

  room.removePlayer('socket-host');
  assert.equal(room.hostSocketId, 'socket-guest');
  assert.equal(room.startGame('socket-guest'), null);
  room.cleanup();
});


test('a connected joiner becomes host when the previous host is disconnected', () => {
  const room = new GameRoom('AB7KQ2M', 'socket-host', 'Host', {});
  room.disconnect('socket-host');

  const result = room.join('socket-guest', 'Guest');
  assert.equal(result.success, true);
  assert.equal(room.hostSocketId, 'socket-guest');
  room.cleanup();
});

test('host disconnect with all other players temporarily offline preserves a reconnectable host', () => {
  const room = new GameRoom('AB7KQ2M', 'socket-host', 'Host', {});
  room.join('socket-guest', 'Guest');
  room.disconnect('socket-host');
  room.disconnect('socket-guest');
  assert.ok(['socket-host', 'socket-guest'].includes(room.hostSocketId));

  const currentHost = room.hostSocketId;
  const sessionId = room.players.get(currentHost).sessionId;
  const result = room.reconnect('socket-restored', sessionId);
  assert.equal(result.success, true);
  assert.equal(room.hostSocketId, 'socket-restored');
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


test('word choices are unique when custom words overlap the built-in bank', () => {
  const words = pickWords(WORDS.easy.length + 1, 'easy', ['cat'], []);
  const normalized = words.map((word) => word.toLocaleLowerCase());
  assert.equal(new Set(normalized).size, words.length);
  assert.equal(words.some((word) => word.toLocaleLowerCase() === 'cat'), true);
});

test('generated room codes are seven characters from the unambiguous alphabet', () => {
  const code = generateRoomCode();
  assert.match(code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{7}$/);
});

test('room code and nickname validation reject malformed values', () => {
  assert.equal(isValidRoomCode('AB7KQ2M'), true);
  assert.equal(isValidRoomCode('bad code'), false);
  assert.equal(isValidRoomCode('AB0KQ2M'), false);
  assert.equal(isValidRoomCode(12345), false);
  assert.equal(isValidNickname('Navas'), true);
  assert.equal(isValidNickname('   '), false);
  assert.equal(isValidNickname('a'.repeat(21)), false);
});

test('new players cannot join after turn order has been fixed', () => {
  const room = new GameRoom('AB7KQ2M', 'socket-host', 'Host', {});
  room.gameState = 'DRAWING';
  const result = room.join('socket-late', 'Late');
  assert.equal(result.success, false);
  assert.equal(room.players.size, 1);
  room.cleanup();
});

test('every drawer in the same cycle receives the same round number', () => {
  const room = new GameRoom('AB7KQ2M', 'socket-host', 'Host', {});
  room.join('socket-guest', 'Guest');
  room.io = {
    to() {
      return {
        emit() {},
        except() { return this; },
      };
    },
  };

  assert.equal(room.startGame('socket-host'), null);
  assert.equal(room.currentRound.roundIndex, 1);
  room.currentRound.cleanup();
  room._startNextTurn();
  assert.equal(room.currentRound.roundIndex, 1);
  room.cleanup();
});





test('public round snapshots never expose the secret word', () => {
  const round = new GameRound({
    drawerId: 'drawer',
    playerIds: ['drawer', 'guesser'],
    drawTimeMs: 50_000,
    difficulty: 'easy',
    customWords: [],
    excludeWords: [],
    roundIndex: 1,
    totalRounds: 1,
  });
  const word = round.wordChoices[0];
  assert.equal(round.selectWord(word), true);
  assert.equal(Object.hasOwn(round.getPublicState(), 'currentWord'), false);
  assert.equal(round.getDrawerState().currentWord, word);
  round.cleanup();
});

test('revealed hint is retained in public state for reconnects', async () => {
  const round = new GameRound({
    drawerId: 'drawer',
    playerIds: ['drawer', 'guesser'],
    drawTimeMs: 1_000,
    difficulty: 'easy',
    customWords: [],
    excludeWords: [],
    roundIndex: 1,
    totalRounds: 1,
  });
  assert.equal(round.selectWord(round.wordChoices[0]), true);
  round.startDrawTimer(() => {}, () => {});
  await new Promise((resolve) => setTimeout(resolve, 450));

  assert.equal(typeof round.hint, 'string');
  assert.equal(round.getPublicState().hint, round.hint);
  round.cleanup();
});

test('word-selection phase exposes a server-authoritative countdown', () => {
  const round = new GameRound({
    drawerId: 'drawer',
    playerIds: ['drawer', 'guesser'],
    drawTimeMs: 50_000,
    difficulty: 'easy',
    customWords: [],
    excludeWords: [],
    roundIndex: 1,
    totalRounds: 1,
  });

  round.startChoosing(() => {});
  assert.equal(round.chooseEndTime - round.chooseStartTime, 15_000);
  assert.equal(round.getPublicState().roundStartTime, round.chooseStartTime);
  assert.equal(round.getPublicState().roundEndTime, round.chooseEndTime);
  round.cleanup();
});

test('players outside the active turn cannot guess or score', () => {
  const round = new GameRound({
    drawerId: 'drawer',
    playerIds: ['drawer', 'eligible-guesser'],
    drawTimeMs: 50_000,
    difficulty: 'easy',
    customWords: ['sun', 'cat', 'dog'],
    excludeWords: [],
    roundIndex: 1,
    totalRounds: 1,
  });
  const word = round.wordChoices[0];
  assert.equal(round.selectWord(word), true);

  const result = round.processGuess('late-or-removed-player', word);
  assert.deepEqual(result, { correct: false, alreadyGuessed: false, points: 0 });
  assert.equal(round.guessedPlayers.has('late-or-removed-player'), false);
  assert.equal(round.roundScores.has('late-or-removed-player'), false);

  assert.deepEqual(
    round.processGuess('eligible-guesser', { guess: word }),
    { correct: false, alreadyGuessed: false, points: 0 }
  );
  const eligibleResult = round.processGuess('eligible-guesser', word);
  assert.equal(eligibleResult.correct, true);
  assert.equal(round.guessedPlayers.has('eligible-guesser'), true);
  round.cleanup();
});

test('drawing and guess histories have hard per-round limits', () => {
  const round = new GameRound({
    drawerId: 'drawer',
    playerIds: ['drawer', 'guesser'],
    drawTimeMs: 50_000,
    difficulty: 'easy',
    customWords: ['sun', 'cat', 'dog'],
    excludeWords: [],
    roundIndex: 1,
    totalRounds: 1,
  });

  for (let i = 0; i < 15_000; i += 1) {
    assert.equal(round.addDrawOp({ type: 'draw_move' }), true);
  }
  assert.equal(round.addDrawOp({ type: 'draw_move' }), false);
  assert.equal(round.drawingHistory.length, 15_000);

  assert.equal(round.selectWord(round.wordChoices[0]), true);
  for (let i = 0; i < 600; i += 1) round.processGuess('guesser', 'definitely-wrong');
  assert.equal(round.guessLog.length, 500);
  round.cleanup();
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
