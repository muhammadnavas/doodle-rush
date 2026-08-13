import { useGame } from '../../context/GameContext';

export default function RoundEnd() {
  const { state } = useGame();
  const shown = state.gameState === 'ROUND_END' && state.lastRoundResult;
  if (!shown) return null;

  const { word, reason, roundScores, players } = state.lastRoundResult;

  const reasonText = {
    time_up: "⏰ Time's up!",
    all_guessed: '🎉 Everyone guessed!',
    drawer_disconnected: '⚡ Drawer disconnected',
  }[reason] || 'Round over!';

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center
                    bg-slate-900/80 backdrop-blur-sm rounded-xl p-3">
      <div className="glass-panel p-5 sm:p-8 w-full max-w-md animate-pop-in text-center">
        <p className="text-xs sm:text-sm text-slate-400 mb-1 font-body">{reasonText}</p>
        <h2 className="text-xl sm:text-3xl font-display font-bold text-white mb-1">
          The word was:
        </h2>
        <p className="text-2xl sm:text-4xl font-display font-[900] text-amber-300
                      uppercase tracking-widest mb-5">
          {word}
        </p>

        <div className="space-y-2 max-h-40 overflow-y-auto">
          {players
            .filter((p) => roundScores[p.socketId])
            .sort((a, b) => (roundScores[b.socketId] || 0) - (roundScores[a.socketId] || 0))
            .map((p) => (
              <div
                key={p.socketId}
                className="flex items-center justify-between px-3 sm:px-4 py-2
                           bg-white/5 rounded-xl border border-white/10"
              >
                <span className="font-display font-bold text-white text-sm sm:text-base">
                  {p.nickname}
                </span>
                <span className="text-emerald-400 font-display font-bold text-sm sm:text-base">
                  +{roundScores[p.socketId]}
                </span>
              </div>
            ))}
        </div>

        <p className="mt-4 text-slate-400 text-xs sm:text-sm font-body animate-pulse">
          Next round starting…
        </p>
      </div>
    </div>
  );
}
