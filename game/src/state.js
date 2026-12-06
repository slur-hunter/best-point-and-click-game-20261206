// state.js — the whole game state in one place, and the only module
// allowed to change it. Everything else reads it and asks it to act.

import { STORM_SECONDS, CLOCK_START_MINUTES, OBJECTIVES } from './config.js';

export function newState() {
  return {
    screen: 'title', // title | play | win | lose
    room: 'dock',
    seed: 1,
    // The keeper (player character) walks along the scene floor.
    keeper: { x: 420, targetX: 420, walking: false, face: 1, bob: 0 },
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
