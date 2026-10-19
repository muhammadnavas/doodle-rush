import { useEffect, useState } from 'react';
import { useGame } from '../../context/GameContext';
import { useSocketContext } from '../../context/SocketContext';
import { CLIENT_EVENTS } from '../../constants/events';
import Icon from '../ui/Icon';

export default function WordChooser() {
  const { state } = useGame();
  const { socket, isConnected, isOnline } = useSocketContext();
  const [selectingWord, setSelectingWord] = useState(null);
  const isDrawer = state.mySocketId === state.drawerId;
  const show = state.gameState === 'CHOOSING_WORD' && isDrawer && state.wordChoices?.length > 0;

  useEffect(() => {
    setSelectingWord(null);
  }, [state.gameState, state.roundIndex, state.drawerId]);

  if (!show) return null;

  const handleChoose = (word) => {
    if (!socket || !socket.connected || !isConnected || !isOnline || selectingWord) return;
    setSelectingWord(word);
    socket.emit(CLIENT_EVENTS.SELECT_WORD, { roomCode: state.roomCode, word }, (response) => {
      if (response?.error) setSelectingWord(null);
    });
    // Safety unlock in case the server version does not acknowledge events.
    window.setTimeout(() => setSelectingWord((current) => current === word ? null : current), 2500);
  };

  const disabled = !socket?.connected || !isConnected || !isOnline || selectingWord !== null;

  return (
    <div className="dr-word-overlay absolute inset-0 flex items-center justify-center z-20 p-3 sm:p-5" role="dialog" aria-modal="true" aria-labelledby="dr-word-title">
      <div className="dr-word-card w-full max-w-[360px] text-center">
        <div className="dr-word-icon"><Icon name="pencil" size={22} /></div>
        <span className="dr-word-kicker">YOUR TURN</span>
        <h2 id="dr-word-title" className="dr-word-title font-display font-bold">Choose a word</h2>
        <p className="dr-word-description">{!isOnline || !isConnected ? 'Reconnecting…' : selectingWord ? 'Starting your drawing…' : 'Select one option to start drawing'}</p>
        <div className="flex flex-col gap-2">
          {state.wordChoices.map((word) => (
            <button key={word} type="button" onClick={() => handleChoose(word)} disabled={disabled} id={`word-choice-${word}`}
              aria-pressed={selectingWord === word}
              className="dr-word-option w-full rounded-xl font-display font-bold text-sm sm:text-base disabled:opacity-60 disabled:cursor-wait">
              {selectingWord === word ? 'Starting…' : word}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
