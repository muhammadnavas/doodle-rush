import { useEffect, useRef, useCallback } from 'react';
import { useSocketContext } from '../context/SocketContext';
import { CLIENT_EVENTS, SERVER_EVENTS } from '../constants/events';

const DRAW_THROTTLE_MS = 24; // ~40 fps; lowers socket pressure on mobile without making strokes feel laggy

/**
 * useCanvas — manages all HTML5 canvas drawing logic.
 *
 * Handles:
 *   - Pointer events (mouse + touch)
 *   - Tool state (brush, eraser)
 *   - Emitting draw ops to server
 *   - Receiving draw ops from server
 *   - Replaying canvas history on join/reconnect
 *
 * @param {{
 *   canvasRef: React.RefObject<HTMLCanvasElement>,
 *   isDrawer: boolean,
 *   roomCode: string|null,
 *   canvasHistory: object[],
 *   tool: 'brush'|'eraser',
 *   color: string,
 *   brushSize: number,
 * }} options
 */
export function useCanvas({ canvasRef, isDrawer, roomCode, canvasHistory, tool, color, brushSize }) {
  const { socket } = useSocketContext();
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const lastEmitRef = useRef(0);
  const ctxRef = useRef(null);
  const canvasHistoryRef = useRef(canvasHistory);
  canvasHistoryRef.current = canvasHistory;

  // ── Initialize and size canvas for crisp HiDPI rendering ────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const { width, height } = parent.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;

      // Scale the backing bitmap by devicePixelRatio so strokes remain sharp
      // on Retina/high-density mobile screens. Keep CSS dimensions unchanged.
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));
      if (canvas.width === pixelWidth && canvas.height === pixelHeight) return;

      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.imageSmoothingEnabled = true;
      ctxRef.current = ctx;

      // Rebuild from normalized history instead of stretching a screenshot,
      // which made lines blurry when the canvas changed size.
      clearCanvas(ctx, canvas);
      if (canvasHistoryRef.current?.length) replayOps(ctx, canvasHistoryRef.current);

      // Hidden responsive canvases may become visible later. Ask the server
      // for current history so their first visible frame is complete.
      if (socket && roomCode) {
        socket.emit(CLIENT_EVENTS.REQUEST_CANVAS_STATE, { roomCode });
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', resize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef, socket, roomCode]);

  // ── Replay canvas history (on load / reconnect) ──────────────────────────
  useEffect(() => {
    if (!ctxRef.current || !canvasRef.current) return;
    clearCanvas(ctxRef.current, canvasRef.current);
    if (canvasHistory && canvasHistory.length > 0) {
      replayOps(ctxRef.current, canvasHistory);
    }
  }, [canvasHistory]); // eslint-disable-line

  // ── Receive remote draw events ────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    const onDrawEvent = (op) => {
      if (!ctxRef.current) return;
      applyOp(ctxRef.current, op);
    };

    const onCanvasCleared = () => {
      if (!ctxRef.current || !canvasRef.current) return;
      clearCanvas(ctxRef.current, canvasRef.current);
    };

    // Handles both reconnect canvas sync AND undo redraws (isUndo flag)
    let replayFrame = 0;
    const onCanvasState = (data) => {
      if (!ctxRef.current || !canvasRef.current) return;
      // Cancel an older replay if another sync/undo arrives. Replay in small
      // batches so a large history cannot block taps on mobile toolbar buttons.
      if (replayFrame) cancelAnimationFrame(replayFrame);
      const ctx = ctxRef.current;
      const canvas = canvasRef.current;
      const history = Array.isArray(data?.history) ? data.history : [];
      clearCanvas(ctx, canvas);
      let index = 0;
      const replayChunk = () => {
        if (ctxRef.current !== ctx || canvasRef.current !== canvas) return;
        const end = Math.min(index + 300, history.length);
        for (; index < end; index += 1) applyOp(ctx, history[index]);
        if (index < history.length) replayFrame = requestAnimationFrame(replayChunk);
        else replayFrame = 0;
      };
      replayFrame = requestAnimationFrame(replayChunk);
    };

    socket.on(SERVER_EVENTS.DRAW_EVENT, onDrawEvent);
    socket.on(SERVER_EVENTS.CANVAS_CLEARED, onCanvasCleared);
    socket.on(SERVER_EVENTS.CANVAS_STATE, onCanvasState);

    return () => {
      socket.off(SERVER_EVENTS.DRAW_EVENT, onDrawEvent);
      socket.off(SERVER_EVENTS.CANVAS_CLEARED, onCanvasCleared);
      socket.off(SERVER_EVENTS.CANVAS_STATE, onCanvasState);
      if (replayFrame) cancelAnimationFrame(replayFrame);
    };
  }, [socket, canvasRef]);

  // ── Clear canvas locally and notify server ──────────────────────────────
  const handleClear = useCallback(() => {
    if (!isDrawer || !socket || !roomCode) return;
    clearCanvas(ctxRef.current, canvasRef.current);
    socket.emit(CLIENT_EVENTS.CLEAR_CANVAS, { roomCode });
  }, [isDrawer, socket, roomCode, canvasRef]);

  // ── Undo last stroke and notify server ───────────────────────────────
  const handleUndo = useCallback(() => {
    if (!isDrawer || !socket || !roomCode) return;
    socket.emit(CLIENT_EVENTS.UNDO_STROKE, { roomCode });
  }, [isDrawer, socket, roomCode]);

  // ── Pointer event helpers ─────────────────────────────────────────────────
  const getPoint = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const onPointerDown = useCallback(
    (e) => {
      if (!isDrawer || !canvasRef.current) return;
      e.preventDefault();
      isDrawingRef.current = true;
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* Pointer capture is not available in every browser. */ }
      const point = getPoint(e, canvasRef.current);
      lastPointRef.current = point;

      const op = {
        type: 'draw_start',
        x: point.x,
        y: point.y,
        color: tool === 'eraser' ? '#FFFBF0' : color,
        size: brushSize,
        tool,
      };

      applyOp(ctxRef.current, op);

      if (socket && roomCode) {
        socket.emit(CLIENT_EVENTS.DRAW_START, { roomCode, ...op });
      }
    },
    [isDrawer, color, brushSize, tool, socket, roomCode, canvasRef]
  );

  const onPointerMove = useCallback(
    (e) => {
      if (!isDrawingRef.current || !isDrawer || !canvasRef.current) return;
      e.preventDefault();

      const point = getPoint(e, canvasRef.current);
      const op = { type: 'draw_move', x: point.x, y: point.y };

      applyOp(ctxRef.current, op);
      lastPointRef.current = point;

      // Throttle network emissions
      const now = Date.now();
      if (socket && roomCode && now - lastEmitRef.current >= DRAW_THROTTLE_MS) {
        socket.emit(CLIENT_EVENTS.DRAW_MOVE, { roomCode, ...op });
        lastEmitRef.current = now;
      }
    },
    [isDrawer, socket, roomCode, canvasRef]
  );

  const onPointerUp = useCallback(
    (e) => {
      if (!isDrawingRef.current || !isDrawer) return;
      e.preventDefault();
      isDrawingRef.current = false;
      try { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* Pointer capture may already have been released. */ }

      // Ensure a tap (or a very short stroke) always leaves a visible round mark.
      // Some touch devices emit pointerdown/up without pointermove.
      const point = lastPointRef.current;
      if (ctxRef.current && point && canvasRef.current) {
        const canvas = canvasRef.current;
        const dpr = Math.max(1, window.devicePixelRatio || 1);
        const x = point.x * (canvas.width / dpr);
        const y = point.y * (canvas.height / dpr);
        const dotColor = tool === 'eraser' ? '#FFFBF0' : color;
        ctxRef.current.save();
        ctxRef.current.fillStyle = dotColor;
        ctxRef.current.beginPath();
        ctxRef.current.arc(x, y, Math.max(0.5, brushSize / 2), 0, Math.PI * 2);
        ctxRef.current.fill();
        ctxRef.current.restore();
        ctxRef.current.beginPath();
      }
      lastPointRef.current = null;

      if (socket && roomCode && point) {
        // Send the final point even if the device didn't generate pointermove.
        socket.emit(CLIENT_EVENTS.DRAW_MOVE, { roomCode, x: point.x, y: point.y });
      }
      if (ctxRef.current) ctxRef.current.beginPath();
      if (socket && roomCode) {
        socket.emit(CLIENT_EVENTS.DRAW_END, { roomCode });
      }
    },
    [isDrawer, socket, roomCode, canvasRef, tool, color, brushSize]
  );

  return { onPointerDown, onPointerMove, onPointerUp, handleClear, handleUndo };
}

