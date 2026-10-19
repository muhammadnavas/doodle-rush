export const DOODLINGS = [
  { id: 'sunny', name: 'Sunny', color: '#ffc928', accent: '#ed8a16', glow: '#fff6a6', description: 'The cheerful artist' },
  { id: 'blaze', name: 'Blaze', color: '#ff432e', accent: '#c91f35', glow: '#ffad46', description: 'The fiery competitor' },
  { id: 'aqua', name: 'Aqua', color: '#10c8ff', accent: '#0878cf', glow: '#a4f7ff', description: 'The calm creator' },
  { id: 'mochi', name: 'Mochi', color: '#ff8fc9', accent: '#dc4e9b', glow: '#ffe0f2', description: 'The cute supporter' },
  { id: 'cosmo', name: 'Cosmo', color: '#9b5cff', accent: '#5525c7', glow: '#e7c5ff', description: 'The curious dreamer' },
];

export function getDoodling(id) {
  return DOODLINGS.find((character) => character.id === id) || DOODLINGS[0];
}

function SunnyDetails() {
  return <g>
    <path d="M32 4L38 15 50 10 48 23 60 29 49 37 54 48 41 48 32 59 23 48 10 49 15 37 4 29 16 22 14 10 26 15Z" fill="#ffce3d" stroke="#ef9518" strokeWidth="2.5" strokeLinejoin="round"/>
    <ellipse cx="32" cy="37" rx="18" ry="19" fill="url(#sunny-body)" stroke="#ef9518" strokeWidth="2.5"/>
    <path d="M21 33Q25 25 29 33M36 33Q40 25 44 33" fill="none" stroke="#5c321b" strokeWidth="3.8" strokeLinecap="round"/>
    <path d="M22 39Q32 54 43 39Z" fill="#6a271d"/><path d="M25 40Q32 46 40 40" fill="#fff7e8"/>
    <ellipse cx="18" cy="39" rx="4.5" ry="3" fill="#ff8d79" opacity=".8"/><ellipse cx="46" cy="39" rx="4.5" ry="3" fill="#ff8d79" opacity=".8"/>
    <path d="M9 43Q3 39 6 34M55 43Q61 39 58 34" stroke="#ffce3d" strokeWidth="6" strokeLinecap="round"/>
  </g>;
}
function BlazeDetails() {
  return <g>
    <path d="M15 39C4 24 18 17 18 7C27 13 27 19 28 22C37 12 38 7 38 3C54 17 57 27 49 40Z" fill="#ff5a30" stroke="#d82d2e" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="M24 30C19 22 28 18 29 13C38 24 43 28 38 36Z" fill="#ffb52f"/>
    <path d="M15 39C15 25 22 19 32 19C43 19 49 27 49 39V44C49 52 42 56 32 56C22 56 15 51 15 44Z" fill="url(#blaze-body)" stroke="#c91f35" strokeWidth="2.5"/>
    <path d="M20 32L29 35M44 32L35 35" stroke="#5a1823" strokeWidth="4.5" strokeLinecap="round"/>
    <ellipse cx="25" cy="38" rx="3.4" ry="4.2" fill="#40172b"/><ellipse cx="39" cy="38" rx="3.4" ry="4.2" fill="#40172b"/>
    <circle cx="26" cy="36.5" r="1.2" fill="white"/><circle cx="40" cy="36.5" r="1.2" fill="white"/>
    <path d="M25 46Q32 41 39 46" fill="none" stroke="#5a1823" strokeWidth="3" strokeLinecap="round"/>
    <path d="M16 43L8 47M48 43L56 47" stroke="#ff5a30" strokeWidth="6" strokeLinecap="round"/>
  </g>;
}
function AquaDetails() {
  return <g>
    <path d="M32 4C26 14 12 27 12 39C12 52 21 59 32 59C43 59 52 51 52 39C52 27 38 13 32 4Z" fill="url(#aqua-body)" stroke="#0878cf" strokeWidth="2.5"/>
    <path d="M19 21Q24 13 29 20" fill="none" stroke="#e4ffff" strokeWidth="3" strokeLinecap="round"/>
    <circle cx="13" cy="21" r="4" fill="#5be4ff" stroke="#0878cf" strokeWidth="1.5"/><circle cx="52" cy="17" r="3" fill="#5be4ff" stroke="#0878cf" strokeWidth="1.5"/>
    <path d="M20 36Q25 28 29 36M36 36Q40 28 44 36" fill="none" stroke="#073c75" strokeWidth="4" strokeLinecap="round"/>
    <ellipse cx="25" cy="39" rx="2.6" ry="3.5" fill="#073c75"/><ellipse cx="39" cy="39" rx="2.6" ry="3.5" fill="#073c75"/>
    <circle cx="26" cy="38" r="1" fill="white"/><circle cx="40" cy="38" r="1" fill="white"/>
    <path d="M26 45Q32 51 38 45" fill="none" stroke="#073c75" strokeWidth="2.8" strokeLinecap="round"/>
    <ellipse cx="20" cy="44" rx="4" ry="2.5" fill="#ff8fc9" opacity=".8"/><ellipse cx="44" cy="44" rx="4" ry="2.5" fill="#ff8fc9" opacity=".8"/>
    <path d="M14 48L8 53M50 47L56 51" stroke="#10c8ff" strokeWidth="6" strokeLinecap="round"/>
  </g>;
}
function MochiDetails() {
  return <g>
    <path d="M18 25C6 16 10 4 19 7C27 9 28 17 27 26ZM46 25C58 16 54 4 45 7C37 9 36 17 37 26Z" fill="url(#mochi-body)" stroke="#dc4e9b" strokeWidth="2.5"/>
    <path d="M15 34C15 23 22 18 32 18C42 18 49 23 49 34V43C49 52 42 56 32 56C22 56 15 52 15 43Z" fill="url(#mochi-body)" stroke="#dc4e9b" strokeWidth="2.5"/>
    <path d="M21 34Q25 27 29 34M35 34Q39 27 43 34" fill="none" stroke="#633050" strokeWidth="3.5" strokeLinecap="round"/>
    <path d="M25 41Q32 49 39 41" fill="none" stroke="#633050" strokeWidth="3" strokeLinecap="round"/>
    <ellipse cx="20" cy="41" rx="4.5" ry="3" fill="#ff5caa" opacity=".65"/><ellipse cx="44" cy="41" rx="4.5" ry="3" fill="#ff5caa" opacity=".65"/>
    <path d="M16 44L9 49M48 44L55 49" stroke="#ff8fc9" strokeWidth="6" strokeLinecap="round"/>
    <path d="M30 13Q32 9 34 13" fill="none" stroke="#fff0f8" strokeWidth="2" strokeLinecap="round"/>
  </g>;
}
function CosmoDetails() {
  return <g>
    <path d="M22 20Q16 5 25 5Q33 5 32 18M42 20Q48 5 39 5Q31 5 32 18" fill="#9b5cff" stroke="#5525c7" strokeWidth="2.5"/>
    <circle cx="25" cy="7" r="3" fill="#f1c9ff"/><circle cx="39" cy="7" r="3" fill="#f1c9ff"/>
    <path d="M15 33C15 22 22 17 32 17C42 17 49 22 49 33V44C49 52 42 56 32 56C22 56 15 52 15 44Z" fill="url(#cosmo-body)" stroke="#5525c7" strokeWidth="2.5"/>
    <path d="M11 29Q4 31 8 40L15 43M53 29Q60 31 56 40L49 43" fill="#9b5cff" stroke="#5525c7" strokeWidth="2.5"/>
    <path d="M20 34Q25 27 29 34M35 34Q39 27 43 34" fill="none" stroke="#32136d" strokeWidth="3.5" strokeLinecap="round"/>
    <ellipse cx="25" cy="38" rx="3.5" ry="4" fill="#32136d"/><ellipse cx="39" cy="38" rx="3.5" ry="4" fill="#32136d"/>
    <circle cx="26" cy="36.5" r="1.2" fill="white"/><circle cx="40" cy="36.5" r="1.2" fill="white"/>
    <path d="M25 45Q32 51 39 45" fill="none" stroke="#32136d" strokeWidth="2.8" strokeLinecap="round"/>
    <path d="M50 12L52 17L57 18L53 21L54 26L50 23L46 26L47 21L43 18L48 17Z" fill="#ffd45b"/>
    <ellipse cx="20" cy="42" rx="4" ry="2.5" fill="#e5a8ff" opacity=".8"/><ellipse cx="44" cy="42" rx="4" ry="2.5" fill="#e5a8ff" opacity=".8"/>
  </g>;
}

