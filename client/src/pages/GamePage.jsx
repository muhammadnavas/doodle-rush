import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSocketContext } from '../context/SocketContext';
import { CLIENT_EVENTS } from '../constants/events';
import Canvas from '../components/game/Canvas';
import DrawingTools from '../components/game/DrawingTools';
import ChatPanel from '../components/game/ChatPanel';
import PlayerList from '../components/game/PlayerList';
import GameHeader from '../components/game/GameHeader';
import WordChooser from '../components/game/WordChooser';
import RoundEnd from '../components/scoreboard/RoundEnd';
import GameEnd from '../components/scoreboard/GameEnd';
import Icon from '../components/ui/Icon';

export default function GamePage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { state } = useGame();
  const { socket } = useSocketContext();

  // Drawing tool state
  const [tool, setTool] = useState('brush');
  const [color, setColor] = useState('#111827');
  const [brushSize, setBrushSize] = useState(6);

  // Ref to expose handleUndo from Canvas up to GamePage
  const undoRef = useRef(null);
  // Distinguish a direct deep link from leaving an already joined game.
  const hadRoomRef = useRef(false);

  // Freeze the game shell to the layout viewport. Do not follow visualViewport
  // resize/scroll events: mobile browsers emit many of these while the keyboard
  // animates, which makes the whole game visibly shiver.
  const getLayoutHeight = () => Math.max(window.innerHeight, document.documentElement.clientHeight);
  const [viewportHeight, setViewportHeight] = useState(() => `${getLayoutHeight()}px`);
  const [mobileCanvasHeight, setMobileCanvasHeight] = useState(
    () => Math.min(430, Math.max(240, Math.round(getLayoutHeight() * 0.4)))
  );

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    // On browsers supporting the Virtual Keyboard API, overlay the keyboard
    // instead of resizing/panning the layout viewport when chat receives focus.
    const virtualKeyboard = navigator.virtualKeyboard;
    const previousOverlay = virtualKeyboard?.overlaysContent;
    if (virtualKeyboard) virtualKeyboard.overlaysContent = true;

    const handleOrientationChange = () => {
      // Orientation changes are intentional layout changes; keyboard resizes are not.
      window.setTimeout(() => {
        const height = getLayoutHeight();
        setViewportHeight(`${height}px`);
        setMobileCanvasHeight(Math.min(430, Math.max(240, Math.round(height * 0.4))));
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }, 350);
    };

    const handleFocusIn = (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        // Keep focus/caret but stop browser auto-scroll from dragging the game shell.
        requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
      }
    };

    window.addEventListener('orientationchange', handleOrientationChange);
    document.addEventListener('focusin', handleFocusIn);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
      if (virtualKeyboard && previousOverlay !== undefined) virtualKeyboard.overlaysContent = previousOverlay;
      window.removeEventListener('orientationchange', handleOrientationChange);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, []);

  // Preserve the room code for direct deep links, but don't re-prefill a room
  // after resetGame() intentionally clears the state while leaving a game.
  useEffect(() => {
    if (state.roomCode) {
      if (state.roomCode === roomCode) hadRoomRef.current = true;
      return;
    }

    navigate('/', {
      replace: true,
      state: hadRoomRef.current ? undefined : { joinRoomCode: roomCode },
    });
  }, [state.roomCode, roomCode, navigate]);

  const handleClearCanvas = () => {
    if (!socket || !state.roomCode) return;
    socket.emit(CLIENT_EVENTS.CLEAR_CANVAS, { roomCode: state.roomCode });
  };

  return (
    <div
      className="dr-game fixed inset-x-0 top-0 z-40 flex flex-col bg-slate-900 overflow-hidden"
      style={{ height: viewportHeight, top: 0, left: 0, width: '100vw', overscrollBehavior: 'none', transform: 'translateZ(0)', contain: 'layout paint' }}
    >
      {/* Top bar */}
      <GameHeader />
      <GameEnd />

      {/* ── DESKTOP layout (lg+): side-by-side ───────────────────────── */}
      <div className="hidden lg:flex flex-1 min-h-0 overflow-hidden">
        {/* Canvas + toolbar */}
        <div className="flex-1 flex flex-col min-w-0 relative">
          <div className="flex-1 relative p-2 min-h-0">
            <Canvas tool={tool} color={color} brushSize={brushSize} onUndo={undoRef} />
            <WordChooser />
            <RoundEnd />
          </div>
          <DrawingTools
            tool={tool} setTool={setTool}
            color={color} setColor={setColor}
            brushSize={brushSize} setBrushSize={setBrushSize}
            onClear={handleClearCanvas}
            onUndo={() => undoRef.current?.()}
          />
        </div>

        {/* Right sidebar */}
        <div className="w-72 flex flex-col border-l border-slate-700/60 bg-slate-800/50 min-h-0">
          <div className="border-b border-slate-700/60" style={{ maxHeight: '45%', overflowY: 'auto' }}>
            <PlayerList />
          </div>
          <div className="flex-1 min-h-0 flex flex-col">
            <h3 className="text-xs font-display font-bold text-slate-400 uppercase tracking-widest px-3 pt-3 pb-1">
              Chat &amp; Guesses
            </h3>
            <div className="flex-1 min-h-0 flex flex-col">
              <ChatPanel />
            </div>
          </div>
        </div>
      </div>

      {/* ── MOBILE layout (<lg): stacked ─────────────────────────────── */}
      <div className="flex lg:hidden flex-col flex-1 min-h-0 overflow-hidden">

        {/* Fixed pixel height keeps the canvas stable when the mobile keyboard opens. */}
        <div className="relative flex-shrink-0" style={{ height: `${mobileCanvasHeight}px`, minHeight: `${mobileCanvasHeight}px` }}>
          <div className="absolute inset-0 p-1.5">
            <Canvas tool={tool} color={color} brushSize={brushSize} onUndo={undoRef} />
            <WordChooser />
            <RoundEnd />
          </div>
        </div>

        {/* Mobile drawing toolbar (only for drawer) */}
        <DrawingTools
          tool={tool} setTool={setTool}
          color={color} setColor={setColor}
          brushSize={brushSize} setBrushSize={setBrushSize}
          onClear={handleClearCanvas}
          onUndo={() => undoRef.current?.()}
        />

        {/* Compact side-by-side room panels, inspired by classic drawing games */}
        <div className="dr-mobile-panels flex-1 min-h-0 overflow-hidden">
          <section className="dr-mobile-panel dr-mobile-players min-w-0 min-h-0 overflow-hidden" aria-label="Players">
            <div className="dr-mobile-panel-heading"><Icon name="users" size={13} /><span>Players</span><span className="dr-mobile-count">{state.players.filter((p) => p.connected).length}</span></div>
            <div className="dr-mobile-panel-body"><PlayerList /></div>
          </section>
          <section className="dr-mobile-panel dr-mobile-chat min-w-0 min-h-0 overflow-hidden" aria-label="Game chat">
            <div className="dr-mobile-panel-heading"><Icon name="message" size={13} /><span>Chat &amp; guesses</span></div>
            <div className="dr-mobile-panel-body"><ChatPanel /></div>
          </section>
        </div>
      </div>
    </div>
  );
}
