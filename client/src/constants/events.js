/**
 * Socket.IO event name constants — shared across all handlers.
 * Keeping these in one place prevents typos and makes refactoring easy.
 */

// ── Client → Server ──────────────────────────────────────────────────────────
export const CLIENT_EVENTS = {
  CREATE_ROOM: 'create_room',
  JOIN_ROOM: 'join_room',
  LEAVE_ROOM: 'leave_room',
  RECONNECT_PLAYER: 'reconnect_player',
  UPDATE_SETTINGS: 'update_settings',

  START_GAME: 'start_game',
  SELECT_WORD: 'select_word',
  RESTART_GAME: 'restart_game',
  REQUEST_TIMER_SYNC: 'request_timer_sync',

  DRAW_START: 'draw_start',
  DRAW_MOVE: 'draw_move',
  DRAW_END: 'draw_end',
  UNDO_STROKE: 'undo_stroke',
  CLEAR_CANVAS: 'clear_canvas',
  REQUEST_CANVAS_STATE: 'request_canvas_state',

  SUBMIT_GUESS: 'submit_guess',
  DRAWING_REACTION: 'drawing_reaction',
};

// ── Server → Client ──────────────────────────────────────────────────────────
export const SERVER_EVENTS = {
  ROOM_CREATED: 'room_created',
  ROOM_JOINED: 'room_joined',
  PLAYER_JOINED: 'player_joined',
  PLAYER_LEFT: 'player_left',
  RECONNECTED: 'reconnected',
  SETTINGS_UPDATED: 'settings_updated',

  GAME_STARTED: 'game_started',
  GAME_RESTARTED: 'game_restarted',
  DRAWER_SELECTED: 'drawer_selected',
  WORD_CHOICES: 'word_choices',
  WAITING_FOR_WORD: 'waiting_for_word',
  ROUND_STARTED: 'round_started',
  HINT_REVEALED: 'hint_revealed',
  ROUND_ENDED: 'round_ended',
  GAME_ENDED: 'game_ended',

  DRAW_EVENT: 'draw_event',
  CANVAS_CLEARED: 'canvas_cleared',
  CANVAS_STATE: 'canvas_state',

  PLAYER_GUESSED: 'player_guessed',
  YOUR_GUESS_CORRECT: 'your_guess_correct',
  SCORE_UPDATED: 'score_updated',

  TIMER_SYNC: 'timer_sync',
  HOST_CHANGED: 'host_changed',
  CHAT_MESSAGE: 'chat_message',

  ERROR: 'error',
};
