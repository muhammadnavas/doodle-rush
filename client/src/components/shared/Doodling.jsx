import React from 'react';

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

const characterAsset = (id) => `/assets/doodlings/${getDoodling(id).id}.webp`;

/** Glossy 3D mascot artwork shared by lobby, chat, and player list. */
export default function CharacterAvatar({ characterId = 'sunny', size = 40, className = '' }) {
  const character = getDoodling(characterId);
  return (
    <img
      className={className}
      src={characterAsset(character.id)}
      width={size}
      height={size}
      alt={character.name}
      draggable={false}
      loading={size <= 64 ? 'eager' : 'lazy'}
      style={{ width: size, height: size, objectFit: 'contain', flexShrink: 0, display: 'inline-block' }}
    />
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
            <CharacterAvatar characterId={character.id} size={52} />
            <span>{character.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
