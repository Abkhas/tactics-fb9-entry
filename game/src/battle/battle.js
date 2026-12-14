// One battle on one map: the company against the canal's traffic. This module builds the
// units, keeps the bridges turning, resolves orders with the HIT / DMG / KILL numbers, runs
// the foes' turns, holds the boss telegraph, and keeps the ledger the victory screen shows.
// It never touches the DOM: the HUD reads it, and a headless run can play it.

import { makeRng } from '../core/rng.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { FOES, BOSSES } from '../data/foes.js';
import { TERRAIN_BY_GLYPH, TERRAIN_BY_ID } from '../data/terrains.js';
import { EDICT_BY_ID } from '../data/edicts.js';
import { RUNE_BY_ID } from '../data/runes.js';
import {
  buildMods, hitChance, damageParts, previewOrder, priceOf, priceParts,
  shapeCells, inRange, moveCells, pushTarget, speedOf, moveOf, armorOf,
} from './rules.js';
import { Clock, startTurn, endTurn, applyStatus, moveUnit, apGrant } from './turn.js';
import { chooseFoeAction } from './ai.js';

const FOE_BY_ID = Object.fromEntries([...FOES, ...BOSSES].map((f) => [f.id, f]));
const BASE_TOKENS = 10;
const ROUND_LIMIT = 40;

let uidCounter = 1;

// A foe a few levels above its base: HP grows 12% a level, ATK 7%, armor every third level,
// speed every fourth. The company's own growth is the rank below, so the two curves meet.
function scaleFoe(def, level) {
  const lv = Math.max(1, level);
  const hp = Math.round(def.hp * (1 + 0.12 * (lv - 1)));
  const atk = Math.round(def.atk * (1 + 0.07 * (lv - 1)));
  return { hp, atk, armor: def.armor + Math.floor(lv / 3), spd: def.spd + Math.floor((lv - 1) / 4), mv: def.mv, rng: def.rng };
}

// The company's rank: each gate cleared raises every carrier's HP, ATK, armor and speed a
// little, so the base classes stay the same characters while the canal deepens.
export function rankBonus(rank = 0) {
  return { maxHp: rank * 8, atk: rank * 2, armor: Math.floor(rank / 2), spd: Math.floor(rank / 4) };
}

