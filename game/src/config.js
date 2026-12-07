// config.js — constants, palette, beat list and room graph for
// "Lentera Terakhir — The Last Lamp of Merpati Bay".
// One job: the numbers and data every other module reads.

export const VIEW = { width: 1280, height: 800 };
export const VERSION = 'v3';

// Layout regions (all in canvas pixels).
export const LAYOUT = {
  hud: { x: 0, y: 0, w: 1280, h: 64 },
  objectives: { x: 8, y: 76, w: 220, h: 404 },
  memory: { x: 1052, y: 76, w: 220, h: 174 },
  clues: { x: 1052, y: 258, w: 220, h: 232 },
  scene: { x: 236, y: 76, w: 808, h: 484 },
  dialogue: { x: 8, y: 568, w: 1264, h: 92 },
  inventory: { x: 8, y: 668, w: 1264, h: 88 },
  footer: { x: 8, y: 762, w: 1264, h: 30 },
};

export const PALETTE = {
  night: '#0b1026',
  skyTop: '#1b2a52',
  skyMid: '#3a4a7a',
  dusk: '#e8804a',
  sea: '#14324a',
  seaLight: '#2a5a7a',
  cliff: '#2c2430',
  tower: '#e8dcc8',
  towerStripe: '#b83a2e',
  lampGlow: '#ffd76a',
  gold: '#f5b942',
  cream: '#f2e8d5',
  ink: '#10131f',
  panel: '#131a33',
  panelEdge: '#3d4a7a',
  green: '#7ee787',
  red: '#ff7b72',
  cyan: '#79c0ff',
  violet: '#d2a8ff',
};

export const STORM_SECONDS = 720; // 12:00 of game time to light the lamp
export const CLOCK_START_MINUTES = 21 * 60 + 47; // 21:47

// The coin economy (v3): coins move. Darmo pays 12 cr for the fish,
// the oil can costs 15 cr. The ledger (state.ledger) records both.
export const OIL_PRICE_CR = 15;
export const FISH_PAY_CR = 12;
// Storm distance: the storm closes at 0.35 km/min from 4.2 km out.
export const STORM_CLOSE_KM_PER_MIN = 0.35;
export const STORM_START_KM = STORM_SECONDS / 60 * STORM_CLOSE_KM_PER_MIN; // 4.2 km
// Lamp burn time: 3 measures of oil burn 45:00.
export const LAMP_BURN_SECONDS = 45 * 60;
// Distance walked: 5 m per step.
export const STEP_METRES = 5;

// Beat list as data (level-design skill, pattern 2): teach -> explore ->
// puzzle -> climax, with a rest before the climax. pacing_problems() in
// checks.js must return empty for this table.
export const BEATS = [
  { room: 'dock', type: 'teach', intensity: 0.1, name: 'Learn to walk & click' },
  { room: 'dock', type: 'explore', intensity: 0.3, name: 'Find the fish crate' },
  { room: 'dock', type: 'puzzle', intensity: 0.5, name: 'Feed Pak Darmo, earn the key' },
  { room: 'ground', type: 'explore', intensity: 0.3, name: 'Oil can, logbook, flint' },
  { room: 'ground', type: 'rest', intensity: 0.1, name: 'Read the keeper log' },
  { room: 'lantern', type: 'climax', intensity: 1.0, name: 'Light the lamp' },
];

// Room graph as data (level-design skill, pattern 3). Exits list what they
// need; grants list what the room gives. goal_reachable() in checks.js
// proves dock -> lantern-room lamp lit with no soft-lock.
export const ROOMS = {
  dock: {
    label: 'JETTY',
    exits: [{ to: 'ground' }],
    grants: ['fish'],
  },
  ground: {
    label: 'GROUND FLOOR',
    exits: [{ to: 'dock' }, { to: 'lantern', needs: 'brass_key' }],
    grants: ['oil', 'flint', 'lens_shard'],
  },
  lantern: {
    label: 'LANTERN ROOM',
    exits: [{ to: 'ground' }],
    grants: ['lens_shard'],
  },
};

export const OBJECTIVES = [
  { id: 'fish', label: 'Give Pak Darmo his fish', done: 'fish_given' },
  { id: 'key', label: 'Earn the brass key', done: 'has_key' },
  { id: 'oil', label: 'Fill the lamp with oil', done: 'lamp_oiled' },
  { id: 'lens', label: 'Repair the lens', done: 'lens_fixed' },
  { id: 'lamp', label: 'Light the lamp in time', done: 'lamp_lit' },
];

export const ITEM_DEFS = {
  note: { name: "Keeper's Note", icon: '✉', desc: 'Your orders, in your own hand.' },
  compass: { name: 'Brass Compass', icon: '◉', desc: 'Points north. Mostly.' },
  fish: { name: 'Silver Fish', icon: '🐟', desc: 'Still flopping. Darmo will want this.' },
  brass_key: { name: 'Brass Key', icon: '⚿', desc: 'Opens the lantern-room door.' },
  oil: { name: 'Oil Can', icon: '🛢', desc: 'Lamp oil, 3 measures left.' },
  flint: { name: 'Flint & Steel', icon: '✦', desc: 'One good spark is all it takes.' },
  lens_shard: { name: 'Lens Shard', icon: '◆', desc: 'A piece of the great lens.' },
};