// ── Canvas operation application ──────────────────────────────────────────────

let _currentColor = '#111827';
let _currentSize = 6;

/**
 * Apply a single drawing operation to a canvas context.
 */
function applyOp(ctx, op) {
  if (!ctx) return;

  switch (op.type) {
    case 'draw_start': {
      _currentColor = op.color || '#111827';
      _currentSize = op.size || 6;
      ctx.beginPath();
      ctx.strokeStyle = _currentColor;
      ctx.lineWidth = _currentSize;
      const canvas = ctx.canvas;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const x = op.x * (canvas.width / dpr);
      const y = op.y * (canvas.height / dpr);

      // A tap may produce pointerdown + pointerup without any pointermove.
      // Paint a round dot immediately so taps work on Android touchscreens too.
      ctx.fillStyle = _currentColor;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.5, _currentSize / 2), 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y);
      break;
    }
    case 'draw_move': {
      const canvas = ctx.canvas;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const x = op.x * (canvas.width / dpr);
      const y = op.y * (canvas.height / dpr);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
      break;
    }
    case 'draw_end': {
      ctx.beginPath();
      break;
    }
    default:
      break;
  }
}

function replayOps(ctx, ops) {
  for (const op of ops) applyOp(ctx, op);
}

function clearCanvas(ctx, canvas) {
  if (!ctx || !canvas) return;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const width = canvas.width / dpr;
  const height = canvas.height / dpr;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#FFFBF0';
  ctx.fillRect(0, 0, width, height);
}