export function createBattle({ map, company, relics = [], runes = [], seed = 1, rank = 0, onEvent = () => {} }) {
  const mods = buildMods({ relics, runes, edicts: map.edicts });
  const rankB = rankBonus(rank);
  const rng = makeRng(seed);
  const grid = map.grid.map((r) => r.slice());
  const w = grid[0].length;
  const h = grid.length;
  const units = [];
  const log = [];
  const ledger = [];
  const bridges = (map.lanes ?? []).map((lane, i) => ({ id: i, cells: lane.cells.map(([x, y]) => ({ x, y })), state: lane.state ?? 0, axis: lane.state ?? 0, turns: 0 }));
  const events = [];

  const battle = {
    map, mods, rng, w, h, grid, units, log, ledger, bridges, company,
    round: 1,
    tokens: BASE_TOKENS + mods.startTokens + (map.boss ? mods.bossTokens : 0),
    tokensIn: 0,
    phase: 'setup',
    current: null,
    kills: 0,
    ordersUsed: 0,
    apSpent: 0,
    tokensSpent: 0,
    maxHit: 0,
    maxStatuses: 0,
    pushedWater: false,
    shoves: 0,
    bridgeTurns: 0,
    bridgeFalls: 0,
    tollPaid: 0,
    tollMissed: 0,
    bigKill: false,
    telegraphDodged: false,
    medals: [],
    events,
    turnCount: 0,
    terrainAt(x, y) {
      const g = grid[y]?.[x];
      return TERRAIN_BY_GLYPH[g] ?? TERRAIN_BY_ID.stone;
    },
    unitAt(x, y) {
      return units.find((u) => !u.fallen && u.x === x && u.y === y) ?? null;
    },
    allies() { return units.filter((u) => u.side === 'ally' && !u.fallen); },
    foes() { return units.filter((u) => u.side === 'foe' && !u.fallen); },
    say(text, tone = 'info') {
      log.push({ text, tone, round: battle.round });
      onEvent({ type: 'log', text, tone });
    },
    emit(type, payload = {}) { onEvent({ type, ...payload }); },
    hurt(unit, amount, tag) {
      if (unit.fallen) return 0;
      const dmg = Math.max(0, Math.round(amount));
      unit.hp = Math.max(0, unit.hp - dmg);
      if (unit.hp === 0) {
        unit.fallen = true;
        if (unit.side === 'foe') {
          battle.kills += 1;
          const gain = 1 + mods.killTokens;
          battle.tokens += gain;
          ledger.push({ kind: 'kill', label: `Kill: ${unit.name}`, tokens: gain });
          if (mods.thirdKillTokens && battle.kills % 3 === 0) {
            battle.tokens += mods.thirdKillTokens;
            ledger.push({ kind: 'kill', label: `Counter Ledger (third kill)`, tokens: mods.thirdKillTokens });
          }
          battle.say(`${unit.name} falls. +${gain} clock tokens.`, 'good');
        } else {
          battle.say(`${unit.name} falls.`, 'bad');
          if (mods.fallAp) for (const a of battle.allies()) a.ap += mods.fallAp;
        }
        battle.checkEnd();
      }
      return dmg;
    },
    checkEnd() {
      if (battle.foes().length === 0 && battle.phase !== 'won') {
        battle.phase = 'won';
        battle.emit('won');
      } else if (battle.allies().length === 0 && battle.phase !== 'lost') {
        battle.phase = 'lost';
        battle.emit('lost');
      }
    },
  };

  // ---- the company ----
  let spot = 0;
  for (const clsId of company) {
    const cls = CLASS_BY_ID[clsId];
    if (!cls) throw new Error(`unknown class id: ${clsId}`);
    const [sx, sy] = map.start[Math.min(spot, map.start.length - 1)];
    spot += 1;
    const unit = {
      uid: uidCounter++, side: 'ally', kind: 'class', defId: cls.id, name: cls.name, title: cls.title,
      color: cls.color, x: sx, y: sy, terrain: battle.terrainAt(sx, sy),
      maxHp: cls.hp + mods.maxHp + rankB.maxHp, hp: cls.hp + mods.maxHp + rankB.maxHp,
      armor: cls.armor + mods.armor + rankB.armor, atk: cls.atk + mods.atk + rankB.atk,
      spd: cls.spd + mods.speed + rankB.spd, mv: cls.mv + mods.move, rng: cls.rng + mods.range,
      rank,
      ap: 0, apMax: 0, moved: 0, usedSkill: false, lastSkillId: null, statuses: {}, fallen: false,
      skills: cls.skills.map((s) => ({ ...s })),
      unitTier: 0,
    };
    if (runes.length > 0) {
      const rune = RUNE_BY_ID[runes[(spot - 1) % runes.length]];
      if (rune) {
        unit.rune = rune.id;
        if (rune.kind === 'keyword') unit.runeKeyword = rune.keyword;
      }
    }
    units.push(unit);
  }

  // ---- the canal's traffic ----
  for (const f of map.foes ?? []) {
    const def = FOE_BY_ID[f.id];
    const s = scaleFoe(def, f.level ?? 1);
    units.push({
      uid: uidCounter++, side: 'foe', kind: 'foe', defId: def.id, name: def.name, title: `tier ${def.tier ?? '-'}`,
      color: def.color, x: f.x, y: f.y, terrain: battle.terrainAt(f.x, f.y),
      maxHp: s.hp, hp: s.hp, armor: s.armor, atk: s.atk, spd: s.spd + (mods.edictSpeed ?? 0), mv: s.mv, rng: s.rng,
      ap: 0, apMax: 0, moved: 0, usedSkill: false, lastSkillId: null, statuses: {}, fallen: false,
      skills: def.skills.map((sk) => ({ ...sk })), unitTier: def.tier ?? 4, level: f.level ?? 1,
    });
  }
  if (map.boss) {
    const def = FOE_BY_ID[map.boss];
    const s = scaleFoe(def, 1);
    const boss = {
      uid: uidCounter++, side: 'foe', kind: 'boss', defId: def.id, name: def.name, title: `gate ${def.gate}`,
      color: def.color, x: 11, y: 4, terrain: battle.terrainAt(11, 4),
      maxHp: Math.round(s.hp * 1.1), hp: Math.round(s.hp * 1.1), armor: s.armor + 1, atk: s.atk, spd: s.spd, mv: s.mv, rng: s.rng,
      ap: 0, apMax: 0, moved: 0, usedSkill: false, lastSkillId: null, statuses: {}, fallen: false,
      skills: def.skills.map((sk) => ({ ...sk })), unitTier: 4, telegraph: null,
    };
    // Stand the boss on the first free cell near the middle of the right half.
    outer: for (let x = w - 2; x >= 4; x--) for (let y = 1; y < h - 1; y++) {
      if (!battle.terrainAt(x, y).block && !battle.unitAt(x, y)) { boss.x = x; boss.y = y; boss.terrain = battle.terrainAt(x, y); break outer; }
    }
    units.push(boss);
  }

  // ---- bridges ----
  // Every bridge turns a quarter (90 degrees) at the start of each round. A unit standing on
  // a bridge that turns is shoved one cell along the bridge's new axis, and a shove into the
  // canal drops it in the water. Holding a bridge costs the toll in clock tokens: when the
  // company has no tokens, the crossing turns under it too.
  const BRIDGE_TOLL = 2;
  battle.bridgeCells = () => {
    const set = new Set();
    for (const b of bridges) for (const c of b.cells) set.add(`${c.x},${c.y}`);
    return set;
  };
  battle.laneAt = (x, y) => bridges.find((b) => b.cells.some((c) => c.x === x && c.y === y)) ?? null;

  // Can the company pay to hold this bridge this round?
  battle.canHoldBridge = (b) => {
    const toll = mods.bridgeFree ? 0 : mods.bridgeToll ?? BRIDGE_TOLL;
    return toll === 0 || battle.tokens >= toll;
  };

  battle.rotateBridges = () => {
    const rotated = [];
    const shoved = [];
    for (const b of bridges) {
      if (mods.bridgeSingle && rotated.length > 0) break;
      const toll = mods.bridgeFree ? 0 : mods.bridgeToll ?? BRIDGE_TOLL;
      if (battle.canHoldBridge(b) && toll > 0) {
        battle.tokens -= toll;
        battle.tollPaid += toll;
      } else if (!battle.canHoldBridge(b)) {
        battle.tollMissed += 1;
        battle.say(`No tokens for the ${b.id + 1}. bridge: the crossing turns under the company.`, 'bad');
      }
      // A quarter turn: the axis swaps, so the bridge is 90 degrees from where it was.
      b.state = b.state === 0 ? 1 : 0;
      b.turns += 1;
      rotated.push(b);
      const dx = b.state === 0 ? 1 : 0;
      const dy = b.state === 0 ? 0 : 1;
      for (const u of battle.units.filter((u) => !u.fallen && b.cells.some((c) => c.x === u.x && c.y === u.y))) {
        if (mods.immunePush) continue;
        let moved = false;
        for (const [px, py] of [[dx, dy], [-dx, -dy], [dy, dx], [-dy, -dx]]) {
          const nx = u.x + px, ny = u.y + py;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const t = battle.terrainAt(nx, ny);
          if (t.block || battle.unitAt(nx, ny)) continue;
          u.x = nx; u.y = ny; u.terrain = t;
          battle.shoves += 1;
          shoved.push(u);
          battle.say(`A bridge turns under ${u.name} and shoves it to ${nx + 1},${ny + 1}.`, 'info');
          if (t.id === 'water') {
            battle.pushedWater = true;
            battle.hurt(u, 6 + battle.round, 'water');
            if (u.fallen && u.side === 'ally') battle.bridgeFalls += 1;
            battle.say(`${u.name} is shoved into the canal.`, 'bad');
          }
          moved = true;
          break;
        }
        if (!moved) battle.say(`A bridge turns under ${u.name}, but there is no room to shove it.`, 'info');
      }
    }
    if (rotated.length > 0) battle.emit('bridges', { count: rotated.length });
    return rotated;
  };

  // ---- the clock ----
  battle.clock = new Clock(units, mods);

  battle.beginTurn = () => {
    const unit = battle.clock.next();
    if (!unit) return null;
    battle.current = unit;
    battle.turnCount += 1;
    const { skip } = startTurn(battle, unit);
    battle.emit('turn', { unit });
    if (unit.pendingTelegraph) resolveTelegraph(battle, unit);
    if (skip) {
      endTurn(battle, unit);
      battle.emit('turnEnd', { unit });
      return battle.beginTurn();
    }
    battle.phase = unit.side === 'ally' ? 'player' : 'foe';
    return unit;
  };

  battle.endTurn = () => {
    const unit = battle.current;
    if (!unit) return;
    endTurn(battle, unit);
    if (unit.side === 'ally') {
      // An ally's leftover AP stays for its next turn, up to the cap.
      unit.ap = Math.min(unit.apMax, unit.ap);
    }
    battle.emit('turnEnd', { unit });
    battle.current = null;
    // A round ends once every unit that was standing when it began has acted.
    battle.turnsThisRound += 1;
    if (battle.turnsThisRound >= battle.roundUnits) battle.endRound();
  };

  battle.roundUnits = units.length;
  battle.turnsThisRound = 0;

  battle.endRound = () => {
    battle.round += 1;
    battle.turnsThisRound = 0;
    battle.roundUnits = units.filter((u) => !u.fallen).length;
    if (battle.round > ROUND_LIMIT) {
      battle.say('The clock runs out: the canal closes for the night.', 'bad');
      battle.phase = 'lost';
      battle.emit('lost');
      return;
    }
    if (mods.roundHeal) for (const a of battle.allies()) a.hp = Math.min(a.maxHp, a.hp + mods.roundHeal);
    if (mods.riseEvery && battle.round % mods.riseEvery === 0) {
      battle.say(`The water rises (round ${battle.round}).`, 'bad');
      for (const u of units.filter((u) => !u.fallen)) battle.hurt(u, mods.riseDamage, 'water');
    }
    if (mods.tideRune && battle.round % 4 === 0) {
      for (const f of battle.foes()) battle.hurt(f, 6, 'tide');
    }
    battle.rotateBridges();
    if (mods.doubleRotate) battle.rotateBridges();
    battle.say(`Round ${battle.round}: the bridges turn a quarter.`, 'info');
    if (mods.adjacentSlow) {
      for (const f of battle.foes()) {
        if (battle.allies().some((a) => Math.abs(a.x - f.x) + Math.abs(a.y - f.y) === 1)) applyStatus(battle, f, 'slow', 1, 'foe');
      }
    }
    battle.emit('round', { round: battle.round });
  };

  // ---- orders ----
  battle.legalMoves = (unit) => moveCells(battle, unit, unit.mv - unit.moved);

  battle.canUse = (unit, skill) => {
    if (!unit || unit.usedSkill) return { ok: false, reason: 'already acted' };
    const price = priceOf(unit, skill, mods);
    if (unit.ap + battle.tokens < price) return { ok: false, reason: `needs ${price} AP (you hold ${unit.ap} AP + ${battle.tokens} clock tokens)` };
    return { ok: true, price };
  };

  battle.pay = (unit, skill, price) => {
    let fromAp = Math.min(unit.ap, price);
    unit.ap -= fromAp;
    let fromTokens = price - fromAp;
    if (fromTokens > 0) {
      battle.tokens -= fromTokens;
      battle.tokensSpent += fromTokens;
      battle.say(`${unit.name} winds ${fromTokens} from the clock tokens.`);
    }
    battle.apSpent += price;
    ledger.push({ kind: 'order', label: `${unit.name}: ${skill.name}`, ap: price, tokens: fromTokens });
  };

  battle.useSkill = (unit, skillIndex, tx, ty) => {
    const skill = unit.skills[skillIndex];
    if (!skill) return null;
    const usable = battle.canUse(unit, skill);
    if (!usable.ok) return { refused: usable.reason };
    if (!inRange(skill, unit, tx, ty)) return { refused: 'out of range' };
    const price = usable.price;
    battle.pay(unit, skill, price);
    unit.usedSkill = true;
    unit.turnSkillId = skill.id;
    battle.ordersUsed += 1;

    // A boss's telegraphed skill marks the canal now and falls on its next turn.
    if (unit.side === 'foe' && skill.telegraph && unit.kind === 'boss') {
      const cells = shapeCells(skill, unit, tx, ty, battle);
      unit.telegraph = { skill: { ...skill }, cells, round: battle.round + 1 };
      battle.say(`${unit.name} winds up ${skill.name}: ${cells.length} cells marked.`, 'warn');
      battle.emit('telegraph', { unit, cells });
      return { telegraph: true, cells, price };
    }

    const cells = shapeCells(skill, unit, tx, ty, battle);
    const results = [];
    for (const [cx, cy] of cells) {
      const target = battle.unitAt(cx, cy);
      if (!target) continue;
      if (skill.own) {
        if (target.side === unit.side) results.push(applyOwn(battle, unit, target, skill));
        continue;
      }
      if (target.side === unit.side) continue;
      results.push(resolveHit(battle, unit, target, skill));
    }
    if (results.some((r) => r.kill) && price >= 20) battle.bigKill = true;
    for (const r of results) if (r.dmg > battle.maxHit) battle.maxHit = r.dmg;
    if (skill.push) {
      for (const r of results) {
        if (r.target && !r.target.fallen && r.hit) {
          const n = skill.push + mods.pushBonus;
          const pushed = pushTarget(battle, r.target, unit.x, unit.y, n);
          if (pushed.moved.length > 0) battle.say(`${r.target.name} is shoved ${pushed.moved.length}.`, 'info');
          if (pushed.extra > 0) { battle.hurt(r.target, pushed.extra, 'push'); battle.pushedWater = true; }
        }
      }
    }
    battle.checkEnd();
    battle.emit('action', { unit, skill, cells, results });
    return { cells, results, price };
  };

  battle.moveTo = (unit, x, y) => {
    const cells = battle.legalMoves(unit);
    const cost = cells.get(`${x},${y}`);
    if (cost === undefined) return { refused: 'not reachable' };
    moveUnit(battle, unit, x, y, cost);
    battle.emit('move', { unit, x, y });
    return { ok: true, cost };
  };

  // A foe's turn is at most one move and one order: it walks if nothing is in range, then
  // strikes once. Foes pay AP for their skills exactly as the company does.
  battle.runFoeTurn = (unit) => {
    if (!unit || unit.fallen) return [];
    const actions = [];
    let choice = chooseFoeAction(battle, unit);
    if (choice.kind === 'move') {
      battle.moveTo(unit, choice.x, choice.y);
      actions.push({ choice });
      unit.ap = Math.max(0, unit.ap - 4);
      choice = chooseFoeAction(battle, unit);
    }
    if (choice.kind === 'skill') {
      const r = battle.useSkill(unit, choice.skillIndex, choice.tx, choice.ty);
      actions.push({ choice, r });
    }
    return actions;
  };

  battle.finish = () => ({ won: battle.phase === 'won', lost: battle.phase === 'lost' });
  battle.turnsLeft = () => ROUND_LIMIT - battle.round;

  let started = false;
  battle.begin = () => {
    battle.phase = 'player';
    if (!started) { started = true; battle.say(`The company enters ${map.name}.`, 'info'); battle.emit('start'); }
    return battle.beginTurn();
  };

  return battle;
}

