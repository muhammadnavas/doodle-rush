/**
 * WordBank — Curated word lists organized by difficulty.
 * Words are NEVER sent to non-drawers through any socket payload.
 * Built-in bank: 319 unique words (easy: 105, medium: 116, hard: 98).
 */

const WORDS = {
  easy: [
    'cat', 'dog', 'sun', 'hat', 'car', 'tree', 'fish', 'bird', 'boat', 'cake',
    'star', 'book', 'ball', 'door', 'rain', 'moon', 'fire', 'leaf', 'shoe', 'bell',
    'frog', 'duck', 'rose', 'bear', 'kite', 'bus', 'bed', 'cup', 'egg', 'fan',
    'key', 'lamp', 'nose', 'owl', 'pen', 'ring', 'sock', 'tent', 'vine', 'wolf',
    'box', 'bow', 'ant', 'arm', 'bat', 'bee', 'can', 'cow', 'crab',
    'ear', 'eye', 'fly', 'fox', 'gum', 'hip', 'ice', 'jam', 'jar',
    'jet', 'king', 'leg', 'lip', 'log', 'map', 'mug', 'net', 'nut', 'oar',
    'pie', 'pig', 'pot', 'rat', 'rug', 'saw', 'sea', 'sky', 'sled', 'snail',
    'snap', 'snow', 'soap', 'sofa', 'soup', 'stew', 'wig', 'yarn', 'zip', 'zoo',
    'apple', 'cloud', 'milk', 'drum', 'fork', 'spoon', 'pear', 'coin', 'hand', 'foot',
    'coat', 'bag', 'clock', 'bone', 'wave', 'cube', 'nest'
  ],
  medium: [
    'guitar', 'rocket', 'castle', 'bridge', 'dragon', 'violin', 'bottle', 'candle',
    'lantern', 'compass', 'cactus', 'anchor', 'magnet', 'trophy', 'helmet', 'basket',
    'hammer', 'ladder', 'camera', 'pencil', 'planet', 'temple', 'tunnel', 'wallet',
    'window', 'artist', 'button', 'cherry', 'circus', 'coffee', 'cookie', 'crayon',
    'desert', 'farmer', 'forest', 'gallon', 'garden', 'harbor', 'island', 'jungle',
    'kettle', 'knight', 'lemon', 'lizard', 'lobster', 'mirror', 'mitten', 'monkey',
    'needle', 'orange', 'oyster', 'palace', 'parrot', 'pepper', 'pickle', 'pirate',
    'pizza', 'popcorn', 'puzzle', 'rabbit', 'rattle', 'ribbon', 'saddle', 'sailor',
    'salmon', 'sandal', 'saucer', 'shadow', 'shovel', 'silver', 'skiing', 'spider',
    'spring', 'squirrel', 'statue', 'storm', 'subway', 'summer', 'sunset', 'swamp',
    'switch', 'sword', 'teapot', 'throne', 'ticket', 'toaster', 'tongue', 'tornado',
    'toucan', 'trailer', 'turkey', 'turtle', 'umbrella', 'unicorn', 'village', 'volcano',
    'weasel', 'whistle', 'winter', 'wizard', 'zombie',
    'bicycle', 'dinosaur', 'backpack', 'sandwich', 'submarine', 'telescope', 'computer',
    'keyboard', 'airplane', 'helicopter', 'painting', 'pumpkin', 'skeleton', 'treasure', 'microscope'
  ],
  hard: [
    'acrobat', 'avalanche', 'binoculars', 'bungalow', 'camouflage', 'cathedral',
    'chandelier', 'chrysalis', 'cobweb', 'constellation', 'cyclone', 'dumbbell',
    'earthquake', 'escalator', 'fibonacci', 'fireplace', 'fjord', 'glacier',
    'greenhouse', 'guillotine', 'harmonica', 'hieroglyph', 'hurricane', 'igloo',
    'kaleidoscope', 'labyrinth', 'lighthouse', 'macaroni', 'mannequin', 'marathon',
    'marshmallow', 'millennium', 'mirage', 'monastery', 'monument',
    'mosaic', 'mythology', 'narwhal', 'nocturnal', 'observatory', 'orchestra',
    'origami', 'parachute', 'pendulum', 'periscope', 'pharaoh', 'platypus',
    'polaroid', 'prism', 'pyramid', 'quicksand', 'quokka', 'renaissance',
    'rhinoceros', 'rollercoaster', 'satellite', 'scorpion', 'shipwreck',
    'skyscraper', 'slingshot', 'snowflake', 'stalactite', 'stalagmite', 'steampunk',
    'sundial', 'supernova', 'syringe', 'thermometer',
    'thunderstorm', 'totem', 'treadmill', 'trampoline', 'tsunami', 'typewriter',
    'ventriloquist', 'waterfall', 'weathervane', 'whirlpool', 'wilderness', 'windmill',
    'xylophone', 'yardstick', 'yellowstone',
    'archaeologist', 'cryptography', 'crystallization', 'doppelganger', 'extraterrestrial',
    'frankenstein', 'hieroglyphics', 'hallucination', 'interstellar', 'juxtaposition',
    'metamorphosis', 'paleontology', 'photosynthesis', 'schizophrenia', 'telekinesis'
  ],
};

