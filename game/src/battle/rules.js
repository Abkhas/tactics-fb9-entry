// The rules of the canal, kept apart from the turn loop so the numbers can be read and
// checked on their own: statuses, the HIT / DMG / KILL arithmetic, skill pricing, the
// shapes of skills, movement cost and pushing. Nothing here touches the DOM.

import { TERRAIN_BY_GLYPH, TERRAIN_BY_ID } from '../data/terrains.js';
import { RELIC_RULES } from '../data/relics.js';
import { RUNE_BY_ID } from '../data/runes.js';
import { EDICT_RULES } from '../data/edicts.js';

// ---- statuses ----
// Each status has a name, a glyph for the board, a colour, and what it does, read where it
// applies: burn at the end of the bearer's turn, slow and daze in the numbers, stun skips a
// turn, mark raises damage taken, sunder cuts armor, guard cuts damage in, empower raises it out.

export const STATUSES = {
  burn: { name: 'Burn', glyph: 'b', color: '#e06a3a', text: 'Takes damage at the end of its turn.' },
  slow: { name: 'Slow', glyph: 's', color: '#5a8aa8', text: '-2 speed, -1 move.' },
  sunder: { name: 'Sunder', glyph: 'x', color: '#a05a3a', text: 'Armor cut.' },
  mark: { name: 'Mark', glyph: 'm', color: '#c9a227', text: 'Takes extra damage from attacks.' },
  daze: { name: 'Daze', glyph: 'z', color: '#8a6aa8', text: '-20 HIT on its attacks.' },
  stun: { name: 'Stun', glyph: '!', color: '#d43a3a', text: 'Skips its next turn.' },
  guard: { name: 'Guard', glyph: 'g', color: '#2f8f84', text: 'Takes 40% less damage.' },
  empower: { name: 'Empower', glyph: 'e', color: '#c98d2f', text: 'Deals 25% more damage.' },
};

// ---- the battle's modifiers: relics and runes of the company, edicts of the map ----
// Every source is looked up by id; one Mods object is built at the start of a battle and
// read by the rules below.

