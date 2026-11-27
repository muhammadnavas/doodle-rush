import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import { GameProvider } from './context/GameContext';
import { ToastContainer } from './components/shared/Toast';
import ConnectionStatus from './components/shared/ConnectionStatus';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const HowToPlayPage = lazy(() => import('./pages/HowToPlayPage'));
const AlternativePage = lazy(() => import('./pages/AlternativePage'));

const LearnPage = lazy(() => import('./pages/LearnPage'));
const DrawingLabPage = lazy(() => import('./pages/DrawingLabPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));

function SiteFooter() {
  const location = useLocation();
  if (/^\/(lobby|game)\//.test(location.pathname)) return null;
  return (
    <footer className="border-t border-slate-800 bg-slate-950 px-5 py-8 text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div><Link to="/" className="text-lg font-black text-slate-100">DoodleRush</Link><p className="mt-1 text-sm">Draw. Guess. Have fun together.</p></div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
          <Link className="hover:text-cyan-300" to="/learn">Learn</Link>
          <Link className="hover:text-cyan-300" to="/drawing-lab">Drawing lab</Link>
          <Link className="hover:text-cyan-300" to="/how-to-play">How to play</Link>
          <Link className="hover:text-cyan-300" to="/about">About</Link>
          <Link className="hover:text-cyan-300" to="/contact">Contact</Link>
          <Link className="hover:text-cyan-300" to="/privacy-policy">Privacy</Link>
          <Link className="hover:text-cyan-300" to="/terms">Terms</Link>
        </nav>
      </div>
      <p className="mx-auto mt-6 max-w-6xl text-xs">DoodleRush is an independent project. Play respectfully and do not share personal information in public rooms.</p>
    </footer>
  );
}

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
              <Route path="/learn" element={<LearnPage />} />
              <Route path="/drawing-lab" element={<DrawingLabPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/lobby/:roomCode" element={<LobbyPage />} />
              <Route path="/game/:roomCode" element={<GamePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          <SiteFooter />
          <ToastContainer />
          <ConnectionStatus />
        </BrowserRouter>
      </GameProvider>
    </SocketProvider>
  );
}
