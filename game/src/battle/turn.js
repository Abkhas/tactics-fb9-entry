// The turn clock. Every unit has an AP pool it spends on orders (a skill's price, or a move
// step), and a speed that decides how often it acts. The clock is an accumulator: each tick
// every unit gains its speed, and a unit whose meter passes 100 acts, then its meter drops by
// 100. So faster units act more often, and the turn order is the order of the meters. This
// module owns the round's bookkeeping: rotating the bridges, ticking statuses, and the
// start and end of a unit's turn.

import { speedOf, moveOf } from './rules.js';

export class Clock {
  constructor(units, mods) {
    this.units = units;
    this.mods = mods;
    this.meter = new Map(units.map((u) => [u.uid, 0]));
    this.round = 1;
    this.ticks = 0;
  }

  // The next unit to act: tick until someone's meter passes 100.
  next() {
    const alive = this.units.filter((u) => !u.fallen);
    if (alive.length === 0) return null;
    for (let guard = 0; guard < 10000; guard++) {
      const ready = alive.filter((u) => (this.meter.get(u.uid) ?? 0) >= 100);
      if (ready.length > 0) {
        ready.sort((a, b) => (this.meter.get(b.uid) - this.meter.get(a.uid)) || (speedOf(b) - speedOf(a)) || (a.uid < b.uid ? -1 : 1));
        const u = ready[0];
        this.meter.set(u.uid, this.meter.get(u.uid) - 100);
        return u;
      }
      this.ticks += 1;
      for (const u of alive) this.meter.set(u.uid, (this.meter.get(u.uid) ?? 0) + speedOf(u));
    }
    return null;
  }

  // The projected order of the next few actors, for the HUD's turn strip.
  peek(n = 8) {
    const meters = new Map(this.meter);
    const alive = this.units.filter((u) => !u.fallen);
    const out = [];
    for (let guard = 0; guard < 4000 && out.length < n; guard++) {
      const ready = alive.filter((u) => (meters.get(u.uid) ?? 0) >= 100);
      if (ready.length > 0) {
        ready.sort((a, b) => (meters.get(b.uid) - meters.get(a.uid)) || (speedOf(b) - speedOf(a)) || (a.uid < b.uid ? -1 : 1));
        const u = ready[0];
        meters.set(u.uid, meters.get(u.uid) - 100);
        out.push(u);
      } else {
        for (const u of alive) meters.set(u.uid, (meters.get(u.uid) ?? 0) + speedOf(u));
      }
    }
    return out;
  }
}

// AP a unit gets at the start of its turn: a base of 12 plus a share of its speed, capped by
// the map's max-AP modifiers. Leftover AP carries over up to a cap, so a cheap skill once in
// a while can be saved for a dear one.
export function apGrant(unit, mods) {
  const base = 12 + Math.floor(speedOf(unit) / 2);
  const max = 40 + mods.maxAp * 6;
  return { base, max };
}

export function startTurn(battle, unit) {
  const { base, max } = apGrant(unit, battle.mods);
  unit.ap = Math.min(max, unit.ap + base);
  unit.apMax = max;
  unit.moved = 0;
  unit.usedSkill = false;
  unit.pendingTelegraph = unit.telegraph ?? null;
  if (unit.statuses.stun) {
    battle.say(`${unit.name} is stunned and loses the turn.`);
    delete unit.statuses.stun;
    unit.ap = Math.floor(unit.ap / 2);
    return { skip: true };
  }
  return { skip: false };
}

// The burn ticks at the end of the bearer's turn; guards, empowers, marks and slows fade a
// turn off; then the statuses with no turns left are swept.
export function endTurn(battle, unit) {
  if (unit.statuses.burn && !battle.mods.noBurn) {
    const dmg = 3 + battle.mods.burnBonus;
    battle.hurt(unit, dmg, 'burn');
  }
  for (const [key, st] of Object.entries(unit.statuses)) {
    st.turns -= 1;
    if (st.turns <= 0) {
      delete unit.statuses[key];
      if (unit.side === 'ally') battle.say(`${unit.name}: ${key} fades.`);
    }
  }
  unit.lastSkillId = unit.turnSkillId ?? unit.lastSkillId;
}

export function applyStatus(battle, target, status, turns, source) {
  if (!status) return;
  if (source === 'ally' && target.side === 'ally') {
    target.statuses[status] = { turns: Math.max(1, turns) };
    return;
  }
  if (target.side === 'ally' && status === 'slow' && battle.mods.immuneSlow) {
    battle.say(`${target.name} shakes off the slow.`);
    return;
  }
  let t = turns + (target.side === 'foe' ? battle.mods.foeStatusTurns : 0);
  if (status === 'mark') t += battle.mods.markTurns;
  target.statuses[status] = { turns: Math.max(1, t) };
}

export function moveUnit(battle, unit, x, y, cost) {
  unit.x = x; unit.y = y;
  unit.terrain = battle.terrainAt(x, y);
  unit.moved += cost;
  if (battle.mods.thinIce && unit.terrain.id === 'ice') battle.grid[y][x] = '~';
}
