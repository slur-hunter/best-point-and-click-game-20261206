// main.js — the game loop and the wiring. One job: own the canvas, the
// clock, and the start/restart hooks. Everything else lives in its own
// file with one clear job.

import { newState } from './state.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { shotState } from './shots.js';
import { failStorm } from './actions.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;

let state = shot ? shotState(shot, seed) : newState();
state.seed = seed;

let last = performance.now();
let t = shot ? 1200 : 0; // fixed time for shots, live time for play
let muted = false;

// Exposed for the headless play test: window.__game.state is the live state.
window.__game = {
  get state() { return state; },
  shot,
};

const input = createInput(canvas, state, {
  start() {
    if (state.screen !== 'title') return;
    state.screen = 'play';
    state.startedAt = performance.now();
    sfx.click();
  },
  restart() {
    const keepSeed = state.seed;
    const fresh = newState();
    fresh.seed = keepSeed;
    // Mutate in place: input.js closed over this same object.
    for (const k of Object.keys(state)) delete state[k];
    Object.assign(state, fresh);
    state.screen = 'title';
  },
  toggleMute() {
    muted = !muted;
    setMuted(muted);
  },
});
// createInput closed over the live state object; restart() mutates it in
// place, so no re-pointing is ever needed.

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) t += dt * 1000;
  if (state.screen === 'play' && !shot) {
    state.stormLeft -= dt;
    state.elapsed += dt;
    state.clockMinutes += dt / 10; // 1 game minute per 10 real seconds
    state.keeper.bob += dt * (state.keeper.walking ? 12 : 2);
    if (state.stormLeft <= 0) {
      state.stormLeft = 0;
      failStorm(state);
    }
  }
  input.update(dt);
  render(ctx, state, input, t, muted);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
