import { useEffect, useRef, useCallback } from 'react';
import { useSocketContext } from '../context/SocketContext';
import { CLIENT_EVENTS, SERVER_EVENTS } from '../constants/events';

const DRAW_THROTTLE_MS = 16; // ~60 fps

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

  // ── Initialize canvas context ────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctxRef.current = ctx;
  }, [canvasRef]);

  // ── Canvas resize ────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const { width, height } = parent.getBoundingClientRect();
      // Snapshot before resizing: assigning canvas.width/height clears the bitmap.
      // Draw the snapshot back scaled to the new dimensions so strokes stay aligned.
      const previousWidth = canvas.width;
      const previousHeight = canvas.height;
      const snapshot = document.createElement('canvas');
      snapshot.width = Math.max(1, previousWidth);
      snapshot.height = Math.max(1, previousHeight);
      const snapshotContext = snapshot.getContext('2d');
      if (snapshotContext && previousWidth > 0 && previousHeight > 0) {
        snapshotContext.drawImage(canvas, 0, 0);
      }

      canvas.width = Math.max(1, Math.floor(width));
      canvas.height = Math.max(1, Math.floor(height));
      if (ctxRef.current) {
        ctxRef.current.lineCap = 'round';
        ctxRef.current.lineJoin = 'round';
        if (previousWidth > 0 && previousHeight > 0) {
          ctxRef.current.drawImage(snapshot, 0, 0, canvas.width, canvas.height);
        }
      }

      // GamePage keeps separate responsive canvases mounted. The hidden drawer
      // canvas cannot receive the drawer's own relayed strokes, so resync from
      // server history when it becomes visible after having a 1x1 bitmap.
      if (
        previousWidth <= 1 &&
        previousHeight <= 1 &&
        width > 1 &&
        height > 1 &&
        socket &&
        roomCode
      ) {
        socket.emit(CLIENT_EVENTS.REQUEST_CANVAS_STATE, { roomCode });
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    return () => ro.disconnect();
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
    const onCanvasState = (data) => {
      if (!ctxRef.current || !canvasRef.current) return;
      clearCanvas(ctxRef.current, canvasRef.current);
      if (data.history && data.history.length > 0) {
        replayOps(ctxRef.current, data.history);
      }
    };

    socket.on(SERVER_EVENTS.DRAW_EVENT, onDrawEvent);
    socket.on(SERVER_EVENTS.CANVAS_CLEARED, onCanvasCleared);
    socket.on(SERVER_EVENTS.CANVAS_STATE, onCanvasState);

    return () => {
      socket.off(SERVER_EVENTS.DRAW_EVENT, onDrawEvent);
      socket.off(SERVER_EVENTS.CANVAS_CLEARED, onCanvasCleared);
      socket.off(SERVER_EVENTS.CANVAS_STATE, onCanvasState);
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
      lastPointRef.current = null;

      if (ctxRef.current) ctxRef.current.beginPath();
      if (socket && roomCode) {
        socket.emit(CLIENT_EVENTS.DRAW_END, { roomCode });
      }
    },
    [isDrawer, socket, roomCode]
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
      ctx.moveTo(op.x * canvas.width, op.y * canvas.height);
      break;
    }
    case 'draw_move': {
      const canvas = ctx.canvas;
      ctx.lineTo(op.x * canvas.width, op.y * canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(op.x * canvas.width, op.y * canvas.height);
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
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#FFFBF0';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}