export function buildMods({ relics = [], runes = [], edicts = [] } = {}) {
  const mods = {
    relics: new Set(relics),
    runes: new Set(runes),
    edicts: new Set(edicts),
    move: 0, range: 0, armor: 0, atk: 0, maxHp: 0, speed: 0, maxAp: 0,
    startTokens: 0, killTokens: 0, burnBonus: 0, markBonus: 3, markTurns: 0,
    foeStatusTurns: 0, sunderAmount: 2, healBonus: 0, telegraphTaken: 1, bossDamage: 1,
    tier1Taken: 1, firstMiss: false, immuneSlow: false, immunePush: false,
    damageMul: 1, healMul: 1, armorMul: 1, apDelta: 0, waterCost: 2, fogCost: 1,
    structureCost: 0, adjacentSlow: false, roundHeal: 0, medalPoint: 0, critBonus: 0,
    pushBonus: 0, heightDamage: 0, thirdKillTokens: 0, lowHpAp: 0, fallAp: 0,
    healCleanses: false, firstTurnSpeed: 0, bogSafe: false, riseEvery: 0, riseDamage: 0,
    thinIce: false, echoPenalty: 0, firstSkillPenalty: 0, bridgeSingle: false,
    doubleRotate: false, alwaysRotate: false, slowestFirst: false, noBurn: false,
    bridgeToll: 2, bridgeFree: false,
    longRange: 1, telegraphMul: 1,
  };
  for (const id of relics) {
    const r = RELIC_RULES[id] ?? {};
    if (r.move) mods.move += r.move;
    if (r.range) mods.range += r.range;
    if (r.armor) mods.armor += r.armor;
    if (r.atk) mods.atk += r.atk;
    if (r.maxHp) mods.maxHp += r.maxHp;
    if (r.speed) mods.speed += r.speed;
    if (r.maxAp) mods.maxAp += r.maxAp;
    if (r.startTokens) mods.startTokens += r.startTokens;
    if (r.killTokens) mods.killTokens += r.killTokens;
    if (r.burnBonus) mods.burnBonus += r.burnBonus;
    if (r.markBonus) mods.markBonus = r.markBonus;
    if (r.markTurns) mods.markTurns += r.markTurns;
    if (r.foeStatusTurns) mods.foeStatusTurns += r.foeStatusTurns;
    if (r.sunderAmount) mods.sunderAmount = r.sunderAmount;
    if (r.healBonus) mods.healBonus += r.healBonus;
    if (r.telegraphTaken) mods.telegraphTaken = r.telegraphTaken;
    if (r.bossDamage) mods.bossDamage = r.bossDamage;
    if (r.tier1Taken) mods.tier1Taken = r.tier1Taken;
    if (r.firstMiss) mods.firstMiss = true;
    if (r.immuneSlow) mods.immuneSlow = true;
    if (r.immunePush) mods.immunePush = true;
    if (r.waterCost) mods.waterCost = r.waterCost;
    if (r.fogFree) mods.fogCost = 0;
    if (r.ignoreTerrainMove) mods.ignoreTerrainMove = true;
    if (r.adjacentSlow) mods.adjacentSlow = true;
    if (r.roundHeal) mods.roundHeal += r.roundHeal;
    if (r.medalPoint) mods.medalPoint += r.medalPoint;
    if (r.critBonus) mods.critBonus += r.critBonus;
    if (r.pushBonus) mods.pushBonus += r.pushBonus;
    if (r.heightDamage) mods.heightDamage += r.heightDamage;
    if (r.thirdKillTokens) mods.thirdKillTokens += r.thirdKillTokens;
    if (r.lowHpAp) mods.lowHpAp += r.lowHpAp;
    if (r.fallAp) mods.fallAp += r.fallAp;
    if (r.healCleanses) mods.healCleanses = true;
    if (r.firstTurnSpeed) mods.firstTurnSpeed = r.firstTurnSpeed;
    if (r.bogSafe) mods.bogSafe = true;
  }
  for (const id of runes) {
    const r = RUNE_BY_ID[id];
    if (!r) continue;
    if (r.kind === 'stat') {
      if (r.stat === 'atk') mods.atk += r.amount;
      else if (r.stat === 'armor') mods.armor += r.amount;
      else if (r.stat === 'hp') mods.maxHp += r.amount;
      else if (r.stat === 'mv') mods.move += r.amount;
      else if (r.stat === 'spd') mods.speed += r.amount;
      else if (r.stat === 'rng') mods.range += r.amount;
    } else if (r.kind === 'rule') {
      if (r.rule === 'bell') mods.startTokens += 2;
      if (r.rule === 'spring') mods.maxAp += 1;
      if (r.rule === 'gate') mods.bossTokens = 4;
      if (r.rule === 'tide') mods.riseEvery = 4;
      if (r.rule === 'ledger') mods.killTokens += 2;
      if (r.rule === 'watch') mods.telegraphTaken *= 0.75;
      if (r.rule === 'hour') mods.apDelta -= 1;
    }
  }
  for (const id of edicts) {
    const e = EDICT_RULES[id] ?? {};
    if (e.speed) mods.speed += e.speed;
    if (e.damage) mods.damageMul *= e.damage;
    if (e.heal) mods.healMul *= e.heal;
    if (e.armor) mods.armorMul *= e.armor;
    if (e.ap) mods.apDelta += e.ap;
    if (e.echoPenalty) mods.echoPenalty = e.echoPenalty;
    if (e.bog) mods.bogMul = e.bog;
    if (e.telegraph) mods.telegraphMul = e.telegraph;
    if (e.waterFree) mods.waterCost = 0;
    if (e.longRange) mods.longRange = e.longRange;
    if (e.bridgeSingle) mods.bridgeSingle = true;
    if (e.doubleRotate) mods.doubleRotate = true;
    if (e.alwaysRotate) mods.alwaysRotate = true;
    if (e.firstSkill) mods.firstSkillPenalty = e.firstSkill;
    if (e.startTokens) mods.startTokens += e.startTokens;
    if (e.killTokens) mods.killTokens += e.killTokens;
    if (e.structureCost) mods.structureCost = e.structureCost;
    if (e.slowestFirst) mods.slowestFirst = true;
    if (e.noBurn) mods.noBurn = true;
    if (e.riseEvery) { mods.riseEvery = e.riseEvery; mods.riseDamage = e.riseDamage; }
    if (e.thinIce) mods.thinIce = true;
    if (e.fogCost) mods.fogCost = e.fogCost;
  }
  mods.bossTokens = mods.bossTokens ?? 0;
  return mods;
}

