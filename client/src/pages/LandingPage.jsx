import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSocketContext } from '../context/SocketContext';
import { useGame } from '../context/GameContext';
import { CLIENT_EVENTS, SERVER_EVENTS } from '../constants/events';

const MAX_PLAYERS_OPTIONS = [4, 6, 8, 10];
const ROUND_OPTIONS = [2, 3, 4, 5];
const TIME_OPTIONS = [30, 40, 50, 60, 80, 100, 120];
const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard', 'all'];

export default function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { socket, isConnected } = useSocketContext();
  const { state, dispatch } = useGame();

  const [nickname, setNickname] = useState('');
  const [savedNickname, setSavedNickname] = useState(() => localStorage.getItem('doodlerush_nickname') || '');
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-fill nickname from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('doodlerush_nickname');
    if (stored) setNickname(stored);
  }, []);

  // Advanced settings (only for create)
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [rounds, setRounds] = useState(3);
  const [drawTime, setDrawTime] = useState(50);
  const [difficulty, setDifficulty] = useState('medium');

  // Navigate to lobby once room is set
  useEffect(() => {
    if (state.roomCode) {
      navigate(`/lobby/${state.roomCode}`);
    }
  }, [state.roomCode, navigate]);

  // Check if routed with an invite room code
  useEffect(() => {
    const code = location.state?.joinRoomCode;
    if (code) {
      setRoomCode(code.toUpperCase());
      setMode('join');
    }
  }, [location.state]);

  // Handle socket errors
  useEffect(() => {
    if (!socket) return;
    const onError = (data) => {
      setError(data.message);
      setLoading(false);
    };
    socket.on(SERVER_EVENTS.ERROR, onError);
    return () => socket.off(SERVER_EVENTS.ERROR, onError);
  }, [socket]);

  const validateNickname = () => {
    const n = nickname.trim();
    if (!n) return 'Please enter a nickname';
    if (n.length < 2) return 'Nickname must be at least 2 characters';
    if (n.length > 20) return 'Nickname must be 20 characters or less';
    return null;
  };

  const handleCreate = () => {
    const err = validateNickname();
    if (err) { setError(err); return; }
    if (!isConnected) { setError('Not connected to server. Please wait…'); return; }

    setError('');
    setLoading(true);
    localStorage.setItem('doodlerush_nickname', nickname.trim());
    setSavedNickname(nickname.trim());

    socket.emit(CLIENT_EVENTS.CREATE_ROOM, {
      nickname: nickname.trim(),
      settings: { maxPlayers, rounds, drawTimeSeconds: drawTime, difficulty, customWords: [] },
    });

    // Nickname stored for later use
    dispatch({ type: 'SET_MY_ID', payload: socket.id });
  };

  const handleJoin = () => {
    const err = validateNickname();
    if (err) { setError(err); return; }
    if (!roomCode.trim()) { setError('Please enter a room code'); return; }
    if (!isConnected) { setError('Not connected to server. Please wait…'); return; }

    setError('');
    setLoading(true);
    localStorage.setItem('doodlerush_nickname', nickname.trim());
    setSavedNickname(nickname.trim());

    // resetGame clears local identity but keeps the socket connected.
    // Restore the current socket ID before joining another room.
    dispatch({ type: 'SET_MY_ID', payload: socket.id });
    socket.emit(CLIENT_EVENTS.JOIN_ROOM, {
      nickname: nickname.trim(),
      roomCode: roomCode.trim().toUpperCase(),
    });
  };

  const handleClearNickname = () => {
    setNickname('');
    setSavedNickname('');
    localStorage.removeItem('doodlerush_nickname');
    setError('');
  };


  return (
    <main className="dr-home">
      <div className="dr-room-art" aria-hidden="true"><div className="dr-room-window"><span/><span/></div><div className="dr-room-shelf"><i/><i/><i/><i/><i/></div><div className="dr-room-lamp"><i/></div><div className="dr-room-desk"><div className="dr-room-monitor">✦　✎</div></div><div className="dr-room-plant"><i/><i/><i/><b/></div><div className="dr-room-floor"/></div>
      <header className="dr-header"><a className="dr-wordmark" href="/" aria-label="DoodleRush home"><span className="dr-mark">✎</span><span>Doodle<span>Rush</span></span></a><span className="dr-connection"><i className={isConnected ? "online" : ""}/>{isConnected ? "SERVER ONLINE" : "CONNECTING…"}</span></header>
      <section className="dr-layout" id="play">
        <div className="dr-copy"><span className="dr-eyebrow"><i/> THE PARTY GAME FOR YOUR CREW</span><h1>Draw it.<br/><span>Guess it.</span><br/>Win together.</h1><p className="dr-description">The multiplayer drawing game where imagination does the talking. Bring your friends and let the fun begin.</p><div className="dr-motto">✎ DRAW <b>·</b> ☻ GUESS <b>·</b> ✦ RUSH</div><div className="dr-friends"><div className="dr-avatars"><span>N</span><span>A</span><span>R</span><span>+</span></div><div><strong>Better with friends</strong><small>2–10 players · endless silly moments</small></div></div></div>
        <section className="dr-card" aria-label="Start a game"><div className="dr-card-head"><div><span className="dr-kicker">YOUR NEXT GAME STARTS HERE</span><h2>{mode === 'create' ? 'Create a room' : mode === 'join' ? 'Join your friends' : 'Ready to doodle?'}</h2><p>{mode ? 'A couple of details and you’re in.' : 'Pick your move. We’ll handle the fun.'}</p></div><span className="dr-pencil" aria-hidden="true">✎</span></div>
          <div className="dr-name"><label htmlFor="nickname-input">YOUR NICKNAME</label>
            {savedNickname && nickname === savedNickname ? <div className="dr-saved"><span className="dr-avatar">{nickname.trim().charAt(0).toUpperCase()}</span><strong>{nickname}</strong><button type="button" onClick={handleClearNickname}>Change</button></div> : <input id="nickname-input" className="dr-input" type="text" value={nickname} onChange={(e)=>{setNickname(e.target.value);setError('');}} placeholder="What should friends call you?" maxLength={20} autoComplete="nickname" onKeyDown={(e)=>e.key==='Enter'&&(mode==='join'?handleJoin():mode==='create'?handleCreate():setMode('create'))}/>}
          </div>
          {!mode && <div className="dr-actions"><button type="button" className="dr-create" id="create-room-btn" onClick={()=>{setMode('create');setError('');}} disabled={!isConnected}><span className="dr-action-icon">🎨</span><span className="dr-action-label"><strong>Create Room</strong><small>Host a game for your friends</small></span><b>→</b></button><button type="button" className="dr-join" id="join-room-btn" onClick={()=>{setMode('join');setError('');}} disabled={!isConnected}><span className="dr-action-icon">🚪</span><span className="dr-action-label"><strong>Join Room</strong><small>Got a room code? Jump in</small></span><b>→</b></button></div>}
          {mode==='create' && <div className="dr-mode"><div className="dr-form-title">ROOM SETTINGS</div><div className="dr-settings"><label>Max players<select value={maxPlayers} onChange={(e)=>setMaxPlayers(Number(e.target.value))} id="max-players-select">{MAX_PLAYERS_OPTIONS.map(n=><option key={n} value={n}>{n} players</option>)}</select></label><label>Rounds<select value={rounds} onChange={(e)=>setRounds(Number(e.target.value))} id="rounds-select">{ROUND_OPTIONS.map(n=><option key={n} value={n}>{n} rounds</option>)}</select></label><label>Draw time<select value={drawTime} onChange={(e)=>setDrawTime(Number(e.target.value))} id="draw-time-select">{TIME_OPTIONS.map(n=><option key={n} value={n}>{n} sec</option>)}</select></label><label>Difficulty<select value={difficulty} onChange={(e)=>setDifficulty(e.target.value)} id="difficulty-select">{DIFFICULTY_OPTIONS.map(d=><option key={d} value={d}>{d==='all'?'All levels':d[0].toUpperCase()+d.slice(1)}</option>)}</select></label></div><div className="dr-form-actions"><button type="button" className="dr-create dr-submit" onClick={handleCreate} disabled={loading} id="confirm-create-btn">{loading?'Creating room…':'Create Room'} →</button><button type="button" className="dr-back" onClick={()=>{setMode(null);setError('');}}>Back</button></div></div>}
          {mode==='join' && <div className="dr-mode"><div className="dr-form-title"><label htmlFor="room-code-input">YOUR ROOM CODE</label><button type="button" onClick={()=>{setMode(null);setError('');}}>← Back</button></div><input id="room-code-input" className="dr-input dr-code" type="text" value={roomCode} onChange={(e)=>{setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,7));setError('');}} placeholder="AB7KQ2M" maxLength={7} autoComplete="off" onKeyDown={(e)=>e.key==='Enter'&&handleJoin()}/><button type="button" className="dr-create dr-submit" id="confirm-join-btn" onClick={handleJoin} disabled={loading}>{loading?'Joining room…':'Join Game'} →</button></div>}
          {error && <p className="dr-error" role="alert">⚠ {error}</p>}<div className="dr-card-foot">◇　No downloads. Just draw, guess and laugh.</div>
        </section>
      </section>
      <section className="dr-features" id="features"><article><span>♧</span><div><strong>Play with friends</strong><small>2–10 players in one room</small></div></article><article><span>ϟ</span><div><strong>Fast, fun rounds</strong><small>Every second counts</small></div></article><article><span>✎</span><div><strong>Get creative</strong><small>Draw anything you like</small></div></article><article><span>♛</span><div><strong>Friendly competition</strong><small>Climb the leaderboard</small></div></article></section>
      <footer className="dr-footer"><span>DOODLERUSH · DRAW. GUESS. RUSH.</span><span>Made for game nights</span></footer>
    </main>
  );
}