// ---- the numbers of one hit ----
// HIT rolls against the chance; a miss says why; a hit resolves DMG then KILL, then applies
// the skill's status (and a rune's keyword).

function resolveHit(battle, attacker, target, skill) {
  const mods = battle.mods;
  const cover = target.terrain?.cover ?? 0;
  let hit = hitChance(attacker, target, mods, { cover });
  if (mods.firstMiss && target.side === 'ally' && !target.mirrorUsed) {
    target.mirrorUsed = true;
    battle.say(`${target.name} turns the first blow aside (Tin Mirror).`, 'good');
    return { target, hit: false, dmg: 0, kill: false, miss: 'mirror' };
  }
  const roll = battle.rng.int(100) + 1;
  const landed = roll <= hit;
  if (!landed) {
    battle.say(`${attacker.name} → ${target.name}: HIT ${hit}% (roll ${roll}) MISS`, 'miss');
    return { target, hit: false, dmg: 0, kill: false, miss: 'roll', roll, chance: hit };
  }
  const parts = damageParts(attacker, target, skill, mods, { cover, longRange: skill.range >= 3 });
  const dmg = battle.hurt(target, parts.total, 'skill');
  const kill = target.fallen;
  battle.say(`${attacker.name} → ${target.name}: HIT ${hit}% → DMG ${dmg} → ${kill ? 'KILL' : `no (${target.hp + dmg}→${target.hp})`}`, kill ? 'good' : 'info');
  if (!target.fallen || kill) {
    if (skill.status) {
      applyStatus(battle, target, skill.status, skill.statusTurns ?? 1, attacker.side);
      if (target.side === 'foe') {
        target.statusSeen = target.statusSeen ?? new Set();
        target.statusSeen.add(skill.status);
        battle.maxStatuses = Math.max(battle.maxStatuses, target.statusSeen.size);
      }
    }
    if (attacker.runeKeyword && attacker.side === 'ally' && skill.dmg > 0 && !target.fallen) {
      applyStatus(battle, target, attacker.runeKeyword, 1, 'ally');
    }
  }
  return { target, hit: true, dmg, kill, roll, chance: hit, parts };
}

