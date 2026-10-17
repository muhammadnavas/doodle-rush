# DoodleRush 🎨

> Real-time multiplayer drawing and guessing game — Draw. Guess. Rush!

## Overview

DoodleRush is a browser-based multiplayer game where one player draws a secret word while others race to guess it. Built from scratch with a strong focus on reliability, server-authoritative state, and real-time synchronization.

---

## Features

- 🎨 **Real-time drawing** — Canvas operations streamed via Socket.IO as vector events
- 🏆 **Server-authoritative** — Server controls all game state; clients cannot cheat
- 🔁 **Reconnection** — 30-second grace window to rejoin with full state restoration
- 👑 **Host migration** — Host role transfers automatically if host disconnects
- ⏱ **Synchronized timers** — Timer derived from server timestamps, not client setInterval
- 🖌 **Drawing tools** — Brush, eraser, 20 colors, 5 brush sizes, clear
- 💬 **Chat & guessing** — Word guesses sent to server for validation; correct word never leaked
- 🎯 **Scoring** — Time-based with multiplier; drawer earns bonus for each successful guesser
- 📱 **Responsive** — Desktop, tablet, and mobile layouts

---

## Architecture

```
DoodleRush/
├── client/          # React + Vite (JavaScript)
│   └── src/
│       ├── components/   # Canvas, Chat, PlayerList, DrawingTools, Scoreboard
│       ├── context/      # SocketContext, GameContext (useReducer)
│       ├── hooks/        # useCanvas, useTimer
│       ├── pages/        # Landing, Lobby, Game, NotFound
│       └── constants/    # Socket event names
│
└── server/          # Node.js + Express + Socket.IO
    └── src/
        ├── engine/       # GameManager, GameRoom, GameRound, WordBank
        ├── scoring/      # Scorer (time-based formula)
        ├── socket/       # socketManager + domain handlers
        ├── routes/       # REST API (/api/health, /api/rooms/:code)
        └── utils/        # logger, roomCode generator
```

### Game State Machine

```
LOBBY → CHOOSING_WORD → DRAWING → ROUND_END → (next drawer)
                                             → GAME_END (all rounds complete)
```

### Server Engine

| Class | Responsibility |
|---|---|
| `GameManager` | Singleton registry of all active rooms |
| `GameRoom` | Players, host, settings, game lifecycle |
| `GameRound` | Drawer, word, timer, guesses, drawing history |
| `Scorer` | Score calculation (never runs on client) |
| `WordBank` | Word pools (easy/medium/hard) + masking + hints |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Routing | React Router v6 |
| Real-time | Socket.IO (client + server) |
| Backend | Node.js, Express |
| State | In-memory (GameManager) |
| Logging | Custom structured logger |

---

## Installation & Running

### Prerequisites
- Node.js v18+
- npm

### 1. Clone / open project
```bash
cd DoodleRush
```

### 2. Install server dependencies
```bash
cd server && npm install
```

### 3. Install client dependencies
```bash
cd ../client && npm install
```

### 4. Configure environment
```bash
cp server/.env.example server/.env
# Edit server/.env if needed
```

### 5. Run (two terminals)

**Terminal 1 — Server:**
```bash
cd server && npm run dev
```

**Terminal 2 — Client:**
```bash
cd client && npm run dev
```

Open http://localhost:5173 in multiple browser tabs to play!

---

## Environment Variables

### server/.env
```
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

---

## Socket.IO Events

### Client → Server
| Event | Payload | Description |
|---|---|---|
| `create_room` | `{ nickname, settings }` | Create a new room |
| `join_room` | `{ nickname, roomCode }` | Join existing room |
| `leave_room` | `{ roomCode }` | Leave room |
| `reconnect_player` | `{ roomCode, sessionId }` | Reconnect with session |
| `start_game` | `{ roomCode }` | Host starts game |
| `select_word` | `{ roomCode, word }` | Drawer picks word |
| `draw_start` | `{ roomCode, x, y, color, size, tool }` | Pen down |
| `draw_move` | `{ roomCode, x, y }` | Pen drag |
| `draw_end` | `{ roomCode }` | Pen up |
| `clear_canvas` | `{ roomCode }` | Clear drawing |
| `submit_guess` | `{ roomCode, message }` | Chat / guess |

### Server → Client
| Event | Description |
|---|---|
| `room_created` | Room created successfully |
| `player_joined` | New player joined |
| `game_started` | Game begins |
| `drawer_selected` | New drawer for the turn |
| `word_choices` | 3 words sent ONLY to drawer |
| `round_started` | Drawing phase begins (masked word for guessers) |
| `draw_event` | Relayed drawing op |
| `player_guessed` | Someone guessed correctly |
| `your_guess_correct` | Private confirmation to guesser |
| `round_ended` | Round over, reveals word |
| `game_ended` | Final scores |

---

## Scoring

```
Guesser:
  score = BASE_SCORE(500) × time_multiplier × order_factor
  time_multiplier: 2.0 (instant) → 1.0 (last second)
  order_factor: slightly lower for later guessers

Drawer:
  +100 points per player who guessed correctly
```

---

## Security

- Session tokens are cryptographically random, rotated on reconnect, and sent only to their owner
- Server validates room settings, player input, drawing payloads, and word selection
- Room, game, drawing, and chat events are rate-limited server-side
- Socket.IO payloads and per-round drawing/guess histories are bounded
- Canvas and timer state requests require room membership
- Word never included in any payload sent to non-drawers
- Scores only computed server-side
- Timer only trusted from server timestamps
- Drawing permission enforced per-socket before relaying

---

## Deployment

### Build client
```bash
cd client && npm run build
```

### Serve with Express (add to server)
Serve the `client/dist` folder as static files from Express, or deploy client to Vercel/Netlify and server to Railway/Render.

### Scaling limitation

Active rooms and player sessions are held in the server process's memory. Run one persistent Socket.IO backend instance for now; a server restart clears active rooms, and multiple backend instances will not share room state. Horizontal scaling requires a shared room-state store and a compatible Socket.IO adapter.

---

## License

MIT
