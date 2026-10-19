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
      className={`fixed top-2 left-1/2 -translate-x-1/2 z-[100] flex w-max max-w-[calc(100vw-20px)] flex-nowrap items-center justify-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] sm:text-xs font-bold leading-none shadow-lg backdrop-blur-md ${reconnecting ? 'border-amber-300/40 bg-slate-950/95 text-amber-200' : 'border-emerald-300/40 bg-slate-950/95 text-emerald-200'}`}>
      <span className="flex-shrink-0"><Icon name={reconnecting ? 'alert' : 'check'} size={12} /></span>
      <span className="min-w-0 whitespace-nowrap text-center">{reconnecting ? (isOnline ? 'Connection lost — reconnecting…' : 'You’re offline — waiting for internet…') : 'Connection restored'}</span>
    </div>
  );
}
