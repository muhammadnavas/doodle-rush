import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import { GameProvider } from './context/GameContext';
import { ToastContainer } from './components/shared/Toast';
import ConnectionStatus from './components/shared/ConnectionStatus';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const HowToPlayPage = lazy(() => import('./pages/HowToPlayPage'));
const AlternativePage = lazy(() => import('./pages/AlternativePage'));
const LobbyPage = lazy(() => import('./pages/LobbyPage'));
const GamePage = lazy(() => import('./pages/GamePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageLoading() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100" role="status" aria-live="polite">
      <p className="text-sm font-semibold">Loading DoodleRush…</p>
    </main>
  );
}

export default function App() {
  return (
    <SocketProvider>
      <GameProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoading />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/how-to-play" element={<HowToPlayPage />} />
              <Route path="/skribbl-alternative" element={<AlternativePage />} />
              <Route path="/lobby/:roomCode" element={<LobbyPage />} />
              <Route path="/game/:roomCode" element={<GamePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          <ToastContainer />
          <ConnectionStatus />
        </BrowserRouter>
      </GameProvider>
    </SocketProvider>
  );
}
