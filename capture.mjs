// capture.mjs — headless play test + screenshot capture for Lentera Terakhir v3.
// Serves game/ with serve.ts, drives it with playwright-core Chromium, plays
// the full game by clicking real hotspots (fish -> Darmo -> key -> oil ->
// log -> flint -> stairs -> shard -> lens -> oil -> flint -> lamp lit),
// plus the lose path (storm timer forced low — the failStorm logic runs),
// and captures the 4 screenshots. 1-start + 2-play come from the LIVE
// play-through (real clicks, real state); 3-puzzle + 4-end are deterministic
// ?shot= states, labelled as staged in the gate report.
// Test helpers are IMPORTED from the shared harness (never copied).
// Exits non-zero on any failed check. Usage: node capture.mjs [--shots-only]
import { chromium } from '/home/hatch/workspace/v6-test/node_modules/playwright-core/index.mjs';
import {
  spawnServer, waitServer, bucket, attach, check, summary,
  pixelSmoke, sleep, launchChromium, closeAll, checkErrorBuckets,
} from '../capture-harness.mjs';

const REPO = '/home/hatch/workspace/build-30nov/best-point-and-click-game-20261206';
const PORT = 8137;
const BASE = `http://127.0.0.1:${PORT}`;
// Staged shots only (the cover + play frame come from the live play-through).
const STAGED_SHOTS = [
  { name: '3-puzzle.jpg', query: '?shot=puzzle&seed=1' },
  { name: '4-end.jpg', query: '?shot=end&seed=1' },
];
const shotsOnly = process.argv.includes('--shots-only');

const server = spawnServer(REPO, PORT);

// Click a hotspot by its centre in canvas pixels (canvas is 1280x800,
// displayed at the same size in a 1280x800 viewport).
async function clickHotspot(page, cx, cy) {
  await page.mouse.click(cx, cy);
  await sleep(2600); // walk there + act
}

