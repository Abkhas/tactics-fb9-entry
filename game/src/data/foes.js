// The canal's other traffic: 28 foes in four tiers, and the 10 bosses that hold the gates.
// A foe's skills are built from the same fields as a class skill: dmg is a percent of ATK,
// telegraph true means the aim shows one turn before the blow lands (the boss telegraph).
// ap is what the clock charges the foe for the skill; hp/armor/spd/mv/rng as for classes.

const foeSkill = (id, name, ap, range, shape, dmg, extra = {}) => ({
  id, name, ap, range, shape, dmg, desc: extra.desc ?? '',
  ...extra,
});

export const FOES = [
  // ---- tier 1: the shallow cut ----
  { id: 'eel', name: 'Lamp Eel', tier: 1, hp: 34, armor: 0, atk: 7, spd: 6, mv: 3, rng: 1, color: '#6a8f8b',
    skills: [foeSkill('eel-bite', 'Eel Bite', 8, 1, 'single', 100, { desc: 'A quick bite.' })] },
  { id: 'gull', name: 'Towpath Gull', tier: 1, hp: 28, armor: 0, atk: 6, spd: 9, mv: 4, rng: 1, color: '#9aa7ad',
    skills: [foeSkill('gull-peck', 'Gull Peck', 7, 1, 'single', 100, { desc: 'A peck at the eyes.' })] },
  { id: 'rat', name: 'Lockside Rat', tier: 1, hp: 26, armor: 1, atk: 6, spd: 7, mv: 4, rng: 1, color: '#8a7a6a',
    skills: [foeSkill('rat-gnaw', 'Gnaw', 7, 1, 'single', 90, { status: 'sunder', statusTurns: 1, desc: 'Chews at a strap.' })] },
  { id: 'minnow', name: 'Canal Minnow Swarm', tier: 1, hp: 22, armor: 0, atk: 5, spd: 8, mv: 3, rng: 1, color: '#7fb3c9',
    skills: [foeSkill('minnow-nip', 'Nip', 6, 1, 'single', 80, { desc: 'A hundred tiny bites.' })] },
  { id: 'crab', name: 'Mason Crab', tier: 1, hp: 40, armor: 3, atk: 7, spd: 4, mv: 2, rng: 1, color: '#c07a5a',
    skills: [foeSkill('crab-claw', 'Claw', 9, 1, 'single', 110, { desc: 'A stone-cracking claw.' })] },
  { id: 'heron', name: 'Grey Heron', tier: 1, hp: 32, armor: 1, atk: 8, spd: 6, mv: 3, rng: 2, color: '#b9c2c7',
    skills: [foeSkill('heron-stab', 'Heron Stab', 9, 2, 'single', 100, { desc: 'A long beak from two cells away.' })] },
  { id: 'turtle', name: 'Lock Turtle', tier: 1, hp: 46, armor: 5, atk: 6, spd: 3, mv: 2, rng: 1, color: '#7a9a6a',
    skills: [foeSkill('shell-barge', 'Shell Barge', 9, 1, 'single', 90, { push: 1, desc: 'A slow shove of shell.' })] },
  { id: 'moth', name: 'Lamp Moth', tier: 1, hp: 24, armor: 0, atk: 5, spd: 10, mv: 4, rng: 1, color: '#d8c48a',
    skills: [foeSkill('moth-dust', 'Dust', 6, 1, 'single', 70, { status: 'daze', statusTurns: 1, desc: 'Wing dust in the eyes.' })] },

  // ---- tier 2: the towpath mix ----
  { id: 'pike', name: 'Canal Pike', tier: 2, hp: 52, armor: 1, atk: 11, spd: 7, mv: 4, rng: 1, color: '#5a7a8a',
    skills: [foeSkill('pike-lunge', 'Lunge', 10, 1, 'single', 110, { push: 1, desc: 'A fast strike from cover.' })] },
  { id: 'newt', name: 'Sluice Newt', tier: 2, hp: 48, armor: 2, atk: 10, spd: 7, mv: 3, rng: 2, color: '#7aa05a',
    skills: [foeSkill('newt-spit', 'Spit', 10, 2, 'single', 90, { status: 'slow', statusTurns: 1, desc: 'A sticky jet.' })] },
  { id: 'barge', name: 'Rogue Barge', tier: 2, hp: 72, armor: 4, atk: 12, spd: 3, mv: 2, rng: 1, color: '#8a6a4a',
    skills: [foeSkill('barge-ram', 'Ram', 12, 1, 'single', 120, { push: 1, desc: 'The whole hull shoves.' })] },
  { id: 'otter', name: 'Gang Otter', tier: 2, hp: 50, armor: 1, atk: 11, spd: 9, mv: 4, rng: 1, color: '#a07a5a',
    skills: [foeSkill('otter-tackle', 'Tackle', 9, 1, 'single', 100, { desc: 'A playful, brutal tackle.' })] },
  { id: 'toad', name: 'Bog Toad', tier: 2, hp: 58, armor: 2, atk: 9, spd: 4, mv: 2, rng: 2, color: '#8a9a4a',
    skills: [foeSkill('toad-tongue', 'Tongue', 10, 2, 'single', 80, { status: 'slow', statusTurns: 2, desc: 'A long sticky tongue.' })] },
  { id: 'wasp', name: 'Lock Wasp', tier: 2, hp: 40, armor: 0, atk: 12, spd: 10, mv: 4, rng: 1, color: '#d8b53a',
    skills: [foeSkill('wasp-sting', 'Sting', 8, 1, 'single', 100, { status: 'burn', statusTurns: 1, desc: 'A hot sting.' })] },
  { id: 'snapper', name: 'Moat Snapper', tier: 2, hp: 62, armor: 3, atk: 12, spd: 5, mv: 2, rng: 1, color: '#6a8a5a',
    skills: [foeSkill('snap-jaw', 'Snap Jaw', 11, 1, 'single', 120, { desc: 'A jaw like a bear trap.' })] },
  { id: 'drudge', name: 'Mud Drudge', tier: 2, hp: 66, armor: 3, atk: 9, spd: 4, mv: 2, rng: 1, color: '#7a6a5a',
    skills: [foeSkill('mud-slap', 'Mud Slap', 10, 1, 'single', 90, { status: 'daze', statusTurns: 1, desc: 'A faceful of canal mud.' })] },

  // ---- tier 3: the inner locks ----
  { id: 'keeper', name: 'Rust Keeper', tier: 3, hp: 76, armor: 4, atk: 14, spd: 6, mv: 3, rng: 1, color: '#9a6a3a',
    skills: [foeSkill('keeper-hook', 'Hook', 12, 1, 'single', 110, { status: 'sunder', statusTurns: 1, desc: 'A rusted hook through armor.' })] },
  { id: 'gearling', name: 'Gearling', tier: 3, hp: 60, armor: 5, atk: 13, spd: 8, mv: 3, rng: 1, color: '#8a8a9a',
    skills: [foeSkill('gear-grind', 'Grind', 10, 1, 'single', 100, { push: 1, desc: 'Cogs that chew.' })] },
  { id: 'sluicehound', name: 'Sluice Hound', tier: 3, hp: 68, armor: 2, atk: 15, spd: 9, mv: 4, rng: 1, color: '#8a5a5a',
    skills: [foeSkill('hound-bite', 'Bite', 10, 1, 'single', 120, { desc: 'A lean, fast bite.' })] },
  { id: 'coil', name: 'Canal Coil', tier: 3, hp: 72, armor: 3, atk: 12, spd: 7, mv: 3, rng: 2, color: '#5a8a7a',
    skills: [foeSkill('coil-lash', 'Lash', 11, 2, 'single', 100, { status: 'slow', statusTurns: 1, desc: 'A whipping coil.' })] },
  { id: 'lanternfish', name: 'Lantern Fish', tier: 3, hp: 64, armor: 1, atk: 16, spd: 6, mv: 3, rng: 3, color: '#3a7a8a',
    skills: [foeSkill('lure-flash', 'Lure Flash', 12, 3, 'single', 110, { status: 'mark', statusTurns: 1, desc: 'A false light marks you.' })] },
  { id: 'brasswight', name: 'Brass Wight', tier: 3, hp: 84, armor: 6, atk: 13, spd: 4, mv: 2, rng: 1, color: '#a08a4a',
    skills: [foeSkill('brass-fist', 'Brass Fist', 13, 1, 'single', 130, { desc: 'A fist of cast brass.' })] },
  { id: 'sump-thing', name: 'Sump Thing', tier: 3, hp: 90, armor: 2, atk: 11, spd: 5, mv: 3, rng: 2, color: '#6a7a6a',
    skills: [foeSkill('sump-grab', 'Grab', 12, 2, 'single', 90, { status: 'stun', statusTurns: 1, desc: 'Something cold grabs from below.' })] },

  // ---- tier 4: the deep clock ----
  { id: 'weight', name: 'Fallen Weight', tier: 4, hp: 110, armor: 8, atk: 18, spd: 3, mv: 2, rng: 1, color: '#6a6a7a',
    skills: [foeSkill('weight-crush', 'Crush', 14, 1, 'single', 140, { push: 1, desc: 'A plummeting brass weight.' })] },
  { id: 'escapement', name: 'Escapement', tier: 4, hp: 96, armor: 5, atk: 17, spd: 11, mv: 4, rng: 2, color: '#9a9aaa',
    skills: [foeSkill('escape-cut', 'Escape Cut', 12, 2, 'single', 120, { status: 'slow', statusTurns: 1, desc: 'The tick that catches you.' })] },
  { id: 'pendulum', name: 'Pendulum', tier: 4, hp: 104, armor: 6, atk: 16, spd: 6, mv: 3, rng: 2, color: '#8a7a9a',
    skills: [foeSkill('pendulum-swing', 'Swing', 13, 2, 'cross', 110, { desc: 'A sweep across a cross.' })] },
  { id: 'counterweight', name: 'Counterweight', tier: 4, hp: 120, armor: 9, atk: 15, spd: 4, mv: 2, rng: 1, color: '#7a7a5a',
    skills: [foeSkill('counter-drop', 'Counter Drop', 14, 1, 'single', 130, { desc: 'The other side of the clock falls.' })] },
  { id: 'mainspring', name: 'Mainspring', tier: 4, hp: 100, armor: 4, atk: 20, spd: 8, mv: 3, rng: 2, color: '#b08a5a',
    skills: [foeSkill('spring-uncoil', 'Uncoil', 15, 2, 'line', 120, { desc: 'The spring whips down a line.' })] },
];

