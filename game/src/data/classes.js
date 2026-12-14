// The fourteen classes of the company. Every class brings its four skills to the roster:
// 14 classes x 4 skills = the 56 skills of the kit. Stats are in the units the HUD shows:
// hp and armor in points, atk the base of every damage skill, spd orders the turn clock,
// mv how many canal cells a move step covers, rng the reach of its attacks.
// own is a descriptor of what the skill does to its own side (a buff or a summon), read by
// the effects code; foe is what it does to the target (damage plus one status).

// A skill carries: ap (the clock price), range in cells, a shape, dmg as a percent of ATK,
// an optional status with its turns, an optional own-side effect, an optional push, and
// telegraph true for the foes' wind-up attacks (they show their aim one turn early).

export const CLASSES = [
  {
    id: 'locksmith', name: 'Locksmith', role: 'striker', title: 'Keeper of the First Gate',
    hp: 72, armor: 3, atk: 13, spd: 7, mv: 3, rng: 1, color: '#c98d2f',
    skills: [
      { id: 'file-strike', name: 'File Strike', ap: 10, range: 1, shape: 'single', dmg: 130, desc: 'A fast jab with the lock file.' },
      { id: 'pick-pin', name: 'Pick Pin', ap: 14, range: 2, shape: 'single', dmg: 90, status: 'sunder', statusTurns: 2, desc: 'Pins a foe to the spot: sunder cuts its armor for 2 turns.' },
      { id: 'tension-spring', name: 'Tension Spring', ap: 12, range: 1, shape: 'single', dmg: 110, push: 1, desc: 'Springs back and shoves the foe one cell along the canal.' },
      { id: 'master-key', name: 'Master Key', ap: 20, range: 1, shape: 'single', dmg: 240, desc: 'One turn of the master key, heavy on a locked foe.' },
    ],
  },
  {
    id: 'dykewright', name: 'Dykewright', role: 'bulwark', title: 'Wall Between Waters',
    hp: 108, armor: 9, atk: 9, spd: 4, mv: 2, rng: 1, color: '#2f8f84',
    skills: [
      { id: 'sod-wall', name: 'Sod Wall', ap: 12, range: 1, shape: 'single', dmg: 90, status: 'bog', statusTurns: 1, desc: 'A wall of wet sod: the foe is bogged and loses 1 AP a turn.' },
      { id: 'pile-drive', name: 'Pile Drive', ap: 16, range: 1, shape: 'single', dmg: 160, push: 1, desc: 'Drives a stake in and shoves the foe back.' },
      { id: 'sluice-brace', name: 'Sluice Brace', ap: 10, range: 0, shape: 'self', dmg: 0, own: 'guard', ownTurns: 2, desc: 'Braces the sluice: guard soaks the next hits for 2 turns.' },
      { id: 'dam-break', name: 'Dam Break', ap: 26, range: 1, shape: 'burst', radius: 1, dmg: 210, status: 'stun', statusTurns: 1, desc: 'Opens the dam on a foe and everyone beside it; the center is stunned.' },
    ],
  },
  {
    id: 'bellkeeper', name: 'Bellkeeper', role: 'support', title: 'Voice of the Clock',
    hp: 68, armor: 2, atk: 8, spd: 6, mv: 3, rng: 3, color: '#b07614',
    skills: [
      { id: 'chime', name: 'Chime', ap: 12, range: 3, shape: 'single', dmg: 80, status: 'mark', statusTurns: 2, desc: 'A chime marks the foe: attackers deal +3 to it for 2 turns.' },
      { id: 'counter-chime', name: 'Counter-Chime', ap: 10, range: 2, shape: 'single', dmg: 60, status: 'slow', statusTurns: 2, desc: 'Off-beat ring: slows the foe for 2 turns.' },
      { id: 'peal', name: 'Peal', ap: 18, range: 2, shape: 'burst', radius: 1, dmg: 130, desc: 'A full peal rings every foe around the target.' },
      { id: 'bell-of-dawn', name: 'Bell of Dawn', ap: 14, range: 1, shape: 'aura', radius: 1, dmg: 0, own: 'heal', ownTurns: 1, desc: 'Heals itself and the allies beside it.' },
    ],
  },
  {
    id: 'washeree', name: 'Washeree', role: 'support', title: 'Laundress of the Locks',
    hp: 64, armor: 2, atk: 7, spd: 8, mv: 4, rng: 2, color: '#5fb3a1',
    skills: [
      { id: 'rinse', name: 'Rinse', ap: 10, range: 2, shape: 'single', dmg: 70, status: 'daze', statusTurns: 1, desc: 'A splash of cold canal water: dazes the foe for a turn.' },
      { id: 'fulling-slap', name: 'Fulling Slap', ap: 12, range: 1, shape: 'single', dmg: 100, push: 1, desc: 'A laundry slap that shoves the foe back.' },
      { id: 'steam-vent', name: 'Steam Vent', ap: 16, range: 2, shape: 'cross', radius: 1, dmg: 120, status: 'sunder', statusTurns: 1, desc: 'A vent of steam in a cross; every foe caught is sundered.' },
      { id: 'clean-sheet', name: 'Clean Sheet', ap: 15, range: 1, shape: 'aura', radius: 1, dmg: 0, own: 'cleanse', ownTurns: 1, desc: 'Washes every bad status from itself and the allies beside it.' },
    ],
  },
  {
    id: 'gauger', name: 'Gauger', role: 'striker', title: 'Measurer of Waters',
    hp: 70, armor: 3, atk: 14, spd: 6, mv: 3, rng: 4, color: '#3a7bd5',
    skills: [
      { id: 'gauge-shot', name: 'Gauge Shot', ap: 11, range: 4, shape: 'single', dmg: 140, desc: 'A measured bolt at long range.' },
      { id: 'cross-staff', name: 'Cross-Staff', ap: 15, range: 5, shape: 'line', dmg: 120, desc: 'Sights a whole line: every foe along it is hit.' },
      { id: 'tide-mark', name: 'Tide Mark', ap: 12, range: 3, shape: 'single', dmg: 50, status: 'mark', statusTurns: 3, desc: 'Marks the waterline: +3 damage taken from every attacker for 3 turns.' },
      { id: 'level-run', name: 'Level Run', ap: 22, range: 4, shape: 'cross', radius: 1, dmg: 180, desc: 'A leveling blast in a cross around the target.' },
    ],
  },
  {
    id: 'culvert', name: 'Culvert Ward', role: 'bulwark', title: 'Stone Under the Gate',
    hp: 96, armor: 8, atk: 10, spd: 3, mv: 2, rng: 1, color: '#4a8f6b',
    skills: [
      { id: 'sluice-gate', name: 'Sluice Gate', ap: 10, range: 1, shape: 'single', dmg: 100, desc: 'A stone gate slams shut on the foe.' },
      { id: 'weir-hook', name: 'Weir Hook', ap: 13, range: 1, shape: 'single', dmg: 120, push: 1, desc: 'A hook that pulls the foe off its footing.' },
      { id: 'ballast', name: 'Ballast', ap: 12, range: 0, shape: 'self', dmg: 0, own: 'guard', ownTurns: 2, desc: 'Takes on ballast: guard for 2 turns.' },
      { id: 'mill-wheel', name: 'Mill Wheel', ap: 24, range: 1, shape: 'burst', radius: 2, dmg: 170, push: 1, desc: 'The great wheel turns and shoves every foe around the target.' },
    ],
  },
  {
    id: 'lantern', name: 'Lantern Girl', role: 'support', title: 'Light on the Towpath',
    hp: 58, armor: 2, atk: 8, spd: 9, mv: 4, rng: 3, color: '#e8a33d',
    skills: [
      { id: 'lamp-spark', name: 'Lamp Spark', ap: 9, range: 3, shape: 'single', dmg: 80, status: 'burn', statusTurns: 2, desc: 'A spark of lamp oil: burns for 2 turns.' },
      { id: 'flare-call', name: 'Flare Call', ap: 13, range: 2, shape: 'single', dmg: 50, status: 'mark', statusTurns: 2, desc: 'A flare marks the foe for 2 turns.' },
      { id: 'beacon', name: 'Beacon', ap: 12, range: 1, shape: 'aura', radius: 1, dmg: 0, own: 'empower', ownTurns: 2, desc: 'Empowers itself and allies beside it: +25% damage for 2 turns.' },
      { id: 'night-watch', name: 'Night Watch', ap: 16, range: 3, shape: 'line', dmg: 150, status: 'burn', statusTurns: 1, desc: 'A sweep of lamp light down a line; every foe caught burns.' },
    ],
  },
  {
    id: 'jigger', name: 'Jigger', role: 'skirmisher', title: 'Hopper of the Locks',
    hp: 66, armor: 2, atk: 12, spd: 10, mv: 5, rng: 1, color: '#d4682f',
    skills: [
      { id: 'jig-step', name: 'Jig Step', ap: 8, range: 1, shape: 'single', dmg: 100, desc: 'A quick dancing hit.' },
      { id: 'bolt-hop', name: 'Bolt Hop', ap: 12, range: 1, shape: 'single', dmg: 80, status: 'slow', statusTurns: 1, desc: 'Hops past the foe and jars it: slowed for a turn.' },
      { id: 'spanner-throw', name: 'Spanner Throw', ap: 11, range: 2, shape: 'single', dmg: 120, push: 1, desc: 'Throws a spanner that shoves the foe.' },
      { id: 'ratchet-flurry', name: 'Ratchet Flurry', ap: 18, range: 1, shape: 'burst', radius: 1, dmg: 140, desc: 'A flurry of ratchet blows around the target.' },
    ],
  },
  {
    id: 'tallower', name: 'Tallower', role: 'controller', title: 'Candle of the Deep',
    hp: 62, armor: 1, atk: 9, spd: 5, mv: 3, rng: 3, color: '#b8a23a',
    skills: [
      { id: 'tallow-slick', name: 'Tallow Slick', ap: 11, range: 2, shape: 'single', dmg: 60, status: 'slow', statusTurns: 2, desc: 'A slick of tallow: the foe slides slow for 2 turns.' },
      { id: 'wick-burn', name: 'Wick Burn', ap: 13, range: 3, shape: 'single', dmg: 100, status: 'burn', statusTurns: 2, desc: 'The wick burns the foe for 2 turns.' },
      { id: 'wax-seal', name: 'Wax Seal', ap: 12, range: 1, shape: 'single', dmg: 40, status: 'stun', statusTurns: 1, desc: 'Seals the foe in wax: stunned for a turn.' },
      { id: 'rendering', name: 'Rendering', ap: 19, range: 3, shape: 'burst', radius: 1, dmg: 150, status: 'burn', statusTurns: 1, desc: 'A rendering pot bursts; every foe caught burns.' },
    ],
  },
  {
    id: 'tollkeeper', name: 'Tollkeeper', role: 'controller', title: 'The Counted Coin',
    hp: 76, armor: 4, atk: 10, spd: 6, mv: 3, rng: 2, color: '#8a6d3b',
    skills: [
      { id: 'toll-fee', name: 'Toll Fee', ap: 10, range: 2, shape: 'single', dmg: 110, desc: 'Everyone pays the toll.' },
      { id: 'turnstile', name: 'Turnstile', ap: 14, range: 2, shape: 'single', dmg: 80, status: 'slow', statusTurns: 2, desc: 'A turnstile locks: slowed for 2 turns.' },
      { id: 'receipt-spike', name: 'Receipt Spike', ap: 12, range: 1, shape: 'single', dmg: 130, status: 'sunder', statusTurns: 1, desc: 'Spikes the receipt through armor: sunder for a turn.' },
      { id: 'ledger-audit', name: 'Ledger Audit', ap: 20, range: 2, shape: 'cross', radius: 2, dmg: 160, status: 'mark', statusTurns: 1, desc: 'An audit runs down the columns: cross blast, every foe marked.' },
    ],
  },
  {
    id: 'floodwarden', name: 'Floodwarden', role: 'controller', title: 'River That Remembers',
    hp: 74, armor: 4, atk: 11, spd: 5, mv: 3, rng: 3, color: '#3f8ec9',
    skills: [
      { id: 'bore-wave', name: 'Bore Wave', ap: 12, range: 2, shape: 'single', dmg: 120, push: 1, desc: 'A bore wave shoves the foe one cell.' },
      { id: 'undertow', name: 'Undertow', ap: 14, range: 3, shape: 'single', dmg: 90, status: 'slow', statusTurns: 2, desc: 'Dragging water: slowed for 2 turns.' },
      { id: 'flash-flood', name: 'Flash Flood', ap: 22, range: 3, shape: 'burst', radius: 1, dmg: 200, desc: 'The canal rises around the target.' },
      { id: 'lockkeepers-eye', name: "Lockkeeper's Eye", ap: 11, range: 2, shape: 'single', dmg: 40, status: 'mark', statusTurns: 2, desc: 'Reads the waters: the foe is marked for 2 turns.' },
    ],
  },
  {
    id: 'hammerhand', name: 'Hammerhand', role: 'striker', title: 'The Fallen Weight',
    hp: 88, armor: 5, atk: 16, spd: 2, mv: 2, rng: 1, color: '#a0522d',
    skills: [
      { id: 'hammer-fall', name: 'Hammer Fall', ap: 13, range: 1, shape: 'single', dmg: 170, desc: 'One heavy fall of the hammer.' },
      { id: 'slack-hammer', name: 'Slack Hammer', ap: 15, range: 1, shape: 'single', dmg: 120, status: 'stun', statusTurns: 1, desc: 'A dull blow rings the target stunned for a turn.' },
      { id: 'rivet-drive', name: 'Rivet Drive', ap: 11, range: 1, shape: 'single', dmg: 90, status: 'sunder', statusTurns: 2, desc: 'Drives rivets in: sunder for 2 turns.' },
      { id: 'drop-forge', name: 'Drop Forge', ap: 26, range: 1, shape: 'burst', radius: 1, dmg: 260, desc: 'The forge drops; everything beside the target is hit.' },
    ],
  },
  {
    id: 'ropemaker', name: 'Ropemaker', role: 'controller', title: 'Twist of the Tow',
    hp: 64, armor: 2, atk: 9, spd: 7, mv: 4, rng: 2, color: '#8c7b53',
    skills: [
      { id: 'reeve-knot', name: 'Reeve Knot', ap: 10, range: 2, shape: 'single', dmg: 70, status: 'slow', statusTurns: 1, desc: 'A knot in the towline: slowed.' },
      { id: 'whiplash', name: 'Whiplash', ap: 12, range: 2, shape: 'line', dmg: 100, desc: 'The rope cracks down a whole line.' },
      { id: 'lash-tie', name: 'Lash Tie', ap: 13, range: 1, shape: 'single', dmg: 60, status: 'stun', statusTurns: 1, desc: 'Ties the foe fast: stunned.' },
      { id: 'tow-haul', name: 'Tow Haul', ap: 15, range: 2, shape: 'single', dmg: 110, push: 2, desc: 'Hauls the foe two cells along the canal.' },
    ],
  },
  {
    id: 'glassblower', name: 'Glassblower', role: 'artillery', title: 'Breath and Sand',
    hp: 56, armor: 1, atk: 15, spd: 4, mv: 3, rng: 5, color: '#6fa8dc',
    skills: [
      { id: 'glass-shard', name: 'Glass Shard', ap: 9, range: 5, shape: 'single', dmg: 110, desc: 'A long shard of glass, thrown far.' },
      { id: 'sand-blast', name: 'Sand Blast', ap: 14, range: 4, shape: 'cross', radius: 1, dmg: 120, status: 'sunder', statusTurns: 1, desc: 'A cross of hot sand; every foe caught is sundered.' },
      { id: 'kiln-light', name: 'Kiln Light', ap: 12, range: 3, shape: 'single', dmg: 80, status: 'burn', statusTurns: 2, desc: 'Kiln heat: burns for 2 turns.' },
      { id: 'grand-fuse', name: 'Grand Fuse', ap: 28, range: 5, shape: 'burst', radius: 1, dmg: 280, desc: 'The great fuse; a heavy burst at long range.' },
    ],
  },
];

export const SKILLS = CLASSES.flatMap((c) => c.skills);

export const CLASS_BY_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
