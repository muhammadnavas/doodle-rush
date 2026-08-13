import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSocketContext } from '../context/SocketContext';
import { CLIENT_EVENTS, SERVER_EVENTS } from '../constants/events';

export default function LobbyPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { state, addToast } = useGame();
  const { socket } = useSocketContext();

  const isHost = state.mySocketId === state.hostSocketId;

  // Navigate to game once it starts
  useEffect(() => {
    if (state.gameState !== 'LOBBY' && state.gameState !== 'GAME_END') {
      navigate(`/game/${roomCode}`);
    }
  }, [state.gameState, roomCode, navigate]);

  // If no roomCode in state, we might have navigated here directly — send home with room code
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

  const connectedCount = state.players.filter((p) => p.connected).length;
  const canStart = isHost && connectedCount >= 2;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-brand-600/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-accent-500/15 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-6 animate-fade-in">
          <h1 className="text-5xl font-display font-900 bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">
            DoodleRush
          </h1>
          <p className="text-slate-400 font-body">Waiting for players…</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Room info panel */}
          <div className="glass-panel p-6 animate-slide-up">
            <h2 className="text-xs font-display font-bold text-slate-400 uppercase tracking-widest mb-4">Room Code</h2>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="text-4xl font-display font-900 text-white tracking-widest bg-white/5 px-4 py-2 rounded-xl border border-white/20">
                {roomCode}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handleCopyCode}
                  className="btn-ghost text-sm px-3 py-2 whitespace-nowrap"
                  title="Copy room code"
                  id="copy-code-btn"
                >
                  📋 Copy Code
                </button>
                <button
                  onClick={handleCopyLink}
                  className="btn-ghost text-sm px-3 py-2 whitespace-nowrap"
                  title="Copy invite link"
                  id="copy-link-btn"
                >
                  🔗 Copy Link
                </button>
              </div>
            </div>

            {/* Settings */}
            {state.settings && (
              <div className="space-y-2">
                <h3 className="text-xs font-display font-bold text-slate-400 uppercase tracking-widest mb-2">Settings</h3>
                {[
                  ['Max Players', state.settings.maxPlayers],
                  ['Rounds', state.settings.rounds],
                  ['Draw Time', `${state.settings.drawTimeSeconds}s`],
                  ['Difficulty', state.settings.difficulty],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between items-center text-sm px-3 py-2 bg-white/5 rounded-lg border border-white/10">
                    <span className="text-slate-400 font-body">{label}</span>
                    <span className="text-white font-display font-bold capitalize">{value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Start button */}
            <div className="mt-6">
              {isHost ? (
                <button
                  onClick={handleStartGame}
                  disabled={!canStart}
                  className="btn-primary w-full py-4 text-lg"
                  id="start-game-btn"
                >
                  {connectedCount < 2
                    ? `⏳ Need at least 2 players (${connectedCount}/2)`
                    : '🚀 Start Game!'}
                </button>
              ) : (
                <div className="text-center text-slate-400 text-sm font-body py-4 bg-white/5 rounded-xl border border-white/10 animate-pulse">
                  👑 Waiting for host to start…
                </div>
              )}
            </div>
          </div>

          {/* Player list panel */}
          <div className="glass-panel p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-xs font-display font-bold text-slate-400 uppercase tracking-widest mb-4">
              Players ({connectedCount}/{state.settings?.maxPlayers ?? '?'})
            </h2>

            <div className="space-y-2">
              {state.players.map((player, idx) => {
                const isMe = player.socketId === state.mySocketId;
                const isPlayerHost = player.socketId === state.hostSocketId;

                return (
                  <div
                    key={player.socketId}
                    className={`player-card animate-slide-up ${isMe ? 'border-brand-500/50 bg-brand-500/10' : ''}`}
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-display font-bold"
                      style={{ backgroundColor: stringToColor(player.nickname) }}
                    >
                      {player.nickname.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <span className={`font-display font-bold ${isMe ? 'text-brand-300' : 'text-white'}`}>
                        {player.nickname}
                        {isMe && <span className="ml-1 text-xs text-brand-400">(you)</span>}
                      </span>
                    </div>
                    {isPlayerHost && (
                      <span className="text-sm px-2 py-0.5 bg-amber-400/20 text-amber-300 rounded border border-amber-400/30 font-display">
                        👑 Host
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Empty slots */}
              {Array.from({ length: Math.max(0, (state.settings?.maxPlayers ?? 8) - state.players.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="player-card opacity-30 border-dashed">
                  <div className="w-9 h-9 rounded-full bg-white/10 border-2 border-dashed border-white/20" />
                  <span className="text-slate-500 font-body text-sm">Waiting…</span>
                </div>
              ))}
            </div>
          </div>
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
