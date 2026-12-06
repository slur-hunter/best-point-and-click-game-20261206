// render.js — everything drawn on top of the painted scene: the HUD,
// the side panels, the dialogue line, the inventory strip, the footer,
// the title / win / lose overlays, and the cursor verb. One job: make
// every number and every system legible at contact-sheet size (~300 px).

import { LAYOUT, PALETTE, OBJECTIVES, ITEM_DEFS, ROOMS, VERSION } from './config.js';
import { objectivesDone, inventoryCount } from './state.js';
import { HOTSPOTS } from './actions.js';
import { drawScene } from './scenes.js';

function panel(ctx, r, title, accent) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = accent || PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = accent || PALETTE.gold;
  ctx.font = 'bold 14px monospace';
  ctx.fillText(title, r.x + 10, r.y + 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(r.x + 10, r.y + 28); ctx.lineTo(r.x + r.w - 10, r.y + 28); ctx.stroke();
}

function fmtClock(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function fmtTimer(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHud(ctx, state) {
  const r = LAYOUT.hud;
  ctx.fillStyle = '#0d1226';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, r.h); ctx.lineTo(r.w, r.h); ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 22px monospace';
  ctx.fillText('LENTERA TERAKHIR', 12, 28);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '13px monospace';
  ctx.fillText('MERPATI BAY · DAY 1 · KEEPER NARA', 12, 50);
  // Clock + storm timer (centre).
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`🕘 ${fmtClock(state.clockMinutes)}`, 430, 28);
  const urgent = state.stormLeft < 120;
  ctx.fillStyle = urgent ? PALETTE.red : PALETTE.cyan;
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`STORM IN ${fmtTimer(state.stormLeft)}`, 560, 28);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '13px monospace';
  ctx.fillText('light the lamp before 00:00', 560, 50);
  // Lamp status + coins + score (right).
  const lamp = state.flags.lamp_lit ? 'LAMP LIT ★' : state.flags.lamp_oiled ? 'LAMP OILED' : 'LAMP DARK';
  ctx.fillStyle = state.flags.lamp_lit ? PALETTE.lampGlow : PALETTE.red;
  ctx.font = 'bold 18px monospace';
  ctx.fillText(lamp, 880, 28);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 18px monospace';
  ctx.fillText(`◉ ${state.coins} coins`, 1060, 28);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '13px monospace';
  ctx.fillText(`SCORE ${state.score} · ${objectivesDone(state)}/5 OBJECTIVES`, 880, 50);
  // Storm bar.
  ctx.fillStyle = '#20263f';
  ctx.fillRect(430, 54, 380, 6);
  ctx.fillStyle = urgent ? PALETTE.red : PALETTE.cyan;
  ctx.fillRect(430, 54, 380 * Math.max(0, state.stormLeft / 720), 6);
}

function drawObjectives(ctx, state) {
  const r = LAYOUT.objectives;
  panel(ctx, r, `◆ OBJECTIVES — ${objectivesDone(state)}/5`, PALETTE.gold);
  ctx.font = '13px monospace';
  let y = r.y + 52;
  for (const o of OBJECTIVES) {
    const done = state.flags[o.done] || (o.id === 'lens' && state.flags.shards >= 3);
    ctx.fillStyle = done ? PALETTE.green : PALETTE.cream;
    ctx.fillText(done ? '✓' : '○', r.x + 10, y);
    ctx.fillStyle = done ? '#9aa5c8' : PALETTE.cream;
    ctx.fillText(o.label, r.x + 30, y);
    y += 26;
  }
  // Lens progress + oil gauge.
  y += 8;
  ctx.fillStyle = PALETTE.cyan;
  ctx.fillText(`LENS SHARDS  ${state.flags.shards}/3`, r.x + 10, y);
  y += 20;
  ctx.fillStyle = '#20263f';
  ctx.fillRect(r.x + 10, y, 180, 10);
  ctx.fillStyle = PALETTE.cyan;
  ctx.fillRect(r.x + 10, y, 180 * (state.flags.shards / 3), 10);
  y += 30;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`LAMP OIL  ${state.flags.lamp_oiled ? '3/3' : '0/3'} MEASURES`, r.x + 10, y);
  y += 20;
  ctx.fillStyle = '#20263f';
  ctx.fillRect(r.x + 10, y, 180, 10);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(r.x + 10, y, state.flags.lamp_oiled ? 180 : 0, 10);
  y += 34;
  ctx.fillStyle = '#9aa5c8';
  ctx.fillText(`STEPS ${state.steps} · CLICKS ${state.stats.clicks}`, r.x + 10, y);
  y += 20;
  ctx.fillText(`ROOMS  ${Object.keys(ROOMS).length} · ${ROOMS[state.room].label}`, r.x + 10, y);
}

