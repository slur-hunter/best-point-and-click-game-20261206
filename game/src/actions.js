// actions.js — the hotspots and the one story-correct action each.
// One job: turn a click on a hotspot into state changes, dialogue and
// score. Puzzles are solved from the story, never by combining everything
// with everything: a wrong item on a hotspot says so and does nothing.

import { LAYOUT, OIL_PRICE_CR, FISH_PAY_CR } from './config.js';
import { LINES } from './dialogue.js';
import { giveItem, takeItem, hasItem, addClue, remember, say, addLog, addLedger } from './state.js';
import { sfx } from './audio.js';

const S = LAYOUT.scene;
const sx = (f) => S.x + S.w * f;
const sy = (f) => S.y + S.h * f;

// Hotspot rects are in absolute canvas pixels, inside the scene rect.
export const HOTSPOTS = {
  dock: [
    { id: 'darmo', label: 'PAK DARMO', verb: 'TALK', x: sx(0.52), y: sy(0.52), w: 90, h: 130 },
    { id: 'crate', label: 'FISH CRATE', verb: 'TAKE', x: sx(0.37), y: sy(0.66), w: 66, h: 48 },
    { id: 'boat', label: 'ROWBOAT', verb: 'LOOK', x: sx(0.11), y: sy(0.82), w: 100, h: 60 },
    { id: 'door', label: 'LIGHTHOUSE DOOR', verb: 'ENTER', x: sx(0.82), y: sy(0.45), w: 90, h: 200 },
  ],
  ground: [
    { id: 'logbook', label: "KEEPER'S LOG", verb: 'READ', x: sx(0.13), y: sy(0.52), w: 90, h: 60 },
    { id: 'oilcan', label: 'OIL CAN · 15 cr', verb: 'TAKE', x: sx(0.37), y: sy(0.58), w: 56, h: 66 },
    { id: 'drawer', label: 'DRAWER', verb: 'OPEN', x: sx(0.11), y: sy(0.62), w: 104, h: 44 },
    { id: 'stairs', label: 'STAIRS', verb: 'CLIMB', x: sx(0.81), y: sy(0.24), w: 116, h: 240 },
    { id: 'window', label: 'ROUND WINDOW', verb: 'LOOK', x: sx(0.38), y: sy(0.08), w: 180, h: 180 },
  ],
  lantern: [
    { id: 'lamp', label: 'THE GREAT LAMP', verb: 'USE', x: sx(0.40), y: sy(0.22), w: 170, h: 190 },
    { id: 'lens', label: 'CRACKED LENS', verb: 'FIX', x: sx(0.44), y: sy(0.28), w: 90, h: 90 },
    { id: 'shard', label: 'SHARD BEHIND LAMP', verb: 'TAKE', x: sx(0.56), y: sy(0.52), w: 40, h: 30 },
    { id: 'down', label: 'STAIRS DOWN', verb: 'GO DOWN', x: sx(0.04), y: sy(0.60), w: 96, h: 130 },
  ],
};

export function hotspotAt(state, px, py) {
  // 6 px of grace around each hotspot: a click on the drawn edge still counts.
  // Where hotspots overlap (the shard sits in front of the lamp), the
  // smallest containing hotspot wins — the specific target, not the big one.
  const M = 6;
  let best = null;
  let bestArea = Infinity;
  for (const h of HOTSPOTS[state.room]) {
    if (px >= h.x - M && px <= h.x + h.w + M && py >= h.y - M && py <= h.y + h.h + M) {
      const area = h.w * h.h;
      if (area < bestArea) { best = h; bestArea = area; }
    }
  }
  return best;
}

function score(state, n, why) {
  state.score += n;
  addLog(state, `+${n} — ${why}`);
}

