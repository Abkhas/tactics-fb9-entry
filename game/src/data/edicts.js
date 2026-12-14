// Twenty-four edicts: the modifiers a map lays on the canal. A map names one or more edicts
// in maps.js; each is a rule the battle reads by id through EDICT_RULES, and the HUD shows
// the edict's text in the footer.

export const EDICTS = [
  { id: 'e-rising-water', name: 'Rising Water', text: 'Every 5th turn the water rises: all units take 3 damage.' },
  { id: 'e-fog-bank', name: 'Fog Bank', text: 'Fog cells cost 2 move.' },
  { id: 'e-fast-clock', name: 'Fast Clock', text: 'Every unit gains +2 speed.' },
  { id: 'e-slow-clock', name: 'Slow Clock', text: 'Every unit loses 2 speed.' },
  { id: 'e-thin-ice', name: 'Thin Ice', text: 'Ice cells break after one unit crosses: they become water.' },
  { id: 'e-brass-rain', name: 'Brass Rain', text: 'All damage is increased by 10%.' },
  { id: 'e-mist-vow', name: 'Mist Vow', text: 'Healing is halved.' },
  { id: 'e-iron-vow', name: 'Iron Vow', text: 'Armor is doubled.' },
  { id: 'e-quick-market', name: 'Quick Market', text: 'Every skill costs 2 AP less (never below 1).' },
  { id: 'e-heavy-toll', name: 'Heavy Toll', text: 'Every skill costs 2 AP more.' },
  { id: 'e-echo-lock', name: 'Echo Lock', text: 'A skill used twice in a row costs 3 AP more the second time.' },
  { id: 'e-hungry-silt', name: 'Hungry Silt', text: 'Bog deals double damage.' },
  { id: 'e-clear-sky', name: 'Clear Sky', text: 'Telegraphed attacks deal 20% more damage.' },
  { id: 'e-low-tide', name: 'Low Tide', text: 'Water cells are shallow: no move penalty.' },
  { id: 'e-long-shadows', name: 'Long Shadows', text: 'Attacks at range 3 or more deal +20%.' },
  { id: 'e-tight-bridge', name: 'Tight Bridge', text: 'Only one unit may stand on a bridge cell.' },
  { id: 'e-bell-curfew', name: 'Bell Curfew', text: 'The first skill each unit uses costs 4 AP more.' },
  { id: 'e-gilded-purse', name: 'Gilded Purse', text: 'The company starts with +5 clock tokens.' },
  { id: 'e-rotating-lock', name: 'Rotating Lock', text: 'All bridges rotate twice each round instead of once.' },
  { id: 'e-cold-forge', name: 'Cold Forge', text: 'Burn deals no damage.' },
  { id: 'e-open-ledger', name: 'Open Ledger', text: 'Foes drop 1 more clock token on death.' },
  { id: 'e-narrow-gate', name: 'Narrow Gate', text: 'Structures cost 2 move to cross.' },
  { id: 'e-late-bell', name: 'Late Bell', text: 'The turn order starts from the slowest unit.' },
  { id: 'e-nine-gates', name: 'Nine Gates', text: 'Every bridge rotates each round, even if no unit stands near.' },
];

export const EDICT_BY_ID = Object.fromEntries(EDICTS.map((e) => [e.id, e]));

// What the engine does for each edict id.
export const EDICT_RULES = {
  'e-rising-water': { riseEvery: 5, riseDamage: 3 },
  'e-fog-bank': { fogCost: 2 },
  'e-fast-clock': { speed: 2 },
  'e-slow-clock': { speed: -2 },
  'e-thin-ice': { thinIce: true },
  'e-brass-rain': { damage: 1.1 },
  'e-mist-vow': { heal: 0.5 },
  'e-iron-vow': { armor: 2 },
  'e-quick-market': { ap: -2 },
  'e-heavy-toll': { ap: 2 },
  'e-echo-lock': { echoPenalty: 3 },
  'e-hungry-silt': { bog: 2 },
  'e-clear-sky': { telegraph: 1.2 },
  'e-low-tide': { waterFree: true },
  'e-long-shadows': { longRange: 1.2 },
  'e-tight-bridge': { bridgeSingle: true },
  'e-bell-curfew': { firstSkill: 4 },
  'e-gilded-purse': { startTokens: 5 },
  'e-rotating-lock': { doubleRotate: true },
  'e-cold-forge': { noBurn: true },
  'e-open-ledger': { killTokens: 1 },
  'e-narrow-gate': { structureCost: 2 },
  'e-late-bell': { slowestFirst: true },
  'e-nine-gates': { alwaysRotate: true },
};
