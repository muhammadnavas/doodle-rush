import { useRef, useEffect, useState } from 'react';
import { useCanvas } from '../../hooks/useCanvas';
import { useGame } from '../../context/GameContext';
import { useSocketContext } from '../../context/SocketContext';
import { CLIENT_EVENTS } from '../../constants/events';
import Icon from '../ui/Icon';

/**
 * Canvas — the main drawing surface.
 *
 * If the current user is the drawer, pointer events are enabled
 * and drawing ops are emitted to the server.
 * Otherwise, the canvas is read-only and shows remote drawing events.
 */
export default function Canvas({ tool, color, brushSize, onUndo }) {
  const { state } = useGame();
  const { socket } = useSocketContext();
  const canvasRef = useRef(null);
  const [drawingReaction, setDrawingReaction] = useState(null);

  const isDrawer = state.mySocketId === state.drawerId;
  const isDrawingPhase = state.gameState === 'DRAWING';
  const canDraw = isDrawer && isDrawingPhase;

  useEffect(() => {
    setDrawingReaction(null);
  }, [state.roundIndex, state.drawerId, state.gameState]);

  const reactToDrawing = (reaction) => {
    if (!socket || !state.roomCode || drawingReaction || isDrawer || !isDrawingPhase) return;
    setDrawingReaction(reaction);
    socket.emit(CLIENT_EVENTS.DRAWING_REACTION, { roomCode: state.roomCode, reaction });
  };

  const { onPointerDown, onPointerMove, onPointerUp, handleClear, handleUndo } = useCanvas({
    canvasRef,
    isDrawer: canDraw,
    roomCode: state.roomCode,
    canvasHistory: state.canvasHistory,
    tool,
    color,
    brushSize,
  });

  // Expose handleUndo up to parent (GamePage) for toolbar button
  useEffect(() => {
    if (onUndo) onUndo.current = handleUndo;
  }, [handleUndo, onUndo]);

  // Ctrl+Z / Cmd+Z keyboard shortcut for undo
  useEffect(() => {
    if (!canDraw) return;
    const onKey = (e) => {
      const target = e.target;
      const isTextEntry =
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
      if (isTextEntry) return;

      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canDraw, handleUndo]);

  return (
    <div className="dr-playground relative w-full h-full bg-[#FFFBF0] rounded-xl overflow-hidden select-none">
      {!isDrawer && isDrawingPhase && !drawingReaction && (
        <div className="dr-drawing-reactions" aria-label="Rate this drawing">
          <button type="button" className="dr-reaction-like" onClick={() => reactToDrawing('like')} aria-label="Like drawing" title="Like drawing"><Icon name="thumb-up" size={19} /></button>
          <button type="button" className="dr-reaction-dislike" onClick={() => reactToDrawing('dislike')} aria-label="Dislike drawing" title="Dislike drawing"><Icon name="thumb-down" size={19} /></button>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={`w-full h-full ${canDraw ? (tool === 'eraser' ? 'canvas-erase' : 'canvas-draw') : 'canvas-view'}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ touchAction: 'none' }}
      />

      {/* Consistent waiting state for players while the drawer chooses */}
      {state.gameState === 'CHOOSING_WORD' && !isDrawer && (
        <div className="dr-choosing-wait absolute inset-0 z-20 flex items-center justify-center p-4">
          <div className="dr-choosing-wait-card text-center">
            <span className="dr-choosing-wait-icon"><Icon name="pencil" size={22} /></span>
            <p className="dr-choosing-wait-title">{state.drawerNickname || 'The drawer'} is choosing a word</p>
            <p className="dr-choosing-wait-subtitle">Get ready to guess!</p>
            <span className="dr-choosing-dots" aria-hidden="true"><i/><i/><i/></span>
          </div>
        </div>
      )}
    </div>
  );
}
