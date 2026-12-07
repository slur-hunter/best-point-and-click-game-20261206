// input.js — mouse + keyboard. One job: turn a click into a walk-to and
// an action, and a key into a command. Walking and using answer at once:
// clicking a hotspot starts the walk AND queues the action for arrival.

import { LAYOUT } from './config.js';
import { hotspotAt, actOnHotspot } from './actions.js';
import { sfx } from './audio.js';

export function createInput(canvas, state, hooks) {
  const input = {
    mouse: { x: -1, y: -1, inside: false },
    hover: null,
    pending: null, // hotspot waiting for the keeper to arrive
  };

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    input.mouse = { ...p, inside: true };
    input.hover = state.screen === 'play' ? hotspotAt(state, p.x, p.y) : null;
    canvas.style.cursor = input.hover ? 'pointer' : 'default';
  });
  canvas.addEventListener('mouseleave', () => { input.mouse.inside = false; input.hover = null; });

  canvas.addEventListener('click', (e) => {
    if (state.screen === 'title') { hooks.start(); return; }
    if (state.screen === 'win' || state.screen === 'lose') { hooks.restart(); return; }
    const p = toCanvas(e);
    state.stats.clicks += 1;
    // Inventory strip: click a slot to select / deselect an item.
    const inv = LAYOUT.inventory;
    if (p.y >= inv.y && p.y <= inv.y + inv.h) {
      const ids = Object.keys(state.inventory);
      const slotW = 150;
      const idx = Math.floor((p.x - inv.x - 150) / slotW);
      if (idx >= 0 && idx < ids.length) {
        const id = ids[idx];
        state.selected = state.selected === id ? null : id;
        sfx.click();
      }
      return;
    }
    // Room tabs in the footer strip above the scene? No — room travel is
    // through the door/stairs hotspots only. A scene click walks there.
    const h = hotspotAt(state, p.x, p.y);
    const S = LAYOUT.scene;
    if (h) {
      // Walk to the hotspot, then act.
      state.keeper.targetX = Math.max(S.x + 30, Math.min(S.x + S.w - 30, h.x + h.w / 2));
      state.keeper.face = state.keeper.targetX >= state.keeper.x ? 1 : -1;
      state.keeper.walking = true;
      input.pending = h;
      state.stats.walks += 1;
      sfx.walk();
    } else if (p.x >= S.x && p.x <= S.x + S.w && p.y >= S.y && p.y <= S.y + S.h) {
      state.keeper.targetX = Math.max(S.x + 30, Math.min(S.x + S.w - 30, p.x));
      state.keeper.face = state.keeper.targetX >= state.keeper.x ? 1 : -1;
      state.keeper.walking = true;
      input.pending = null;
      state.stats.walks += 1;
      sfx.walk();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (state.screen === 'title') hooks.start();
      else if (state.screen === 'win' || state.screen === 'lose') hooks.restart();
    } else if (e.key === 'm' || e.key === 'M') {
      hooks.toggleMute();
    } else if (e.key === 'r' || e.key === 'R') {
      if (state.screen === 'win' || state.screen === 'lose') hooks.restart();
    } else if (e.key >= '1' && e.key <= '8') {
      const ids = Object.keys(state.inventory);
      const id = ids[Number(e.key) - 1];
      if (id) state.selected = state.selected === id ? null : id;
    } else if (e.key === 'Escape') {
      state.selected = null;
      input.pending = null;
    }
  });

  // Called every frame: move the keeper, fire the pending action on arrival.
  input.update = (dt) => {
    const k = state.keeper;
    if (!k.walking) return;
    const dx = k.targetX - k.x;
    const speed = 260; // px per second
    const step = speed * dt;
    if (Math.abs(dx) <= step) {
      // Arrival: count the remaining distance, then act.
      k.stepAcc += Math.abs(dx);
      state.steps = Math.floor(k.stepAcc / 12);
      k.x = k.targetX;
      k.walking = false;
      if (input.pending) {
        const h = input.pending;
        input.pending = null;
        actOnHotspot(state, h);
      }
    } else {
      // Moving: accumulate the walked distance (12 px = 1 step). The
      // accumulator is a float — rounding per frame would lose it all
      // (4 px/frame rounds to 0 steps, the v2 bug that left STEPS 0
      // after a full live play-through).
      const moved = Math.sign(dx) * step;
      k.x += moved;
      k.stepAcc += Math.abs(moved);
      state.steps = Math.floor(k.stepAcc / 12);
      k.bob += dt * 12;
    }
  };

  return input;
}
