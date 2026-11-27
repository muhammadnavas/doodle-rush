import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useSocketContext } from '../context/SocketContext';
import { useGame } from '../context/GameContext';
import { CLIENT_EVENTS, SERVER_EVENTS } from '../constants/events';
import Icon from '../components/ui/Icon';
import CharacterAvatar, { CharacterPicker, DOODLINGS, getDoodling } from '../components/shared/Doodling';
import AdSenseAd from '../components/shared/AdSenseAd';

const MAX_PLAYERS_OPTIONS = [4, 6, 8, 10];
const TIME_OPTIONS = [30, 40, 50, 60, 80, 100, 120];
const ROUND_OPTIONS = [2, 3, 4, 5];
const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard', 'all'];
const NICKNAME_KEY = 'doodlerush_nickname';
const CHARACTER_KEY = 'doodlerush_character';
const CHARACTER_MAP_KEY = 'doodlerush_characters_by_nickname';

const normalizeNickname = (value) => value.trim().toLocaleLowerCase();
const readCharacterMap = () => {
  try { return JSON.parse(localStorage.getItem(CHARACTER_MAP_KEY) || '{}'); }
  catch { return {}; }
};
const isValidCharacter = (id) => DOODLINGS.some((character) => character.id === id);
const randomCharacterId = () => DOODLINGS[Math.floor(Math.random() * DOODLINGS.length)].id;

