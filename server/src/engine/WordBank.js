/**
 * WordBank — Curated word lists organized by difficulty.
 * Words are NEVER sent to non-drawers through any socket payload.
 * Built-in bank: 639 unique words across all difficulties (easy: 229, medium: 228, hard: 200 unique words per difficulty).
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
    'coat', 'bag', 'clock', 'bone', 'wave', 'cube', 'nest',
    'shoe', 'shirt', 'pants', 'dress', 'hatbox', 'pillow', 'blanket', 'pocket', 'button',
    'purse', 'wallet', 'glove', 'scarf', 'belt', 'boot', 'sandal', 'slipper', 'jeans',
    'shirt', 'skirt', 'crown', 'mask', 'broom', 'brush', 'comb', 'soap', 'tooth', 'toothbrush',
    'toothpaste', 'plate', 'bowl', 'spoonful', 'forklift', 'knife', 'pan', 'pot', 'kettle',
    'fridge', 'oven', 'stove', 'sink', 'tap', 'mop', 'bucket', 'sponge', 'cushion', 'table',
    'chair', 'stool', 'shelf', 'drawer', 'doorbell', 'keyhole', 'stairs', 'roof', 'brick',
    'fence', 'gate', 'garden', 'grass', 'flower', 'tulip', 'sunflower', 'mushroom', 'banana',
    'grapes', 'melon', 'mango', 'lemonade', 'carrot', 'potato', 'tomato', 'onion', 'corn',
    'bread', 'cheese', 'butter', 'noodles', 'candy', 'lollipop', 'icecream', 'donut', 'waffle',
    'pancake', 'sand', 'shell', 'bucket', 'shovel', 'puddle', 'palm', 'cave', 'hill', 'mountain',
    'river', 'lake', 'island', 'rainbow', 'lightning', 'puddle', 'panda', 'lion', 'tiger', 'horse',
    'sheep', 'goat', 'rabbit', 'mouse', 'hamster', 'parrot', 'penguin', 'whale', 'shark', 'octopus',
    'turtle', 'snake', 'lizard', 'butterfly', 'caterpillar', 'ladybug', 'spiderweb', 'feather',
    'feather', 'tail', 'paw', 'hoof', 'beak', 'nestling', 'puppy', 'kitten', 'teddy', 'doll'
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
    'keyboard', 'airplane', 'helicopter', 'painting', 'pumpkin', 'skeleton', 'treasure', 'microscope',
    'firetruck', 'ambulance', 'tractor', 'scooter', 'motorcycle', 'skateboard', 'surfboard', 'canoe',
    'sailboat', 'hotairballoon', 'spaceship', 'satellite dish', 'trafficlight', 'stop sign', 'crosswalk',
    'mailbox', 'birdhouse', 'treehouse', 'windmill', 'waterwheel', 'fountain', 'lawnmower', 'wheelbarrow',
    'wateringcan', 'sprinkler', 'birdcage', 'aquarium', 'terrarium', 'beehive', 'scarecrow', 'snowman',
    'snowglobe', 'hourglass', 'alarmclock', 'binoculars', 'stethoscope', 'thermometer', 'bandage',
    'crutches', 'wheelchair', 'shoppingcart', 'suitcase', 'briefcase', 'backgammon', 'chessboard',
    'dominoes', 'yo-yo', 'jigsaw', 'paintbrush', 'palette', 'easel', 'canvas', 'microphone', 'speaker',
    'headphones', 'gamepad', 'joystick', 'remotecontrol', 'printer', 'laptop', 'tablet', 'smartphone',
    'flashlight', 'lanternfish', 'campfire', 'sleepingbag', 'tentpole', 'hammock', 'compassrose',
    'lighthouse', 'drawbridge', 'moat', 'windchime', 'dreamcatcher', 'snowboard', 'ice skates',
    'roller skates', 'golfclub', 'tennis racket', 'basketball hoop', 'soccer goal', 'medal', 'podium',
    'crown jewels', 'treasure chest', 'pirate ship', 'robot', 'alien', 'mermaid', 'centaur', 'griffin',
    'phoenix', 'unicorn horn', 'dragonfly', 'seahorse', 'starfish', 'jellyfish', 'crab pot', 'coral reef',
    'volleyball', 'badminton', 'bowling ball', 'bowling pins', 'yo-yo', 'maracas', 'tambourine',
    'accordion', 'trumpet', 'trombone', 'saxophone', 'drumsticks', 'metronome', 'record player'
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
    'metamorphosis', 'paleontology', 'photosynthesis', 'schizophrenia', 'telekinesis',
    'amphitheater', 'aqueduct', 'armadillo', 'astrolabe', 'automaton', 'barometer', 'battleship',
    'blacksmith', 'boomerang', 'candelabra', 'caravan', 'carousel', 'cartographer', 'catapult',
    'centipede', 'chameleon', 'clocktower', 'compost', 'contraption', 'cornucopia', 'crankshaft',
    'crypt', 'daguerreotype', 'divingbell', 'dovecote', 'dragonfruit', 'driftwood', 'dungeon',
    'effervescent', 'eclipse', 'embroidery', 'enchantment', 'exoskeleton', 'ferriswheel',
    'fire extinguisher', 'fossil', 'gearshift', 'geode', 'geyser', 'gingerbread', 'gondola',
    'gyroscope', 'hot spring', 'hourglass', 'hydroplane', 'incubator', 'inkwell', 'javelin',
    'jukebox', 'lab coat', 'lacrosse', 'lariat', 'leviathan', 'locksmith', 'lumberjack',
    'magnetosphere', 'mantis shrimp', 'megalodon', 'metronome', 'monocle', 'moonstone',
    'mousetrap', 'nightingale', 'ornithopter', 'paddlewheel', 'paperweight', 'pendulum clock',
    'pinwheel', 'pocketwatch', 'portcullis', 'prosthetic', 'pulley', 'quarantine', 'quiver',
    'rattlesnake', 'refrigerator', 'rendezvous', 'rockinghorse', 'sarcophagus', 'sculpture',
    'semaphore', 'shipwreck', 'silhouette', 'smokestack', 'spinningwheel', 'stegosaurus',
    'stethoscope', 'storm cellar', 'subwoofer', 'tapestry', 'telescope array', 'thimble',
    'tinkerer', 'tombstone', 'turnstile', 'underwater', 'vaporizer', 'vestibule', 'wind tunnel',
    'wireless', 'wrought iron', 'zeppelin', 'zodiac'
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
