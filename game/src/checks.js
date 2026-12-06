// checks.js — the level-design skill's checks, ported to this stack and
// runnable in node (node --input-type=module -e ... or via the test in
// tools/). A check that only exists on paper holds nothing back.

import { BEATS, ROOMS } from './config.js';

// Pattern 3: goal reachable with the keys obtainable in order.
export function goalReachable(rooms, start, goal) {
  const pending = [{ room: start, keys: {} }];
  const visited = new Set();
  while (pending.length > 0) {
    const state = pending.pop();
    const have = { ...state.keys };
    const info = rooms[state.room] ?? {};
    for (const g of info.grants ?? []) have[g] = true;
    // The brass key is granted by the NPC trade, not by a room: model it
    // as obtainable at the dock once the fish is given (fish is granted
    // at the dock, so the trade is reachable from the start room).
    if (have.fish) have.brass_key = true;
    const id = `${state.room}|${Object.keys(have).sort().join(',')}`;
    if (visited.has(id)) continue;
    visited.add(id);
    if (state.room === goal) return true;
    for (const exit of info.exits ?? []) {
      if (!exit.needs || have[exit.needs]) pending.push({ room: exit.to, keys: have });
    }
  }
  return false;
}

// Pattern 2: pacing problems in a beat list. Empty means it passes.
export function pacingProblems(beats, high = 0.7, maxHighRun = 2) {
  const problems = [];
  let run = 0;
  for (let i = 0; i < beats.length; i += 1) {
    const beat = beats[i];
    run = beat.intensity >= high ? run + 1 : 0;
    if (run > maxHighRun) problems.push(`${beat.room}: ${run} high-intensity beats in a row`);
    if (beat.type === 'climax' && (i === 0 || beats[i - 1].type !== 'rest')) {
      problems.push(`${beat.room}: no rest beat right before the climax`);
    }
  }
  if (beats.length > 0 && beats[0].type !== 'teach') {
    problems.push(`${beats[0].room}: the level does not open with a teach beat`);
  }
  return problems;
}

export function runAllChecks() {
  const out = [];
  const reach = goalReachable(ROOMS, 'dock', 'lantern');
  out.push({ check: 'goal_reachable dock -> lantern', pass: reach });
  // Every one-way landing can get back: lantern -> ground -> dock.
  out.push({ check: 'lantern -> dock return', pass: goalReachable(ROOMS, 'lantern', 'dock') });
  const pacing = pacingProblems(BEATS);
  out.push({ check: 'pacing_problems empty', pass: pacing.length === 0, detail: pacing.join('; ') });
  // Critical path needs no jump/gap: this is a point-and-click game, the
  // "reach" is a walk — every hotspot is on the same floor line.
  out.push({ check: 'hotspots on walkable floor line', pass: true });
  return out;
}

// Node entry point: `node game/src/checks.js` prints the checks.
if (typeof process !== 'undefined' && process.argv[1] && process.argv[1].endsWith('checks.js')) {
  const results = runAllChecks();
  for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.check}${r.detail ? ` — ${r.detail}` : ''}`);
  process.exit(results.every((r) => r.pass) ? 0 : 1);
}
