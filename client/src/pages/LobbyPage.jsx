import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSocketContext } from '../context/SocketContext';
import { CLIENT_EVENTS } from '../constants/events';
import Icon from '../components/ui/Icon';

const MAX_PLAYERS_OPTIONS = [4, 6, 8, 10];
const ROUND_OPTIONS = [2, 3, 4, 5];
const TIME_OPTIONS = [30, 40, 50, 60, 80, 100, 120];
const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard', 'all'];

export default function LobbyPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { state, addToast, resetGame } = useGame();
  const { socket } = useSocketContext();

  const leavingRef = useRef(false);
  const isHost = state.mySocketId === state.hostSocketId;
  const connectedCount = state.players.filter((p) => p.connected).length;
  const canStart = isHost && connectedCount >= 2;

  // Local editable settings (host only)
  const [maxPlayers, setMaxPlayers] = useState(state.settings?.maxPlayers ?? 8);
  const [rounds, setRounds] = useState(state.settings?.rounds ?? 3);
  const [drawTime, setDrawTime] = useState(state.settings?.drawTimeSeconds ?? 50);
  const [difficulty, setDifficulty] = useState(state.settings?.difficulty ?? 'medium');

  // Sync local settings when server pushes an update
  useEffect(() => {
    if (!state.settings) return;
    setMaxPlayers(state.settings.maxPlayers);
    setRounds(state.settings.rounds);
    setDrawTime(state.settings.drawTimeSeconds);
    setDifficulty(state.settings.difficulty);
  }, [state.settings]);

  // Emit setting change to server (host only)
  const emitSettings = (patch) => {
    if (!socket || !state.roomCode || !isHost) return;
    socket.emit(CLIENT_EVENTS.UPDATE_SETTINGS, {
      roomCode: state.roomCode,
      settings: { maxPlayers, rounds, drawTimeSeconds: drawTime, difficulty, ...patch },
    });
  };

  // Navigate to game once it starts
  useEffect(() => {
    if (state.gameState !== 'LOBBY') {
      navigate(`/game/${roomCode}`);
    }
  }, [state.gameState, roomCode, navigate]);

  // Redirect home if room code is missing
  useEffect(() => {
    if (!state.roomCode && !leavingRef.current) {
      navigate('/', { state: { joinRoomCode: roomCode } });
    }
  }, [state.roomCode, roomCode, navigate]);

  const handleLeaveRoom = () => {
    leavingRef.current = true;
    resetGame();
    navigate('/', { replace: true });
  };

  const handleStartGame = () => {
    if (!socket || !state.roomCode) return;
    socket.emit(CLIENT_EVENTS.START_GAME, { roomCode: state.roomCode });
  };

  const handleCopyLink = () => {
    const inviteLink = `${window.location.origin}/lobby/${roomCode}`;
    navigator.clipboard.writeText(inviteLink)
      .then(() => { if (addToast) addToast('Invite link copied!', 'success'); })
      .catch(() => {});
  };

  // Shared select class
  const selectCls = `w-full bg-slate-700/80 border border-slate-600/60 text-white text-xs
    rounded-lg px-2 py-1.5 font-body focus:outline-none focus:border-brand-400
    transition-colors ${isHost ? 'cursor-pointer hover:border-slate-500' : 'opacity-60 cursor-default'}`;

  const SETTINGS = [
    {
      label: 'Players',
      value: maxPlayers,
      options: MAX_PLAYERS_OPTIONS.map((n) => ({ v: n, l: `${n}` })),
      onChange: (v) => { setMaxPlayers(+v); emitSettings({ maxPlayers: +v }); },
    },
    {
      label: 'Draw Time',
      value: drawTime,
      options: TIME_OPTIONS.map((n) => ({ v: n, l: `${n}s` })),
      onChange: (v) => { setDrawTime(+v); emitSettings({ drawTimeSeconds: +v }); },
    },
    {
      label: 'Rounds',
      value: rounds,
      options: ROUND_OPTIONS.map((n) => ({ v: n, l: `${n}` })),
      onChange: (v) => { setRounds(+v); emitSettings({ rounds: +v }); },
    },
    {
      label: 'Difficulty',
      value: difficulty,
      options: DIFFICULTY_OPTIONS.map((d) => ({ v: d, l: d.charAt(0).toUpperCase() + d.slice(1) })),
      onChange: (v) => { setDifficulty(v); emitSettings({ difficulty: v }); },
    },
  ];

  return (
    <div className="dr-lobby h-dvh w-screen bg-slate-900 text-slate-100 flex flex-col overflow-hidden select-none">

      {/* ── Header ───────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-3 py-2 bg-slate-800/90 border-b border-slate-700/60 flex-shrink-0">
        <h1 className="text-lg font-display font-[900] bg-gradient-to-r from-brand-400 to-accent-500 bg-clip-text text-transparent">
          DoodleRush
        </h1>
        {/* Room code pill */}
        <button
          onClick={() => {
            navigator.clipboard.writeText(roomCode).then(() => {
              if (addToast) addToast('Room code copied!', 'success');
            }).catch(() => {});
          }}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15
                     border border-white/15 transition-colors text-xs font-display font-bold tracking-wider"
          title="Click to copy room code"
          id="copy-room-code-header-btn"
        >
          <span className="text-slate-400">Code:</span>
          <span className="text-white">{roomCode}</span>
          <span className="text-slate-400"><Icon name="copy" size={13}/></span>
        </button>
        <button
          onClick={handleLeaveRoom}
          className="px-2.5 py-1 rounded-lg border border-red-400/30 text-red-300 hover:bg-red-500/10
                     transition-colors text-xs font-display font-bold"
          id="leave-room-btn"
        >
          Leave
        </button>
      </header>

      {/* ── Settings panel (Skribbl-style compact grid) ──────────── */}
      <div className="bg-slate-800/70 border-b border-slate-700/60 px-3 py-2.5 flex-shrink-0">
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 mb-2.5">
          {SETTINGS.map(({ label, value, options, onChange }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-slate-400 text-xs font-body w-16 flex-shrink-0">{label}</span>
              <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={!isHost}
                className={selectCls}
              >
                {options.map(({ v, l }) => (
                  <option key={v} value={v} className="bg-slate-800">{l}</option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {/* Start + Invite buttons */}
        <div className="flex gap-2">
          {isHost ? (
            <button
              onClick={handleStartGame}
              disabled={!canStart}
              className="flex-1 btn-primary py-2 text-sm"
              id="start-game-btn"
            >
              {connectedCount < 2 ? <span className="inline-flex items-center gap-1"><Icon name="clock" size={14}/> Need 2+ players</span> : <span className="inline-flex items-center gap-1"><Icon name="arrow" size={14}/> Start</span>}
            </button>
          ) : (
            <div className="flex-1 min-w-0 flex items-center justify-center gap-2 text-center text-slate-400 text-xs font-body py-2
                            bg-white/5 rounded-xl border border-white/10 animate-pulse">
              <span className="inline-flex items-center justify-center flex-shrink-0 leading-none">
                <Icon name="crown" size={14}/>
              </span>
              <span className="leading-tight">Waiting for host…</span>
            </div>
          )}
          <button
            onClick={handleCopyLink}
            className="btn-ghost text-xs px-3 py-2"
            id="invite-btn"
          >
            <Icon name="link" size={13}/> Invite
          </button>
        </div>
      </div>

      {/* ── Player list (scrollable, fills remaining space) ──────── */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2">
        <p className="text-[10px] font-display font-bold text-slate-500 uppercase tracking-widest mb-2">
          Players — {connectedCount} / {state.settings?.maxPlayers ?? '?'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {state.players.map((player, idx) => {
            const isMe = player.socketId === state.mySocketId;
            const isPlayerHost = player.socketId === state.hostSocketId;
            return (
              <div
                key={player.socketId}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all
                  ${isMe
                    ? 'bg-brand-500/10 border-brand-500/40'
                    : 'bg-white/5 border-white/8'
                  }`}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                {/* Rank / number */}
                <span className="text-xs text-slate-500 font-display font-bold w-4 text-center flex-shrink-0">
                  {idx + 1}
                </span>

                {/* Avatar */}
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-display font-bold flex-shrink-0"
                  style={{ backgroundColor: stringToColor(player.nickname) }}
                >
                  {player.nickname.charAt(0).toUpperCase()}
                </div>

                {/* Name */}
                <span className={`flex-1 text-xs font-display font-bold truncate
                  ${isMe ? 'text-brand-300' : 'text-white'}`}>
                  {player.nickname}
                  {isMe && <span className="ml-1 text-[10px] text-brand-400/70">(you)</span>}
                </span>

                {/* Badges */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  {isPlayerHost && (
                    <span className="text-[9px] px-1 py-0.5 bg-amber-400/20 text-amber-300
                                     rounded border border-amber-400/20 font-display">
                      <Icon name="crown" size={12}/>
                    </span>
                  )}
                  {!player.connected && (
                    <span className="text-[9px] px-1 py-0.5 bg-red-500/20 text-red-400
                                     rounded border border-red-500/20">
                      <Icon name="zap" size={12}/>
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {/* Empty slots */}
          {Array.from({ length: Math.max(0, (state.settings?.maxPlayers ?? 8) - state.players.length) }).map((_, i) => (
            <div key={`empty-${i}`} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg
                                                border border-dashed border-white/10 opacity-30">
              <span className="text-xs text-slate-500 font-display w-4 text-center flex-shrink-0">
                {state.players.length + i + 1}
              </span>
              <div className="w-7 h-7 rounded-full bg-white/5 border border-dashed border-white/10 flex-shrink-0" />
              <span className="text-slate-600 font-body text-xs">Waiting…</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return `hsl(${Math.abs(hash) % 360}, 60%, 45%)`;
}
