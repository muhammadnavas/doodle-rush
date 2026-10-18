import { useGame } from '../../context/GameContext';
import Icon from '../ui/Icon';

/**
 * PlayerList — sidebar showing all players with scores.
 * Highlights the drawer and marks those who have guessed.
 */
export default function PlayerList() {
  const { state } = useGame();

  const sorted = [...state.players].sort((a, b) => b.score - a.score);

  return (
    <div className="flex flex-col gap-0.5 p-2 overflow-y-auto">
      <h3 className="text-[10px] font-display font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">
        Players ({state.players.filter((p) => p.connected).length}/{state.settings?.maxPlayers ?? '?'})
      </h3>

      {sorted.map((player, idx) => {
        const isMe = player.socketId === state.mySocketId;
        const isDrawer = player.socketId === state.drawerId;
        const isHost = player.socketId === state.hostSocketId;
        const isConnected = player.connected;

        // Keep guessed status separate from the bounded chat history.
        const hasGuessed =
          state.gameState === 'DRAWING' &&
          state.guessedPlayerIds.includes(player.socketId);

        return (
          <div
            key={player.socketId}
            className={`player-card transition-all duration-300 animate-slide-up !py-1.5 !px-2 !gap-1.5
              ${isMe ? 'border-brand-500/50 bg-brand-500/10' : ''}
              ${isDrawer ? 'border-amber-400/50 bg-amber-400/10' : ''}
              ${!isConnected ? 'opacity-40' : ''}
              ${hasGuessed ? 'border-emerald-400/50 bg-emerald-400/10' : ''}
            `}
          >
            {/* Rank */}
            <span className="text-[10px] text-slate-500 w-3 text-center font-mono flex-shrink-0">
              {idx + 1}
            </span>

            {/* Avatar circle */}
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-display font-bold flex-shrink-0"
              style={{ backgroundColor: stringToColor(player.nickname) }}
            >
              {player.nickname.charAt(0).toUpperCase()}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1 flex-wrap">
                <span className={`text-xs font-display font-bold truncate ${isMe ? 'text-brand-300' : 'text-white'}`}>
                  {player.nickname}
                </span>
                {isHost && (
                  <span className="text-[9px] bg-amber-400/20 text-amber-300 rounded px-0.5 border border-amber-400/30">
                    <Icon name="crown" size={12} />
                  </span>
                )}
                {isDrawer && state.gameState !== 'LOBBY' && (
                  <span className="text-[9px] bg-purple-400/20 text-purple-300 rounded px-0.5 border border-purple-400/30">
                    <Icon name="pencil" size={12} />
                  </span>
                )}
                {hasGuessed && (
                  <span className="text-[10px] text-emerald-400"><Icon name="check" size={12}/></span>
                )}
              </div>
            </div>

            {/* Score */}
            <span className="text-xs font-display font-bold text-white tabular-nums">
              {player.score}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Deterministic color from nickname string */
function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash) % 360;
  return `hsl(${h}, 60%, 45%)`;
}
