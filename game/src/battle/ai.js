// The foes' turn: a foe looks at the company, scores every skill it can land this turn, and
// takes the best one; if nothing is in range it walks toward the nearest member of the
// company by the shortest canal path. Bosses hold their telegraphed skill for every other
// turn and otherwise strike with their plain one. The choice is deterministic except for
// the seeded random source's tie-break, so a battle replays exactly.

import { moveCells, inRange, damageParts, hitChance } from './rules.js';

function living(battle, side) {
  return battle.units.filter((u) => !u.fallen && u.side === side);
}

function dist(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

// What a skill would do to one target, as a rough score: expected damage plus a prize for a
// kill, a little for a status. Used only to pick a foe's action.
function scoreSkill(battle, unit, skill, target) {
  const hit = hitChance(unit, target, battle.mods, { cover: target.terrain?.cover ?? 0 });
  const dmg = damageParts(unit, target, skill, battle.mods, { cover: target.terrain?.cover ?? 0 }).total;
  const expected = (hit / 100) * dmg;
  let score = expected;
  if (dmg >= target.hp) score += 30;
  if (skill.status) score += 4;
  if (skill.shape === 'burst' || skill.shape === 'cross') score += 3;
  return score;
}

export function chooseFoeAction(battle, unit) {
  const targets = living(battle, 'ally');
  if (targets.length === 0) return { kind: 'end' };
  const usable = unit.skills.map((s, i) => ({ s, i })).filter(({ s }) => unit.ap >= s.ap);

  // Bosses: every other turn, wind up the telegraphed skill if one is off its cooldown.
  if (unit.kind === 'boss' && !unit.telegraph) {
    const tg = usable.find(({ s }) => s.telegraph);
    if (tg && battle.round % 2 === 0) {
      const reach = targets.filter((t) => inRange(tg.s, unit, t.x, t.y));
      if (reach.length > 0) {
        const t = reach.sort((a, b) => scoreSkill(battle, unit, tg.s, b) - scoreSkill(battle, unit, tg.s, a))[0];
        return { kind: 'skill', skillIndex: tg.i, tx: t.x, ty: t.y, telegraph: true };
      }
    }
  }

  // The best plain action in range.
  let best = null;
  for (const { s, i } of usable) {
    for (const t of targets) {
      if (!inRange(s, unit, t.x, t.y)) continue;
      const score = scoreSkill(battle, unit, s, t);
      if (!best || score > best.score) best = { kind: 'skill', skillIndex: i, tx: t.x, ty: t.y, score };
    }
  }
  if (best) return best;

  // Nothing in range: walk toward the nearest member of the company.
  const near = targets.slice().sort((a, b) => dist(unit, a) - dist(unit, b))[0];
  const cells = moveCells(battle, unit, unit.mv);
  let pick = null;
  for (const [key, cost] of cells) {
    const [x, y] = key.split(',').map(Number);
    const d = Math.abs(x - near.x) + Math.abs(y - near.y);
    if (!pick || d < pick.d) pick = { x, y, d };
  }
  if (pick && pick.d < dist(unit, near)) return { kind: 'move', x: pick.x, y: pick.y };
  return { kind: 'end' };
}
