import { createContext, useCallback, useContext, useEffect, useReducer, useRef } from 'react';
import { useSocketContext } from './SocketContext';
import { CLIENT_EVENTS, SERVER_EVENTS } from '../constants/events';

// ── State shape ───────────────────────────────────────────────────────────────
const SESSION_ROOM_KEY = 'doodlerush_room_code';
const SESSION_TOKEN_KEY = 'doodlerush_session_id';

function persistSession(data) {
  const roomCode = data?.roomCode || data?.room?.roomCode;
  if (roomCode && data?.sessionId) {
    sessionStorage.setItem(SESSION_ROOM_KEY, roomCode);
    sessionStorage.setItem(SESSION_TOKEN_KEY, data.sessionId);
  }
}

function clearStoredSession() {
  sessionStorage.removeItem(SESSION_ROOM_KEY);
  sessionStorage.removeItem(SESSION_TOKEN_KEY);
}

const initialState = {
  // Identity
  mySocketId: null,
  myNickname: null,
  sessionId: null,

  // Room
  roomCode: null,
  players: [],
  hostSocketId: null,
  settings: null,
  gameState: 'LOBBY',   // mirrors server GAME_STATES
  hasGuessedThisRound: false,
  guessedPlayerIds: [],

  // Round
  drawerId: null,
  drawerNickname: null,
  maskedWord: null,
  currentWord: null,     // only set for drawer
  wordChoices: null,     // only set for drawer during CHOOSING_WORD
  roundIndex: 0,
  totalRounds: 0,
  roundStartTime: null,
  roundEndTime: null,
  hint: null,

  // Chat
  chatMessages: [],

  // Canvas
  canvasHistory: [],

  // UI
  toasts: [],
  lastRoundResult: null,  // { word, players, roundScores }
  finalResults: null,     // sorted players for game end
};