/** All built-in words combined; each word appears only once. */
const ALL_WORDS = [...WORDS.easy, ...WORDS.medium, ...WORDS.hard];

/**
 * Pick N unique random words from the given difficulty pool.
 * @param {number} count
 * @param {'easy'|'medium'|'hard'|'all'} difficulty
 * @param {string[]} [customWords]
 * @returns {string[]}
 */
function pickWords(count, difficulty = 'medium', customWords = [], excludeWords = []) {
  let pool;
  if (customWords && customWords.length >= count) {
    pool = [...customWords];
  } else if (difficulty === 'all') {
    pool = [...ALL_WORDS, ...customWords];
  } else {
    const diffPool = WORDS[difficulty] || WORDS.medium;
    pool = [...diffPool, ...customWords];
  }

  // Normalize words and remove duplicates, including custom words overlapping built-ins.
  const uniqueWords = new Map();
  for (const word of pool) {
    if (typeof word === 'string') {
      const key = word.trim().toLocaleLowerCase();
      if (key && !uniqueWords.has(key)) uniqueWords.set(key, word.trim());
    }
  }
  pool = [...uniqueWords.values()];

  // Filter out excluded words.
  if (excludeWords && excludeWords.length > 0) {
    const excludeSet = new Set(excludeWords.map((w) => w.toLowerCase()));
    const filteredPool = pool.filter((w) => !excludeSet.has(w.toLowerCase()));
    // Fall back to original pool if filtering exhausts available words.
    if (filteredPool.length >= count) {
      pool = filteredPool;
    }
  }

  // Fisher-Yates shuffle then slice.
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, count);
}

/**
 * Create a masked version of a word for display to guessers.
 * @param {string} word
 * @returns {string} e.g. "_ _ _ _ _ _"
 */
function maskWord(word) {
  return word
    .split('')
    .map((ch) => (ch === ' ' ? '/' : '_'))
    .join(' ');
}

/**
 * Create a partially-revealed hint of a word.
 * Reveals ~30% of non-space characters at random positions.
 * @param {string} word
 * @param {number} [revealFraction=0.3]
 * @returns {string}
 */
function hintWord(word, revealFraction = 0.3) {
  const chars = word.split('');
  const nonSpaceIndices = chars
    .map((ch, i) => (ch !== ' ' ? i : null))
    .filter((i) => i !== null);

  const revealCount = Math.max(1, Math.floor(nonSpaceIndices.length * revealFraction));
  const shuffled = [...nonSpaceIndices].sort(() => Math.random() - 0.5);
  const revealedIndices = new Set(shuffled.slice(0, revealCount));

  return chars
    .map((ch, i) => {
      if (ch === ' ') return '/';
      return revealedIndices.has(i) ? ch : '_';
    })
    .join(' ');
}

module.exports = { pickWords, maskWord, hintWord, WORDS };