export default function CharacterAvatar({ characterId = 'sunny', size = 40, className = '' }) {
  const character = getDoodling(characterId);
  const { id } = character;
  const gradientId = `doodling-body-${id}`;
  const Details = { sunny: SunnyDetails, blaze: BlazeDetails, aqua: AquaDetails, mochi: MochiDetails, cosmo: CosmoDetails }[id] || SunnyDetails;

  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={character.name} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={character.glow}/><stop offset="48%" stopColor={character.color}/><stop offset="100%" stopColor={character.accent}/>
        </linearGradient>
        {DOODLINGS.map((c) => <linearGradient key={c.id} id={`${c.id}-body`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={c.glow}/><stop offset="52%" stopColor={c.color}/><stop offset="100%" stopColor={c.accent}/></linearGradient>)}
        <radialGradient id={`doodling-shine-${id}`} cx="28%" cy="18%" r="70%"><stop offset="0%" stopColor="#fff" stopOpacity=".45"/><stop offset="100%" stopColor="#fff" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="32" cy="60" rx="15" ry="2.5" fill="#020617" opacity=".35"/>
      <path d="M24 51L22 57M40 51L42 57" stroke={character.accent} strokeWidth="5" strokeLinecap="round"/>
      <g>{Details()}</g>
      <ellipse cx="25" cy="24" rx="9" ry="4" fill={`url(#doodling-shine-${id})`} opacity=".55"/>
    </svg>
  );
}

export function CharacterPicker({ value, onChange }) {
  const selected = getDoodling(value);
  return (
    <div className="dr-character-picker" role="group" aria-label="Choose your Doodling">
      <div className="dr-character-picker-head"><span>CHOOSE YOUR DOODLING</span><strong>{selected.name}</strong></div>
      <div className="dr-character-options">
        {DOODLINGS.map((character) => (
          <button type="button" key={character.id} className={`dr-character-option ${value === character.id ? 'is-selected' : ''}`} onClick={() => onChange(character.id)} aria-label={`Choose ${character.name}`} aria-pressed={value === character.id}>
            <CharacterAvatar characterId={character.id} size={52}/><span>{character.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
