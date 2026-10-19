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

/**
 * One shared DoodleRush character design.
 * Every character uses the same silhouette, proportions, outline and expression;
 * only the palette changes so the whole roster feels like one cohesive set.
 */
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
        <linearGradient id={`doodling-body-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={glow} />
          <stop offset="52%" stopColor={color} />
          <stop offset="100%" stopColor={accent} />
        </linearGradient>
      </defs>

      <ellipse cx="32" cy="59" rx="16" ry="2.5" fill="#020617" opacity=".2" />

      {/* Identical little arms and feet for every palette variant. */}
      <path
        d="M17 39C9 36 7 42 13 47L20 45M47 39C55 36 57 42 51 47L44 45"
        fill={color}
        stroke={accent}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M23 51l-2 5M41 51l2 5" stroke={accent} strokeWidth="4" strokeLinecap="round" />

      {/* Shared rounded body silhouette. */}
      <path
        d="M15 34C15 23 22 17 32 17C42 17 49 23 49 34V42C49 50 42 54 32 54C22 54 15 50 15 42Z"
        fill={`url(#doodling-body-${id})`}
        stroke={accent}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Shared friendly expression: no character-specific facial changes. */}
      <ellipse cx="25" cy="33.5" rx="3.1" ry="4" fill="#17243b" />
      <ellipse cx="39" cy="33.5" rx="3.1" ry="4" fill="#17243b" />
      <circle cx="26" cy="32" r="1.15" fill="#fff" />
      <circle cx="40" cy="32" r="1.15" fill="#fff" />
      <ellipse cx="20.5" cy="40.5" rx="3" ry="1.7" fill="#ffb2c2" opacity=".8" />
      <ellipse cx="43.5" cy="40.5" rx="3" ry="1.7" fill="#ffb2c2" opacity=".8" />
      <path d="M26 41Q32 47 38 41" fill="none" stroke="#17243b" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M21 25Q32 20 43 25" fill="none" stroke={glow} strokeWidth="2" strokeLinecap="round" opacity=".9" />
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
