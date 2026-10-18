import { useGame } from '../../context/GameContext';
import Icon from '../ui/Icon';

export default function RoundEnd() {
  const { state } = useGame();
  const shown = state.gameState === 'ROUND_END' && state.lastRoundResult;
  if (!shown) return null;

  const { word, reason, roundScores, players } = state.lastRoundResult;

  const reasonText = {
    time_up: <><Icon name="clock" size={13} className="inline mr-1" />Time is up!</>,
    all_guessed: <><Icon name="check" size={13} className="inline mr-1" />Everyone guessed!</>,
    drawer_disconnected: <><Icon name="zap" size={13} className="inline mr-1" />Drawer disconnected</>,
  }[reason] || "Round over!";

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center
                    bg-slate-900/80 backdrop-blur-sm rounded-xl p-2">
      <div className="glass-panel p-4 w-full max-w-xs animate-pop-in text-center">
        <p className="text-[11px] text-slate-400 mb-0.5 font-body">{reasonText}</p>
        <h2 className="text-sm font-display font-bold text-white mb-0.5">
          The word was:
        </h2>
        <p className="text-xl font-display font-[900] text-amber-300
                      uppercase tracking-wider mb-3">
          {word}
        </p>

        <div className="space-y-1 max-h-32 overflow-y-auto">
          {players
            .filter((p) => roundScores[p.socketId])
            .sort((a, b) => (roundScores[b.socketId] || 0) - (roundScores[a.socketId] || 0))
            .map((p) => (
              <div
                key={p.socketId}
                className="flex items-center justify-between px-3 py-1.5
                           bg-white/5 rounded-lg border border-white/10"
              >
                <span className="font-display font-bold text-white text-xs">
                  {p.nickname}
                </span>
                <span className="text-emerald-400 font-display font-bold text-xs">
                  +{roundScores[p.socketId]}
                </span>
              </div>
            ))}
        </div>

        <p className="mt-3 text-slate-400 text-[11px] font-body animate-pulse">
          Next round starting…
        </p>
      </div>
    </div>
  );
}
