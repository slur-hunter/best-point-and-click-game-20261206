// scenes.js — the painted scenes. One job: draw the room the keeper is
// standing in, procedurally, on canvas. No images, no network — every
// pixel comes from this file. Deterministic: stars and rain are placed by
// a seeded function of (seed, i), never by Math.random at draw time.

import { LAYOUT, PALETTE } from './config.js';

// Deterministic pseudo-random from two integers.
export function rnd(seed, i) {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function sky(ctx, r, state) {
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.dusk);
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // Stars.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 46; i += 1) {
    const sx = r.x + rnd(state.seed, i) * r.w;
    const sy = r.y + rnd(state.seed, i + 100) * r.h * 0.42;
    const s = rnd(state.seed, i + 200) < 0.2 ? 2.4 : 1.3;
    ctx.globalAlpha = 0.35 + rnd(state.seed, i + 300) * 0.65;
    ctx.fillRect(sx, sy, s, s);
  }
  ctx.globalAlpha = 1;
  // Moon.
  const mx = r.x + r.w * 0.82, my = r.y + 62;
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(mx, my, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2d3ae';
  ctx.beginPath(); ctx.arc(mx - 9, my - 5, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 8, my + 9, 4, 0, Math.PI * 2); ctx.fill();
}

function sea(ctx, r, state, t) {
  const g = ctx.createLinearGradient(0, r.y + r.h * 0.62, 0, r.y + r.h);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y + r.h * 0.62, r.w, r.h * 0.38);
  // Moon road + wave lines.
  ctx.strokeStyle = 'rgba(247,234,208,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const wy = r.y + r.h * (0.66 + i * 0.05);
    const wob = Math.sin(t * 0.001 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(r.x + r.w * 0.62, wy);
    ctx.lineTo(r.x + r.w * 0.62 + 90 + wob, wy);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 10; i += 1) {
    const wy = r.y + r.h * (0.64 + rnd(state.seed, i + 500) * 0.34);
    const wx = r.x + rnd(state.seed, i + 600) * r.w;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 34, wy); ctx.stroke();
  }
}

function tower(ctx, x, baseY, h, lit) {
  // The lighthouse tower: cream with a red band, gallery, lamp room.
  ctx.fillStyle = PALETTE.tower;
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY);
  ctx.lineTo(x - 22, baseY - h);
  ctx.lineTo(x + 22, baseY - h);
  ctx.lineTo(x + 34, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.towerStripe;
  ctx.fillRect(x - 28, baseY - h * 0.62, 56, 26);
  ctx.fillRect(x - 26, baseY - h * 0.3, 52, 22);
  // Gallery + lamp room.
  ctx.fillStyle = '#20263f';
  ctx.fillRect(x - 30, baseY - h - 26, 60, 26);
  ctx.fillStyle = lit ? PALETTE.lampGlow : '#3a4a6a';
  ctx.fillRect(x - 22, baseY - h - 22, 44, 18);
  ctx.fillStyle = '#20263f';
  ctx.beginPath(); ctx.moveTo(x - 28, baseY - h - 26); ctx.lineTo(x, baseY - h - 44); ctx.lineTo(x + 28, baseY - h - 26); ctx.closePath(); ctx.fill();
  if (lit) {
    const g = ctx.createRadialGradient(x, baseY - h - 13, 4, x, baseY - h - 13, 150);
    g.addColorStop(0, 'rgba(255,215,106,0.85)');
    g.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, baseY - h - 13, 150, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,215,106,0.5)';
    ctx.beginPath(); ctx.moveTo(x, baseY - h - 13); ctx.lineTo(x - 190, baseY - h - 60); ctx.lineTo(x - 190, baseY - h + 30); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, baseY - h - 13); ctx.lineTo(x + 190, baseY - h - 60); ctx.lineTo(x + 190, baseY - h + 30); ctx.closePath(); ctx.fill();
  }
}

