# Leader Study — best-point-and-click-game-20261206-2000

Studied 7 Dec 2026, ~03:10 WIB, before any code was written.

## Live board for THIS competition

- GET /api/competitions/best-point-and-click-game-20261206-2000 — status=open,
  submissionCount=1 (03:02 WIB), blind rounds: no rank, score, or entry list is
  visible anywhere. GET .../rounds/sample (band 51–100) returned
  `{"round":null,"from":51,"to":100,"entries":[]}` and the leaderboard
  `entries:[]`. **Zero live leaders are measurable.** Per the brief, the study
  below therefore covers every live leader there is (none visible) PLUS the top
  entry of the closest past judged game competition, and the family screen-test
  standards in brief block 2. Nothing here is guessed from an empty board.

## Closest past game competition: STARWARD SALVAGE (space game)

- Competition: best-space-exploration-game-20261204-1200. Entry 01a241e0.
  Round 1 #1,395 of 8,971; round 2 #5,173 of 11,434; score 611,267 FLAT.
  Its 4 submitted screenshots were read at contact-sheet size from
  ~/workspace/build-30nov/best-space-exploration-game-20261204-1200/screenshots/.

### Frame 1 — title (1-start.jpg)

- **Systems visible (counted from the frame): 11.** Top HUD (SOL 6 OF 7,
  credits, FUEL bar, HULL bar), CONTRACTS panel (4 jobs with checkmarks),
  CARGO MANIFEST panel, DISCOVERY LOG panel, FITTED UPGRADES panel, STAR MAP
  panel, DECISION panel (costed choices A/B/C), painted scene (ship +
  station), big title, controls footer, scene label "HOLLOW LANTERN".
- **Distinct numbers: 25+.** 6/7, 4,820 cr, 64%, 54/100, 0.05/s, 78%,
  0 km/h, 12/12, 420 cr, 8/8, 380 cr, 4/4, 950 cr, 36/40, 1200 cr, 36/48,
  18u x 22 = 396, 12u x 30 = 360, 6u x 155 = 930, 1686 cr, 41 u, 14 u +412,
  1.1/s, 2.2/s, 520 px.
- **Regions with a legible number: 5 of 5** (top HUD, left panels, centre
  title area carries "SOL 6 OF 7" numbers, right panels, bottom decision
  panel). Centre filled: giant title + ship + station, no empty middle.
- **What makes it strong:** every panel earns its space with numbers that
  mean something (a contract is a number, a cargo line is a multiplication);
  the decision panel turns the next click into a costed choice; the centre
  is never empty.

### Frame 2 — play (2-play.jpg)

- **Systems: 12.** Same HUD + panels, plus RAIDER INBOUND warning banner,
  planet VERMILION PRIME with ring (centre focal point), ship mid-flight,
  enemy raider BLACKJACK firing, ore field, scan pings.
- **Numbers: 25+**, same families plus VEL 0 km/h, 53/100 fuel, 48/48 cargo,
  30u x 22 = 660, 1950 cr hold value, 52 u mined.
- **What makes it strong:** the centre playfield is a painted planet with
  a clear focal point; the threat (raider) is a visible character, not a
  text label; the log panel tells a story in numbers (SOLD 14 u +412 cr).

### Frame 3 — salvage (3-salvage.jpg)

- **Systems: 12**, plus a red **WHY THE DRILL BROKE** failure-report panel
  with a concrete fix ("FIX: fit DRILL Mk II (600 cr, +80% rate, 40 kN
  rating) before mining crystal. Crystal nodes are marked violet. Lost 1
  drill bit · 180 cr · 0.6 sol").
- **What makes it strong:** the failure report names a cause (29.3 kN vs
  26 kN rating), a fix, and a cost — it is a system the player can act on,
  not a "GAME OVER" label. This is the S5 pattern.

### Frame 4 — end (4-end.jpg)

- **Systems: 7 in one panel, but every line is a number.** RUN COMPLETE —
  SOL 7 · CONTRACT CLOSED; HAUL VALUE 6,240 cr; 6 stat lines (52 units ·
  1870 cr, 63 units mined, 4 sites, 4/4 contracts, 3 raider hits, 6240 cr
  banked) + the same failure report + "PRESS R TO FLY AGAIN".
