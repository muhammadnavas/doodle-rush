import { useGame } from '../../context/GameContext';
import { useSocketContext } from '../../context/SocketContext';
import { CLIENT_EVENTS } from '../../constants/events';
import Icon from '../ui/Icon';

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
    <div className="dr-word-overlay absolute inset-0 flex items-center justify-center z-20 rounded-xl p-3">
      <div className="dr-word-card w-full max-w-[340px] text-center">
        <div className="dr-word-icon"><Icon name="pencil" size={22} /></div>
        <h2 className="text-base sm:text-lg font-display font-bold mb-1">Choose a word</h2>
        <p className="dr-word-description text-xs sm:text-sm mb-4">Pick the word you want to draw</p>
        <div className="flex flex-col gap-2">
          {state.wordChoices.map((word) => (
            <button key={word} onClick={() => handleChoose(word)} id={`word-choice-${word}`}
              className="dr-word-option w-full rounded-xl font-display font-bold text-sm sm:text-base">
              {word}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
