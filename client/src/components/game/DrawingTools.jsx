import { useState } from 'react';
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
  { id: 'brush', icon: 'pencil', label: 'Brush' },
  { id: 'eraser', icon: 'eraser', label: 'Eraser' },
];

export default function DrawingTools({ tool, setTool, color, setColor, brushSize, setBrushSize, onClear, onUndo }) {
  const { state } = useGame();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const isDrawer = state.mySocketId === state.drawerId;
  const isDrawingPhase = state.gameState === 'DRAWING';
  if (!isDrawer || !isDrawingPhase) return null;

  const squareButtonStyle = { aspectRatio: '1 / 1', height: 'auto', minHeight: 0, alignSelf: 'center' };

  return (
    <div className="dr-drawing-tools flex flex-col gap-2 px-2 sm:px-3 py-2 bg-slate-800/90 border-t border-slate-700/60 flex-shrink-0">
      <div className="dr-tool-controls flex items-center gap-2 min-w-0">
        <div className="flex gap-1 flex-shrink-0">
          {TOOLS.map((t) => (
            <button type="button" key={t.id} onClick={() => setTool(t.id)} title={t.label} aria-label={t.label}
              aria-pressed={tool === t.id}
              className={`tool-btn text-sm !w-7 !h-7 sm:!w-8 sm:!h-8 !aspect-square ${tool === t.id ? 'tool-btn-active' : ''}`}
              style={squareButtonStyle}>
              <Icon name={t.icon} size={17} />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaletteOpen((open) => !open)}
          className="dr-color-toggle flex-shrink-0"
          aria-label={paletteOpen ? 'Hide drawing colors' : 'Show drawing colors'}
          aria-expanded={paletteOpen}
          title={paletteOpen ? 'Hide colors' : 'Choose color'}
        ><span style={{ backgroundColor: color }} /></button>
        <div className="h-6 w-px bg-white/15 flex-shrink-0" />
        <div className="dr-brush-sizes flex items-center gap-1 flex-shrink-0">
          {BRUSH_SIZES.map((size) => (
            <button type="button" key={size} onClick={() => setBrushSize(size)} aria-label={`Brush size ${size}`}
              aria-pressed={brushSize === size}
              className={`flex items-center justify-center transition-all duration-150 border-2 flex-shrink-0 aspect-square ${brushSize === size ? 'border-amber-300 bg-amber-400/15' : 'border-white/20 bg-white/5 hover:border-amber-200'}`}
              style={{ width: 26, height: 26, minWidth: 26, minHeight: 26, borderRadius: 7 }}>
              <span className="rounded-full" style={{
                width: Math.max(3, size * 0.55), height: Math.max(3, size * 0.55),
                backgroundColor: tool === 'eraser' ? '#9baac0' : color,
              }} />
            </button>
          ))}
        </div>
        <div className="h-6 w-px bg-white/15 flex-shrink-0" />
        <button type="button" onClick={onUndo} className="tool-btn flex-shrink-0 aspect-square" style={squareButtonStyle} aria-label="Undo last stroke (Ctrl+Z)" title="Undo (Ctrl+Z)">
          <Icon name="undo" size={17} />
        </button>
        <button type="button" onClick={onClear} className="dr-clear-btn flex items-center justify-center flex-shrink-0 aspect-square" style={squareButtonStyle} aria-label="Clear canvas" title="Clear canvas">
          <Icon name="trash" size={17} />
        </button>
      </div>
      {paletteOpen && (
        <div className="dr-color-palette" aria-label="Drawing colors">
          {COLORS.map((c) => (
            <button type="button" key={c} onClick={() => { setColor(c); setTool('brush'); setPaletteOpen(false); }}
              aria-label={`Color ${c}`} aria-pressed={color === c && tool === 'brush'} title={c}
              className={`dr-color-swatch ${color === c && tool === 'brush' ? 'is-selected' : ''}`}
              style={{ backgroundColor: c }} />
          ))}
        </div>
      )}
    </div>
  );
}
