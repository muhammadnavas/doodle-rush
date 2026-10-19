import { useEffect, useState } from 'react';
import { useGame } from '../../context/GameContext';
import { useSocketContext } from '../../context/SocketContext';
import Icon from '../ui/Icon';

export default function ConnectionStatus() {
  const { state } = useGame();
  const { isConnected, isOnline } = useSocketContext();
  const [showRestored, setShowRestored] = useState(false);
  const [wasDisconnected, setWasDisconnected] = useState(false);

  useEffect(() => {
    if (!state.roomCode) {
      setWasDisconnected(false);
      setShowRestored(false);
      return;
    }
    if (!isOnline || !isConnected) {
      setWasDisconnected(true);
      setShowRestored(false);
      return;
    }
    if (wasDisconnected) {
      setShowRestored(true);
      setWasDisconnected(false);
    }
  }, [state.roomCode, isOnline, isConnected, wasDisconnected]);

  useEffect(() => {
    if (!showRestored) return;
    const timeout = window.setTimeout(() => setShowRestored(false), 2200);
    return () => window.clearTimeout(timeout);
  }, [showRestored]);

  if (!state.roomCode || (isOnline && isConnected && !showRestored)) return null;

  const reconnecting = !isOnline || !isConnected;
  return (
    <div role="status" aria-live="polite"
      className={`fixed top-2 left-1/2 -translate-x-1/2 z-[100] flex w-max max-w-[calc(100vw-24px)] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-[11px] sm:text-xs font-bold leading-tight shadow-xl backdrop-blur-md ${reconnecting ? 'border-amber-300/40 bg-slate-950/95 text-amber-200' : 'border-emerald-300/40 bg-slate-950/95 text-emerald-200'}`}>
      <span className="flex-shrink-0"><Icon name={reconnecting ? 'alert' : 'check'} size={14} /></span>
      <span className="min-w-0 text-center leading-tight break-words">{reconnecting ? (isOnline ? 'Connection lost — reconnecting…' : 'You’re offline — waiting for internet…') : 'Connection restored'}</span>
    </div>
  );
}
