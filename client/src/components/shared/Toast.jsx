import { useEffect } from 'react';
import { useGame } from '../../context/GameContext';

const VARIANTS = {
  error:   'bg-red-500/90 border-red-400 text-white',
  success: 'bg-emerald-500/90 border-emerald-400 text-white',
  info:    'bg-brand-500/90 border-brand-400 text-white',
  warn:    'bg-amber-500/90 border-amber-400 text-white',
};

const ICONS = {
  error:   '✕',
  success: '✓',
  info:    'ℹ',
  warn:    '⚠',
};

function Toast({ id, message, variant = 'info' }) {
  const { removeToast } = useGame();

  useEffect(() => {
    const t = setTimeout(() => removeToast(id), 4000);
    return () => clearTimeout(t);
  }, [id, removeToast]);

  return (
    <div
      className={`flex w-full items-start gap-2.5 px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl border backdrop-blur-sm
                  shadow-xl text-xs sm:text-sm font-body animate-slide-up max-w-[360px] ${VARIANTS[variant]}`}
    >
      <span className="flex-shrink-0 text-base font-bold leading-5">{ICONS[variant]}</span>
      <span className="min-w-0 flex-1 break-words leading-snug">{message}</span>
      <button
        onClick={() => removeToast(id)}
        aria-label="Dismiss notification"
        className="ml-1 flex-shrink-0 p-0.5 text-white/70 hover:text-white text-xs"
      >
        ✕
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { state } = useGame();

  return (
    <div className="fixed top-3 left-3 right-3 sm:left-auto sm:right-4 sm:top-4 z-[999] flex flex-col items-stretch sm:items-end gap-2 pointer-events-none">
      {state.toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto w-full sm:w-auto">
          <Toast {...t} />
        </div>
      ))}
    </div>
  );
}
