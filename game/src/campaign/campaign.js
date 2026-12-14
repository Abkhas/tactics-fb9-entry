// A campaign is a run through the canal's maps: the company, the relics and runes it has
// gathered, and the medals it has earned. The run lives in memory and is saved to
// localStorage so the title screen can offer it again. This module is pure state: it
// chooses the next map, the rewards after a win, and which medals a finished battle earned.

import { MAPS } from '../data/maps.js';
import { MEDALS } from '../data/medals.js';
import { CLASSES } from '../data/classes.js';
import { RELICS } from '../data/relics.js';
import { RUNES } from '../data/runes.js';
import { makeRng } from '../core/rng.js';

const SAVE_KEY = 'clockworks.save.v1';
const META_KEY = 'clockworks.meta.v1';

export function loadMeta() {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return { medals: [], runs: 0, wins: 0 };
    const m = JSON.parse(raw);
    return { medals: m.medals ?? [], runs: m.runs ?? 0, wins: m.wins ?? 0 };
  } catch { return { medals: [], runs: 0, wins: 0 }; }
}

export function saveMeta(meta) {
  try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch { /* storage may be off */ }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const run = JSON.parse(raw);
    if (!run || typeof run.mapIndex !== 'number') return null;
    return run;
  } catch { return null; }
}

export function saveRun(run) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(run)); } catch { /* storage may be off */ }
}

export function clearRun() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* storage may be off */ }
}

export function newRun(company, seed = Date.now() % 100000) {
  return {
    seed,
    mapIndex: 0,
    company: company.slice(),
    relics: [],
    runes: [],
    tokens: 0,
    medals: [],
    wins: 0,
    bosses: 0,
    startedAt: Date.now(),
  };
}

export function mapFor(run) {
  return MAPS[Math.min(run.mapIndex, MAPS.length - 1)];
}

export function battleSeed(run) {
  return run.seed + run.mapIndex * 101;
}

// After a win: a relic or a rune, sometimes a new class to recruit, then the next map.
export function rewardFor(run) {
  const rng = makeRng(run.seed + run.mapIndex * 7919 + 13);
  const poolRelics = RELICS.filter((r) => !run.relics.includes(r.id));
  const poolRunes = RUNES.filter((r) => !run.runes.includes(r.id));
  const poolClasses = CLASSES.filter((c) => !run.company.includes(c.id));
  const picks = [];
  if (poolRelics.length > 0) picks.push({ kind: 'relic', id: poolRelics[rng.int(poolRelics.length)].id });
  if (poolRunes.length > 0) picks.push({ kind: 'rune', id: poolRunes[rng.int(poolRunes.length)].id });
  if (poolClasses.length > 0 && run.company.length < 5) picks.push({ kind: 'class', id: poolClasses[rng.int(poolClasses.length)].id });
  return picks;
}

export function applyRewards(run, picks, map) {
  for (const p of picks) {
    if (p.kind === 'relic') run.relics.push(p.id);
    if (p.kind === 'rune') run.runes.push(p.id);
    if (p.kind === 'class') run.company.push(p.id);
  }
  if (map?.boss) run.bosses = (run.bosses ?? 0) + 1;
  run.mapIndex += 1;
  run.wins += 1;
}

// Which medals the finished battle earned. The summary is built from a won battle; each
// medal's check is one line of MEDAL_CHECKS, keyed by the medal's id.
export const MEDAL_CHECKS = {
  m01: (s) => s.won,
  m02: (s) => s.won && s.standing === s.companySize,
  m03: (s) => s.won && s.lost === 0,
  m04: (s) => s.bridgeTurns > 0,
  m05: (s) => s.won && s.boss,
  m06: (s) => s.won && s.boss && s.mapIndex === 23,
  m07: (s) => s.bigKill,
  m08: (s) => s.maxStatuses >= 3,
  m09: (s) => s.won && s.tokensLeft >= 30,
  m10: (s) => s.runes >= 10,
  m11: (s) => s.relics >= 10,
  m12: (s) => s.pushedWater,
  m13: (s) => s.maxHit >= 40,
  m14: (s) => s.telegraphDodged,
  m15: (s) => s.won && s.tokensSpent <= 20,
  m16: (s) => s.won && s.turns >= 12,
  m17: (s) => s.won && s.edicts >= 2,
  m18: (s) => s.mapIndex + 1 >= 8,
  m19: (s) => s.won && s.bossesDown >= 3,
  m20: (s) => s.mapIndex + 1 >= 24,
};

export function earnedMedals(summary) {
  return MEDALS.filter((m) => {
    const check = MEDAL_CHECKS[m.id];
    try { return check ? check(summary) : false; } catch { return false; }
  }).map((m) => m.id);
}

export function summarizeBattle(battle, run) {
  return {
    won: battle.phase === 'won',
    standing: battle.allies().length,
    companySize: run.company.length,
    lost: battle.company.length - battle.allies().length,
    bridgeTurns: battle.bridgeTurns ?? 0,
    boss: battle.units.some((u) => u.kind === 'boss'),
    mapIndex: run.mapIndex,
    bigKill: battle.bigKill,
    maxStatuses: battle.maxStatuses,
    tokensLeft: battle.tokens,
    runes: run.runes.length,
    relics: run.relics.length,
    pushedWater: battle.pushedWater,
    maxHit: battle.maxHit,
    telegraphDodged: battle.telegraphDodged,
    tokensSpent: battle.tokensSpent,
    turns: battle.turnCount,
    edicts: battle.map.edicts.length,
    bossesDown: run.bosses ?? 0,
  };
}
