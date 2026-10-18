import { useGame } from '../../context/GameContext';
import { useSocketContext } from '../../context/SocketContext';
import { CLIENT_EVENTS } from '../../constants/events';

export default function WordChooser() {
  const { state } = useGame();
  const { socket } = useSocketContext();

  const isDrawer = state.mySocketId === state.drawerId;
  const show = state.gameState === 'CHOOSING_WORD' && isDrawer && state.wordChoices?.length > 0;

  if (!show) return null;

  const handleChoose = (word) => {
    if (!socket || !state.roomCode) return;
    socket.emit(CLIENT_EVENTS.SELECT_WORD, { roomCode: state.roomCode, word });
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center z-20
                    bg-slate-900/55 backdrop-blur-[2px] rounded-xl p-2 sm:p-3">
      <div className="glass-panel p-3 sm:p-4 w-full max-w-[min(88%,340px)] animate-pop-in text-center max-h-full overflow-y-auto">
        <div className="text-xl sm:text-2xl mb-1">📝</div>
        <h2 className="text-sm sm:text-base font-display font-bold text-white mb-0.5">
          Choose a word!
        </h2>
        <p className="text-slate-400 text-[10px] sm:text-[11px] mb-2 sm:mb-3 font-body">
          Pick the word you want to draw
        </p>

        <div className="flex flex-col gap-1.5 sm:gap-2">
          {state.wordChoices.map((word) => (
            <button
              key={word}
              onClick={() => handleChoose(word)}
              id={`word-choice-${word}`}
              className="w-full min-h-10 py-2 rounded-lg font-display font-bold
                         text-xs sm:text-sm text-white
                         bg-gradient-to-r from-brand-600 to-brand-500
                         hover:from-brand-500 hover:to-brand-400
                         border border-brand-400/30 shadow-md shadow-brand-500/20
                         transition-all duration-150 active:scale-95 hover:scale-[1.02]"
            >
              {word}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