let browser;
try {
  await waitServer(BASE, server);
  browser = await launchChromium();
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
    check(s.coins === 47, `coins start at 47 (got ${s.coins})`);
    check(s.ledger.length === 0, 'ledger starts empty');
    // Cover from the LIVE play-through (title screen, real load).
    await page.screenshot({ path: `${REPO}/screenshots/1-start.jpg`, type: 'jpeg', quality: 88 });
    await pixelSmoke(page, '1-start.jpg (live)');
    checkErrorBuckets(b, '1-start.jpg (live)');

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
    // Pak Darmo (x≈656, y≈390) — give the fish, earn the key + 12 cr.
    await clickHotspot(page, 701, 393);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.fish_given === true, 'fish given to Darmo');
    check(s.inventory.brass_key === 1, 'brass key earned');
    check(s.memory.length >= 1, `Darmo remembers the trade (${s.memory.length} entries)`);
    check(s.coins === 59, `Darmo pays 12 cr: coins 47 -> 59 (got ${s.coins})`);
    check(s.ledger.length === 1 && s.ledger[0].startsWith('+12'), `ledger records the trade (${JSON.stringify(s.ledger)})`);
    // Lighthouse door (x≈898, y≈300) -> ground floor.
    await clickHotspot(page, 943, 321);
    s = await page.evaluate(() => window.__game.state);
    check(s.room === 'ground', `entered ground floor (got ${s.room})`);
    check(s.visited.ground === true, 'ground marked visited');
    // Logbook (x≈375, y≈330): read + shard 2/3.
    await clickHotspot(page, 386, 358);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.log_read === true, 'logbook read');
    check(s.flags.shards === 2, `lens shard 2/3 from logbook (got ${s.flags.shards})`);
    // Oil can (x≈550, y≈390) — bought for 15 cr.
    await clickHotspot(page, 563, 390);
    s = await page.evaluate(() => window.__game.state);
    check(s.inventory.oil === 1, 'oil can bought');
    check(s.coins === 44, `oil costs 15 cr: coins 59 -> 44 (got ${s.coins})`);
    check(s.ledger.length === 2 && s.ledger[0].startsWith('−15'), `ledger records the oil purchase (${JSON.stringify(s.ledger)})`);
    // Drawer (x≈400, y≈400): flint (log already read).
    await clickHotspot(page, 377, 398);
    s = await page.evaluate(() => window.__game.state);
    check(s.inventory.flint === 1, 'flint taken from drawer');
    check(s.flags.log_read && s.flags.oil_taken && s.flags.flint_taken, 'ground hotspots 3/5 done (log, oil, flint)');
    // Play frame from the LIVE play-through (ground floor, mid-game).
    await page.screenshot({ path: `${REPO}/screenshots/2-play.jpg`, type: 'jpeg', quality: 88 });
    await pixelSmoke(page, '2-play.jpg (live)');
    checkErrorBuckets(b, '2-play.jpg (live)');
    // Stairs (x≈945, y≈300) -> lantern room.
    await clickHotspot(page, 948, 312);
    s = await page.evaluate(() => window.__game.state);
    check(s.room === 'lantern', `entered lantern room (got ${s.room})`);
    check(s.visited.lantern === true, 'lantern marked visited');
    // Shard behind lamp (x≈700, y≈330).
    await clickHotspot(page, 708, 343);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.shards === 3, `lens shard 3/3 (got ${s.flags.shards})`);
    // Lens (x≈600, y≈300): fix it.
    await clickHotspot(page, 636, 256);
    s = await page.evaluate(() => window.__game.state);
    check(s.flags.lens_fixed === true, 'lens repaired 3/3');
    // Select oil (inventory slots start x=166; find oil slot index).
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
    // The win receipt must sum to the displayed score: trade 100 +
    // shards 150 + oil 100 + lens 150 + clues 25 each + time bonus +
    // exploration 250.
    const receipt = await page.evaluate(() => {
      const st = window.__game.state;
      const bonus = Math.floor(st.stormLeft / 10) * 10;
      return 100 + st.flags.shards * 50 + 100 + 150 + st.clues.length * 25 + bonus + 250;
    });
    check(receipt === s.score, `win receipt sums to displayed score (${receipt} === ${s.score})`);
    checkErrorBuckets(b, 'win path (live)');
    await page.close();

    // ---------- live play test: lose path ----------
    const losePage = await ctx.newPage();
    const lb = bucket();
    attach(losePage, lb);
    await losePage.goto(`${BASE}/index.html?seed=1`, { waitUntil: 'load' });
    await sleep(600);
    await losePage.keyboard.press('Enter');
    await sleep(300);
    // Force the storm to 3 s out — the failStorm logic then runs for real.
    await losePage.evaluate(() => { window.__game.state.stormLeft = 3; });
    await sleep(5000);
    const ls = await losePage.evaluate(() => window.__game.state);
    check(ls.screen === 'lose', `storm hits -> lose screen (got ${ls.screen})`);
    check(typeof ls.failCause === 'string' && ls.failCause.length > 0, `lose screen names the cause (${ls.failCause})`);
    check(typeof ls.failFix === 'string' && ls.failFix.length > 0, `lose screen names the fix (${ls.failFix})`);
    checkErrorBuckets(lb, 'lose path (live)');
    await losePage.close();
  }

  // ---------- staged screenshots (deterministic ?shot= states) ----------
  for (const shot of STAGED_SHOTS) {
    const page = await ctx.newPage();
    const b = bucket();
    attach(page, b);
    await page.goto(`${BASE}/index.html${shot.query}`, { waitUntil: 'load' });
    await sleep(700);
    const path = `${REPO}/screenshots/${shot.name}`;
    await page.screenshot({ path, type: 'jpeg', quality: 88 });
    await pixelSmoke(page, `${shot.name} (staged)`);
    const s = await page.evaluate(() => window.__game.state);
    checkErrorBuckets(b, `${shot.name} (staged)`);
    console.log(`SHOT  ${shot.name} screen=${s.screen} room=${s.room} score=${s.score} coins=${s.coins}`);
    await page.close();
  }
} finally {
  await closeAll(server, browser);
}

process.exit(summary());
