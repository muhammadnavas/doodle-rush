import { useGame } from '../../context/GameContext';
import Icon from '../ui/Icon';

const COLORS = [
  '#111827', '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff',
  '#6b7280', '#7f1d1d', '#7c2d12', '#854d0e', '#14532d',
  '#164e63', '#1e3a8a', '#4c1d95', '#831843', '#f1f5f9',
];

const BRUSH_SIZES = [4, 8, 14, 22, 32];

const TOOLS = [
  { id: 'brush',  icon: 'pencil', label: 'Brush'  },
  { id: 'eraser', icon: 'eraser', label: 'Eraser' },
];

export default function DrawingTools({
  tool, setTool, color, setColor, brushSize, setBrushSize, onClear, onUndo,
}) {
  const { state } = useGame();
  const isDrawer       = state.mySocketId === state.drawerId;
  const isDrawingPhase = state.gameState === 'DRAWING';

  if (!isDrawer || !isDrawingPhase) return null;

  return (
    /* Horizontally scrollable on mobile so nothing wraps awkwardly */
    <div className="dr-drawing-tools flex items-center gap-2 px-2 sm:px-3 py-1.5 sm:py-2
                    bg-slate-800/90 border-t border-slate-700/60
                    overflow-x-auto scrollbar-none flex-shrink-0">

      {/* ── Tool selector ── */}
      <div className="flex gap-1 flex-shrink-0">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            title={t.label}
            aria-label={t.label}
            aria-pressed={tool === t.id}
            className={`tool-btn text-sm w-9 h-9 sm:w-10 sm:h-10
              ${tool === t.id ? 'tool-btn-active' : ''}`}
          >
            <Icon name={t.icon} size={17} />
          </button>
        ))}
      </div>

      <div className="h-5 w-px bg-white/20 flex-shrink-0" />

      {/* ── Brush sizes ── */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {BRUSH_SIZES.map((size) => (
          <button
            key={size}
            onClick={() => setBrushSize(size)}
            aria-label={`Brush size ${size}`}
            className={`flex items-center justify-center rounded-full transition-all duration-150 border-2 flex-shrink-0
              ${brushSize === size
                ? 'border-brand-400 bg-brand-500/30'
                : 'border-white/20 bg-white/10 hover:border-brand-300'
              }`}
            style={{ width: 25, height: 25 }}
          >
            <span
              className="rounded-full"
              style={{
                width:  Math.max(3, size * 0.55),
                height: Math.max(3, size * 0.55),
                backgroundColor: tool === 'eraser' ? '#6b7280' : color,
              }}
            />
          </button>
        ))}
      </div>

      <div className="h-5 w-px bg-white/20 flex-shrink-0" />

      {/* ── Color palette ── */}
      <div className="flex gap-1 flex-shrink-0 flex-wrap" style={{ maxWidth: 176 }}>
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => { setColor(c); setTool('brush'); }}
            aria-label={`Color ${c}`}
            title={c}
            className={`rounded-md transition-all duration-150 border-2 flex-shrink-0
              ${color === c && tool === 'brush'
                ? 'border-white scale-125 shadow-lg'
                : 'border-transparent hover:scale-110'
              }`}
            style={{ width: 18, height: 18, backgroundColor: c }}
          />
        ))}
      </div>

      <div className="h-5 w-px bg-white/20 flex-shrink-0" />

      {/* ── Undo ── */}
      <button
        onClick={onUndo}
        className="tool-btn text-sm w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0"
        aria-label="Undo last stroke (Ctrl+Z)"
        title="Undo (Ctrl+Z)"
      >
        <Icon name="undo" size={16} />
      </button>

      {/* ── Clear ── */}
      <button
        onClick={onClear}
        className="btn-danger text-xs px-2.5 py-1.5 flex items-center gap-1 flex-shrink-0 whitespace-nowrap"
        aria-label="Clear canvas"
      >
        <Icon name="trash" size={14} /> <span className="hidden xs:inline">Clear</span>
      </button>
    </div>
  );
}
