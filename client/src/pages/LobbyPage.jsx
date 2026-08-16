import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSocketContext } from '../context/SocketContext';
import { CLIENT_EVENTS } from '../constants/events';

export default function LobbyPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { state, addToast } = useGame();
  const { socket } = useSocketContext();

  const isHost = state.mySocketId === state.hostSocketId;
  const connectedCount = state.players.filter((p) => p.connected).length;
  const canStart = isHost && connectedCount >= 2;

  // Navigate to game once it starts
  useEffect(() => {
    if (state.gameState !== 'LOBBY' && state.gameState !== 'GAME_END') {
      navigate(`/game/${roomCode}`);
    }
  }, [state.gameState, roomCode, navigate]);

  // Redirect home if room code is missing
  useEffect(() => {
    if (!state.roomCode) {
      navigate('/', { state: { joinRoomCode: roomCode } });
    }
  }, [state.roomCode, roomCode, navigate]);

  const handleStartGame = () => {
    if (!socket || !state.roomCode) return;
    socket.emit(CLIENT_EVENTS.START_GAME, { roomCode: state.roomCode });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode)
      .then(() => {
        if (addToast) addToast('Room code copied!', 'success');
      })
      .catch(() => {});
  };

  const handleCopyLink = () => {
    const inviteLink = `${window.location.origin}/lobby/${roomCode}`;
    navigator.clipboard.writeText(inviteLink)
      .then(() => {
        if (addToast) addToast('Invite link copied!', 'success');
      })
      .catch(() => {});
  };

  return (
    <div className="h-dvh w-screen bg-slate-900 text-slate-100 flex flex-col p-3 overflow-hidden select-none relative">
      {/* Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl" />
      </div>

      {/* Header Bar */}
      <header className="flex items-center justify-between py-2 px-3 border-b border-slate-700/60 flex-shrink-0 z-10">
        <h1 className="text-xl sm:text-2xl font-display font-[900] bg-gradient-to-r from-brand-400 to-accent-500 bg-clip-text text-transparent">
          DoodleRush
        </h1>
        <div className="text-xs sm:text-sm text-slate-400 font-body flex items-center gap-1.5 animate-pulse">
          <span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
          Waiting for players…
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col md:grid md:grid-cols-12 gap-3 py-3 min-h-0 z-10">
        {/* Settings/Info Panel (takes less height on mobile, 5 cols on desktop) */}
        <div className="flex flex-col gap-3 md:col-span-5 flex-shrink-0 md:flex-shrink">
          {/* Room Code Card */}
          <div className="glass-panel p-4 flex flex-col gap-3">
            <h2 className="text-[10px] font-display font-bold text-slate-400 uppercase tracking-widest">
              Room Code
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-2xl md:text-3xl font-display font-[900] text-white tracking-widest bg-white/5 px-3 md:px-4 py-1 md:py-1.5 rounded-xl border border-white/10 select-all">
                {roomCode}
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={handleCopyCode}
                  className="btn-ghost text-xs px-2.5 py-1.5"
                  title="Copy code"
                >
                  📋 Code
                </button>
                <button
                  onClick={handleCopyLink}
                  className="btn-ghost text-xs px-2.5 py-1.5"
                  title="Copy Link"
                >
                  🔗 Link
                </button>
              </div>
            </div>
          </div>

          {/* Settings Card */}
          {state.settings && (
            <div className="glass-panel p-4 flex flex-col gap-2.5">
              <h2 className="text-[10px] font-display font-bold text-slate-400 uppercase tracking-widest">
                Settings
              </h2>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ['Players Limit', state.settings.maxPlayers],
                  ['Rounds count', state.settings.rounds],
                  ['Draw Time', `${state.settings.drawTimeSeconds}s`],
                  ['Difficulty', state.settings.difficulty],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between items-center px-2 py-1.5 bg-white/5 rounded-lg border border-white/5">
                    <span className="text-slate-400 font-body">{label}</span>
                    <span className="text-white font-display font-bold capitalize">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Host Action Button */}
          <div className="flex-shrink-0">
            {isHost ? (
              <button
                onClick={handleStartGame}
                disabled={!canStart}
                className="btn-primary w-full py-3 text-base shadow-md"
              >
                {connectedCount < 2
                  ? `⏳ Need 2+ players (${connectedCount}/2)`
                  : '🚀 Start Game!'}
              </button>
            ) : (
              <div className="text-center text-slate-400 text-xs font-body py-3 bg-white/5 rounded-xl border border-white/10 animate-pulse">
                👑 Waiting for host to start…
              </div>
            )}
          </div>
        </div>

        {/* Players Panel (takes remaining space on mobile, 7 cols on desktop) */}
        <div className="flex-1 min-h-0 md:col-span-7 flex flex-col">
          <div className="glass-panel p-4 flex flex-col h-full min-h-0">
            <h2 className="text-[10px] font-display font-bold text-slate-400 uppercase tracking-widest mb-3 flex-shrink-0">
              Players ({connectedCount}/{state.settings?.maxPlayers ?? '?'})
            </h2>

            {/* Scrollable Player List Grid */}
            <div className="flex-grow overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 pr-1">
              {state.players.map((player, idx) => {
                const isMe = player.socketId === state.mySocketId;
                const isPlayerHost = player.socketId === state.hostSocketId;

                return (
                  <div
                    key={player.socketId}
                    className={`player-card flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-300
                      ${isMe ? 'border-brand-500/50 bg-brand-500/10' : ''}`}
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold flex-shrink-0"
                      style={{ backgroundColor: stringToColor(player.nickname) }}
                    >
                      {player.nickname.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-display text-sm font-bold truncate ${isMe ? 'text-brand-300' : 'text-white'}`}>
                        {player.nickname}
                      </p>
                    </div>
                    {isPlayerHost && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-amber-400/20 text-amber-300 rounded border border-amber-400/20 font-display flex-shrink-0">
                        👑 Host
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Empty slots placeholders */}
              {Array.from({ length: Math.max(0, (state.settings?.maxPlayers ?? 8) - state.players.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="player-card opacity-20 border-dashed border-white/20 flex items-center gap-2.5 px-3 py-2 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-dashed border-white/10 flex-shrink-0" />
                  <span className="text-slate-500 font-body text-xs">Empty Slot</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return `hsl(${Math.abs(hash) % 360}, 60%, 45%)`;
}
