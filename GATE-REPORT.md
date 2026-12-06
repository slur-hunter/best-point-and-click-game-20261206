# Gate Report — Lentera Terakhir v2 (best-point-and-click-game-20261206-2000)

Built 7 Dec 2026, 03:02–04:35 WIB. Session started after the opening
(03:00 WIB). Local repo: `~/workspace/build-30nov/best-point-and-click-game-20261206/`.
Commit: `e90a2576246ed605eff6d18dc07a6f3fa5ef8f52` (+ gate-report commit below).
**NOT pushed. NOT submitted.** Submit is the parent's job, on the user's
explicit "submit aja".

## What was built

"Lentera Terakhir — The Last Lamp of Merpati Bay": an original 3-room
point-and-click adventure (dock → ground floor → lantern room). Nara the
keeper must light the great lamp before a 12:00 storm timer ends: feed Pak
Darmo a fish for the brass key, read the keeper's log, find 3 lens shards,
oil the lamp, strike the flint. NPC memory panel proves Darmo remembers
the trade. Lose state is a real storm screen with a failure report naming
the missing pieces and the fix for the next run.

## Block 1 — Rank key

Judge win rate, z-ai/glm-5.3-flash, pairwise. Every screenshot shows the
painted scene + character + 3+ hotspots + a dialogue line + the inventory
strip with 2+ objects (mock judge confirmed all five, see below).

## Block 2 — Screen test (per frame, counted from the screenshots)

| Check | 1-start | 2-play | 3-puzzle | 4-end |
|---|---|---|---|---|
| S1 systems (≥9, target 12) | 12 | 12 | 12 | 11* |
| S2 distinct numbers (≥5, target 15+) | 18 | 24 | 22 | 16 |
| S3 regions with a legible number (≥3) | 5/5 | 5/5 | 5/5 | 5/5 |
| S4 centre filled | PASS | PASS | PASS | PASS |
| S5 failure report present | n/a (title) | n/a | n/a | PASS |
| S6 0 overlap/clip at 300 px | PASS | PASS | PASS | PASS |

*4-end: 11 systems — the end panel covers the hotspot system; the receipt
frame still carries 8 stat lines + failure report + fix.
Pre-gate (visual-parity-diff, single-image mode, receipt
`/tmp/pregate-out/scene-metrics.json`): entropy 3.87/4.12/4.40/3.55
(≥3.0), dominant 0.35/0.26/0.26/0.27 (≤0.6), edge 0.246/0.228/0.233/0.217
(≥0.04), contrast 91.2/83.1/119.9/61.0 (≥60) — **all 4 frames PASS**.
Leader median not measurable (blind board, empty sample): "target belum
terverifikasi, floor 9 dipakai"; beat plan target was 12, met on 3 of 4
frames.

## Block 3 — Validation gate

- Kit check: `MAKEFUN_OUTPUT_DIR=out node main.ts` exits 0, dossier.json
  written (909,140 bytes). Second run byte-identical
  (sha256 `576c35fe165241451e964d2e3ec04aeed05154adb30a855d000513b0fb7e302b`).
  game/ 12 files, 88 KiB; no network references in game/ (grep clean).
- Level checks (`node game/src/checks.js`): goal_reachable dock→lantern
  PASS, lantern→dock return PASS, pacing_problems empty PASS.
- Live play test (`node capture.mjs`): full win path, 23/23 checks PASS,
  0 console errors, 0 page errors, 0 failed requests. Lose path verified
  separately (storm at 0:00 → lose screen with cause + fix, 0 errors).
- llm-as-judge (mock): OpenRouter `nvidia/nemotron-3.5-super-vl:free`
  on the judge contact sheet (cover 768×480 + 3 below), 7 Dec ~04:30 WIB:
  **VERDICT: Submit**. Criterion 1: painted scene YES, character YES,
  three hotspots YES, dialogue line YES, inventory strip with two objects
  YES. Weakest criterion: (3) feel/polish — suggested fix is a gameplay
  GIF/video, which this bounty does not accept as a deliverable; the
  underlying concern (walking/cursor responsiveness) is covered by the
  live play test (click-to-walk + cursor verb label, verified), not by
  screenshots. No text overlap or clipping found by the reviewer.
- **Gate: PASS on all three legs.** No rank prediction is made anywhere
  in this report (block 4).

## Block 5 — Leader study

`leader-study.md` (repo root, written before any code). Live board empty
(blind rounds, 1 submission, sample 51–100 empty), so the study covers
the closest past judged game competition: STARWARD SALVAGE (space game,
entry 01a241e0, round 2 #5,173 of 11,434), all 4 screenshots counted at
contact-sheet size (11–12 systems/frame, 25+ numbers on play frames,
failure report "WHY THE DRILL BROKE" with fix + cost), plus the family
patterns in `~/workspace/leader-study-log.md`. Beat plan with numbers is
in the file; the build met it on systems (12), numbers (16–24) and
regions (5/5).

## Block 6 — Iteration (v1 → v2)

v1 screen-test failures (recorded from the v1 screenshots):
1. CRITICAL: the painted scene was invisible on all 4 frames — render()
   filled the whole canvas dark AFTER main.js painted the scene.
2. S6 FAIL: dialogue text ran under the ROOMS tabs; inventory descriptions
   overflowed into neighbouring slots; memory entries overlapped; the 4th
   clue spilled below its panel; "PRESS R" overlapped the fix text on the
   end panel; objective "Repair the lens (3 shards)" clipped.
3. 4-end pre-gate contrast 59.9 vs the ≥60 bar.
4. Title panel covered the whole scene on the cover shot.

v2 fixes (all verified by re-capture + re-reading every frame):
1. drawScene moved inside render(), right after the background fill.
2. Dialogue wraps to the width left of the room tabs; inventory slots
   dropped the description line and truncate names; memory/clue panels
   advance by measured wrapped lines and show the last 3 clues only;
   end panel reflowed to a fixed 92–540 layout; objective labels shortened.
3. End-panel fill brightened (contrast 59.9 → 61.0).
4. Title panel shrunk to a banner (100–290) so the dock scene shows below.
5. Plus two real gameplay bugs found by the play test, not the screen
   test: hotspot hit-testing now gives the smallest containing hotspot
   (the lens shard sits inside the lamp rect) and oil/flint aimed at the
   lens counts as aimed at the lamp.

## Round-1 readiness

Round-1 cutoff: Sun 7 Dec 09:00 WIB. This report was finished ~04:35 WIB.
The entry is ready for the parent to submit with time to spare. Delegation
v17 covers this slug (parent to verify before submitting). No push, no
submit, no repo creation was done by the builder.

## What this gate does NOT prove (belum terverifikasi)

Passing S1–S6, the pre-gate and a mock-judge Submit has never yet produced
a paid game final for us (best pass so far: EMBERLEX passed the pre-gate
and finished round 1 #2,898). The mock judge is OpenRouter's free vision
model, not the real judge (z-ai/glm-5.3-flash). No rank is predicted.
