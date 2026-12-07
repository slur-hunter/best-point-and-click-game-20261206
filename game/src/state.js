// state.js — the whole game state in one place, and the only module
// allowed to change it. Everything else reads it and asks it to act.

import { STORM_SECONDS, CLOCK_START_MINUTES, OBJECTIVES } from './config.js';

export function newState() {
  return {
    screen: 'title', // title | play | win | lose
    room: 'dock',
    seed: 1,
    // The keeper (player character) walks along the scene floor.
    keeper: { x: 420, targetX: 420, walking: false, face: 1, bob: 0, stepAcc: 0 },
    steps: 0,
    // Inventory: item id -> count. The strip always shows 2+ objects.
    inventory: { note: 1, compass: 1 },
    selected: null, // selected inventory item id, or null
    flags: {
      fish_taken: false,
      fish_given: false,
      has_key: false,
      oil_taken: false,
      log_read: false,
      flint_taken: false,
      shards: 0, // lens shards collected, of 3
      lens_fixed: false,
      lamp_oiled: false,
      lamp_lit: false,
      door_unlocked: false,
      shard_boat: false,
      shard_log: false,
      shard_lantern: false,
    },
    // What Pak Darmo remembers — shown in the NPC MEMORY panel.
    memory: [],
    // Clue log entries found.
    clues: [],
    dialogue: { speaker: 'NARA, KEEPER', text: 'The storm is coming in from the east. Twelve minutes to light the lamp — or the boats out there are on their own.' },
    stormLeft: STORM_SECONDS,
    clockMinutes: CLOCK_START_MINUTES,
    score: 0,
    coins: 47,
    // Trade ledger (v3): every coin movement, newest first (max 4).
    // Darmo pays 12 cr for the fish; the oil can costs 15 cr.
    ledger: [],
    // Rooms the keeper has entered (v3): the scene caption's hotspot
    // progress counts a travel hotspot done once its room was visited.
    visited: { dock: true },
    log: [], // event log, newest first (max 8)
    startedAt: 0,
    elapsed: 0,
    failCause: '',
    failFix: '',
    stats: { clicks: 0, walks: 0, talks: 0, takes: 0, uses: 0 },
  };
}

export function objectivesDone(state) {
  return OBJECTIVES.filter((o) => state.flags[o.done] || (o.id === 'lens' && state.flags.shards >= 3)).length;
}

export function addLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 8) state.log.pop();
}

// Trade ledger (v3): record a coin movement with its signed amount.
export function addLedger(state, text) {
  state.ledger.unshift(text);
  if (state.ledger.length > 4) state.ledger.pop();
}

// Hotspot progress for the scene caption (v3): how many of this room's
// hotspots are done, from flags the game actually sets — never decorative.
// dock: crate (fish_taken), boat (shard_boat), darmo (fish_given),
//       door (ground visited). ground: logbook (log_read), oilcan
//       (oil_taken), drawer (flint_taken), window (window_looked),
//       stairs (door_unlocked). lantern: lamp (lamp_oiled), lens
//       (lens_fixed), shard (shard_lantern), down (ground visited after
//       lantern). Returns { total, done }.
export function hotspotProgress(state) {
  const f = state.flags;
  const v = state.visited ?? {};
  if (state.room === 'dock') {
    return { total: 4, done: (f.fish_taken ? 1 : 0) + (f.shard_boat ? 1 : 0) + (f.fish_given ? 1 : 0) + (v.ground ? 1 : 0) };
  }
  if (state.room === 'ground') {
    return { total: 5, done: (f.log_read ? 1 : 0) + (f.oil_taken ? 1 : 0) + (f.flint_taken ? 1 : 0) + (f.window_looked ? 1 : 0) + (f.door_unlocked ? 1 : 0) };
  }
  return { total: 4, done: (f.lamp_oiled ? 1 : 0) + (f.lens_fixed ? 1 : 0) + (f.shard_lantern ? 1 : 0) + (f.lamp_lit ? 1 : 0) };
}

export function addClue(state, text) {
  if (!state.clues.includes(text)) {
    state.clues.push(text);
    state.score += 25;
  }
}

export function remember(state, text) {
  if (!state.memory.includes(text)) state.memory.push(text);
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function giveItem(state, id, n = 1) {
  state.inventory[id] = (state.inventory[id] ?? 0) + n;
  state.stats.takes += 1;
}

export function takeItem(state, id, n = 1) {
  if (!state.inventory[id]) return false;
  state.inventory[id] -= n;
  if (state.inventory[id] <= 0) delete state.inventory[id];
  if (state.selected === id) state.selected = null;
  return true;
}

export function hasItem(state, id) {
  return (state.inventory[id] ?? 0) > 0;
}

export function inventoryCount(state) {
  return Object.values(state.inventory).reduce((a, b) => a + b, 0);
}