function cliff(ctx, r) {
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(r.x, r.y + r.h);
  ctx.lineTo(r.x, r.y + r.h * 0.72);
  ctx.lineTo(r.x + r.w * 0.3, r.y + r.h * 0.66);
  ctx.lineTo(r.x + r.w * 0.55, r.y + r.h * 0.74);
  ctx.lineTo(r.x + r.w, r.y + r.h * 0.68);
  ctx.lineTo(r.x + r.w, r.y + r.h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(r.x + r.w * 0.12, r.y + r.h * 0.7, 60, 4);
  ctx.fillRect(r.x + r.w * 0.42, r.y + r.h * 0.72, 44, 4);
}

function jetty(ctx, r) {
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(r.x + 40, r.y + r.h * 0.78, 330, 14);
  ctx.fillStyle = '#5d422c';
  for (let i = 0; i < 9; i += 1) ctx.fillRect(r.x + 46 + i * 36, r.y + r.h * 0.78, 30, 14);
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(r.x + 60, r.y + r.h * 0.78 + 14, 10, 60);
  ctx.fillRect(r.x + 330, r.y + r.h * 0.78 + 14, 10, 60);
}

// The keeper: yellow raincoat, hat, readable by silhouette.
export function drawKeeper(ctx, x, y, face, bob, walking) {
  const b = walking ? Math.sin(bob) * 3 : Math.sin(bob * 0.4) * 1.2;
  ctx.save();
  ctx.translate(x, y + b * 0.3);
  // Legs.
  ctx.strokeStyle = '#20263f';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const step = walking ? Math.sin(bob) * 9 : 0;
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-6 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(6 - step, 0); ctx.stroke();
  // Raincoat.
  ctx.fillStyle = '#f5b942';
  ctx.beginPath();
  ctx.moveTo(-13, -36); ctx.lineTo(-17, -2); ctx.lineTo(17, -2); ctx.lineTo(13, -36);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d99a26';
  ctx.fillRect(-17, -12, 34, 4);
  // Arm (points toward facing).
  ctx.strokeStyle = '#f5b942';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(face * 8, -30); ctx.lineTo(face * 20, -18 + b); ctx.stroke();
  // Head + hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -46, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath(); ctx.arc(0, -52, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(-15, -54, 30, 5);
  ctx.restore();
}

function drawDarmo(ctx, x, y, t) {
  const b = Math.sin(t * 0.0012) * 2;
  ctx.save();
  ctx.translate(x, y + b * 0.4);
  ctx.strokeStyle = '#1c2438';
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-6, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(6, 0); ctx.stroke();
  // Blue fisherman's coat, hunched.
  ctx.fillStyle = '#2e5d8a';
  ctx.beginPath();
  ctx.moveTo(-14, -32); ctx.lineTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(12, -32);
  ctx.closePath(); ctx.fill();
  // Fishing rod leaning.
  ctx.strokeStyle = '#6a4a2e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(14, -28); ctx.lineTo(44, -84); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(44, -84); ctx.lineTo(30, -20); ctx.stroke();
  // Head + white beard + cap.
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath(); ctx.arc(-2, -42, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath(); ctx.arc(-2, -34, 7, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#274b73';
  ctx.beginPath(); ctx.arc(-2, -48, 10, Math.PI, 0); ctx.fill();
  ctx.fillRect(-14, -50, 24, 4);
  ctx.restore();
}

function drawDock(ctx, state, t) {
  const r = LAYOUT.scene;
  sky(ctx, r, state);
  sea(ctx, r, state, t);
  cliff(ctx, r);
  jetty(ctx, r);
  tower(ctx, r.x + r.w - 90, r.y + r.h * 0.72, 210, state.flags.lamp_lit);
  // Fish crate on the jetty.
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(r.x + 300, r.y + r.h * 0.70, 54, 34);
  ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 300, r.y + r.h * 0.70, 54, 34);
  ctx.beginPath(); ctx.moveTo(r.x + 300, r.y + r.h * 0.70); ctx.lineTo(r.x + 354, r.y + r.h * 0.70 + 34); ctx.stroke();
  if (!state.flags.fish_taken) {
    ctx.fillStyle = '#c8d8e8';
    ctx.beginPath(); ctx.ellipse(r.x + 327, r.y + r.h * 0.70 - 4, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Rowboat, beached left.
  ctx.fillStyle = '#7a3a28';
  ctx.beginPath();
  ctx.moveTo(r.x + 90, r.y + r.h * 0.86);
  ctx.lineTo(r.x + 170, r.y + r.h * 0.86);
  ctx.lineTo(r.x + 156, r.y + r.h * 0.94);
  ctx.lineTo(r.x + 104, r.y + r.h * 0.94);
  ctx.closePath(); ctx.fill();
  if (!state.flags.shard_boat) {
    ctx.fillStyle = '#aee6ff';
    ctx.beginPath(); ctx.moveTo(r.x + 128, r.y + r.h * 0.88); ctx.lineTo(r.x + 134, r.y + r.h * 0.84); ctx.lineTo(r.x + 140, r.y + r.h * 0.88); ctx.closePath(); ctx.fill();
  }
  drawDarmo(ctx, r.x + 470, r.y + r.h * 0.78, t);
  // Storm clouds rolling in from the east (right).
  ctx.fillStyle = 'rgba(20,20,40,0.55)';
  for (let i = 0; i < 4; i += 1) {
    const cx = r.x + r.w - 40 - i * 90 + Math.sin(t * 0.0002 + i) * 8;
    ctx.beginPath(); ctx.ellipse(cx, r.y + 34 + i * 12, 90, 22, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawGround(ctx, state, t) {
  const r = LAYOUT.scene;
  // Stone interior.
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, '#2a2438');
  g.addColorStop(1, '#171223');
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let y = r.y + 40; y < r.y + r.h; y += 56) {
    ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y); ctx.stroke();
  }
  // Round window with the storm sea.
  ctx.fillStyle = '#0b1026';
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 130, 84, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a5a7a';
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 130, 76, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(r.x + r.w / 2 + 34, r.y + 96, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d4a7a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(r.x + r.w / 2 - 76, r.y + 130); ctx.lineTo(r.x + r.w / 2 + 76, r.y + 130); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r.x + r.w / 2, r.y + 54); ctx.lineTo(r.x + r.w / 2, r.y + 206); ctx.stroke();
  // Wooden floor.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(r.x, r.y + r.h * 0.72, r.w, r.h * 0.28);
  ctx.fillStyle = '#5d422c';
  for (let i = 0; i < 12; i += 1) ctx.fillRect(r.x + i * 70, r.y + r.h * 0.72, 64, r.h * 0.28);
  // Desk with the logbook (left).
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(r.x + 60, r.y + r.h * 0.58, 150, 12);
  ctx.fillRect(r.x + 70, r.y + r.h * 0.58 + 12, 10, 70);
  ctx.fillRect(r.x + 190, r.y + r.h * 0.58 + 12, 10, 70);
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(r.x + 100, r.y + r.h * 0.58 - 16, 66, 26);
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(r.x + 133, r.y + r.h * 0.58 - 16); ctx.lineTo(r.x + 133, r.y + r.h * 0.58 + 10); ctx.stroke();
  if (!state.flags.shard_log) {
    ctx.fillStyle = '#aee6ff';
    ctx.beginPath(); ctx.moveTo(r.x + 176, r.y + r.h * 0.58 - 12); ctx.lineTo(r.x + 182, r.y + r.h * 0.58 - 20); ctx.lineTo(r.x + 188, r.y + r.h * 0.58 - 12); ctx.closePath(); ctx.fill();
  }
  // Drawer under the desk.
  ctx.fillStyle = '#5d422c';
  ctx.fillRect(r.x + 84, r.y + r.h * 0.58 + 26, 100, 34);
  ctx.fillStyle = '#f5b942';
  ctx.beginPath(); ctx.arc(r.x + 134, r.y + r.h * 0.58 + 43, 4, 0, Math.PI * 2); ctx.fill();
  // Oil can on the shelf (centre-left).
  ctx.fillStyle = '#2e4a3a';
  ctx.fillRect(r.x + 300, r.y + r.h * 0.62, 40, 46);
  ctx.fillStyle = '#3a5a48';
  ctx.fillRect(r.x + 300, r.y + r.h * 0.62 - 12, 40, 14);
  if (!state.flags.oil_taken) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('OIL', r.x + 306, r.y + r.h * 0.62 + 30);
  }
  // Spiral stairs door (right).
  ctx.fillStyle = '#241a30';
  ctx.fillRect(r.x + r.w - 150, r.y + r.h * 0.24, 110, r.h * 0.48);
  ctx.strokeStyle = state.flags.door_unlocked ? PALETTE.green : PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(r.x + r.w - 150, r.y + r.h * 0.24, 110, r.h * 0.48);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px monospace';
  ctx.fillText(state.flags.door_unlocked ? 'OPEN ↑' : 'LOCKED', r.x + r.w - 138, r.y + r.h * 0.24 + 30);
  ctx.font = '13px monospace';
  ctx.fillText('LANTERN', r.x + r.w - 138, r.y + r.h * 0.24 + 52);
  ctx.fillText('ROOM', r.x + r.w - 138, r.y + r.h * 0.24 + 70);
  // Hanging lamp, warm light.
  const lg = ctx.createRadialGradient(r.x + r.w / 2, r.y + 60, 6, r.x + r.w / 2, r.y + 60, 120);
  lg.addColorStop(0, 'rgba(255,215,106,0.5)');
  lg.addColorStop(1, 'rgba(255,215,106,0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 60, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5b942';
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 60, 12, 0, Math.PI * 2); ctx.fill();
}

function drawLantern(ctx, state, t) {
  const r = LAYOUT.scene;
  // Circular lantern room, glass all around, storm outside.
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, '#1b2a52');
  g.addColorStop(0.6, '#3a4a7a');
  g.addColorStop(1, '#0b1026');
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // Rain streaks outside the glass.
  ctx.strokeStyle = 'rgba(174,230,255,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i += 1) {
    const rx = r.x + rnd(state.seed, i + 900) * r.w;
    const ry = r.y + ((rnd(state.seed, i + 950) * r.h + t * 0.35) % r.h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18); ctx.stroke();
  }
  // Brass mullions.
  ctx.fillStyle = '#6a4a2e';
  for (let i = 1; i < 6; i += 1) ctx.fillRect(r.x + (r.w / 6) * i - 3, r.y, 6, r.h);
  ctx.fillRect(r.x, r.y + r.h * 0.55, r.w, 8);
  // The great lamp: brass housing + lens.
  const cx = r.x + r.w / 2, cy = r.y + r.h * 0.42;
  ctx.fillStyle = '#6a4a2e';
  ctx.fillRect(cx - 26, cy + 84, 52, 90);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(cx - 60, cy + 76, 120, 14);
  // Lens: cracked until fixed.
  ctx.fillStyle = state.flags.lens_fixed ? '#bfe8ff' : '#7a93a8';
  ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f5b942'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.stroke();
  if (!state.flags.lens_fixed) {
    ctx.strokeStyle = 'rgba(20,20,40,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 40, cy - 50); ctx.lineTo(cx + 10, cy + 10); ctx.lineTo(cx - 20, cy + 55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 30, cy - 60); ctx.lineTo(cx - 5, cy - 10); ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(cx - 26, cy - 30, 16, 8, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  if (!state.flags.shard_lantern) {
    ctx.fillStyle = '#aee6ff';
    ctx.beginPath(); ctx.moveTo(cx + 66, cy + 60); ctx.lineTo(cx + 72, cy + 50); ctx.lineTo(cx + 78, cy + 60); ctx.closePath(); ctx.fill();
  }
  // Flame / glow.
  if (state.flags.lamp_lit) {
    const fg = ctx.createRadialGradient(cx, cy, 6, cx, cy, 220);
    fg.addColorStop(0, 'rgba(255,215,106,0.95)');
    fg.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(cx, cy, 220, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath(); ctx.ellipse(cx, cy, 16, 26 + Math.sin(t * 0.008) * 4, 0, 0, Math.PI * 2); ctx.fill();
  } else if (state.flags.lamp_oiled) {
    ctx.fillStyle = '#3a2e1a';
    ctx.beginPath(); ctx.ellipse(cx, cy + 10, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Floor.
  ctx.fillStyle = '#241a30';
  ctx.fillRect(r.x, r.y + r.h * 0.86, r.w, r.h * 0.14);
  // Stairs down, left.
  ctx.fillStyle = '#171223';
  ctx.fillRect(r.x + 30, r.y + r.h * 0.6, 90, r.h * 0.26);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3;
  ctx.strokeRect(r.x + 30, r.y + r.h * 0.6, 90, r.h * 0.26);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 14px monospace';
  ctx.fillText('DOWN ↓', r.x + 44, r.y + r.h * 0.6 + 26);
}

export function drawScene(ctx, state, t) {
  const r = LAYOUT.scene;
  ctx.save();
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  if (state.room === 'dock') drawDock(ctx, state, t);
  else if (state.room === 'ground') drawGround(ctx, state, t);
  else drawLantern(ctx, state, t);
  // The keeper, on the floor line of the current room.
  const floorY = state.room === 'dock' ? r.y + r.h * 0.78 + 14 : state.room === 'ground' ? r.y + r.h * 0.72 + 84 : r.y + r.h * 0.86;
  drawKeeper(ctx, state.keeper.x, floorY, state.keeper.face, state.keeper.bob, state.keeper.walking);
  ctx.restore();
  // Scene frame + room label.
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
}
