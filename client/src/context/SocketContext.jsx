import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL || (import.meta.env.DEV ? 'http://localhost:5000' : 'https://doodle-rush-cmh7.onrender.com')).replace(/\/$/, '');
const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [isOnline, setIsOnline] = useState(() => typeof navigator === 'undefined' ? true : navigator.onLine);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      autoConnect: false,
      // Polling first is more compatible with restrictive mobile networks;
      // Socket.IO upgrades to WebSocket when available.
      transports: ['polling', 'websocket'],
      upgrade: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      randomizationFactor: 0.5,
      // A sleeping Render free instance may need extra time to wake.
      timeout: 45000,
      forceNew: false,
    });

    socketRef.current = socket;

    const onConnect = () => {
      setIsConnected(true);
      setConnectionError(null);
      setReconnectAttempt(0);
    };
    const onDisconnect = (reason) => {
      setIsConnected(false);
      if (reason === 'io server disconnect' && navigator.onLine) socket.connect();
    };
    const onConnectError = (err) => {
      setIsConnected(false);
      setConnectionError(err?.message || 'Unable to connect to the game server');
    };
    const onReconnectAttempt = (attempt) => {
      setReconnectAttempt(attempt);
      setConnectionError('Reconnecting to game server…');
    };
    const onReconnectError = (err) => {
      setConnectionError(err?.message || 'Reconnecting to game server…');
    };
    const onReconnect = () => {
      setConnectionError(null);
      setReconnectAttempt(0);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.io.on('reconnect_attempt', onReconnectAttempt);
    socket.io.on('reconnect_error', onReconnectError);
    socket.io.on('reconnect', onReconnect);

    const handleOnline = () => {
      setIsOnline(true);
      setConnectionError('Network restored. Reconnecting…');
      if (!socket.connected) socket.connect();
    };
    const handleOffline = () => {
      setIsOnline(false);
      setIsConnected(false);
      setConnectionError('You are offline. Check your internet connection.');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (navigator.onLine) socket.connect();
    else setConnectionError('You are offline. Check your internet connection.');

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.io.off('reconnect_attempt', onReconnectAttempt);
      socket.io.off('reconnect_error', onReconnectError);
      socket.io.off('reconnect', onReconnect);
      socket.disconnect();
      socket.removeAllListeners();
      socketRef.current = null;
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, isConnected, isOnline, connectionError, reconnectAttempt }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocketContext() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocketContext must be used inside SocketProvider');
  return ctx;
}