// ── Reducer ───────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'SET_MY_ID':
      return { ...state, mySocketId: action.payload };

    case 'ROOM_JOINED':
    case 'ROOM_CREATED': {
      const { room, sessionId, canvasHistory } = action.payload;
      const roundState = room.currentRound;
      return {
        ...state,
        roomCode: room.roomCode,
        players: room.players,
        hostSocketId: room.hostSocketId,
        settings: room.settings,
        gameState: room.gameState,
        sessionId,
        maskedWord: roundState?.maskedWord ?? null,
        hint: roundState?.hint ?? null,
        currentWord: roundState?.currentWord ?? null,
        wordChoices: roundState?.wordChoices ?? null,
        drawerId: roundState?.drawerId ?? null,
        drawerNickname: room.players.find((player) => player.socketId === roundState?.drawerId)?.nickname ?? null,
        roundStartTime: roundState?.roundStartTime ?? null,
        roundEndTime: roundState?.roundEndTime ?? null,
        hint: roundState?.hint ?? null,
        roundIndex: roundState?.roundIndex ?? 0,
        totalRounds: roundState?.totalRounds ?? 0,
        canvasHistory: canvasHistory ?? [],
        guessedPlayerIds: roundState?.guessedPlayers ?? [],
      };
    }

    case 'PLAYER_JOINED':
      return {
        ...state,
        players: action.payload.players,
        guessedPlayerIds: action.payload.guessedPlayers ?? state.guessedPlayerIds,
      };

    case 'PLAYER_LEFT':
      return {
        ...state,
        players: action.payload.players,
        hostSocketId: action.payload.hostSocketId ?? state.hostSocketId,
      };

    case 'SETTINGS_UPDATED':
      return { ...state, settings: action.payload.settings };

    case 'GAME_STARTED':
      return {
        ...state,
        players: action.payload.players,
        settings: action.payload.settings,
        gameState: 'CHOOSING_WORD',
        hasGuessedThisRound: false,
        guessedPlayerIds: [],
        chatMessages: [],
        lastRoundResult: null,
        finalResults: null,
      };

    case 'GAME_RESTARTED': {
      const { room } = action.payload;
      return {
        ...state,
        roomCode: room.roomCode,
        players: room.players,
        hostSocketId: room.hostSocketId,
        settings: room.settings,
        gameState: room.gameState,
        hasGuessedThisRound: false,
        guessedPlayerIds: [],
        drawerId: null,
        drawerNickname: null,
        maskedWord: null,
        currentWord: null,
        wordChoices: null,
        roundIndex: 0,
        totalRounds: 0,
        roundStartTime: null,
        roundEndTime: null,
        hint: null,
        chatMessages: [],
        canvasHistory: [],
        lastRoundResult: null,
        finalResults: null,
      };
    }

    case 'DRAWER_SELECTED':
      return {
        ...state,
        drawerId: action.payload.drawerId,
        drawerNickname: action.payload.drawerNickname,
        roundIndex: action.payload.roundIndex,
        totalRounds: action.payload.totalRounds,
        roundStartTime: action.payload.chooseStartTime ?? null,
        roundEndTime: action.payload.chooseEndTime ?? null,
        maskedWord: null,
        currentWord: null,
        wordChoices: null,
        hint: null,
        gameState: 'CHOOSING_WORD',
        hasGuessedThisRound: false,
        guessedPlayerIds: [],
        lastRoundResult: null,
        canvasHistory: [],
      };

    case 'WORD_CHOICES':
      return { ...state, wordChoices: action.payload.choices };

    case 'ROUND_STARTED':
      return {
        ...state,
        gameState: 'DRAWING',
        hasGuessedThisRound: false,
        guessedPlayerIds: [],
        lastRoundResult: null,
        maskedWord: action.payload.maskedWord,
        currentWord: action.payload.currentWord ?? null,
        roundStartTime: action.payload.roundStartTime,
        roundEndTime: action.payload.roundEndTime,
        hint: null,
      };

    case 'HINT_REVEALED':
      return { ...state, hint: action.payload.hint };

    case 'ROUND_ENDED':
      return {
        ...state,
        gameState: 'ROUND_END',
        players: action.payload.players,
        lastRoundResult: {
          word: action.payload.word,
          reason: action.payload.reason,
          roundScores: action.payload.roundScores,
          players: action.payload.players,
        },
      };

    case 'GAME_ENDED':
      return {
        ...state,
        gameState: 'GAME_END',
        players: action.payload.players,
        finalResults: action.payload.players,
      };

    case 'SCORE_UPDATED':
      return { ...state, players: action.payload.players };

    case 'CHAT_MSG':
      return {
        ...state,
        chatMessages: [...state.chatMessages.slice(-199), action.payload],
      };

    case 'PLAYER_GUESSED': {
      const { playerId } = action.payload;
      return {
        ...state,
        guessedPlayerIds: state.guessedPlayerIds.includes(playerId)
          ? state.guessedPlayerIds
          : [...state.guessedPlayerIds, playerId],
        chatMessages: [...state.chatMessages.slice(-199), {
          type: 'guessed',
          nickname: action.payload.nickname,
          points: action.payload.points,
          playerId,
        }],
      };
    }

    case 'YOUR_GUESS_CORRECT':
      return {
        ...state,
        hasGuessedThisRound: true,
        chatMessages: [...state.chatMessages.slice(-199), { type: 'your_correct', ...action.payload }],
      };

    case 'HOST_CHANGED':
      return { ...state, hostSocketId: action.payload.hostSocketId };

    case 'CANVAS_HISTORY':
      return { ...state, canvasHistory: action.payload };

    case 'ADD_TOAST': {
      const toast = { id: Date.now() + Math.random(), ...action.payload };
      return { ...state, toasts: [...state.toasts, toast] };
    }

    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) };

    case 'RECONNECTED': {
      const { room, sessionId, roundState, canvasHistory } = action.payload;
      return {
        ...state,
        roomCode: room.roomCode,
        players: room.players,
        hostSocketId: room.hostSocketId,
        settings: room.settings,
        gameState: room.gameState,
        finalResults: room.gameState === 'GAME_END' ? [...room.players].sort((a, b) => b.score - a.score) : null,
        sessionId,
        hasGuessedThisRound: Boolean(roundState?.guessedPlayers?.includes(state.mySocketId)),
        guessedPlayerIds: roundState?.guessedPlayers ?? [],
        maskedWord: roundState?.maskedWord ?? null,
        currentWord: roundState?.currentWord ?? null,
        wordChoices: roundState?.wordChoices ?? null,
        drawerId: roundState?.drawerId ?? null,
        drawerNickname: room.players.find((player) => player.socketId === roundState?.drawerId)?.nickname ?? null,
        roundStartTime: roundState?.roundStartTime ?? null,
        roundEndTime: roundState?.roundEndTime ?? null,
        roundIndex: roundState?.roundIndex ?? 0,
        totalRounds: roundState?.totalRounds ?? 0,
        canvasHistory: canvasHistory ?? [],
      };
    }

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────────────────────────────
const GameContext = createContext(null);