export function actOnHotspot(state, h) {
  const f = state.flags;
  state.stats.uses += 1;
  const selected = state.selected;

  // Using a selected inventory item on a hotspot: only the story-correct
  // pair works; anything else is a polite refusal, never a silent fail.
  // The lens is the lamp's face — oil or flint aimed at either counts as
  // aimed at the lamp. (The smallest-hotspot rule sends a centre click to
  // the lens, so this must accept both.)
  if (selected === 'oil' && (h.id === 'lamp' || h.id === 'lens')) {
    if (f.lamp_oiled) { say(state, LINES.lampReady.speaker, 'The lamp already has its oil. Now it needs the lens whole — and a spark.'); return; }
    takeItem(state, 'oil');
    f.lamp_oiled = true;
    score(state, 100, 'lamp oiled (3 measures)');
    say(state, 'NARA, KEEPER', 'Three measures in. The wick drinks it dark. Now the lens — and then the spark.');
    sfx.pickup();
    return;
  }
  if (selected === 'flint' && (h.id === 'lamp' || h.id === 'lens')) {
    if (!f.lamp_oiled) { say(state, LINES.lampNoOil.speaker, LINES.lampNoOil.text); sfx.wrong(); return; }
    if (!f.lens_fixed) { say(state, LINES.lampNoLens.speaker, LINES.lampNoLens.text); sfx.wrong(); return; }
    lightLamp(state);
    return;
  }
  if (selected && h.id !== 'lamp') {
    say(state, LINES.wrongUse.speaker, LINES.wrongUse.text);
    sfx.wrong();
    return;
  }

  switch (h.id) {
    case 'darmo': {
      state.stats.talks += 1;
      if (!f.fish_given) {
        if (hasItem(state, 'fish')) {
          takeItem(state, 'fish');
          f.fish_given = true;
          f.has_key = true;
          giveItem(state, 'brass_key');
          // Fair trade, priced: Darmo pays 12 cr for the fish (v3 coin
          // economy — coins move, the ledger records it).
          state.coins += FISH_PAY_CR;
          addLedger(state, `+${FISH_PAY_CR} cr — silver fish to Pak Darmo`);
          remember(state, 'Fish → key. A fair trade.');
          remember(state, 'Mind the third step.');
          score(state, 100, 'fair trade with Pak Darmo');
          say(state, LINES.darmofish.speaker, LINES.darmofish.text);
          sfx.talk();
        } else {
          say(state, LINES.darmofish.speaker, LINES.darmonofish.text);
          sfx.talk();
        }
      } else {
        say(state, LINES.darmoremember.speaker, LINES.darmoremember.text);
        sfx.talk();
      }
      break;
    }
    case 'crate': {
      if (!f.fish_taken) {
        f.fish_taken = true;
        giveItem(state, 'fish');
        score(state, 50, 'silver fish taken');
        say(state, LINES.fishcrate.speaker, LINES.fishcrate.text);
        sfx.pickup();
      } else say(state, LINES.fishcrateEmpty.speaker, LINES.fishcrateEmpty.text);
      break;
    }
    case 'boat': {
      if (!f.shard_boat) {
        f.shard_boat = true;
        f.shards += 1;
        giveItem(state, 'lens_shard');
        addClue(state, 'Shard 1/3: rowboat bench.');
        score(state, 50, 'lens shard 1/3');
        say(state, LINES.boat.speaker, LINES.boat.text);
        sfx.pickup();
      } else say(state, LINES.boatEmpty.speaker, LINES.boatEmpty.text);
      break;
    }
    case 'door': {
      state.room = 'ground';
      state.visited.ground = true;
      state.keeper.x = S.x + 120;
      state.keeper.targetX = state.keeper.x;
      say(state, 'NARA, KEEPER', 'Inside. Oil, logbook, drawer — and the stairs up, locked tight.');
      sfx.click();
      break;
    }
    case 'logbook': {
      if (!f.log_read) {
        f.log_read = true;
        addClue(state, 'Log: 3 shards — boat, log, lantern.');
        addClue(state, 'Log: flint is in the drawer.');
        if (!f.shard_log) {
          f.shard_log = true;
          f.shards += 1;
          giveItem(state, 'lens_shard');
          score(state, 50, 'lens shard 2/3');
        }
        score(state, 50, "keeper's log read");
        say(state, LINES.logbook.speaker, LINES.logbook.text);
        sfx.talk();
      } else say(state, LINES.logbookRead.speaker, LINES.logbookRead.text);
      break;
    }
    case 'oilcan': {
      if (!f.oil_taken) {
        // The oil is bought, not taken: 15 cr (v3 coin economy). The
        // purse starts at 47 cr and only grows before this point, so the
        // guard below is unreachable in normal play — it exists so a
        // future change can never soft-lock the lamp.
        if (state.coins < OIL_PRICE_CR) { say(state, LINES.oilPoor.speaker, LINES.oilPoor.text); sfx.wrong(); break; }
        f.oil_taken = true;
        state.coins -= OIL_PRICE_CR;
        addLedger(state, `−${OIL_PRICE_CR} cr — lamp oil, 3 measures`);
        giveItem(state, 'oil');
        score(state, 50, 'oil can bought');
        say(state, LINES.oilcan.speaker, LINES.oilcan.text);
        sfx.pickup();
      } else say(state, LINES.oilcanEmpty.speaker, LINES.oilcanEmpty.text);
      break;
    }
    case 'drawer': {
      if (!f.log_read) { say(state, LINES.drawerLocked.speaker, LINES.drawerLocked.text); sfx.wrong(); }
      else if (!f.flint_taken) {
        f.flint_taken = true;
        giveItem(state, 'flint');
        score(state, 50, 'flint & steel taken');
        say(state, LINES.drawer.speaker, LINES.drawer.text);
        sfx.pickup();
      } else say(state, LINES.drawerEmpty.speaker, LINES.drawerEmpty.text);
      break;
    }
    case 'stairs': {
      if (!f.has_key) { say(state, LINES.stairsLocked.speaker, LINES.stairsLocked.text); sfx.wrong(); }
      else {
        f.door_unlocked = true;
        state.room = 'lantern';
        state.visited.lantern = true;
        state.keeper.x = S.x + 130;
        state.keeper.targetX = state.keeper.x;
        score(state, 50, 'lantern room unlocked');
        say(state, LINES.stairsOpen.speaker, LINES.stairsOpen.text);
        sfx.unlock();
      }
      break;
    }
    case 'window': {
      f.window_looked = true;
      say(state, 'NARA, KEEPER', `The sea is black and the storm is ${Math.max(0, Math.ceil(state.stormLeft / 60))} minutes out. The boats need the light.`);
      sfx.click();
      break;
    }
    case 'lamp': {
      if (!f.lamp_oiled) say(state, LINES.lampNoOil.speaker, LINES.lampNoOil.text);
      else if (!f.lens_fixed) say(state, LINES.lampNoLens.speaker, LINES.lampNoLens.text);
      else if (hasItem(state, 'flint')) say(state, LINES.lampReady.speaker, `${LINES.lampReady.text} (Select the FLINT in your inventory, then click the lamp.)`);
      else say(state, LINES.lampReady.speaker, LINES.lampReady.text);
      sfx.click();
      break;
    }
    case 'lens': {
      if (f.lens_fixed) say(state, 'NARA, KEEPER', 'The lens is whole. It throws the light clean across the bay.');
      else if (f.shards >= 3) {
        f.lens_fixed = true;
        takeItem(state, 'lens_shard', 3);
        score(state, 150, 'lens repaired (3/3 shards)');
        addClue(state, 'Lens whole. Light holds.');
        say(state, 'NARA, KEEPER', 'The third shard seats with a click. The lens is whole — the light will hold.');
        sfx.unlock();
      } else say(state, 'NARA, KEEPER', `The lens is cracked. I have ${f.shards} of 3 shards — the log said where the rest are.`);
      sfx.click();
      break;
    }
    case 'shard': {
      if (!f.shard_lantern) {
        f.shard_lantern = true;
        f.shards += 1;
        giveItem(state, 'lens_shard');
        addClue(state, 'Shard 3/3: lamp housing.');
        score(state, 50, 'lens shard 3/3');
        say(state, LINES.shardLantern.speaker, LINES.shardLantern.text);
        sfx.pickup();
      } else say(state, 'NARA, KEEPER', 'No more shards here. The lens is the next job.');
      break;
    }
    case 'down': {
      state.room = 'ground';
      state.visited.ground = true;
      state.keeper.x = S.x + S.w - 200;
      state.keeper.targetX = state.keeper.x;
      say(state, 'NARA, KEEPER', 'Back down. The ground floor smells of oil and old paper.');
      sfx.click();
      break;
    }
    default:
      say(state, LINES.walk.speaker, LINES.walk.text);
  }
}

