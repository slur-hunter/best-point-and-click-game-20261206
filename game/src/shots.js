// shots.js — deterministic states for the four screenshots. One job:
// given ?shot=start|play|puzzle|end, put the game in exactly the state
// the screenshot must show, with no randomness and no running timer.
// The shots are real renders of the game's own code, staged by its own
// state machine — never edited or composited.

import { newState, giveItem, addClue, remember } from './state.js';
import { LINES } from './dialogue.js';

function base(seed) {
  const s = newState();
  s.seed = seed;
  s.screen = 'play';
  s.stormLeft = 720;
  return s;
}

export function shotState(shot, seed = 1) {
  if (shot === 'start') {
    const s = base(seed);
    s.screen = 'title';
    s.room = 'dock';
    s.keeper.x = 420;
    s.dialogue = { ...LINES.intro };
    return s;
  }
  if (shot === 'play') {
    const s = base(seed);
    s.room = 'ground';
    s.keeper.x = 560;
    s.keeper.face = -1;
    s.stormLeft = 683; // 11:23 left
    s.clockMinutes = 21 * 60 + 49;
    s.score = 400; // displayed 500 (400 + 4 clues × 25)
    s.coins = 44; // 47 + 12 (trade) − 15 (oil)
    s.ledger = ['−15 cr — lamp oil, 3 measures', '+12 cr — silver fish to Pak Darmo'];
    s.visited = { dock: true, ground: true };
    s.steps = 128;
    s.stats.clicks = 14;
    s.stats.talks = 1;
    s.stats.walks = 9;
    s.flags.fish_taken = true;
    s.flags.fish_given = true;
    s.flags.has_key = true;
    s.flags.shards = 2;
    s.flags.shard_boat = true;
    s.flags.shard_log = true;
    s.flags.log_read = true;
    s.flags.oil_taken = true;
    s.flags.flint_taken = true;
    giveItem(s, 'brass_key');
    giveItem(s, 'oil');
    giveItem(s, 'flint');
    giveItem(s, 'lens_shard', 2);
    remember(s, 'Fish → key. A fair trade.');
    remember(s, 'Mind the third step.');
    addClue(s, 'Shard 1/3: rowboat bench.');
    addClue(s, 'Shard 2/3: behind the log.');
    addClue(s, 'Log: flint is in the drawer.');
    addClue(s, 'Log: 3 shards — boat, log, lantern.');
    s.dialogue = { ...LINES.drawer };
    return s;
  }
  if (shot === 'puzzle') {
    const s = base(seed);
    s.room = 'lantern';
    s.keeper.x = 480;
    s.keeper.face = 1;
    s.stormLeft = 402; // 06:42 left
    s.clockMinutes = 21 * 60 + 54;
    s.score = 600; // displayed 700 (600 + 4 clues × 25)
    s.coins = 44; // 47 + 12 (trade) − 15 (oil)
    s.ledger = ['−15 cr — lamp oil, 3 measures', '+12 cr — silver fish to Pak Darmo'];
    s.visited = { dock: true, ground: true, lantern: true };
    s.steps = 214;
    s.stats.clicks = 31;
    s.stats.talks = 2;
    s.stats.walks = 18;
    s.flags.fish_taken = true;
    s.flags.fish_given = true;
    s.flags.has_key = true;
    s.flags.oil_taken = true;
    s.flags.log_read = true;
    s.flags.flint_taken = true;
    s.flags.door_unlocked = true;
    s.flags.lamp_oiled = true;
    s.flags.shards = 3;
    s.flags.shard_boat = true;
    s.flags.shard_log = true;
    s.flags.shard_lantern = true;
    giveItem(s, 'brass_key');
    giveItem(s, 'flint');
    giveItem(s, 'lens_shard', 3);
    remember(s, 'Fish → key. A fair trade.');
    remember(s, 'Mind the third step.');
    addClue(s, 'Shard 1/3: rowboat bench.');
    addClue(s, 'Shard 2/3: behind the log.');
    addClue(s, 'Shard 3/3: lamp housing.');
    addClue(s, 'Log: flint is in the drawer.');
    s.selected = 'flint';
    s.dialogue = { ...LINES.shardLantern };
    return s;
  }
  if (shot === 'end') {
    const s = base(seed);
    s.screen = 'win';
    s.room = 'lantern';
    s.keeper.x = 480;
    s.stormLeft = 318; // 05:18 left when lit
    s.clockMinutes = 21 * 60 + 57;
    // Base 1060 + 4 clues × 25 = 1160 displayed — exactly the breakdown
    // sum (trade 100 + shards 150 + oil 100 + lens 150 + clues 100 +
    // time bonus 310 + exploration 250). The v2 base (1240) was arbitrary.
    s.score = 1060;
    s.coins = 44; // 47 + 12 (trade) − 15 (oil)
    s.ledger = ['−15 cr — lamp oil, 3 measures', '+12 cr — silver fish to Pak Darmo'];
    s.visited = { dock: true, ground: true, lantern: true };
    s.steps = 342;
    s.stats.clicks = 47;
    s.stats.talks = 2;
    s.stats.walks = 26;
    s.flags.fish_taken = true;
    s.flags.fish_given = true;
    s.flags.has_key = true;
    s.flags.oil_taken = true;
    s.flags.log_read = true;
    s.flags.flint_taken = true;
    s.flags.door_unlocked = true;
    s.flags.lamp_oiled = true;
    s.flags.lens_fixed = true;
    s.flags.lamp_lit = true;
    s.flags.shards = 3;
    s.flags.shard_boat = true;
    s.flags.shard_log = true;
    s.flags.shard_lantern = true;
    giveItem(s, 'brass_key');
    giveItem(s, 'flint');
    remember(s, 'Fish → key. A fair trade.');
    remember(s, 'Mind the third step.');
    addClue(s, 'Shard 1/3: rowboat bench.');
    addClue(s, 'Shard 2/3: behind the log.');
    addClue(s, 'Shard 3/3: lamp housing.');
    addClue(s, 'Lens whole. Light holds.');
    s.dialogue = { ...LINES.lampLit };
    return s;
  }
  return base(seed);
}
