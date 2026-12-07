// scenes.js — the painted scenes. One job: draw the room the keeper is
// standing in, procedurally, on canvas. No images, no network — every
// pixel comes from this file. Deterministic: stars and rain are placed by
// a seeded function of (seed, i), never by Math.random at draw time.

import { LAYOUT, PALETTE } from './config.js';
import { hotspotProgress } from './state.js';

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
  // Moon — below the title banner (v3 re-critique: at r.y+62 it sat
  // inside the banner band 110–230 and read as half-hidden).
  const mx = r.x + r.w * 0.70, my = r.y + r.h * 0.42;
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
  // Tower: base on the cliff's lower edge, short enough that the lamp
  // room roof (baseY − h − 44 = 240) clears the title banner (ends 230).
  // v3 re-critique: at h=210 the lamp room sat at y170, behind the banner.
  tower(ctx, r.x + r.w - 90, r.y + r.h * 0.78, 170, state.flags.lamp_lit);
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
  // Storm clouds rolling in from the east (right) — below the title
  // banner (v3 re-critique: at r.y+34 they sat inside the banner band).
  // Three clouds over the sea, clear of the gull (left) and the tower.
  ctx.fillStyle = 'rgba(20,20,40,0.55)';
  for (let i = 0; i < 3; i += 1) {
    const cx = r.x + r.w * 0.55 - i * 80 + Math.sin(t * 0.0002 + i) * 8;
    ctx.beginPath(); ctx.ellipse(cx, r.y + 170 + i * 8, 90, 22, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Boats waiting on the sea (v3, second focal system): 3 boats with
  // riding lights — the caption counts them ("BOATS 3 WAITING").
  const boatXs = [0.14, 0.44, 0.66];
  for (let i = 0; i < 3; i += 1) {
    const bx = r.x + r.w * boatXs[i];
    const by = r.y + r.h * 0.66 + (i % 2) * 14;
    ctx.fillStyle = '#1c2438';
    ctx.beginPath();
    ctx.moveTo(bx - 26, by); ctx.lineTo(bx + 26, by); ctx.lineTo(bx + 18, by + 10); ctx.lineTo(bx - 18, by + 10);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a4a6a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 22); ctx.stroke();
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.beginPath(); ctx.arc(bx, by - 24, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // A gull over the bay — below the title banner (v3 critique: it was
  // hidden behind the banner at r.y+66, inside the 110–230 band).
  ctx.strokeStyle = 'rgba(242,232,213,0.8)'; ctx.lineWidth = 2;
  const gx = r.x + r.w * 0.30, gy = r.y + r.h * 0.40;
  ctx.beginPath();
  ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + 8, gy - 8, gx + 16, gy);
  ctx.moveTo(gx + 16, gy); ctx.quadraticCurveTo(gx + 24, gy - 8, gx + 32, gy);
  ctx.stroke();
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
  // Round window with the storm sea — a real window, not a disc
  // (v3 re-critique: the crosshair lines + two dots read as a compass).
  // Brass frame ring, a sill, and inside the glass: night sky, a sea
  // horizon, a boat with a riding light, and the moon.
  const wx = r.x + r.w / 2, wy = r.y + 130;
  ctx.fillStyle = '#0b1026';
  ctx.beginPath(); ctx.arc(wx, wy, 84, 0, Math.PI * 2); ctx.fill();
  // Glass: sky above the horizon, sea below.
  ctx.fillStyle = '#1b3a5a';
  ctx.beginPath(); ctx.arc(wx, wy, 76, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(wx, wy, 76, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#2a5a7a';
  ctx.fillRect(wx - 76, wy + 8, 152, 68);
  // Horizon line + moon + a boat with a riding light, seen through it.
  ctx.strokeStyle = 'rgba(247,234,208,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(wx - 76, wy + 8); ctx.lineTo(wx + 76, wy + 8); ctx.stroke();
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(wx + 34, wy - 34, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2438';
  ctx.beginPath();
  ctx.moveTo(wx - 46, wy + 34); ctx.lineTo(wx - 6, wy + 34); ctx.lineTo(wx - 14, wy + 44); ctx.lineTo(wx - 38, wy + 44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a4a6a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(wx - 26, wy + 34); ctx.lineTo(wx - 26, wy + 16); ctx.stroke();
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.beginPath(); ctx.arc(wx - 26, wy + 14, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Brass frame ring + sill, so the circle reads as a window.
  ctx.strokeStyle = '#f5b942'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(wx, wy, 80, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(wx - 88, wy + 84, 176, 10);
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
  // Spiral stairs door (right) — a door with stairs in it, not a black
  // slab (v3 re-critique: the flat rectangle did not match its label).
  // Five ascending treads (narrowing toward the top, like a spiral
  // stair seen through the doorway) + a brass handle.
  const sdX = r.x + r.w - 150, sdY = r.y + r.h * 0.24, sdW = 110, sdH = r.h * 0.48;
  ctx.fillStyle = '#241a30';
  ctx.fillRect(sdX, sdY, sdW, sdH);
  ctx.strokeStyle = state.flags.door_unlocked ? PALETTE.green : PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(sdX, sdY, sdW, sdH);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px monospace';
  ctx.fillText(state.flags.door_unlocked ? 'OPEN ↑' : 'LOCKED', sdX + 12, sdY + 30);
  ctx.font = '13px monospace';
  ctx.fillText('LANTERN', sdX + 12, sdY + 52);
  ctx.fillText('ROOM', sdX + 12, sdY + 70);
  // Treads: 5 steps climbing to the top of the doorway.
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 5;
  for (let j = 0; j < 5; j += 1) {
    const ty = sdY + sdH - 18 - j * 26;
    const inset = 8 + j * 7;
    ctx.beginPath(); ctx.moveTo(sdX + inset, ty); ctx.lineTo(sdX + sdW - inset, ty); ctx.stroke();
  }
  // Brass handle on the right stile.
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.beginPath(); ctx.arc(sdX + sdW - 14, sdY + sdH * 0.55, 6, 0, Math.PI * 2); ctx.fill();
  // Hanging lamp, warm light.
  const lg = ctx.createRadialGradient(r.x + r.w / 2, r.y + 60, 6, r.x + r.w / 2, r.y + 60, 120);
  lg.addColorStop(0, 'rgba(255,215,106,0.5)');
  lg.addColorStop(1, 'rgba(255,215,106,0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 60, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5b942';
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 60, 12, 0, Math.PI * 2); ctx.fill();
  // Shelf with 5 jars (v3, second focal system — top-left wall).
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(r.x + 30, r.y + r.h * 0.30, 140, 8);
  const jarCols = ['#7a5a34', '#2e5d8a', '#5d2e5d', '#2e5d3a', '#8a5a2e'];
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = jarCols[i];
    ctx.fillRect(r.x + 38 + i * 26, r.y + r.h * 0.30 - 22, 18, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(r.x + 38 + i * 26, r.y + r.h * 0.30 - 22, 18, 4);
  }
  // Bay chart on the wall above the shelf (v3 critique: frame 2 needed
  // one more distinct system). A framed chart of the bay with 3 pins —
  // one per room — and its own numbers.
  const chX = r.x + 30, chY = r.y + 96;
  ctx.fillStyle = '#101830';
  ctx.fillRect(chX, chY, 160, 88);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2;
  ctx.strokeRect(chX, chY, 160, 88);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 11px monospace';
  ctx.fillText('BAY CHART', chX + 10, chY + 18);
  ctx.fillStyle = '#2a5a7a';
  ctx.fillRect(chX + 10, chY + 26, 140, 34);
  ctx.strokeStyle = '#aee6ff'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(chX + 20, chY + 50); ctx.lineTo(chX + 80, chY + 36); ctx.lineTo(chX + 130, chY + 52); ctx.stroke();
  ctx.fillStyle = PALETTE.lampGlow;
  for (const [px, py] of [[20, 50], [80, 36], [130, 52]]) {
    ctx.beginPath(); ctx.arc(chX + px, chY + py, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '11px monospace';
  ctx.fillText('3 PINS · 12 m', chX + 10, chY + 76);
  // Workbench with 3 tools (v3 — bottom centre-right, on the floor).
  const wbX = r.x + 600, wbY = r.y + r.h * 0.74;
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(wbX, wbY, 160, 12);
  ctx.fillRect(wbX + 10, wbY + 12, 10, 46);
  ctx.fillRect(wbX + 140, wbY + 12, 10, 46);
  // Hammer, wrench, oil rag on the bench.
  ctx.strokeStyle = '#c8a06a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(wbX + 24, wbY - 14); ctx.lineTo(wbX + 48, wbY - 2); ctx.stroke();
  ctx.fillStyle = '#8a8a8a';
  ctx.fillRect(wbX + 44, wbY - 18, 12, 10);
  ctx.strokeStyle = '#aee6ff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(wbX + 84, wbY - 8, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wbX + 84, wbY); ctx.lineTo(wbX + 100, wbY - 14); ctx.stroke();
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(wbX + 116, wbY - 10, 28, 10);
  // A rug in the centre of the floor + a barrel in the left corner
  // (v3 critique W3: the bottom half was ~180 px of empty brown floor).
  // Drawn before the cat so the cat sleeps ON the rug, not under it.
  ctx.fillStyle = '#5d2e2e';
  ctx.fillRect(r.x + 380, r.y + r.h * 0.88, 240, 34);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 380, r.y + r.h * 0.88, 240, 34);
  ctx.strokeStyle = 'rgba(255,215,106,0.5)'; ctx.lineWidth = 1;
  ctx.strokeRect(r.x + 390, r.y + r.h * 0.88 + 6, 220, 22);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(r.x + 44, r.y + r.h * 0.86, 44, 52);
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(r.x + 44, r.y + r.h * 0.86 + 16, 44, 4);
  ctx.fillRect(r.x + 44, r.y + r.h * 0.86 + 34, 44, 4);
  // The keeper's cat, asleep on the floor (v3 — a second character).
  const catX = r.x + 480, catY = r.y + r.h * 0.90;
  ctx.fillStyle = '#c8a06a';
  ctx.beginPath(); ctx.ellipse(catX, catY, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(catX - 22, catY - 4, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(catX - 28, catY - 10); ctx.lineTo(catX - 26, catY - 18); ctx.lineTo(catX - 22, catY - 11); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(catX - 18, catY - 11); ctx.lineTo(catX - 16, catY - 19); ctx.lineTo(catX - 12, catY - 11); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(catX + 24, catY - 2); ctx.quadraticCurveTo(catX + 38, catY - 12, catX + 34, catY - 22); ctx.stroke();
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
  // Storm cloud with lightning, top right outside the glass (v3).
  ctx.fillStyle = 'rgba(20,20,40,0.7)';
  ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.78, r.y + 44, 110, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.86, r.y + 62, 80, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r.x + r.w * 0.80, r.y + 66);
  ctx.lineTo(r.x + r.w * 0.78, r.y + 96);
  ctx.lineTo(r.x + r.w * 0.815, r.y + 96);
  ctx.lineTo(r.x + r.w * 0.79, r.y + 128);
  ctx.stroke();
  // A boat below, riding out the storm (v3 — visible through the glass).
  const bx = r.x + r.w * 0.72, by = r.y + r.h * 0.76;
  ctx.fillStyle = '#1c2438';
  ctx.beginPath();
  ctx.moveTo(bx - 30, by); ctx.lineTo(bx + 30, by); ctx.lineTo(bx + 20, by + 12); ctx.lineTo(bx - 20, by + 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a4a6a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 26); ctx.stroke();
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.beginPath(); ctx.arc(bx, by - 28, 4, 0, Math.PI * 2); ctx.fill();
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
    // Cracks radiate IN from the rim and stop short of the centre
    // (v3 re-critique: two lines crossing the centre read as clock hands).
    ctx.strokeStyle = 'rgba(20,20,40,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 52, cy - 58); ctx.lineTo(cx - 34, cy - 34); ctx.lineTo(cx - 44, cy - 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 58, cy - 52); ctx.lineTo(cx + 36, cy - 30); ctx.lineTo(cx + 46, cy - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 62, cy + 30); ctx.lineTo(cx - 40, cy + 22); ctx.lineTo(cx - 48, cy + 8); ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(cx - 26, cy - 30, 16, 8, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  if (!state.flags.shard_lantern) {
    ctx.fillStyle = '#aee6ff';
    ctx.beginPath(); ctx.moveTo(cx + 66, cy + 60); ctx.lineTo(cx + 72, cy + 50); ctx.lineTo(cx + 78, cy + 60); ctx.closePath(); ctx.fill();
  }
  // The bulb + filament in the middle of the lens — the thing that
  // makes it a lamp, not a clock (v3 re-critique). A glass bulb with a
  // coiled filament; it glows when the lamp is lit (flame drawn below).
  ctx.fillStyle = 'rgba(255,243,200,0.9)';
  ctx.beginPath(); ctx.ellipse(cx, cy - 6, 20, 28, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy - 24); ctx.lineTo(cx - 3, cy - 10); ctx.lineTo(cx + 3, cy - 18);
  ctx.lineTo(cx + 8, cy - 6); ctx.lineTo(cx + 2, cy + 6); ctx.lineTo(cx - 4, cy - 2);
  ctx.stroke();
  ctx.strokeStyle = '#5d422c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 10, cy + 22); ctx.lineTo(cx + 10, cy + 22); ctx.stroke();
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
  // A coiled rope + a bucket on the floor (v3 critique W3: the bottom
  // was an empty dark strip).
  ctx.strokeStyle = '#c8a06a'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.arc(r.x + 620, r.y + r.h * 0.93, 16 - i * 4, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#5d5d5d';
  ctx.fillRect(r.x + 120, r.y + r.h * 0.90, 26, 26);
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(r.x + 120, r.y + r.h * 0.90, 26, 6);
  // Gauge panel on the left wall (v3, second focal system): pressure,
  // wick, flame — numbers the player reads, and the flame moves when lit.
  const gpX = r.x + 16, gpY = r.y + 100;
  ctx.fillStyle = '#171223';
  ctx.fillRect(gpX, gpY, 150, 108);
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 2;
  ctx.strokeRect(gpX, gpY, 150, 108);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px monospace';
  ctx.fillText('LAMP GAUGES', gpX + 10, gpY + 20);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '13px monospace';
  ctx.fillText('PRESSURE 2.1 bar', gpX + 10, gpY + 44);
  ctx.fillText('WICK 8 cm', gpX + 10, gpY + 66);
  ctx.fillText(`FLAME ${state.flags.lamp_lit ? '12' : '0'} cm`, gpX + 10, gpY + 88);
  // Stairs down, left — a doorway with steps, not a black slab
  // (v3 re-critique: same void as the ground-floor stairs door).
  const dX = r.x + 30, dY = r.y + r.h * 0.6, dW = 90, dH = r.h * 0.26;
  ctx.fillStyle = '#171223';
  ctx.fillRect(dX, dY, dW, dH);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3;
  ctx.strokeRect(dX, dY, dW, dH);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 14px monospace';
  ctx.fillText('DOWN ↓', dX + 14, dY + 26);
  // Four steps descending into the doorway.
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 4;
  for (let j = 0; j < 4; j += 1) {
    const ty = dY + dH - 12 - j * 20;
    const inset = 6 + j * 6;
    ctx.beginPath(); ctx.moveTo(dX + inset, ty); ctx.lineTo(dX + dW - inset, ty); ctx.stroke();
  }
  // Brass handle.
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.beginPath(); ctx.arc(dX + dW - 12, dY + dH * 0.5, 5, 0, Math.PI * 2); ctx.fill();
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
  // Scene caption (v3): room + hotspot progress (real, from flags) +
  // room depth. Top-right, so it never collides with the title banner
  // (drawn after the scene) or the room's left-side features. Skipped on
  // the win/lose screens: the end panel covers its left part there.
  if (state.screen === 'play' || state.screen === 'title') {
    const hp = hotspotProgress(state);
    const depth = state.room === 'dock' ? 'TIDE +0.4 m' : state.room === 'ground' ? 'DEPTH 12 m' : 'HEIGHT 18 m';
    const cap = `${ROOMS_LABEL[state.room]} · ${hp.total} HOTSPOTS · ${hp.done} DONE · ${depth}`;
    ctx.font = 'bold 13px monospace';
    const cw = ctx.measureText(cap).width + 16;
    ctx.fillStyle = 'rgba(13,18,38,0.85)';
    ctx.fillRect(r.x + r.w - cw - 8, r.y + 8, cw, 22);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.strokeRect(r.x + r.w - cw - 8, r.y + 8, cw, 22);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(cap, r.x + r.w - cw, r.y + 23);
  }
  // Scene frame + room label.
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
}

const ROOMS_LABEL = { dock: 'JETTY', ground: 'GROUND FLOOR', lantern: 'LANTERN ROOM' };