// ---- units ----

export function armorOf(unit, mods) {
  let a = unit.armor;
  if (unit.statuses.sunder) a -= unit.sunderAmount ?? mods.sunderAmount;
  return Math.max(0, a);
}

export function speedOf(unit) {
  let s = unit.spd;
  if (unit.statuses.slow) s -= 2;
  return Math.max(1, s);
}

export function moveOf(unit, mods) {
  let m = unit.mv;
  if (unit.statuses.slow) m -= 1;
  return Math.max(1, m);
}

export function attackOf(unit, mods) {
  let a = unit.atk;
  if (unit.statuses.empower) a = Math.round(a * 1.25);
  return a;
}

// ---- hit chance ----
// HIT is a percentage: 82 at equal speed, +4 a point faster, -4 a point slower, -10 cover
// from the target's cell, -20 dazed, +8 marked target (a marked foe is easier to read).
// Kept between 40 and 97. The roll draws one number from the battle's seeded source.

export function hitChance(attacker, target, mods, opts = {}) {
  let hit = 81 + 4 * (speedOf(attacker) - speedOf(target));
  const cover = opts.cover ?? 0;
  hit -= cover * 10;
  if (attacker.statuses.daze) hit -= 20;
  if (target.statuses.mark) hit += 8;
  if (opts.bonus) hit += opts.bonus;
  return Math.max(40, Math.min(97, Math.round(hit)));
}

// ---- damage ----
// DMG = ATK of the bearer x the skill's percent, cut by armor (armor / 24), raised by a
// marked target (+3), by empower (+25%), by the map and relic factors. KILL when DMG >= HP.

export function damageParts(attacker, target, skill, mods, opts = {}) {
  const lines = [];
  const atk = attackOf(attacker, mods);
  const pct = skill.dmg;
  let base = Math.round(atk * (pct / 100));
  lines.push({ label: `${atk} ATK x ${pct}%`, value: base, tag: 'BASE' });
  let armor = armorOf(target, mods);
  if (opts.armorPierce) armor = Math.max(0, armor - opts.armorPierce);
  const armorCut = Math.round(base * (armor / 24));
  if (armorCut > 0) {
    base -= armorCut;
    lines.push({ label: `armor ${armor}`, value: -armorCut, tag: 'ARM' });
  }
  if (target.statuses.mark && attacker.side === 'ally') {
    lines.push({ label: 'marked target', value: mods.markBonus, tag: 'MARK' });
    base += mods.markBonus;
  }
  if (attacker.statuses.empower) {
    const bonus = Math.round(base * 0.25);
    base += bonus;
    lines.push({ label: 'empower', value: bonus, tag: 'EMP' });
  }
  if (opts.cover) {
    const cut = Math.round(base * opts.cover * 0.1);
    base -= cut;
    lines.push({ label: `cover ${opts.cover}`, value: -cut, tag: 'COVER' });
  }
  if (attacker.side === 'ally' && target.kind === 'boss') {
    const bonus = Math.round(base * (mods.bossDamage - 1));
    if (bonus) { base += bonus; lines.push({ label: 'boss hunter', value: bonus, tag: 'BOSS' }); }
  }
  if (attacker.side === 'foe' && target.unitTier === 1 && mods.tier1Taken !== 1) {
    base = Math.round(base * mods.tier1Taken);
  }
  if (target.statuses.guard) {
    const cut = Math.round(base * 0.4);
    base -= cut;
    lines.push({ label: 'guard', value: -cut, tag: 'GUARD' });
  }
  if (opts.telegraphed) {
    const taken = target.side === 'ally' ? mods.telegraphTaken * mods.telegraphMul : 1;
    const before = base;
    base = Math.round(base * taken);
    if (base !== before) lines.push({ label: 'telegraph', value: base - before, tag: 'WIND' });
  }
  if (mods.damageMul !== 1) {
    const before = base;
    base = Math.round(base * mods.damageMul);
    if (base !== before) lines.push({ label: 'edict', value: base - before, tag: 'EDICT' });
  }
  if (opts.longRange && mods.longRange !== 1) base = Math.round(base * mods.longRange);
  if (opts.height && mods.heightDamage) base = Math.round(base * (1 + mods.heightDamage));
  base = Math.max(1, base);
  return { total: base, lines };
}

