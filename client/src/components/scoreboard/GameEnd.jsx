import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../../context/GameContext';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function GameEnd() {
  const { state, resetGame } = useGame();
  const navigate = useNavigate();

  const show = state.gameState === 'GAME_END' && state.finalResults;

  useEffect(() => {
    if (!show) return;
    spawnConfetti();
  }, [show]);

  if (!show) return null;

  const winner = state.finalResults[0];

  const handleHome = () => {
    navigate('/');
    resetGame();
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center
                    bg-slate-900/90 backdrop-blur-md rounded-xl overflow-hidden p-3">
      <div className="glass-panel p-5 sm:p-8 w-full max-w-lg animate-pop-in text-center
                      max-h-full overflow-y-auto">
        <div className="text-4xl sm:text-6xl mb-2">🏆</div>
        <h1 className="text-2xl sm:text-4xl font-display font-[900] text-white mb-1">
          Game Over!
        </h1>
        <p className="text-brand-300 text-base sm:text-lg font-display font-bold mb-5">
          {winner?.nickname} wins with {winner?.score} pts!
        </p>

        {/* Leaderboard */}
        <div className="space-y-2 mb-6">
          {state.finalResults.map((player, idx) => {
            const isMe = player.socketId === state.mySocketId;
            return (
              <div
                key={player.socketId}
                className={`flex items-center gap-3 sm:gap-4 px-3 sm:px-5 py-2.5 sm:py-3
                            rounded-xl border transition-all duration-300
                  ${idx === 0 ? 'bg-amber-400/20 border-amber-400/50' : ''}
                  ${idx === 1 ? 'bg-slate-400/10 border-slate-400/30' : ''}
                  ${idx === 2 ? 'bg-orange-700/20 border-orange-600/30' : ''}
                  ${idx > 2   ? 'bg-white/5 border-white/10' : ''}
                  ${isMe      ? 'ring-2 ring-brand-400/50' : ''}
                `}
              >
                <span className="text-xl sm:text-2xl w-7">{MEDALS[idx] ?? `${idx + 1}.`}</span>
                <span className={`flex-1 text-left font-display font-bold text-sm sm:text-lg
                  ${isMe ? 'text-brand-300' : 'text-white'}`}>
                  {player.nickname}
                  {isMe && <span className="ml-1 text-xs text-brand-400">(you)</span>}
                </span>
                <span className="text-base sm:text-xl font-display font-bold text-white tabular-nums">
                  {player.score}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3 justify-center">
          <button onClick={handleHome} className="btn-primary px-5 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base">
            🏠 Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

function spawnConfetti() {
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
