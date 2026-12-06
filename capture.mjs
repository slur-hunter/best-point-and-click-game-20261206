// capture.mjs — headless play test + screenshot capture for Lentera Terakhir.
// Serves game/ with serve.ts, drives it with playwright-core Chromium, plays
// the full game by clicking real hotspots (fish -> Darmo -> key -> oil ->
// log -> flint -> stairs -> shard -> lens -> oil -> flint -> lamp lit),
// and captures the 4 screenshots. Exits non-zero on any error or any
// failed assertion. Usage: node capture.mjs [--shots-only]
import { chromium } from '/home/hatch/workspace/v6-test/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const REPO = '/home/hatch/workspace/build-30nov/best-point-and-click-game-20261206';
const PORT = 8137;
const BASE = `http://127.0.0.1:${PORT}`;
const SHOTS = [
  { name: '1-start.jpg', query: '?shot=start&seed=1' },
  { name: '2-play.jpg', query: '?shot=play&seed=1' },
  { name: '3-puzzle.jpg', query: '?shot=puzzle&seed=1' },
  { name: '4-end.jpg', query: '?shot=end&seed=1' },
];
const shotsOnly = process.argv.includes('--shots-only');

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: REPO, stdio: 'pipe' });
let serverLog = '';
server.stdout.on('data', (d) => { serverLog += d; });
server.stderr.on('data', (d) => { serverLog += d; });

const failures = [];
function check(cond, label) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`);
  if (!cond) failures.push(label);
}

async function waitServer() {
  for (let i = 0; i < 50; i += 1) {
    try {
      const r = await fetch(`${BASE}/index.html`);
      if (r.ok) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('server did not come up: ' + serverLog);
}

function bucket() { return { consoleErrors: [], pageErrors: [], failedRequests: [] }; }
function attach(page, b) {
  page.on('console', (m) => { if (m.type() === 'error') b.consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => b.pageErrors.push(String(e)));
  page.on('requestfailed', (r) => b.failedRequests.push(`${r.url()} ${r.failure()?.errorText ?? ''}`));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Click a hotspot by its centre in canvas pixels (canvas is 1280x800,
// displayed at the same size in a 1280x800 viewport).
async function clickHotspot(page, cx, cy) {
  await page.mouse.click(cx, cy);
  await sleep(2600); // walk there + act
}

let browser;
try {
  await waitServer();
  browser = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });

  if (!shotsOnly) {
    // ---------- live play test: full win path ----------
    const page = await ctx.newPage();
    const b = bucket();
    attach(page, b);
    await page.goto(`${BASE}/index.html?seed=1`, { waitUntil: 'load' });
    await sleep(600);
    let s = await page.evaluate(() => window.__game.state);
    check(s.screen === 'title', `title screen shown (got ${s.screen})`);
    check(s.inventory.note === 1 && s.inventory.compass === 1, 'inventory starts with 2 objects (note + compass)');

    await page.keyboard.press('Enter');
    await sleep(300);
    s = await page.evaluate(() => window.__game.state);
    check(s.screen === 'play', `game starts on Enter (got ${s.screen})`);

    // Dock: fish crate (scene x 236+0.37*808≈535, y 76+0.66*484≈395).
    await clickHotspot(page, 568, 419);
    s = await page.evaluate(() => window.__game.state);
    check(s.inventory.fish === 1, 'fish taken from crate');
    // Rowboat shard (x≈325, y≈473).
    await clickHotspot(page, 375, 503);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.shards === 1, `lens shard 1/3 from rowboat (got ${s.flags.shards})`);
    // Pak Darmo (x≈656, y≈390) — give the fish, earn the key.
    await clickHotspot(page, 701, 393);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.fish_given === true, 'fish given to Darmo');
    check(s.inventory.brass_key === 1, 'brass key earned');
    check(s.memory.length >= 1, `Darmo remembers the trade (${s.memory.length} entries)`);
    // Lighthouse door (x≈898, y≈300) -> ground floor.
    await clickHotspot(page, 943, 321);
    s = await page.evaluate(() => window.__game.state);
    check(s.room === 'ground', `entered ground floor (got ${s.room})`);
    // Logbook (x≈375, y≈330): read + shard 2/3.
    await clickHotspot(page, 386, 358);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.log_read === true, 'logbook read');
    check(s.flags.shards === 2, `lens shard 2/3 from logbook (got ${s.flags.shards})`);
    // Oil can (x≈550, y≈390).
    await clickHotspot(page, 563, 390);
    s = await page.evaluate(() => window.__game.state);
    check(s.inventory.oil === 1, 'oil can taken');
    // Drawer (x≈400, y≈400): flint (log already read).
    await clickHotspot(page, 377, 398);
    s = await page.evaluate(() => window.__game.state);
    check(s.inventory.flint === 1, 'flint taken from drawer');
    // Stairs (x≈945, y≈300) -> lantern room.
    await clickHotspot(page, 948, 312);
    s = await page.evaluate(() => window.__game.state);
    check(s.room === 'lantern', `entered lantern room (got ${s.room})`);
    // Shard behind lamp (x≈700, y≈330).
    await clickHotspot(page, 708, 343);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.shards === 3, `lens shard 3/3 (got ${s.flags.shards})`);
    // Lens (x≈600, y≈300): fix it.
    await clickHotspot(page, 636, 256);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.lens_fixed === true, 'lens repaired 3/3');
    // Select oil (inventory slot 1: x≈158+150*? — slots start x=166; find oil slot index).
    const oilIdx = await page.evaluate(() => Object.keys(window.__game.state.inventory).indexOf('oil'));
    await page.mouse.click(237 + oilIdx * 150, 668 + 40);
    await sleep(300);
    // Lamp (x≈640, y≈300): oil it.
    await clickHotspot(page, 644, 340);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.lamp_oiled === true, 'lamp oiled');
    // Select flint, click lamp -> win.
    const flintIdx = await page.evaluate(() => Object.keys(window.__game.state.inventory).indexOf('flint'));
    await page.mouse.click(237 + flintIdx * 150, 668 + 40);
    await sleep(300);
    await clickHotspot(page, 644, 340);
    s = await page.evaluate(() => window.__game.state);
    check(s.screen === 'win', `lamp lit -> win screen (got ${s.screen})`);
    check(s.flags.lamp_lit === true, 'lamp_lit flag set');
    check(s.score > 500, `score ${s.score} > 500`);
    check(b.consoleErrors.length === 0, `0 console errors (${b.consoleErrors.join('; ')})`);
    check(b.pageErrors.length === 0, `0 page errors (${b.pageErrors.join('; ')})`);
    check(b.failedRequests.length === 0, `0 failed requests (${b.failedRequests.join('; ')})`);
    await page.close();
  }

  // ---------- screenshots (deterministic ?shot= states) ----------
  for (const shot of SHOTS) {
    const page = await ctx.newPage();
    const b = bucket();
    attach(page, b);
    await page.goto(`${BASE}/index.html${shot.query}`, { waitUntil: 'load' });
    await sleep(700);
    const path = `${REPO}/screenshots/${shot.name}`;
    await page.screenshot({ path, type: 'jpeg', quality: 88 });
    const s = await page.evaluate(() => window.__game.state);
    check(b.consoleErrors.length === 0, `${shot.name}: 0 console errors`);
    check(b.pageErrors.length === 0, `${shot.name}: 0 page errors`);
    console.log(`SHOT  ${shot.name} screen=${s.screen} room=${s.room} score=${s.score}`);
    await page.close();
  }
} finally {
  if (browser) await browser.close();
  server.kill();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} FAILURES:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nALL CHECKS PASSED');