// ---- the HIT / DMG / KILL breakdown the orders panel shows ----
// A preview computes the same numbers the resolution will, with the hit chance shown
// beside them and KILL yes/no from the target's HP.

export function previewOrder(attacker, target, skill, mods) {
  const cover = terrainCover(target);
  const hit = hitChance(attacker, target, mods, { cover });
  const dmg = damageParts(attacker, target, skill, mods, { cover, longRange: skill.range >= 3 });
  const lethal = dmg.total >= target.hp;
  return { hit, dmg: dmg.total, lines: dmg.lines, kill: lethal, hp: target.hp, armor: armorOf(target, mods), cover };
}

export function terrainCover(unit) {
  const t = unit.terrain;
  return t ? t.cover : 0;
}

// ---- pricing ----
// Every order has a price in AP: the skill's own AP, then the map's edicts (a quick market
// makes it cheaper, a heavy toll dearer), the Rune of the Unwound Hour, an echo of the same
// skill twice in a row and the first skill of a unit under a curfew. Never below 1.

export function priceParts(unit, skill, mods) {
  const parts = [{ label: 'order', value: skill.ap }];
  if (mods.apDelta) parts.push({ label: mods.apDelta > 0 ? 'edict toll' : 'market', value: mods.apDelta });
  if (mods.echoPenalty && unit.lastSkillId === skill.id) parts.push({ label: 'echo', value: mods.echoPenalty });
  if (mods.firstSkillPenalty && !unit.usedSkill) parts.push({ label: 'curfew', value: mods.firstSkillPenalty });
  let total = parts.reduce((s, p) => s + p.value, 0);
  total = Math.max(1, total);
  return { total, parts };
}

export function priceOf(unit, skill, mods) {
  return priceParts(unit, skill, mods).total;
}

// ---- shapes ----
// single: the one cell; line: cells from the user toward the target, out to the target;
// burst: every cell within radius of the target; cross: target plus orthogonal cells out to
// radius; self: the user; aura: the user plus every ally within radius.