export function GameProvider({ children }) {
  const { socket } = useSocketContext();
  const [state, dispatch] = useReducer(reducer, initialState);

  // Keep mySocketId in sync
  useEffect(() => {
    if (!socket) return;
    const onConnect = () => {
      dispatch({ type: 'SET_MY_ID', payload: socket.id });
      // Defer one tick so the room-event listeners below are registered first.
      setTimeout(() => {
        if (!socket.connected) return;
        const roomCode = sessionStorage.getItem(SESSION_ROOM_KEY);
        const sessionId = sessionStorage.getItem(SESSION_TOKEN_KEY);
        if (roomCode && sessionId) {
          socket.emit(CLIENT_EVENTS.RECONNECT_PLAYER, { roomCode, sessionId });
        }
      }, 0);
    };
    socket.on('connect', onConnect);
    if (socket.connected) onConnect();
    return () => socket.off('connect', onConnect);
  }, [socket]);

  // ── Register all server event listeners ────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    const handlers = {
      [SERVER_EVENTS.ROOM_CREATED]: (data) => {
        persistSession(data);
        dispatch({ type: 'ROOM_CREATED', payload: data });
      },
      [SERVER_EVENTS.ROOM_JOINED]: (data) => {
        persistSession(data);
        dispatch({ type: 'ROOM_JOINED', payload: data });
      },
      [SERVER_EVENTS.PLAYER_JOINED]: (data) => {
        dispatch({ type: 'PLAYER_JOINED', payload: data });
        if (data.player) {
          dispatch({
            type: 'CHAT_MSG',
            payload: {
              type: 'system',
              message: `👋 ${data.player.nickname} joined the game`,
            },
          });
        }
      },
      [SERVER_EVENTS.PLAYER_LEFT]: (data) => {
        dispatch({ type: 'PLAYER_LEFT', payload: data });
        if (data.nickname) {
          const message = data.temporary
            ? `⚠️ ${data.nickname} disconnected (waiting to reconnect)`
            : `🚪 ${data.nickname} left the game`;
          dispatch({
            type: 'CHAT_MSG',
            payload: {
              type: 'system',
              message,
            },
          });
        }
      },
      [SERVER_EVENTS.SETTINGS_UPDATED]: (data) => dispatch({ type: 'SETTINGS_UPDATED', payload: data }),
      [SERVER_EVENTS.RECONNECTED]: (data) => {
        persistSession(data);
        dispatch({ type: 'RECONNECTED', payload: data });
      },

      [SERVER_EVENTS.GAME_STARTED]: (data) => dispatch({ type: 'GAME_STARTED', payload: data }),
      [SERVER_EVENTS.GAME_RESTARTED]: (data) => dispatch({ type: 'GAME_RESTARTED', payload: data }),
      [SERVER_EVENTS.DRAWER_SELECTED]: (data) => dispatch({ type: 'DRAWER_SELECTED', payload: data }),
      [SERVER_EVENTS.WORD_CHOICES]: (data) => dispatch({ type: 'WORD_CHOICES', payload: data }),
      [SERVER_EVENTS.WAITING_FOR_WORD]: () => {}, // handled via drawer_selected state
      [SERVER_EVENTS.ROUND_STARTED]: (data) => dispatch({ type: 'ROUND_STARTED', payload: data }),
      [SERVER_EVENTS.HINT_REVEALED]: (data) => dispatch({ type: 'HINT_REVEALED', payload: data }),
      [SERVER_EVENTS.ROUND_ENDED]: (data) => dispatch({ type: 'ROUND_ENDED', payload: data }),
      [SERVER_EVENTS.GAME_ENDED]: (data) => dispatch({ type: 'GAME_ENDED', payload: data }),

      [SERVER_EVENTS.SCORE_UPDATED]: (data) => dispatch({ type: 'SCORE_UPDATED', payload: data }),
      [SERVER_EVENTS.HOST_CHANGED]: (data) => dispatch({ type: 'HOST_CHANGED', payload: data }),

      [SERVER_EVENTS.CANVAS_STATE]: (data) =>
        dispatch({ type: 'CANVAS_HISTORY', payload: data.history }),

      [SERVER_EVENTS.PLAYER_GUESSED]: (data) =>
        dispatch({ type: 'PLAYER_GUESSED', payload: data }),

      [SERVER_EVENTS.YOUR_GUESS_CORRECT]: (data) =>
        dispatch({ type: 'YOUR_GUESS_CORRECT', payload: { points: data.points, word: data.word } }),

      [SERVER_EVENTS.CHAT_MESSAGE]: (data) =>
        dispatch({ type: 'CHAT_MSG', payload: { type: 'chat', ...data } }),

      [SERVER_EVENTS.ERROR]: (data) => {
        if (/session not found|player not found|room no longer exists|cannot reconnect/i.test(data?.message || '')) {
          clearStoredSession();
        }
        dispatch({ type: 'ADD_TOAST', payload: { variant: 'error', message: data.message } });
      },
    };

    Object.entries(handlers).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      Object.keys(handlers).forEach((event) => socket.off(event));
    };
  }, [socket]);

  const addToast = useCallback((message, variant = 'info') => {
    dispatch({ type: 'ADD_TOAST', payload: { message, variant } });
  }, []);

  const removeToast = useCallback((id) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  }, []);

  const resetGame = useCallback(() => {
    if (socket && state.roomCode) {
      socket.emit(CLIENT_EVENTS.LEAVE_ROOM, { roomCode: state.roomCode });
    }
    clearStoredSession();
    dispatch({ type: 'RESET' });
  }, [socket, state.roomCode]);

  return (
    <GameContext.Provider value={{ state, dispatch, addToast, removeToast, resetGame }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
