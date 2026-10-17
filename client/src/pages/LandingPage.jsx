import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSocketContext } from '../context/SocketContext';
import { useGame } from '../context/GameContext';
import { CLIENT_EVENTS, SERVER_EVENTS } from '../constants/events';

const MAX_PLAYERS_OPTIONS = [4, 6, 8, 10];
const ROUND_OPTIONS = [2, 3, 4, 5];
const TIME_OPTIONS = [30, 40, 50, 60, 80, 100, 120];
const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard', 'all'];

export default function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { socket, isConnected } = useSocketContext();
  const { state, dispatch } = useGame();

  const [nickname, setNickname] = useState('');
  const [savedNickname, setSavedNickname] = useState(() => localStorage.getItem('doodlerush_nickname') || '');
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-fill nickname from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('doodlerush_nickname');
    if (stored) setNickname(stored);
  }, []);

  // Advanced settings (only for create)
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [rounds, setRounds] = useState(3);
  const [drawTime, setDrawTime] = useState(50);
  const [difficulty, setDifficulty] = useState('medium');

  // Navigate to lobby once room is set
  useEffect(() => {
    if (state.roomCode) {
      navigate(`/lobby/${state.roomCode}`);
    }
  }, [state.roomCode, navigate]);

  // Check if routed with an invite room code
  useEffect(() => {
    const code = location.state?.joinRoomCode;
    if (code) {
      setRoomCode(code.toUpperCase());
      setMode('join');
    }
  }, [location.state]);

  // Handle socket errors
  useEffect(() => {
    if (!socket) return;
    const onError = (data) => {
      setError(data.message);
      setLoading(false);
    };
    socket.on(SERVER_EVENTS.ERROR, onError);
    return () => socket.off(SERVER_EVENTS.ERROR, onError);
  }, [socket]);

  const validateNickname = () => {
    const n = nickname.trim();
    if (!n) return 'Please enter a nickname';
    if (n.length < 2) return 'Nickname must be at least 2 characters';
    if (n.length > 20) return 'Nickname must be 20 characters or less';
    return null;
  };

  const handleCreate = () => {
    const err = validateNickname();
    if (err) { setError(err); return; }
    if (!isConnected) { setError('Not connected to server. Please wait…'); return; }

    setError('');
    setLoading(true);
    localStorage.setItem('doodlerush_nickname', nickname.trim());
    setSavedNickname(nickname.trim());

    socket.emit(CLIENT_EVENTS.CREATE_ROOM, {
      nickname: nickname.trim(),
      settings: { maxPlayers, rounds, drawTimeSeconds: drawTime, difficulty, customWords: [] },
    });

    // Nickname stored for later use
    dispatch({ type: 'SET_MY_ID', payload: socket.id });
  };

  const handleJoin = () => {
    const err = validateNickname();
    if (err) { setError(err); return; }
    if (!roomCode.trim()) { setError('Please enter a room code'); return; }
    if (!isConnected) { setError('Not connected to server. Please wait…'); return; }

    setError('');
    setLoading(true);
    localStorage.setItem('doodlerush_nickname', nickname.trim());
    setSavedNickname(nickname.trim());

    // resetGame clears local identity but keeps the socket connected.
    // Restore the current socket ID before joining another room.
    dispatch({ type: 'SET_MY_ID', payload: socket.id });
    socket.emit(CLIENT_EVENTS.JOIN_ROOM, {
      nickname: nickname.trim(),
      roomCode: roomCode.trim().toUpperCase(),
    });
  };

  const handleClearNickname = () => {
    setNickname('');
    setSavedNickname('');
    localStorage.removeItem('doodlerush_nickname');
    setError('');
  };

  return (
    <div className="landing-shell min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="landing-room-scene" aria-hidden="true">
        <div className="room-window"><span /><span /><span /><span /></div>
        <div className="room-shelf"><i /><i /><i /><i /><i /></div>
        <div className="room-lamp"><i /></div>
        <div className="room-plant"><i /><i /><i /><b /></div>
        <div className="room-desk"><span /></div>
        <div className="room-floor" />
      </div>
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="landing-main relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="landing-branding text-center mb-8 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-display font-900 bg-gradient-to-r from-brand-400 via-accent-400 to-brand-300 bg-clip-text text-transparent mb-2">
            DoodleRush
          </h1>
          <p className="text-slate-400 text-lg font-body tracking-wide">
            ✏️ Draw. 🤔 Guess. ⚡ Rush!
          </p>
          {!isConnected && (
            <p className="text-amber-400 text-sm mt-2 animate-pulse font-body">
              Connecting to server…
            </p>
          )}
        </div>

        {/* Main card */}
        <div className="landing-card glass-panel p-4 md:p-6 animate-slide-up">
          {/* Nickname input */}
          <div className="mb-4">
            <label className="block text-xs font-display font-bold text-slate-400 uppercase tracking-widest mb-2">
              Your Nickname
            </label>

            {savedNickname && nickname === savedNickname ? (
              /* Saved-name chip — shown when the stored name is currently active */
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-brand-500/10 border border-brand-500/40">
                  <span className="text-lg">👤</span>
                  <span className="font-display font-bold text-white truncate">{nickname}</span>
                </div>
                <button
                  onClick={handleClearNickname}
                  className="btn-ghost text-xs px-3 py-3 flex-shrink-0"
                  title="Use a different name"
                  id="change-nickname-btn"
                >
                  ✏ Change
                </button>
              </div>
            ) : (
              /* Free-text input — shown when no saved name or user clicked Change */
              <input
                type="text"
                value={nickname}
                onChange={(e) => { setNickname(e.target.value); setError(''); }}
                placeholder="Enter your name…"
                maxLength={20}
                className="input-field"
                id="nickname-input"
                aria-label="Nickname"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && mode === 'join' && handleJoin()}
              />
            )}
          </div>

          {/* Mode selector */}
          {!mode && (
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setMode('create')}
                className="btn-primary w-full py-3 md:py-4 text-base md:text-lg"
                id="create-room-btn"
                disabled={!isConnected}
              >
                🎨 Create Room
              </button>
              <button
                onClick={() => setMode('join')}
                className="btn-ghost w-full py-3 md:py-4 text-base md:text-lg"
                id="join-room-btn"
                disabled={!isConnected}
              >
                🚪 Join Room
              </button>
            </div>
          )}

          {/* Create Room form */}
          {mode === 'create' && (
            <div className="animate-slide-up">
              <h2 className="text-sm font-display font-bold text-slate-400 uppercase tracking-widest mb-4">
                Room Settings
              </h2>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Max Players</label>
                  <select
                    value={maxPlayers}
                    onChange={(e) => setMaxPlayers(Number(e.target.value))}
                    className="input-field text-sm"
                    id="max-players-select"
                  >
                    {MAX_PLAYERS_OPTIONS.map((n) => <option key={n} value={n}>{n} players</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Rounds</label>
                  <select
                    value={rounds}
                    onChange={(e) => setRounds(Number(e.target.value))}
                    className="input-field text-sm"
                    id="rounds-select"
                  >
                    {ROUND_OPTIONS.map((n) => <option key={n} value={n}>{n} rounds</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Draw Time</label>
                  <select
                    value={drawTime}
                    onChange={(e) => setDrawTime(Number(e.target.value))}
                    className="input-field text-sm"
                    id="draw-time-select"
                  >
                    {TIME_OPTIONS.map((n) => <option key={n} value={n}>{n}s</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="input-field text-sm capitalize"
                    id="difficulty-select"
                  >
                    {DIFFICULTY_OPTIONS.map((d) => <option key={d} value={d} className="capitalize">{d}</option>)}
                  </select>
                </div>
              </div>



              <div className="flex gap-2">
                <button onClick={handleCreate} className="btn-primary flex-1 py-3" disabled={loading} id="confirm-create-btn">
                  {loading ? '⏳ Creating…' : '🚀 Create Room'}
                </button>
                <button onClick={() => { setMode(null); setError(''); }} className="btn-ghost px-4">
                  Back
                </button>
              </div>
            </div>
          )}

          {/* Join Room form */}
          {mode === 'join' && (
            <div className="animate-slide-up">
              <div className="mb-4">
                <label className="block text-xs font-display font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Room Code
                </label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => { setRoomCode(e.target.value.toUpperCase()); setError(''); }}
                  placeholder="e.g. AB7KQ2M"
                  maxLength={7}
                  className="input-field text-center text-xl md:text-2xl font-display font-bold tracking-widest uppercase"
                  id="room-code-input"
                  aria-label="Room code"
                  onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                />
              </div>

              <div className="flex gap-2">
                <button onClick={handleJoin} className="btn-accent flex-1 py-3" disabled={loading} id="confirm-join-btn">
                  {loading ? '⏳ Joining…' : '🚪 Join Room'}
                </button>
                <button onClick={() => { setMode(null); setError(''); }} className="btn-ghost px-4">
                  Back
                </button>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <p className="mt-3 text-red-400 text-sm text-center font-body animate-slide-up" role="alert">
              ⚠ {error}
            </p>
          )}
        </div>

        {/* Feature pills */}
        <div className="landing-features flex flex-wrap justify-center gap-2 mt-6 animate-fade-in">
          {['Real-time multiplayer', 'Server-authoritative', 'Draw & Guess', 'Up to 10 players'].map((f) => (
            <span key={f} className="text-xs px-3 py-1 bg-white/5 border border-white/10 rounded-full text-slate-400 font-body">
              {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