export function shapeCells(skill, user, tx, ty, battle) {
  const cells = [];
  const inGrid = (x, y) => x >= 0 && y >= 0 && x < battle.w && y < battle.h;
  const add = (x, y) => { if (inGrid(x, y)) cells.push([x, y]); };
  if (skill.shape === 'self') { add(user.x, user.y); return cells; }
  if (skill.shape === 'aura') {
    add(user.x, user.y);
    for (let y = user.y - (skill.radius ?? 1); y <= user.y + (skill.radius ?? 1); y++) {
      for (let x = user.x - (skill.radius ?? 1); x <= user.x + (skill.radius ?? 1); x++) {
        if (Math.abs(x - user.x) + Math.abs(y - user.y) <= (skill.radius ?? 1)) add(x, y);
      }
    }
    return cells;
  }
  add(tx, ty);
  if (skill.shape === 'burst') {
    const r = skill.radius ?? 1;
    for (let y = ty - r; y <= ty + r; y++) for (let x = tx - r; x <= tx + r; x++) {
      if (Math.abs(x - tx) + Math.abs(y - ty) <= r) add(x, y);
    }
  } else if (skill.shape === 'cross') {
    const r = skill.radius ?? 1;
    for (let d = 1; d <= r; d++) { add(tx + d, ty); add(tx - d, ty); add(tx, ty + d); add(tx, ty - d); }
  } else if (skill.shape === 'line') {
    const dx = Math.sign(tx - user.x), dy = Math.sign(ty - user.y);
    let x = user.x, y = user.y;
    for (let i = 0; i < 12; i++) {
      x += dx; y += dy;
      if (!inGrid(x, y)) break;
      cells.push([x, y]);
      if (x === tx && y === ty) break;
    }
  }
  return [...new Set(cells.map((c) => c.join(',')))].map((s) => s.split(',').map(Number));
}

export function inRange(skill, user, tx, ty) {
  const d = Math.abs(tx - user.x) + Math.abs(ty - user.y);
  if (skill.shape === 'self' || skill.shape === 'aura') return true;
  if (skill.shape === 'line') return d >= 1 && (tx === user.x || ty === user.y);
  return d >= 1 && d <= skill.range;
}

// ---- movement ----
// Breadth-first over the grid, paying each cell's terrain cost (water 2, bog 2, reeds and
// ice 1, and the map's edicts), never entering a wall or a cell another unit stands in.
// Returns a map of "x,y" -> cost for every reachable cell.

export function moveCells(battle, unit, budget) {
  const costs = new Map();
  const key = (x, y) => `${x},${y}`;
  const occupied = new Set(battle.units.filter((u) => !u.fallen && u.uid !== unit.uid).map((u) => key(u.x, u.y)));
  const queue = [[unit.x, unit.y, 0]];
  const seen = new Map([[key(unit.x, unit.y), 0]]);
  while (queue.length > 0) {
    const [x, y, cost] = queue.shift();
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= battle.w || ny >= battle.h) continue;
      const t = battle.terrainAt(nx, ny);
      if (t.block) continue;
      if (occupied.has(key(nx, ny))) continue;
      let step = t.move;
      if (t.id === 'water') step = battle.mods.waterCost;
      if (t.id === 'fog') step = battle.mods.fogCost;
      if (battle.mods.ignoreTerrainMove && t.id !== 'fog') step = Math.min(step, 1);
      const next = cost + step + 1;
      if (next > budget) continue;
      const k = key(nx, ny);
      if (seen.has(k) && seen.get(k) <= next) continue;
      seen.set(k, next);
      costs.set(k, next);
      queue.push([nx, ny, next]);
    }
  }
  return costs;
}

// ---- pushing ----
// A push moves the target n cells away from the pusher (or along the bridge), stopping at a
// wall or a unit; a target pushed into water or a sump takes extra damage.

export function pushTarget(battle, target, fromX, fromY, n) {
  let dx = Math.sign(target.x - fromX), dy = Math.sign(target.y - fromY);
  if (dx === 0 && dy === 0) dx = 1;
  const moved = [];
  let extra = 0;
  for (let i = 0; i < n; i++) {
    const nx = target.x + dx, ny = target.y + dy;
    if (nx < 0 || ny < 0 || nx >= battle.w || ny >= battle.h) break;
    const t = battle.terrainAt(nx, ny);
    if (t.block) break;
    if (battle.unitAt(nx, ny)) break;
    target.x = nx; target.y = ny;
    moved.push([nx, ny]);
    target.terrain = t;
    if (t.id === 'water') extra += 5;
    if (t.id === 'sump') extra += 8;
  }
  return { moved, extra };
}

export function terrainOf(battle, x, y) {
  const g = battle.grid[y]?.[x];
  return TERRAIN_BY_GLYPH[g] ?? TERRAIN_BY_ID.stone;
}
