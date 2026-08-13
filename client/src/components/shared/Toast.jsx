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
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-sm
                  shadow-xl text-sm font-body animate-slide-up max-w-xs ${VARIANTS[variant]}`}
    >
      <span className="text-lg font-bold">{ICONS[variant]}</span>
      <span className="flex-1">{message}</span>
      <button
        onClick={() => removeToast(id)}
        className="text-white/70 hover:text-white ml-1 text-xs"
      >
        ✕
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { state } = useGame();

  return (
    <div className="fixed top-4 right-4 z-[999] flex flex-col gap-2 pointer-events-none">
      {state.toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <Toast {...t} />
        </div>
      ))}
    </div>
  );
}
