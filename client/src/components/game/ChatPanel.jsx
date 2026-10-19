import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../context/GameContext';
import { useSocketContext } from '../../context/SocketContext';
import { CLIENT_EVENTS } from '../../constants/events';
import Icon from '../ui/Icon';
import CharacterAvatar from '../shared/Doodling';

/**
 * ChatPanel — shows chat messages and guess input.
 *
 * Players who have already guessed see a different message placeholder.
 * Drawer sees chat but cannot guess.
 */
export default function ChatPanel() {
  const { state } = useGame();
  const { socket } = useSocketContext();
  const [input, setInput] = useState('');
  const [drawingReaction, setDrawingReaction] = useState(null);
  const bottomRef = useRef(null);

  const isDrawer = state.mySocketId === state.drawerId;
  const isActiveTurn = state.gameState === 'CHOOSING_WORD' || state.gameState === 'DRAWING';
  const hasGuessed = state.gameState === 'DRAWING' && state.hasGuessedThisRound;

  // One reaction per player per drawing; reset when the next turn begins.
  useEffect(() => {
    setDrawingReaction(null);
  }, [state.roundIndex, state.drawerId, state.gameState]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chatMessages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim() || !socket || !state.roomCode) return;
    socket.emit(CLIENT_EVENTS.SUBMIT_GUESS, {
      roomCode: state.roomCode,
      message: input.trim(),
    });
    setInput('');
  };

  const canType =
    state.gameState === 'DRAWING' && !isDrawer;

  return (
    <div className="flex flex-col h-full">
      {!isDrawer && state.gameState === 'DRAWING' && !drawingReaction && (
        <div className="flex flex-shrink-0 items-center justify-between gap-2 border-b border-slate-700/60 bg-slate-900/50 px-3 py-2">
          <span className="text-[11px] text-slate-400">Rate this drawing</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setDrawingReaction('like')} aria-label="Like drawing" title="Like drawing"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 transition-colors hover:bg-emerald-500/25 active:scale-95">
              <Icon name="thumb-up" size={17} />
            </button>
            <button type="button" onClick={() => setDrawingReaction('dislike')} aria-label="Dislike drawing" title="Dislike drawing"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-500/15 text-rose-300 transition-colors hover:bg-rose-500/25 active:scale-95">
              <Icon name="thumb-down" size={17} />
            </button>
          </div>
        </div>
      )}
      {drawingReaction && !isDrawer && state.gameState === 'DRAWING' && (
        <div className="flex flex-shrink-0 items-center gap-2 border-b border-slate-700/60 px-3 py-1.5 text-xs text-slate-400">
          <Icon name={drawingReaction === 'like' ? 'thumb-up' : 'thumb-down'} size={14} />
          <span>You {drawingReaction === 'like' ? 'liked' : 'disliked'} this drawing</span>
        </div>
      )}

      {/* Messages list */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2 space-y-1">
        {state.chatMessages.length === 0 && (
          <p className="text-center text-slate-500 text-xs mt-4 font-body">
            Game chat will appear here
          </p>
        )}
        {state.chatMessages.map((msg, i) => (
          <ChatMessage key={i} msg={msg} mySocketId={state.mySocketId} players={state.players} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-3 py-2 border-t border-slate-700/60">
        {isDrawer && isActiveTurn ? (
          <p className="text-center text-xs text-slate-500 font-body py-1">
            {state.gameState === 'CHOOSING_WORD'
              ? 'Choose a word first — chat is disabled during your turn.'
              : "You're drawing — watch others guess!"}
          </p>
        ) : hasGuessed ? (
          <p className="text-center text-xs text-emerald-400 font-body py-1">
            <Icon name="check" size={14}/> You guessed it! Keep chatting…
          </p>
        ) : (
          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={canType ? 'Type your guess…' : 'Chat…'}
              maxLength={100}
              className="flex-1 px-3 py-2 rounded-xl bg-white/10 border border-white/20
                         text-white placeholder-white/40 text-base lg:text-sm font-body
                         focus:outline-none focus:border-brand-400 transition-colors"
              aria-label="Message input"
              id="chat-input"
            />
            <button type="submit" className="btn-primary px-3 py-2 text-sm">
              <Icon name="send" size={16}/>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function ChatMessage({ msg, mySocketId, players }) {
  switch (msg.type) {
    case 'guessed': {
      const player = players.find((item) => item.socketId === msg.playerId);
      return (
        <div className="flex items-center gap-2 py-0.5 animate-slide-up">
          {player && <CharacterAvatar characterId={player.characterId} size={24} />}
          <span className="text-emerald-300"><Icon name="check" size={18}/></span>
          <span className="text-emerald-300 text-sm font-display font-bold">
            {msg.nickname} guessed the word!
            <span className="ml-2 text-xs text-emerald-400 font-body">+{msg.points} pts</span>
          </span>
        </div>
      );
    }

    case 'your_correct': {
      const player = players.find((item) => item.socketId === mySocketId);
      return (
        <div className="flex items-center gap-2 py-1 bg-emerald-500/20 rounded-lg px-2 animate-bounce-in">
          {player && <CharacterAvatar characterId={player.characterId} size={24} />}
          <span className="text-emerald-300"><Icon name="check" size={18}/></span>
          <span className="text-emerald-200 text-sm font-display font-bold">
            You got it! +{msg.points} pts
          </span>
        </div>
      );
    }

    case 'chat': {
      const player = players.find((item) => item.socketId === msg.playerId);
      return (
        <div className={`flex items-center gap-1.5 text-sm font-body py-0.5 ${msg.postGuess ? 'opacity-60' : ''}`}>
          {player && <CharacterAvatar characterId={player.characterId} size={24} />}
          <span className={`font-semibold ${msg.playerId === mySocketId ? 'text-brand-300' : 'text-slate-300'}`}>{msg.nickname}:</span>
          <span className="text-slate-200 break-words">{msg.message}</span>
        </div>
      );
    }

    case 'system':
      return <p className="chat-bubble-system">{msg.message}</p>;

    default:
      return null;
  }
}