export function lightLamp(state) {
  state.flags.lamp_lit = true;
  state.screen = 'win';
  const bonus = Math.max(0, Math.floor(state.stormLeft / 10)) * 10;
  state.score += bonus;
  addLog(state, `+${bonus} — time bonus (${Math.floor(state.stormLeft / 60)}:${String(Math.floor(state.stormLeft % 60)).padStart(2, '0')} left)`);
  say(state, LINES.lampLit.speaker, LINES.lampLit.text);
  sfx.win();
}

export function failStorm(state) {
  state.screen = 'lose';
  const f = state.flags;
  const missing = [];
  if (!f.fish_given) missing.push('the fish for Pak Darmo');
  if (!f.has_key) missing.push('the brass key');
  if (!f.lamp_oiled) missing.push('oil for the lamp');
  if (!f.lens_fixed) missing.push(`the lens (${f.shards}/3 shards)`);
  if (!f.lamp_lit) missing.push('the spark itself');
  state.failCause = `The storm hit with the lamp dark — still missing ${missing.join(', ')}.`;
  state.failFix = 'Next run: trade the fish to Pak Darmo FIRST for the brass key, read the log for the 3 shard spots, oil the lamp, fix the lens, then strike the flint.';
  say(state, 'THE STORM', 'The lamp stayed dark. The boats out there are on their own tonight.');
  sfx.lose();
}
