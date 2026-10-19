import React from 'react';
import sunny from '../../assets/sunny.png';
import blaze from '../../assets/blaze.png';
import aqua from '../../assets/aqua.png';
import mochi from '../../assets/mochi.webp';
import cosmo from '../../assets/cosmo.webp';
import breeze from '../../assets/breeze.png';
import flash from '../../assets/flash.png';
import gree from '../../assets/gree.png';
import moon from '../../assets/moon.png';
import rock from '../../assets/rock.png';

export const DOODLINGS = [
  { id: 'sunny', name: 'Sunny', color: '#ffc928', accent: '#ed8a16', glow: '#fff6a6', description: 'The cheerful artist', image: sunny, blendBlack: true },
  { id: 'blaze', name: 'Blaze', color: '#ff432e', accent: '#c91f35', glow: '#ffad46', description: 'The fiery competitor', image: blaze, blendBlack: true },
  { id: 'aqua', name: 'Aqua', color: '#10c8ff', accent: '#0878cf', glow: '#a4f7ff', description: 'The calm creator', image: aqua, blendBlack: true },
  { id: 'mochi', name: 'Mochi', color: '#ff8fc9', accent: '#dc4e9b', glow: '#ffe0f2', description: 'The cute supporter', image: mochi },
  { id: 'cosmo', name: 'Cosmo', color: '#9b5cff', accent: '#5525c7', glow: '#e7c5ff', description: 'The curious dreamer', image: cosmo },
  { id: 'breeze', name: 'Breeze', color: '#75dcff', accent: '#299de0', glow: '#c9f7ff', description: 'The breezy spirit', image: breeze, blendBlack: true },
  { id: 'flash', name: 'Flash', color: '#ffcf24', accent: '#ff8b16', glow: '#fff4a3', description: 'The speedy spark', image: flash, blendBlack: true },
  { id: 'gree', name: 'Gree', color: '#55c96a', accent: '#267c3c', glow: '#b8ff9c', description: 'The leafy friend', image: gree, blendBlack: true },
  { id: 'moon', name: 'Moon', color: '#b4a0ff', accent: '#7657e8', glow: '#f1e6ff', description: 'The dreamy moon', image: moon, blendBlack: true },
  { id: 'rock', name: 'Rock', color: '#a58a70', accent: '#66503f', glow: '#e4d1b7', description: 'The sturdy rock', image: rock, blendBlack: true },
];

export function getDoodling(id) {
  return DOODLINGS.find((character) => character.id === id) || DOODLINGS[0];
}

/** Glossy 3D mascot artwork shared by lobby, chat, and player list. */
export default function CharacterAvatar({ characterId = 'sunny', size = 40, className = '' }) {
  const character = getDoodling(characterId);
  return (
    <img
      className={className}
      src={character.image}
      width={size}
      height={size}
      alt={character.name}
      draggable={false}
      loading={size <= 64 ? 'eager' : 'lazy'}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        flexShrink: 0,
        display: 'inline-block',
        mixBlendMode: character.blendBlack ? 'screen' : 'normal',
      }}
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
