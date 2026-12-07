// dialogue.js — every line anyone says, and what Pak Darmo remembers.
// Puzzles are solved from the story, never by combining everything with
// everything: each hotspot has ONE story-correct action.

export const LINES = {
  intro: { speaker: 'NARA, KEEPER', text: 'The storm is coming in from the east. Twelve minutes to light the lamp — or the boats out there are on their own.' },
  darmofirst: { speaker: 'PAK DARMO, FISHERMAN', text: '"Keeper! My boat leaks and my belly is empty. A silver fish and I will tell you where the old keeper hid his key."' },
  darmofish: { speaker: 'PAK DARMO, FISHERMAN', text: '"A fish! You remembered an old man. Here — the brass key, and 12 coins for the fish. The lantern room sticks on the third step, mind it."' },
  darmonofish: { speaker: 'PAK DARMO, FISHERMAN', text: '"No fish, no key. That is the deal, and the deal is fair. The crate by the jetty still flops."' },
  darmoremember: { speaker: 'PAK DARMO, FISHERMAN', text: '"You gave me the fish, I gave you the key. A fair trade is a remembered trade."' },
  fishcrate: { speaker: 'NARA, KEEPER', text: 'One silver fish, still flopping. Darmo down the jetty has been asking for one all morning.' },
  fishcrateEmpty: { speaker: 'NARA, KEEPER', text: 'The crate is empty now. One fish was all it held — and it is already earning its keep.' },
  boat: { speaker: 'NARA, KEEPER', text: 'Darmo’s rowboat. Something glints under the bench — a lens shard, dropped by the old keeper.' },
  boatEmpty: { speaker: 'NARA, KEEPER', text: 'The rowboat is empty now. The shard is safe in my pocket.' },
  oilcan: { speaker: 'NARA, KEEPER', text: 'The oil can — three measures left, 15 coins. Just enough for one lighting. The lamp drinks deep.' },
  oilcanEmpty: { speaker: 'NARA, KEEPER', text: 'The oil can is spent. The lamp has all three measures now.' },
  oilPoor: { speaker: 'NARA, KEEPER', text: 'The oil costs 15 coins and my purse is light. Darmo pays 12 for a fish — a fair trade earns the oil.' },
  logbook: { speaker: "KEEPER'S LOG", text: '"Day 41: the lens cracked in the gale. Three shards. One under the rowboat bench, one behind this log, one up in the lantern room. Flint is in the drawer."' },
  logbookRead: { speaker: "KEEPER'S LOG", text: '"Three shards, flint in the drawer." I have read it twice now. The drawer, then.' },
  drawer: { speaker: 'NARA, KEEPER', text: 'Flint and steel, wrapped in oilcloth. One good spark is all a lamp needs.' },
  drawerEmpty: { speaker: 'NARA, KEEPER', text: 'The drawer is empty. The flint is already in my pocket.' },
  drawerLocked: { speaker: 'NARA, KEEPER', text: 'The drawer sticks. The log said the flint is in here — I should read the log first.' },
  shardLog: { speaker: 'NARA, KEEPER', text: 'A lens shard behind the logbook, right where the old keeper said. Two down.' },
  stairsLocked: { speaker: 'NARA, KEEPER', text: 'The lantern-room door is locked. The brass key is with Pak Darmo — and Darmo wants a fish.' },
  stairsOpen: { speaker: 'NARA, KEEPER', text: 'The brass key turns. Up the stairs — mind the third step, like Darmo said.' },
  lampNoOil: { speaker: 'NARA, KEEPER', text: 'The lamp is dry. It needs all three measures of oil before it will burn.' },
  lampNoLens: { speaker: 'NARA, KEEPER', text: 'The lamp has oil, but the lens is cracked — the light would scatter. The lens needs all three shards.' },
  lampReady: { speaker: 'NARA, KEEPER', text: 'Oil in, lens whole. One spark from the flint and Merpati Bay has its light back.' },
  shardLantern: { speaker: 'NARA, KEEPER', text: 'The third shard, wedged behind the lamp housing. The lens is whole again.' },
  lampLit: { speaker: 'NARA, KEEPER', text: 'The lamp catches — gold across the bay, and the boats turn for home. The storm can come now.' },
  walk: { speaker: 'NARA, KEEPER', text: 'On my way. The lamp will not light itself.' },
  wrongUse: { speaker: 'NARA, KEEPER', text: 'That does not belong there. The story decides what fits — not the inventory.' },
};