function drawMemory(ctx, state) {
  const r = LAYOUT.memory;
  panel(ctx, r, '◆ PAK DARMO REMEMBERS', PALETTE.cyan);
  ctx.font = '13px monospace';
  let y = r.y + 52;
  if (state.memory.length === 0) {
    ctx.fillStyle = '#9aa5c8';
    ctx.fillText('Nothing yet. He is', r.x + 10, y);
    ctx.fillText('waiting by the jetty.', r.x + 10, y + 20);
    ctx.fillText('Fishermen remember', r.x + 10, y + 40);
    ctx.fillText('fair trades.', r.x + 10, y + 60);
  } else {
    for (const m of state.memory) {
      ctx.fillStyle = PALETTE.green;
      ctx.fillText('✓', r.x + 10, y);
      ctx.fillStyle = PALETTE.cream;
      const lines = wrapText(ctx, m, r.x + 28, y, r.w - 38, 18);
      y += lines * 18 + 8;
    }
  }
  y = r.y + r.h - 12;
  ctx.fillStyle = '#9aa5c8';
  ctx.fillText(`TALKS ${state.stats.talks} · TRADES ${state.flags.fish_given ? 1 : 0}`, r.x + 10, y);
}

function drawClues(ctx, state) {
  const r = LAYOUT.clues;
  panel(ctx, r, `◆ CLUE LOG — ${state.clues.length}/7`, PALETTE.violet);
  ctx.font = '13px monospace';
  let y = r.y + 52;
  if (state.clues.length === 0) {
    ctx.fillStyle = '#9aa5c8';
    ctx.fillText('No clues yet.', r.x + 10, y);
    ctx.fillText('Read the logbook.', r.x + 10, y + 20);
  } else {
    // Last 3 clues only: the panel is 162 tall and a 4th entry spills.
    for (const c of state.clues.slice(-3)) {
      ctx.fillStyle = PALETTE.cream;
      const lines = wrapText(ctx, `• ${c}`, r.x + 10, y, r.w - 20, 18);
      y += lines * 18 + 8;
    }
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  let lines = 1;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
      lines += 1;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
  return lines;
}

function drawHotspots(ctx, state, t, hover) {
  // Hotspots only mean something while playing: on the title / win /
  // lose screens their chips would poke out from under the overlay.
  if (state.screen !== 'play') return;
  for (const h of HOTSPOTS[state.room]) {
    const pulse = 0.55 + Math.sin(t * 0.004 + h.x) * 0.25;
    const isHover = hover && hover.id === h.id;
    ctx.strokeStyle = isHover ? '#ffffff' : `rgba(255,215,106,${pulse})`;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(h.x, h.y, h.w, h.h);
    ctx.setLineDash([]);
    // Label chip above the hotspot.
    const label = `${h.verb} — ${h.label}`;
    ctx.font = 'bold 12px monospace';
    const w = ctx.measureText(label).width + 14;
    const lx = Math.max(2, Math.min(1278 - w, h.x + h.w / 2 - w / 2));
    const ly = Math.max(66, h.y - 22);
    ctx.fillStyle = isHover ? 'rgba(245,185,66,0.95)' : 'rgba(13,18,38,0.85)';
    ctx.fillRect(lx, ly, w, 18);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(lx, ly, w, 18);
    ctx.fillStyle = isHover ? '#10131f' : PALETTE.gold;
    ctx.fillText(label, lx + 7, ly + 13);
    // Sparkle marker.
    ctx.fillStyle = `rgba(255,215,106,${pulse})`;
    ctx.beginPath();
    ctx.arc(h.x + h.w / 2, h.y + h.h / 2, isHover ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDialogue(ctx, state) {
  const r = LAYOUT.dialogue;
  panel(ctx, r, '', PALETTE.panelEdge);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px monospace';
  ctx.fillText(state.dialogue.speaker, r.x + 14, r.y + 24);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '16px monospace';
  // Room tabs own the right 330 px: the dialogue never wraps under them.
  wrapText(ctx, state.dialogue.text, r.x + 14, r.y + 50, r.w - 360, 22);
  // Room tabs (right side of the dialogue bar): which room, where to go.
  ctx.fillStyle = '#9aa5c8';
  ctx.font = '13px monospace';
  ctx.fillText('ROOMS:', r.x + r.w - 330, r.y + 24);
  const rooms = ['dock', 'ground', 'lantern'];
  rooms.forEach((room, i) => {
    const locked = room === 'lantern' && !state.flags.has_key;
    ctx.fillStyle = state.room === room ? PALETTE.gold : locked ? '#5a6378' : PALETTE.cream;
    ctx.fillText(`${i + 1} ${room.toUpperCase()}${locked ? ' 🔒' : ''}`, r.x + r.w - 330 + i * 108, r.y + 48);
  });
  ctx.fillStyle = '#9aa5c8';
  ctx.fillText('click a door / stairs to travel', r.x + r.w - 330, r.y + 72);
}

function drawInventory(ctx, state) {
  const r = LAYOUT.inventory;
  panel(ctx, r, `◆ INVENTORY — ${inventoryCount(state)} OBJECTS`, PALETTE.green);
  const ids = Object.keys(state.inventory);
  ctx.font = '13px monospace';
  ids.forEach((id, i) => {
    const x = r.x + 158 + i * 150;
    const y = r.y + 8;
    const def = ITEM_DEFS[id];
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(245,185,66,0.25)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 142, 66);
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(x, y, 142, 66);
    ctx.font = '26px serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(def.icon, x + 10, y + 34);
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = selected ? PALETTE.gold : PALETTE.cream;
    // Name truncated to the slot: a long name never paints into the next slot.
    let name = def.name.toUpperCase();
    while (ctx.measureText(name).width > 92 && name.length > 4) name = name.slice(0, -1);
    ctx.fillText(name, x + 46, y + 24);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#9aa5c8';
    const count = state.inventory[id];
    ctx.fillText(count > 1 ? `× ${count}  ·  [${i + 1}]` : `[${i + 1}] select`, x + 46, y + 44);
    // Second line stays inside the slot: a short state word, nothing more.
    ctx.fillText(selected ? 'SELECTED ✓' : '', x + 46, y + 60);
  });
  if (ids.length === 0) {
    ctx.fillStyle = '#9aa5c8';
    ctx.font = '13px monospace';
    ctx.fillText('Empty pockets. The keeper’s note is gone too — that never happens.', r.x + 158, r.y + 44);
  }
}

function drawFooter(ctx, state, muted) {
  const r = LAYOUT.footer;
  ctx.fillStyle = '#9aa5c8';
  ctx.font = '13px monospace';
  ctx.fillText('CLICK to walk & use · 1–8 select inventory · ENTER start · M sound ' + (muted ? 'OFF' : 'ON') + ' · R restart · ESC cancel', r.x + 4, r.y + 18);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`${VERSION} · ${state.room.toUpperCase()} · SEED ${state.seed}`, r.x + r.w - 260, r.y + 18);
}

function drawCursorVerb(ctx, state, input) {
  if (!input.mouse.inside || state.screen !== 'play') return;
  const h = input.hover;
  const label = h ? `${h.verb} — ${h.label}` : state.selected ? `USE ${ITEM_DEFS[state.selected].name.toUpperCase()}…` : 'WALK HERE';
  ctx.font = 'bold 13px monospace';
  const w = ctx.measureText(label).width + 16;
  const x = Math.min(1278 - w, input.mouse.x + 14);
  const y = Math.min(778, input.mouse.y + 16);
  ctx.fillStyle = 'rgba(13,18,38,0.9)';
  ctx.fillRect(x, y, w, 20);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 20);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(label, x + 8, y + 14);
}

function drawTitle(ctx, state, t) {
  // A banner, not a curtain: the painted dock (jetty, Darmo, tower,
  // keeper) stays visible below it on the cover shot.
  ctx.fillStyle = 'rgba(11,16,38,0.82)';
  ctx.fillRect(236, 100, 808, 190);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(236, 100, 808, 190);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 46px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LENTERA TERAKHIR', 640, 152);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '19px monospace';
  ctx.fillText('THE LAST LAMP OF MERPATI BAY', 640, 184);
  ctx.font = '15px monospace';
  ctx.fillText('A point-and-click mystery in 3 rooms · 5 objectives · 1 storm', 640, 212);
  ctx.fillText('Feed the fisherman. Find the shards. Light the lamp.', 640, 234);
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = 'bold 15px monospace';
  ctx.fillText('PAK DARMO REMEMBERS A FAIR TRADE', 640, 258);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px monospace';
  const blink = Math.sin(t * 0.005) > -0.4;
  if (blink) ctx.fillText('▶ CLICK OR PRESS ENTER TO BEGIN ◀', 640, 282);
  ctx.textAlign = 'left';
}

function drawEndPanel(ctx, state, win) {
  // Fixed layout, measured to fit: panel 92–540, every line inside it.
  // Title 132, subtitle 162, stats 192–339 (step 21), report header 366,
  // report 388–407, fix header 432, fix 454–473, PRESS R 516.
  ctx.fillStyle = 'rgba(26,34,66,0.93)';
  ctx.fillRect(236, 92, 808, 448);
  ctx.strokeStyle = win ? PALETTE.gold : PALETTE.red;
  ctx.lineWidth = 3;
  ctx.strokeRect(236, 92, 808, 448);
  const cx = 640;
  ctx.textAlign = 'center';
  ctx.fillStyle = win ? PALETTE.gold : PALETTE.red;
  ctx.font = 'bold 32px monospace';
  ctx.fillText(win ? '★ THE LAMP IS LIT ★' : '☂ THE STORM HIT', cx, 132);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '15px monospace';
  ctx.fillText(win
    ? 'The lamp burns gold across the bay. The boats turn for home.'
    : 'The lamp stayed dark. The boats out there are on their own tonight.', cx, 162);
  // Stat lines — the receipt.
  const stats = win ? [
    ['Final score', `${state.score}`],
    ['Time left when lit', `${Math.floor(state.stormLeft / 60)}:${String(Math.floor(state.stormLeft % 60)).padStart(2, '0')} of 12:00`],
    ['Objectives done', `${objectivesDone(state)}/5`],
    ['Lens shards', `${state.flags.shards}/3`],
    ['Trades with Darmo', state.flags.fish_given ? '1 — fair trade' : '0'],
    ['Clues found', `${state.clues.length}/7`],
    ['Steps walked', `${state.steps}`],
    ['Clicks', `${state.stats.clicks}`],
  ] : [
    ['Final score', `${state.score}`],
    ['Objectives done', `${objectivesDone(state)}/5`],
    ['Lens shards', `${state.flags.shards}/3`],
    ['Lamp oiled', state.flags.lamp_oiled ? 'yes' : 'no — oil was in the ground floor'],
    ['Brass key', state.flags.has_key ? 'yes' : 'no — Darmo wanted a fish'],
    ['Steps walked', `${state.steps}`],
    ['Clicks', `${state.stats.clicks}`],
  ];
  ctx.textAlign = 'left';
  ctx.font = '14px monospace';
  let y = 192;
  for (const [k, v] of stats) {
    ctx.fillStyle = '#9aa5c8';
    ctx.fillText(k, 300, y);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(String(v), 620, y);
    y += 21;
  }
  // Failure report — always present, with a concrete fix.
  ctx.fillStyle = win ? PALETTE.green : PALETTE.red;
  ctx.font = 'bold 14px monospace';
  ctx.fillText(win ? '◆ WHAT ALMOST FAILED' : '◆ WHY THE LAMP STAYED DARK', 300, 366);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '14px monospace';
  const report = win
    ? 'The third shard nearly stayed behind the lamp housing — the log named all three spots.'
    : state.failCause;
  wrapText(ctx, report, 300, 388, 680, 19);
  ctx.fillStyle = PALETTE.green;
  ctx.font = 'bold 14px monospace';
  ctx.fillText(win ? 'FIX THAT SAVED THE RUN:' : 'FIX FOR THE NEXT RUN:', 300, 432);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '14px monospace';
  wrapText(ctx, win
    ? 'Read the log FIRST — it names all three shard spots. Trade the fish before climbing.'
    : state.failFix, 300, 454, 680, 19);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 18px monospace';
  ctx.fillText('PRESS R TO PLAY AGAIN', cx, 516);
  ctx.textAlign = 'left';
}

export function render(ctx, state, input, t, muted) {
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, 1280, 800);
  // The painted scene goes down FIRST, then every panel on top of it.
  // (v1 painted the scene in main.js and then filled over it here.)
  drawScene(ctx, state, t);
  drawHud(ctx, state);
  drawObjectives(ctx, state);
  drawMemory(ctx, state);
  drawClues(ctx, state);
  // Hotspot glow sits above the painted scene (drawn just above).
  drawHotspots(ctx, state, t, input.hover);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawFooter(ctx, state, muted);
  if (state.screen === 'title') drawTitle(ctx, state, t);
  if (state.screen === 'win') drawEndPanel(ctx, state, true);
  if (state.screen === 'lose') drawEndPanel(ctx, state, false);
  drawCursorVerb(ctx, state, input);
}
