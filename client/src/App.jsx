import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import { GameProvider } from './context/GameContext';
import { ToastContainer } from './components/shared/Toast';
import ConnectionStatus from './components/shared/ConnectionStatus';
import LandingPage from './pages/LandingPage';
import LobbyPage from './pages/LobbyPage';
import GamePage from './pages/GamePage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <SocketProvider>
      <GameProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/lobby/:roomCode" element={<LobbyPage />} />
            <Route path="/game/:roomCode" element={<GamePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <ToastContainer />
          <ConnectionStatus />
        </BrowserRouter>
      </GameProvider>
    </SocketProvider>
  );
}
