import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../context/GameContext';
import { useSocketContext } from '../../context/SocketContext';
import { CLIENT_EVENTS } from '../../constants/events';
import Icon from '../ui/Icon';

export default function ChatPanel() {
  const { state } = useGame();
  const { socket } = useSocketContext();
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  const isDrawer = state.mySocketId === state.drawerId;
  const isActiveTurn = state.gameState === 'CHOOSING_WORD' || state.gameState === 'DRAWING';
  const hasGuessed = state.gameState === 'DRAWING' && state.hasGuessedThisRound;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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

  const canGuess = state.gameState === 'DRAWING' && !isDrawer && !hasGuessed;
  const canChat = state.gameState === 'DRAWING' && !isDrawer;

  return (
    <div dir="ltr" className="flex flex-col h-full min-h-0 w-full min-w-0">
      <div dir="ltr" className="flex-1 min-h-0 min-w-0 overflow-y-auto overscroll-contain px-2.5 py-2 space-y-1">
        {state.chatMessages.length === 0 && (
          <p className="text-center text-slate-500 text-xs mt-4 font-body">Game chat will appear here</p>
        )}
        {state.chatMessages.map((msg, i) => (
          <ChatMessage key={i} msg={msg} mySocketId={state.mySocketId} players={state.players} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div dir="ltr" className="flex-shrink-0 border-t border-slate-700/60 px-2.5 py-2">
        {isDrawer && isActiveTurn ? (
          <p className="text-center text-xs text-slate-500 font-body py-1">
            {state.gameState === 'CHOOSING_WORD'
              ? 'Choose a word first — chat is disabled during your turn.'
              : "You're drawing — watch others guess!"}
          </p>
        ) : (
          <>
            {hasGuessed && (
              <div className="flex items-center justify-center gap-1.5 mb-2 text-[11px] text-emerald-400">
                <span className="inline-flex h-4 w-4 items-center justify-center flex-shrink-0" aria-hidden="true">
                  <Icon name="check" size={14} />
                </span>
                <span>You guessed it! You can keep chatting.</span>
              </div>
            )}
            <form onSubmit={sendMessage} dir="ltr" className="flex w-full min-w-0 items-center gap-1.5">
              <input
                type="text"
                dir="ltr"
                inputMode="text"
                autoComplete="off"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={canGuess ? 'Type your guess…' : canChat ? 'Chat with players…' : 'Chat…'}
                maxLength={100}
                style={{ direction: "ltr", unicodeBidi: "plaintext", textAlign: "left" }}
                className="chat-composer-input block h-11 min-h-0 min-w-0 flex-1 w-0 px-3 py-2 rounded-xl
                           bg-slate-950/50 border border-slate-600 text-white placeholder-white/40
                           text-base font-body focus:outline-none focus:border-brand-400 transition-colors"
                aria-label={canGuess ? 'Enter your guess or chat message' : 'Chat message'}
                id="chat-input"
              />
              <button type="submit" aria-label="Send message" title="Send message"
                className="chat-composer-send flex h-11 w-11 min-h-0 min-w-0 flex-shrink-0 items-center justify-center
                           rounded-xl border border-fuchsia-400/40 bg-fuchsia-500 text-white hover:bg-fuchsia-400 active:scale-95">
                <Icon name="send" size={18} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function ChatMessage({ msg, mySocketId, players }) {
  switch (msg.type) {
    case 'guessed': {
      // The guesser already receives their own `your_correct` celebration.
      // Hide the broadcast copy for that same player to avoid duplicate messages.
      if (msg.playerId === mySocketId) return null;
      const player = players.find((item) => item.socketId === msg.playerId);
      return (
        <div dir="ltr" className="flex items-center gap-2 py-0.5 animate-slide-up">
          <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center text-emerald-300" aria-hidden="true">
            <Icon name="check" size={18} />
          </span>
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
        <div dir="ltr" className="flex items-center gap-2 py-1 bg-emerald-500/20 rounded-lg px-2 animate-bounce-in">
          <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center text-emerald-300" aria-hidden="true">
            <Icon name="check" size={18} />
          </span>
          <span className="text-emerald-300 text-sm font-display font-bold">You got it! +{msg.points} pts</span>
        </div>
      );
    }

    case 'chat': {
      return (
        <div dir="ltr" className={`flex items-center gap-1.5 min-w-0 text-sm font-body py-0.5 ${msg.postGuess ? 'opacity-60' : ''}`}>
          <span className={`flex-shrink-0 font-semibold ${msg.playerId === mySocketId ? 'text-brand-300' : 'text-slate-300'}`}>{msg.nickname}:</span>
          <span dir="auto" className="min-w-0 text-slate-200 break-words">{msg.message}</span>
        </div>
      );
    }

    case 'close': {
      return (
        <div dir="ltr" className="flex flex-wrap items-center gap-1.5 min-w-0 text-sm font-body py-0.5">
          <span className={`flex-shrink-0 font-semibold ${msg.playerId === mySocketId ? 'text-amber-300' : 'text-slate-300'}`}>{msg.nickname}:</span>
          <span dir="auto" className="min-w-0 text-slate-200 break-words">{msg.message}</span>
          <span className="inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">Close!</span>
        </div>
      );
    }

    case 'reaction': {
      const player = players.find((item) => item.socketId === msg.playerId);
      return (
        <div className="flex items-center gap-2 py-0.5 text-xs text-slate-300 animate-slide-up">
          <span className="font-semibold text-slate-200">{msg.nickname}</span>
          <Icon name={msg.reaction === 'like' ? 'thumb-up' : 'thumb-down'} size={14} />
          <span>{msg.reaction === 'like' ? 'liked' : 'disliked'} the drawing</span>
        </div>
      );
    }

    case 'system':
      return <p className="chat-bubble-system">{msg.message}</p>;

    default:
      return null;
  }
}
