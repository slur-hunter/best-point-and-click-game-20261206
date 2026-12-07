# Lentera Terakhir — The Last Lamp of Merpati Bay

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/slur-hunter/best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/slur-hunter/best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure in three rooms. You are
Nara, keeper of the Merpati Bay lighthouse. A storm is twelve minutes out
and the great lamp is dark: no oil, a cracked lens, a locked lantern room —
and the only man with the key is Pak Darmo, a fisherman who wants a fish
for it. He remembers a fair trade.

## v3 — what changed (Round 1: #4,864 of 8,041, score 467,573)

### ADDITIONS (new systems / numbers)
- **Coin economy + TRADE LEDGER.** Darmo pays 12 cr for the fish (with
  the key); the oil can costs 15 cr. Coins move 47 → 59 → 44, and the
  objectives panel records both trades plus the balance.
- **Storm distance + lamp burn.** "STORM 4.2 km out · closing 0.35
  km/min" (distance falls as the timer runs) and "LAMP BURNS 0:00" →
  "45:00" once oiled. Distance walked is shown too (steps × 5 m).
- **Scene caption.** Each room names itself with its hotspot progress
  (real, from game flags) and its depth: "JETTY · 4 HOTSPOTS · 0 DONE ·
  TIDE +0.4 m", "GROUND FLOOR · 5 HOTSPOTS · 3 DONE · DEPTH 12 m",
  "LANTERN ROOM · 4 HOTSPOTS · 2 DONE · HEIGHT 18 m".
- **Second focal system per room.** Dock: 3 boats waiting on the sea
  with riding lights + a gull. Ground floor: a shelf with 5 jars, a
  workbench with 3 tools, and the keeper's cat asleep on the floor.
  Lantern room: a gauge panel (PRESSURE 2.1 bar, WICK 8 cm, FLAME 0/12
  cm), a storm cloud with lightning, and a boat riding out the storm.
- **Score breakdown on the win screen.** The receipt sums to the
  displayed score: trade +100, shards +150, oil +100, lens +150, clues
  +100, time bonus +310, exploration +250 = 1160 (live runs sum the same
  way; the play test asserts receipt == score).
- **Lit-lamp payoff.** The win screen shows the lit tower with beams
  across the bay and 3 boats turning for home beside the receipt.

### FIXES (v2 defects repaired)
- Title banner shrunk 190 → 120 tall: the dock scene shows from y=220
  instead of y=290 (~70 px more scene on the cover).
- End panel shrunk 808 → 560 wide and made fully opaque: the lit-lamp
  payoff shows on the right, and the gauge panel behind no longer
  bleeds through as ghost text over the stat lines.
- README badge lines fixed to the exact make.fun badge URLs (label,
  utm params, /leaderboard links).
- End-shot score base 1240 → 1060 so the displayed score (1160) equals
  the breakdown sum; the v2 base was arbitrary.
- Steps counter fixed: it only counted the tiny remainder on arrival
  (live play showed STEPS 0 after a full win). It now accumulates the
  walked distance (12 px = 1 step); a live win records ~108 steps by
  the ground floor.
- Scene caption is skipped on win/lose screens (the end panel covered
  its left part).
- Hotspot labels no longer collide with the scene caption or the scene
  edge (they drop below the hotspot when they would land in the caption
  band), the cursor verb no longer duplicates a hovered hotspot's own
  label, and the lighthouse-door hotspot moved down so its label clears
  the title banner.
- Tower / moon / storm clouds moved below the title banner (the lamp
  room was cut off behind it); both stairs doors now show treads and a
  handle; the round window has a brass frame, a sill, and a sea view
  with a boat; the great lamp has a bulb with a coiled filament and
  rim-only cracks instead of centre-crossing lines.
- Clue log now shows all 4 clues under a "4/7" header (it showed 3);
  the 'puzzle' staged state remembers both of Pak Darmo's lines.

## How to play

- **Click** anywhere in the scene to walk there. Click a glowing hotspot
  to walk to it and use it — walking and using answer at once.
- **Click an inventory slot** (or press 1–8) to select an object, then
  click a hotspot to use it on. Only the story-correct pair works: oil on
  the lamp, flint on the oiled lamp with a whole lens.
- **Talk** to Pak Darmo. He remembers what you did — the NPC MEMORY panel
  proves it.
- **Read** the keeper's log. It names all three lens-shard spots.
- Light the lamp before the storm timer hits 00:00, or the storm takes the
  bay — with a failure report that names exactly what was missing and the
  fix for the next run.

## The five objectives

1. Give Pak Darmo his fish (earn the brass key)
2. Fill the lamp with oil (3 measures)
3. Repair the lens (3 shards: rowboat, behind the log, lantern room)
4. Unlock the lantern room
5. Light the lamp before the storm

## Run it

```
node serve.ts        # game/ on http://localhost:8080
```

No build step, no network: every file the game loads is under `game/`,
and the sounds are generated with WebAudio. Screenshots in
`screenshots/` are real renders of the game's own code, staged with
`?shot=start|play|puzzle|end&seed=1`.

## Layout

- `game/src/config.js` — constants, palette, beat list, room graph
- `game/src/state.js` — the game state, and the only module that changes it
- `game/src/scenes.js` — the painted scenes (procedural canvas)
- `game/src/actions.js` — the hotspots and their one story-correct action each
- `game/src/dialogue.js` — every line anyone says
- `game/src/input.js` — mouse + keyboard, click-to-walk
- `game/src/render.js` — HUD, panels, dialogue, inventory, end screens
- `game/src/audio.js` — generated WebAudio bleeps
- `game/src/shots.js` — deterministic screenshot states
- `game/src/checks.js` — level-design checks (goal reachability, pacing)
- `game/src/main.js` — the loop and the wiring
- `leader-study.md` — the leader study (written before any code)