function applyOwn(battle, user, target, skill) {
  const mods = battle.mods;
  const out = { target, own: skill.own, heal: 0 };
  if (skill.own === 'heal') {
    const amount = Math.round((8 + user.atk * 1.6) * mods.healMul) + mods.healBonus;
    const before = target.hp;
    target.hp = Math.min(target.maxHp, target.hp + amount);
    out.heal = target.hp - before;
    if (mods.healCleanses) for (const k of Object.keys(target.statuses)) if (['burn', 'slow', 'sunder', 'mark', 'daze'].includes(k)) delete target.statuses[k];
    battle.say(`${user.name}: ${skill.name} heals ${target.name} ${out.heal}.`, 'good');
  } else if (skill.own === 'cleanse') {
    for (const k of Object.keys(target.statuses)) if (['burn', 'slow', 'sunder', 'mark', 'daze', 'stun'].includes(k)) delete target.statuses[k];
    battle.say(`${user.name}: ${skill.name} cleanses ${target.name}.`, 'good');
  } else if (skill.own === 'guard') {
    applyStatus(battle, target, 'guard', skill.ownTurns ?? 2, 'ally');
    battle.say(`${user.name}: ${skill.name} guards ${target.name}.`, 'good');
  } else if (skill.own === 'empower') {
    applyStatus(battle, target, 'empower', skill.ownTurns ?? 2, 'ally');
    battle.say(`${user.name}: ${skill.name} empowers ${target.name}.`, 'good');
  }
  return out;
}

function resolveTelegraph(battle, unit) {
  const tg = unit.telegraph;
  if (!tg) return;
  battle.say(`${unit.name}'s ${tg.skill.name} falls!`, 'warn');
  let struck = 0;
  for (const [x, y] of tg.cells) {
    const target = battle.unitAt(x, y);
    if (!target || target.side === unit.side) continue;
    struck += 1;
    const skill = { ...tg.skill, dmg: tg.skill.dmg };
    const parts = damageParts(unit, target, skill, battle.mods, { telegraphed: true });
    battle.hurt(target, parts.total, 'telegraph');
    battle.say(`${unit.name} → ${target.name}: TELEGRAPH DMG ${parts.total}`, 'bad');
  }
  if (struck === 0) battle.telegraphDodged = true;
  unit.telegraph = null;
  unit.pendingTelegraph = null;
  battle.emit('telegraphHit', { unit, cells: tg.cells });
}

export { FOE_BY_ID, BASE_TOKENS, ROUND_LIMIT };
