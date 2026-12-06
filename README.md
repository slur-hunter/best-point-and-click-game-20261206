# Lentera Terakhir — The Last Lamp of Merpati Bay

[![Bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/slur-hunter/best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/slur-hunter/best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure in three rooms. You are
Nara, keeper of the Merpati Bay lighthouse. A storm is twelve minutes out
and the great lamp is dark: no oil, a cracked lens, a locked lantern room —
and the only man with the key is Pak Darmo, a fisherman who wants a fish
for it. He remembers a fair trade.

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
