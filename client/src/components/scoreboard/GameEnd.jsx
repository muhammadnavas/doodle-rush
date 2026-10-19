import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../../context/GameContext';
import { useSocketContext } from '../../context/SocketContext';
import { CLIENT_EVENTS } from '../../constants/events';
import Icon from '../ui/Icon';
import CharacterAvatar from '../shared/Doodling';

const PLACES = [
  { label: '1ST', color: 'text-amber-300', panel: 'bg-amber-400/15 border-amber-400/50', glow: 'shadow-amber-400/10' },
  { label: '2ND', color: 'text-slate-200', panel: 'bg-slate-400/10 border-slate-400/30', glow: '' },
  { label: '3RD', color: 'text-orange-300', panel: 'bg-orange-700/15 border-orange-600/30', glow: '' },
];

export default function GameEnd() {
  const { state, resetGame } = useGame();
  const { socket } = useSocketContext();
  const navigate = useNavigate();
  const replayRequested = useRef(false);
  const isHost = state.mySocketId === state.hostSocketId;
  const show = state.gameState === 'GAME_END' && state.finalResults;

  useEffect(() => {
    if (!show) return;
    spawnConfetti();
  }, [show]);

  // Wait for the server to confirm the room is back in the lobby before navigating.
  useEffect(() => {
    if (replayRequested.current && state.gameState === 'LOBBY') {
      replayRequested.current = false;
      navigate(`/lobby/${state.roomCode}`);
    }
  }, [state.gameState, state.roomCode, navigate]);

  if (!show) return null;

  const results = [...state.finalResults].sort((a, b) => b.score - a.score);
  const winner = results[0];

  const handleHome = () => {
    resetGame();
    navigate('/');
  };

  const handlePlayAgain = () => {
    if (!isHost || !socket || !state.roomCode) return;
    replayRequested.current = true;
    socket.emit(CLIENT_EVENTS.RESTART_GAME, { roomCode: state.roomCode });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center
                    bg-slate-900/90 backdrop-blur-md overflow-hidden p-2 sm:p-3">
      <div className="glass-panel p-2.5 sm:p-3 w-full max-w-sm animate-pop-in text-center
                      max-h-full overflow-y-auto overscroll-contain">
        <div className="relative flex justify-center mb-1 text-amber-300">
          <div className="absolute inset-0 blur-xl bg-amber-400/10 rounded-full" />
          <Icon name="trophy" size={23}/>
        </div>
        <h1 className="text-lg font-display font-[900] text-white mb-0.5">
          Game Over!
        </h1>
        <p className="text-brand-300 text-[11px] font-display font-bold mb-1.5">
          {winner?.nickname} wins with {winner?.score} pts!
        </p>

        {/* A little doodle parade to celebrate the finished game. */}
        <div className="flex items-end justify-center gap-2 mb-2 py-0">
          {results.slice(0, 3).map((player, idx) => (
            <div key={player.socketId} className="flex flex-col items-center gap-1"
                 style={{ transform: idx === 0 ? 'translateY(-4px)' : 'none' }}>
              <div className={`rounded-2xl border p-1.5 ${PLACES[idx].panel} ${PLACES[idx].glow}`}>
                <CharacterAvatar characterId={player.characterId} size={idx === 0 ? 32 : 28} />
              </div>
              <span className={`text-[9px] font-display font-black tracking-wider ${PLACES[idx].color}`}>
                {PLACES[idx].label}
              </span>
            </div>
          ))}
        </div>

        {/* Top three receive podium-style places; everyone else remains ranked by score. */}
        <div className="space-y-1 mb-2.5">
          {results.map((player, idx) => {
            const isMe = player.socketId === state.mySocketId;
            const place = PLACES[idx];
            return (
              <div
                key={player.socketId}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all duration-300
                  ${place ? place.panel : 'bg-white/5 border-white/10'}
                  ${isMe ? 'ring-2 ring-brand-400/50' : ''}`}
              >
                <span className={`text-xs w-8 text-left flex-shrink-0 font-display font-black ${place?.color || 'text-slate-400'}`}>
                  {idx < 3 ? idx + 1 : `#${idx + 1}`}
                </span>
                <span className="flex-1 text-left font-display font-bold text-xs text-white truncate">
                  {player.nickname}
                  {isMe && <span className="ml-1 text-[10px] text-brand-300">(you)</span>}
                </span>
                <span className="text-xs font-display font-bold text-white tabular-nums">
                  {player.score} <span className="text-[9px] text-slate-400 font-normal">pts</span>
                </span>
              </div>
            );
          })}
        </div>

        {isHost ? (
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <button onClick={handlePlayAgain} className="btn-primary px-3 py-1.5 text-[11px]">
              <Icon name="refresh-cw" size={14}/> Play Again
            </button>
            <button onClick={handleHome} className="btn-ghost px-3 py-1.5 text-[11px]">
              <Icon name="home" size={14}/> Back to Home
            </button>
          </div>
        ) : (
          <p className="text-[11px] text-slate-400 font-body">
            Waiting for the host to start another game…
          </p>
        )}
      </div>
    </div>
  );
}

function spawnConfetti() {
  // GameEnd is mounted in both responsive layouts; avoid spawning the effect twice.
  if (document.querySelector('.confetti-piece')) return;

  const colors = ['#d946ef', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#ec4899'];
  for (let i = 0; i < 80; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
    el.style.width  = Math.random() * 10 + 6 + 'px';
    el.style.height = Math.random() * 10 + 6 + 'px';
    el.style.animationDuration = Math.random() * 2 + 2 + 's';
    el.style.animationDelay   = Math.random() * 1.5 + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
}
