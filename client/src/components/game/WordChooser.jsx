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
                    bg-slate-900/80 backdrop-blur-sm rounded-xl p-3">
      <div className="glass-panel p-5 sm:p-8 w-full max-w-sm animate-pop-in text-center">
        <div className="text-3xl sm:text-4xl mb-2">📝</div>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-white mb-1">
          Choose a word!
        </h2>
        <p className="text-slate-400 text-xs sm:text-sm mb-5 font-body">
          Pick the word you want to draw
        </p>

        <div className="flex flex-col gap-2.5">
          {state.wordChoices.map((word) => (
            <button
              key={word}
              onClick={() => handleChoose(word)}
              id={`word-choice-${word}`}
              className="w-full py-3 sm:py-4 rounded-xl font-display font-bold
                         text-lg sm:text-xl text-white
                         bg-gradient-to-r from-brand-600 to-brand-500
                         hover:from-brand-500 hover:to-brand-400
                         border border-brand-400/30 shadow-lg shadow-brand-500/20
                         transition-all duration-150 active:scale-95 hover:scale-105"
            >
              {word}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
