import { useGame } from '../../context/GameContext';
import { useTimer } from '../../hooks/useTimer';
import { useSocketContext } from '../../context/SocketContext';

export default function GameHeader() {
  const { state } = useGame();
  const { isConnected, isOnline, connectionError } = useSocketContext();
  const { secondsLeft, fraction, isExpired } = useTimer(state.roundEndTime, state.roundStartTime);

  const isDrawer = state.mySocketId === state.drawerId;
  const isWarning = secondsLeft <= 15 && secondsLeft > 0;
  const isDanger  = secondsLeft <= 5  && secondsLeft > 0;

  const RADIUS       = 18;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const strokeOffset  = CIRCUMFERENCE * (1 - fraction);

  return (
    <header className="relative flex items-center justify-between gap-2 px-3 py-1
                       bg-slate-800/90 border-b border-slate-700/60 backdrop-blur-md
                       min-h-[44px]">

      {(!isConnected || !isOnline) && (
        <div role="status" aria-live="polite" className="absolute left-1/2 top-full z-50 -translate-x-1/2 mt-1 rounded-full border border-amber-400/30 bg-slate-950/95 px-3 py-1 text-[10px] text-amber-200 shadow-lg whitespace-nowrap">
          {!isOnline ? 'Offline — check your internet' : connectionError || 'Reconnecting to game…'}
        </div>
      )}

      {/* Round indicator replaces the logo to keep game context visible */}
      <div className="flex flex-col items-start justify-center flex-shrink-0 min-w-[44px] sm:min-w-[86px]">
        <span className="text-[10px] sm:text-xs font-display font-bold text-slate-200 whitespace-nowrap">
          Round {state.roundIndex} of {state.totalRounds}
        </span>
        <span className="text-[8px] sm:text-[10px] text-slate-500 uppercase tracking-wider">Game</span>
      </div>

      {/* Center — word / status */}
      <div className="flex flex-col items-center flex-1 min-w-0 text-center">

        {state.gameState === 'DRAWING' && (
          <>
            {/* Word display */}
            <div className="font-display font-bold tracking-[0.18em] sm:tracking-[0.28em]
                            text-sm sm:text-xl text-white/90 leading-tight truncate max-w-full">
              {isDrawer
                ? <span className="text-emerald-300">{state.currentWord}</span>
                : <span>{state.hint ?? state.maskedWord ?? '_ _ _'}</span>
              }
            </div>
            <div className="text-[9px] sm:text-xs text-slate-400 font-body leading-tight">
              {isDrawer
                ? <span className="text-brand-300 font-semibold">You're drawing!</span>
                : <span className="truncate">{state.drawerNickname} is drawing</span>
              }
            </div>
          </>
        )}

        {state.gameState === 'CHOOSING_WORD' && (
          <p className="text-xs sm:text-sm text-slate-300 font-body animate-pulse truncate max-w-full">
            {state.drawerNickname} is choosing…
          </p>
        )}

        {state.gameState === 'ROUND_END' && (
          <p className="text-xs sm:text-sm text-amber-300 font-display font-bold">Round ended!</p>
        )}
      </div>

      {/* Timer */}
      <div className="flex items-center justify-end flex-shrink-0 min-w-[44px]">
        {(state.gameState === 'DRAWING' || state.gameState === 'CHOOSING_WORD') && (
          <div className="relative flex items-center justify-center">
            {/* Smaller ring on mobile */}
            <svg width="38" height="38" className="-rotate-90 sm:w-[46px] sm:h-[46px]">
              <circle cx="19" cy="19" r={RADIUS - 3} fill="transparent" stroke="#334155" strokeWidth="3"/>
              <circle
                cx="19" cy="19" r={RADIUS - 3}
                fill="transparent"
                stroke={isDanger ? '#ef4444' : isWarning ? '#f59e0b' : '#a855f7'}
                strokeWidth="3"
                strokeDasharray={2 * Math.PI * (RADIUS - 3)}
                strokeDashoffset={2 * Math.PI * (RADIUS - 3) * (1 - fraction)}
                className="timer-ring"
                strokeLinecap="round"
              />
            </svg>
            <span className={`absolute text-[11px] sm:text-sm font-display font-bold
              ${isDanger ? 'text-red-400 animate-pulse-fast' : isWarning ? 'text-amber-400' : 'text-white'}`}>
              {isExpired ? '0' : secondsLeft}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
