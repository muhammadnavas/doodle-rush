import { useRef, useState } from 'react';
import { useCanvas } from '../../hooks/useCanvas';
import { useGame } from '../../context/GameContext';

/**
 * Canvas — the main drawing surface.
 *
 * If the current user is the drawer, pointer events are enabled
 * and drawing ops are emitted to the server.
 * Otherwise, the canvas is read-only and shows remote drawing events.
 */
export default function Canvas({ tool, color, brushSize }) {
  const { state } = useGame();
  const canvasRef = useRef(null);

  const isDrawer = state.mySocketId === state.drawerId;
  const isDrawingPhase = state.gameState === 'DRAWING';
  const canDraw = isDrawer && isDrawingPhase;

  const { onPointerDown, onPointerMove, onPointerUp, handleClear } = useCanvas({
    canvasRef,
    isDrawer: canDraw,
    roomCode: state.roomCode,
    canvasHistory: state.canvasHistory,
    tool,
    color,
    brushSize,
  });

  return (
    <div className="relative w-full h-full bg-[#FFFBF0] rounded-xl overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        className={`w-full h-full ${canDraw ? (tool === 'eraser' ? 'canvas-erase' : 'canvas-draw') : 'canvas-view'}`}
        onMouseDown={onPointerDown}
        onMouseMove={onPointerMove}
        onMouseUp={onPointerUp}
        onMouseLeave={onPointerUp}
        onTouchStart={onPointerDown}
        onTouchMove={onPointerMove}
        onTouchEnd={onPointerUp}
      />

      {/* Overlay messages */}
      {state.gameState === 'CHOOSING_WORD' && !isDrawer && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm rounded-xl">
          <div className="text-center animate-pulse">
            <div className="text-5xl mb-3">🎨</div>
            <p className="text-xl font-display font-bold text-white">
              {state.drawerNickname} is choosing a word…
            </p>
          </div>
        </div>
      )}

      {state.gameState === 'ROUND_END' && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm rounded-xl pointer-events-none">
          <div className="text-center animate-pop-in">
            <div className="text-6xl mb-3">🎉</div>
            <p className="text-2xl font-display font-bold text-amber-300">
              The word was:{' '}
              <span className="text-white uppercase tracking-wide">
                {state.lastRoundResult?.word}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