- **What makes it strong:** the end screen is a receipt, not a curtain —
  the player can audit the whole run in numbers. Weakness: the frame
  outside the panel is empty black space; the centre is the panel itself,
  so it passes S4 only because the panel is huge.

## Family patterns (from ~/workspace/leader-study-log.md)

- Winners show **9–15 visible systems per frame** with numbers in all 5
  regions and a failure report naming a concrete fix. Our screened-out
  entries showed ~8 panels, an empty middle, and one line of numbers in
  the footer.
- Ember Clash (#126 of 7,242, our best game final) has no retrievable
  screen-test numbers — do not claim to know why it ranked #126.
- Space / EMBERLEX / Radar all went FLAT between rounds because nobody
  iterated: scores never improved after submit.

## BEAT-THE-LEADERS plan (this entry vs STARWARD SALVAGE)

Targets are numbers, not adjectives. Every frame of this entry must beat
the leader frame it matches:

1. **Systems per frame: 12+ on every frame (leader: 11–12).** Top HUD
   (clock + storm timer + lamp), OBJECTIVES panel, INVENTORY strip,
   DIALOGUE line, 3 glowing hotspots, ROOM MAP (3 rooms), NPC MEMORY panel,
   CLUE LOG panel, OIL + COINS bars, VERB/CURSOR readout, CONTROLS footer,
   painted scene with walking character. 12 systems minimum, counted from
   the screenshot, not from code.
2. **Distinct numbers per frame: 15+ (leader: 25+ on play frames, 7 on the
   end frame).** Clock 21:47, storm in 11:23, oil 3/5, coins 47, clues 2/7,
   lens 2/3, steps 128, day 1, fish 1, key 0/1, lamp 0%, dialogue line
   numbers. End frame must carry 8+ stat lines (leader end frame: 6) so it
   beats the leader even on the receipt frame.
3. **Regions with a legible number: 5 of 5 on every frame (leader: 5 of 5
   on play frames, 1 of 5 on the end frame).** The end frame keeps top HUD
   numbers + side panels visible behind/around the summary panel, so it
   does not collapse to a single region like the leader's.
4. **Centre filled on every frame (leader: title + planet fill it).** The
   painted lighthouse scene (cliff, sea, lamp tower, walking keeper)
   occupies the centre third; the end frame's summary panel is flanked by
   the lit-lamp scene, not black space.
5. **Failure report with a concrete fix on the end frame AND as a real
   lose state (leader: "WHY THE DRILL BROKE" + fix + cost).** If the storm
   timer hits 0 before the lamp is lit: "STORM HIT — the lamp was dark"
   with the cause (what was missing: oil/key/lens) and the fix
   ("Next run: trade the fish to Pak Darmo FIRST — the brass key opens
   the lantern room"). The win end-frame carries the same "WHAT ALMOST
   FAILED" panel so S5 is present on the submitted end shot.
6. **Judge criterion 1 (complete point-and-click, shown in screenshots):
   every screenshot shows the painted scene + character + 3 visible
   hotspots + a dialogue line + the inventory strip with 2 objects.**
   The leader's frames do this with panels; this entry does it with the
   game itself — hotspots glow and are labelled, the dialogue line is
   always on screen, the inventory strip always holds 2+ objects.
7. **Judge criterion 2 (fun/depth): puzzles solved from the story, not by
   combining everything with everything.** The brass key is earned by
   giving Pak Darmo the fish he asked for (he remembers: "You gave me the
   fish — take the key, and mind the third step"); the lens is fixed by
   reading the keeper's log, not by brute-force combining. The NPC MEMORY
   panel proves the memory visibly.
8. **No flat-round defect:** v1 → screen test → v2 with recorded
   improvements (brief block 6). The entry is never submitted as v1.

## Screen-test targets (brief block 2)

S1 >= 12 systems (floor 9; leader median not measurable — blind board,
"target belum terverifikasi, floor 9 dipakai" per the skill, target set
to 12 by the beat plan above). S2 >= 5 distinct numbers (target 15+).
S3 >= 3 of 5 regions (target 5 of 5). S4 centre filled. S5 failure
report present. S6 0 overlap/clip at 300 px. Pre-gate: entropy >= 3.0,
dominant <= 0.6, edge >= 0.04, contrast >= 60.
