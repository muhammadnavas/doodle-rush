export const DOODLINGS = [
  { id: 'sunny', name: 'Sunny', color: '#f6c84f', accent: '#d98532', glow: '#ffe7a1' },
  { id: 'blaze', name: 'Blaze', color: '#ff654f', accent: '#c8323d', glow: '#ffc0a1' },
  { id: 'aqua', name: 'Aqua', color: '#45d5e8', accent: '#1984b8', glow: '#b8f7ff' },
  { id: 'mochi', name: 'Mochi', color: '#ff91c8', accent: '#c94f91', glow: '#ffd6eb' },
  { id: 'cosmo', name: 'Cosmo', color: '#a78bfa', accent: '#6546c8', glow: '#e5dcff' },
];

export function getDoodling(id) {
  return DOODLINGS.find((character) => character.id === id) || DOODLINGS[0];
}

export default function CharacterAvatar({ characterId = 'sunny', size = 40, className = '' }) {
  const character = getDoodling(characterId);
  const { id, color, accent, glow } = character;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={character.name}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`body-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={glow} />
          <stop offset="48%" stopColor={color} />
          <stop offset="100%" stopColor={accent} />
        </linearGradient>
      </defs>

      <ellipse cx="32" cy="58" rx="16" ry="3" fill="#020617" opacity=".22" />

      {id === 'sunny' && (
        <g stroke={accent} strokeWidth="2.5" strokeLinecap="round">
          <path d="M32 4v6M15 11l4 5M49 11l-4 5M9 27l6 1M55 27l-6 1" />
          <path d="M25 15L32 5l7 10" fill={glow} strokeLinejoin="round" />
        </g>
      )}

      {id === 'blaze' && (
        <path d="M18 25C10 12 24 7 28 3C28 13 40 11 39 20C48 13 52 22 48 30Z"
          fill={accent} stroke="#982a37" strokeWidth="2" strokeLinejoin="round" />
      )}

      {id === 'aqua' && (
        <g stroke={accent} strokeWidth="2" strokeLinejoin="round">
          <path d="M18 21C8 15 11 8 18 10C25 11 25 18 23 23Z" fill={glow} />
          <path d="M46 21C56 15 53 8 46 10C39 11 39 18 41 23Z" fill={glow} />
          <circle cx="48" cy="8" r="3" fill="#fff" stroke="none" />
        </g>
      )}

      {id === 'mochi' && (
        <g stroke={accent} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M17 23C6 10 17 3 26 15L29 24Z" fill={glow} />
          <path d="M47 23C58 10 47 3 38 15L35 24Z" fill={glow} />
          <path d="M32 15l3 4 5 1-4 4 1 5-5-3-5 3 1-5-4-4 5-1Z" fill="#fff0a8" />
        </g>
      )}

      {id === 'cosmo' && (
        <g stroke={accent} strokeWidth="2" strokeLinejoin="round">
          <path d="M21 17L25 7 31 15 39 5 42 18" fill={glow} />
          <path d="M47 8l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1Z" fill="#fff0a8" />
        </g>
      )}

      {/* Tiny arms and feet make each Doodling feel like a little creature. */}
      <path d="M17 39C8 36 7 43 13 48L21 46M47 39C56 36 57 43 51 48L43 46"
        fill={color} stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 50l-2 6M42 50l2 6" stroke={accent} strokeWidth="4" strokeLinecap="round" />

      <path d="M15 34C15 23 22 17 32 17C42 17 49 24 49 34V42C49 50 42 54 32 54C22 54 15 50 15 42Z"
        fill={`url(#body-${id})`} stroke={accent} strokeWidth="2.5" />

      {/* Expression */}
      <ellipse cx="25" cy="34" rx="3.2" ry="4.2" fill="#17243b" />
      <ellipse cx="39" cy="34" rx="3.2" ry="4.2" fill="#17243b" />
      <circle cx="26" cy="32.5" r="1.2" fill="#fff" />
      <circle cx="40" cy="32.5" r="1.2" fill="#fff" />
      <ellipse cx="20" cy="41" rx="3.2" ry="1.8" fill="#ffb2c2" opacity=".85" />
      <ellipse cx="44" cy="41" rx="3.2" ry="1.8" fill="#ffb2c2" opacity=".85" />
      <path d={id === 'blaze' ? 'M26 43Q32 39 38 43' : 'M26 41Q32 47 38 41'}
        fill="none" stroke="#17243b" strokeWidth="2.4" strokeLinecap="round" />

      {id === 'aqua' && <path d="M27 23q5-4 10 0" fill="none" stroke="#e8ffff" strokeWidth="2" strokeLinecap="round" />}
      {id === 'cosmo' && <path d="M23 48q9 5 18 0" fill="none" stroke={glow} strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
}

export function CharacterPicker({ value, onChange }) {
  const selected = getDoodling(value);

  return (
    <div className="dr-character-picker" role="group" aria-label="Choose your Doodling">
      <div className="dr-character-picker-head">
        <span>CHOOSE YOUR DOODLING</span>
        <strong>{selected.name}</strong>
      </div>
      <div className="dr-character-options">
        {DOODLINGS.map((character) => (
          <button
            type="button"
            key={character.id}
            className={`dr-character-option ${value === character.id ? 'is-selected' : ''}`}
            onClick={() => onChange(character.id)}
            aria-label={`Choose ${character.name}`}
            aria-pressed={value === character.id}
          >
            <CharacterAvatar characterId={character.id} size={42} />
            <span>{character.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