// A boss is a foe with a name, a gate, a quarter and a second, telegraphed skill.
export const BOSSES = [
  { id: 'b-lampwright', name: 'The Lampwright', gate: 1, hp: 170, armor: 5, atk: 14, spd: 7, mv: 3, rng: 2, color: '#c98d2f',
    skills: [
      foeSkill('lamp-flare', 'Lamp Flare', 12, 2, 'single', 110, { desc: 'A flare of the great lamp.' }),
      foeSkill('burning-glass', 'Burning Glass', 16, 3, 'burst', 140, { radius: 1, telegraph: true, desc: 'The glass gathers the light; a burst lands where it aimed.' }),
    ] },
  { id: 'b-bellfounder', name: 'The Bell Founder', gate: 2, hp: 200, armor: 6, atk: 15, spd: 5, mv: 2, rng: 2, color: '#b07614',
    skills: [
      foeSkill('bell-clang', 'Clang', 12, 2, 'single', 100, { status: 'daze', statusTurns: 1, desc: 'A clang that dazes.' }),
      foeSkill('great-peal', 'Great Peal', 18, 2, 'burst', 130, { radius: 2, telegraph: true, desc: 'The bell swings wide; the ring is marked before it lands.' }),
    ] },
  { id: 'b-sluicewarden', name: 'The Sluice Warden', gate: 3, hp: 230, armor: 8, atk: 16, spd: 4, mv: 2, rng: 1, color: '#2f8f84',
    skills: [
      foeSkill('gate-slam', 'Gate Slam', 12, 1, 'single', 120, { push: 1, desc: 'The gate itself comes down.' }),
      foeSkill('flood-gate', 'Flood Gate', 18, 1, 'cross', 140, { radius: 1, telegraph: true, desc: 'Water builds behind the gate; a cross is marked.' }),
    ] },
  { id: 'b-tollqueen', name: 'The Toll Queen', gate: 4, hp: 220, armor: 4, atk: 17, spd: 8, mv: 3, rng: 3, color: '#8a6d3b',
    skills: [
      foeSkill('coin-toss', 'Coin Toss', 11, 3, 'single', 100, { status: 'mark', statusTurns: 1, desc: 'A coin that marks you.' }),
      foeSkill('audit', 'The Audit', 18, 3, 'line', 130, { telegraph: true, desc: 'The ledger opens; the line is marked before the ink falls.' }),
    ] },
  { id: 'b-glassmaw', name: 'The Glass Maw', gate: 5, hp: 260, armor: 6, atk: 18, spd: 6, mv: 3, rng: 3, color: '#6fa8dc',
    skills: [
      foeSkill('shard-volley', 'Shard Volley', 12, 3, 'single', 110, { status: 'sunder', statusTurns: 1, desc: 'A volley of shards.' }),
      foeSkill('kiln-bloom', 'Kiln Bloom', 20, 4, 'burst', 150, { radius: 1, telegraph: true, desc: 'The kiln blooms; the burst is marked.' }),
    ] },
  { id: 'b-drownedclerk', name: 'The Drowned Clerk', gate: 6, hp: 250, armor: 5, atk: 19, spd: 9, mv: 4, rng: 2, color: '#5a8a8a',
    skills: [
      foeSkill('ink-stain', 'Ink Stain', 11, 2, 'single', 100, { status: 'slow', statusTurns: 1, desc: 'A stain of old ink.' }),
      foeSkill('red-tape', 'Red Tape', 16, 2, 'line', 120, { status: 'stun', statusTurns: 1, telegraph: true, desc: 'The tape runs out; the line is marked.' }),
    ] },
  { id: 'b-mainspring', name: 'The Mainspring', gate: 7, hp: 300, armor: 7, atk: 20, spd: 7, mv: 3, rng: 2, color: '#b08a5a',
    skills: [
      foeSkill('coil-crush', 'Coil Crush', 13, 2, 'single', 120, { push: 1, desc: 'A coil that shoves.' }),
      foeSkill('unwind', 'Unwind', 20, 2, 'burst', 160, { radius: 2, telegraph: true, desc: 'The spring unwinds; the ring is marked.' }),
    ] },
  { id: 'b-escapement', name: 'The Escapement', gate: 8, hp: 280, armor: 6, atk: 21, spd: 11, mv: 4, rng: 2, color: '#9a9aaa',
    skills: [
      foeSkill('tick', 'Tick', 10, 2, 'single', 100, { desc: 'The tick.' }),
      foeSkill('tock', 'Tock', 18, 2, 'cross', 150, { radius: 1, telegraph: true, desc: 'The tock falls on a marked cross.' }),
    ] },
  { id: 'b-greatclock', name: 'The Great Clock', gate: 9, hp: 380, armor: 9, atk: 22, spd: 6, mv: 2, rng: 3, color: '#c9a227',
    skills: [
      foeSkill('hour-hand', 'Hour Hand', 12, 3, 'single', 110, { desc: 'The slow hand points at you.' }),
      foeSkill('chime-of-hours', 'Chime of Hours', 18, 3, 'burst', 140, { radius: 1, telegraph: true, desc: 'The hour chimes; the burst is marked.' }),
      foeSkill('the-ninth-hour', 'The Ninth Hour', 24, 4, 'line', 180, { telegraph: true, desc: 'The ninth hour falls down a marked line.' }),
    ] },
  { id: 'b-unwound', name: 'The Unwound', gate: 9, hp: 300, armor: 5, atk: 24, spd: 12, mv: 5, rng: 2, color: '#6a3a3a',
    skills: [
      foeSkill('snapped-cord', 'Snapped Cord', 10, 2, 'single', 110, { desc: 'A snapped cord.' }),
      foeSkill('zero-hour', 'Zero Hour', 20, 2, 'burst', 170, { radius: 1, telegraph: true, desc: 'Zero hour comes; the burst is marked.' }),
    ] },
];

export const ALL_FOES = [...FOES, ...BOSSES];