function getInitialCharacter() {
  const nickname = normalizeNickname(localStorage.getItem(NICKNAME_KEY) || '');
  const savedForNickname = nickname ? readCharacterMap()[nickname] : null;
  const savedGlobal = localStorage.getItem(CHARACTER_KEY);
  const initial = isValidCharacter(savedForNickname) ? savedForNickname : isValidCharacter(savedGlobal) ? savedGlobal : randomCharacterId();
  localStorage.setItem(CHARACTER_KEY, initial);
  return initial;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { socket, isConnected } = useSocketContext();
  const { state, dispatch } = useGame();

  const [nickname, setNickname] = useState(() => localStorage.getItem(NICKNAME_KEY) || '');
  const [characterId, setCharacterId] = useState(getInitialCharacter);
  const [savedNickname, setSavedNickname] = useState(() => localStorage.getItem(NICKNAME_KEY) || '');
  const [isCharacterPickerOpen, setIsCharacterPickerOpen] = useState(false);
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const key = normalizeNickname(nickname);
    if (!key) return;

    const map = readCharacterMap();
    if (isValidCharacter(map[key])) {
      // Restore this nickname's previously chosen Doodling.
      setCharacterId(map[key]);
      localStorage.setItem(CHARACTER_KEY, map[key]);
      return;
    }

    // First time using this nickname: remember the current selection for it.
    // This also migrates older saves that only had the global character key.
    const current = isValidCharacter(localStorage.getItem(CHARACTER_KEY))
      ? localStorage.getItem(CHARACTER_KEY)
      : characterId;
    if (isValidCharacter(current)) {
      map[key] = current;
      localStorage.setItem(CHARACTER_MAP_KEY, JSON.stringify(map));
      localStorage.setItem(CHARACTER_KEY, current);
    }
  }, [nickname]);

  const persistCharacter = (id, nicknameToSave = nickname) => {
    localStorage.setItem(CHARACTER_KEY, id);
    const key = normalizeNickname(nicknameToSave);
    if (key) {
      const map = readCharacterMap();
      map[key] = id;
      localStorage.setItem(CHARACTER_MAP_KEY, JSON.stringify(map));
    }
  };

  const [maxPlayers, setMaxPlayers] = useState(8);
  const [rounds, setRounds] = useState(3);
  const [drawTime, setDrawTime] = useState(50);
  const [difficulty, setDifficulty] = useState('medium');

  useEffect(() => {
    if (state.roomCode) navigate(`/lobby/${state.roomCode}`);
  }, [state.roomCode, navigate]);

  useEffect(() => {
    const code = location.state?.joinRoomCode;
    if (code) { setRoomCode(code.toUpperCase()); setMode('join'); }
  }, [location.state]);

  useEffect(() => {
    if (!socket) return;
    const onError = (data) => { setError(data.message); setLoading(false); };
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
    localStorage.setItem(NICKNAME_KEY, nickname.trim());
    persistCharacter(characterId, nickname.trim());
    setSavedNickname(nickname.trim());
    socket.emit(CLIENT_EVENTS.CREATE_ROOM, {
      nickname: nickname.trim(), characterId,
      settings: { maxPlayers, rounds, drawTimeSeconds: drawTime, difficulty, customWords: [] },
    });
    dispatch({ type: 'SET_MY_ID', payload: socket.id });
  };

  const handleJoin = () => {
    const err = validateNickname();
    if (err) { setError(err); return; }
    if (!roomCode.trim()) { setError('Please enter a room code'); return; }
    if (!isConnected) { setError('Not connected to server. Please wait…'); return; }
    setError('');
    setLoading(true);
    localStorage.setItem(NICKNAME_KEY, nickname.trim());
    persistCharacter(characterId, nickname.trim());
    setSavedNickname(nickname.trim());
    dispatch({ type: 'SET_MY_ID', payload: socket.id });
    socket.emit(CLIENT_EVENTS.JOIN_ROOM, { nickname: nickname.trim(), characterId, roomCode: roomCode.trim().toUpperCase() });
  };

  const handleClearNickname = () => {
    setNickname('');
    setSavedNickname('');
    localStorage.removeItem(NICKNAME_KEY);
    setError('');
  };

  const handleCharacterChange = (id) => {
    setCharacterId(id);
    persistCharacter(id);
    setIsCharacterPickerOpen(false);
    if (isProfileEditOpen) {
      if (nickname.trim()) {
        localStorage.setItem(NICKNAME_KEY, nickname.trim());
        setSavedNickname(nickname.trim());
      }
      setIsProfileEditOpen(false);
    }
  };

  const selectedCharacter = getDoodling(characterId);

  return (
    <main className="dr-home">
      <div className="dr-room-art" aria-hidden="true"><div className="dr-room-window"><span/><span/></div><div className="dr-room-shelf"><i/><i/><i/><i/><i/></div><div className="dr-room-lamp"><i/></div><div className="dr-room-desk"><div className="dr-room-monitor"><Icon name="sparkles" size={22}/></div></div><div className="dr-room-plant"><i/><i/><i/><b/></div><div className="dr-room-floor"/></div>
      <section className="dr-layout" id="play">
        <div className="dr-copy"><span className="dr-eyebrow"><i/> THE PARTY GAME FOR YOUR CREW</span><h1 className="dr-brand-title">Doodle<span>Rush</span></h1><p className="dr-description">The multiplayer drawing game where imagination does the talking. Bring your friends and let the fun begin.</p><div className="dr-motto"><Icon name="pencil" size={14}/> DRAW <b>·</b> <Icon name="users" size={14}/> GUESS <b>·</b> <Icon name="zap" size={14}/> RUSH</div></div>
        <section className="dr-card" aria-label="Start a game"><div className="dr-card-head"><div><span className="dr-kicker">YOUR NEXT GAME STARTS HERE</span><h2>{mode === 'create' ? 'Create a room' : mode === 'join' ? 'Join your friends' : 'Ready to doodle?'}</h2><p>{mode ? 'A couple of details and you’re in.' : 'Pick your move. We’ll handle the fun.'}</p></div><span className="dr-pencil" aria-hidden="true"><Icon name="pencil" size={22}/></span></div>
          <div className="dr-name"><label htmlFor="nickname-input">YOUR NICKNAME</label>
            {savedNickname && nickname === savedNickname && !isProfileEditOpen ? <div className="dr-saved dr-nickname-saved"><CharacterAvatar characterId={characterId} size={42} /><div className="dr-profile-identity"><strong>{nickname}</strong></div><button type="button" onClick={() => { setIsProfileEditOpen(true); setIsCharacterPickerOpen(true); }}>Change</button></div> : <input id="nickname-input" className="dr-input" type="text" value={nickname} onChange={(e)=>{setNickname(e.target.value);setError('');}} placeholder="What should friends call you?" maxLength={20} autoComplete="nickname" onKeyDown={(e)=>e.key==='Enter'&&(mode==='join'?handleJoin():mode==='create'?handleCreate():setMode('create'))}/>}
          </div>
          
          {isCharacterPickerOpen && <div className="dr-profile-picker"><div className="dr-character-picker-head"><span>CHOOSE YOUR DOODLING</span><strong>{selectedCharacter.name}</strong></div><CharacterPicker value={characterId} onChange={handleCharacterChange} /></div>}
          {!mode && <div className="dr-actions"><button type="button" className="dr-create" id="create-room-btn" onClick={()=>{setMode('create');setError('');}} disabled={!isConnected}><span className="dr-action-icon"><Icon name="palette" size={22}/></span><span className="dr-action-label"><strong>Create Room</strong><small>Host a game for your friends</small></span><b><Icon name="arrow" size={17}/></b></button><button type="button" className="dr-join" id="join-room-btn" onClick={()=>{setMode('join');setError('');}} disabled={!isConnected}><span className="dr-action-icon"><Icon name="door" size={22}/></span><span className="dr-action-label"><strong>Join Room</strong><small>Got a room code? Jump in</small></span><b><Icon name="arrow" size={17}/></b></button></div>}
          {mode==='create' && <div className="dr-mode"><div className="dr-form-title">ROOM SETTINGS</div><div className="dr-settings"><label>Max players<select value={maxPlayers} onChange={(e)=>setMaxPlayers(Number(e.target.value))} id="max-players-select">{MAX_PLAYERS_OPTIONS.map(n=><option key={n} value={n}>{n} players</option>)}</select></label><label>Rounds<select value={rounds} onChange={(e)=>setRounds(Number(e.target.value))} id="rounds-select">{ROUND_OPTIONS.map(n=><option key={n} value={n}>{n} rounds</option>)}</select></label><label>Draw time<select value={drawTime} onChange={(e)=>setDrawTime(Number(e.target.value))} id="draw-time-select">{TIME_OPTIONS.map(n=><option key={n} value={n}>{n} sec</option>)}</select></label><label>Difficulty<select value={difficulty} onChange={(e)=>setDifficulty(e.target.value)} id="difficulty-select">{DIFFICULTY_OPTIONS.map(d=><option key={d} value={d}>{d==='all'?'All levels':d[0].toUpperCase()+d.slice(1)}</option>)}</select></label></div><div className="dr-form-actions"><button type="button" className="dr-create dr-submit" onClick={handleCreate} disabled={loading} id="confirm-create-btn">{loading?'Creating room…':'Create Room'} →</button><button type="button" className="dr-back" onClick={()=>{setMode(null);setError('');}}>Back</button></div></div>}
          {mode==='join' && <div className="dr-mode"><div className="dr-form-title"><label htmlFor="room-code-input">YOUR ROOM CODE</label><button type="button" onClick={()=>{setMode(null);setError('');}}>← Back</button></div><input id="room-code-input" className="dr-input dr-code" type="text" value={roomCode} onChange={(e)=>{setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,7));setError('');}} placeholder="AB7KQ2M" maxLength={7} autoComplete="off" onKeyDown={(e)=>e.key==='Enter'&&handleJoin()}/><button type="button" className="dr-create dr-submit" id="confirm-join-btn" onClick={handleJoin} disabled={loading}>{loading?'Joining room…':'Join Game'} →</button></div>}
          {error && <p className="dr-error" role="alert"><Icon name="alert" size={14}/> {error}</p>}<div className="dr-card-foot">No downloads. Just draw, guess and laugh.</div>
        </section>
      </section>
      <section className="dr-seo-content" aria-labelledby="dr-about-title">
        <div className="dr-seo-inner">
          <p className="dr-seo-eyebrow">DRAW · GUESS · PLAY TOGETHER</p>
          <h2 id="dr-about-title">A free online multiplayer drawing game</h2>
          <p>DoodleRush is a browser-based draw-and-guess party game. Create a private room, invite friends with a room code, take turns drawing a secret word, and guess each other's sketches to earn points. No download is needed.</p>
          <h3>How to play DoodleRush</h3>
          <ol>
            <li>Choose a nickname and create a game room.</li>
            <li>Share the room code with friends so they can join.</li>
            <li>When it is your turn, draw the word while everyone else guesses.</li>
            <li>Guess correctly, earn points, and see who tops the scoreboard.</li>
          </ol>
          <h3>Looking for a Skribbl.io alternative?</h3>
          <p>DoodleRush is an independent online drawing and guessing game for friends who want a quick browser party game. Start a room, invite your group, and play together in real time.</p>
          <p className="dr-seo-note">DoodleRush is an independent project and is not affiliated with Skribbl.io.</p>
          <nav aria-label="DoodleRush guides" className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm font-bold">
            <Link className="text-cyan-300 underline hover:text-cyan-200" to="/how-to-play">How to play the drawing game</Link>
            <Link className="text-cyan-300 underline hover:text-cyan-200" to="/drawing-lab">Try the interactive drawing lab</Link>
            <Link className="text-cyan-300 underline hover:text-cyan-200" to="/skribbl-alternative">Skribbl alternative</Link>
          </nav>
          <p className="mt-5 text-sm leading-7 text-slate-300">Want to get better at the game? Visit our <Link className="text-cyan-300 underline" to="/learn">drawing and guessing guides</Link> for practical tips, then practise with the <Link className="text-cyan-300 underline" to="/drawing-lab">interactive drawing lab</Link> to work through timed prompts and step-by-step clue plans.</p>
        </div>
      </section>
      <AdSenseAd />
    </main>
  );
}
