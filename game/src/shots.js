// Screenshot modes. The hand-in program opens the game with ?shot=<mode> and takes one
// picture of each: combo (a battle mid-order, with the HIT / DMG / KILL preview open),
// campaign (the company roster and the run's map), and victory (the ledger after a win).
// The mode scripts the same game code the player uses: it sets up the state, then stops.

import { MAPS } from './data/maps.js';
import { createBattle } from './battle/battle.js';
import { newRun, earnedMedals } from './campaign/campaign.js';

export function shotMode() {
  return new URLSearchParams(location.search).get('shot');
}

// The cover battle: the company stands on the Toll Bridge map against its gate boss, the
// boss has just telegraphed an order (its marked cells show on the board), and the first
// company order is aimed at a nearby foe so the HIT / DMG / KILL preview is open.
export function comboBattle() {
  const run = newRun(['locksmith', 'dykewright', 'bellkeeper'], 41);
  run.relics = ['brass-compass', 'ledger-ribbon'];
  run.runes = ['r01'];
  run.mapIndex = 10;
  const battle = createBattle({ map: MAPS[10], company: run.company, relics: run.relics, runes: run.runes, seed: 41, rank: 10 });
  battle.begin();
  // A warden's order that marks several cells makes the telegraph worth seeing.
  const bossUnit = battle.units.find((u) => u.kind === 'boss');
  if (bossUnit) {
    const wide = bossUnit.skills.findIndex((s) => s.telegraph && (s.shape === 'line' || s.shape === 'burst' || s.shape === 'cross'));
    if (wide > 0) bossUnit.skills.unshift(bossUnit.skills.splice(wide, 1)[0]);
  }
  // Run the clock until a company unit acts with the boss's telegraph on the canal.
  for (let i = 0; i < 200; i++) {
    const u = battle.current;
    if (!u) break;
    if (u.side === 'ally' && battle.units.some((x) => x.telegraph && !x.fallen)) break;
    if (u.side === 'foe') battle.runFoeTurn(u);
    battle.endTurn();
    battle.begin();
  }
  // The toll is paid from tokens; leave enough that the bridge is held in the picture.
  battle.tokens = Math.max(battle.tokens, 9);
  // Aim at a foe one speed step slower on open ground, so the preview reads HIT 85%.
  const me = battle.current;
  const target = battle.foes().find((f) => f.spd === me.spd - 1 && (f.terrain?.cover ?? 0) === 0) ?? battle.foes()[0];
  return { battle, run, target };
}

// The medals screen from the title menu, with a few medals earned: a summary of a won
// battle stands in for the run's record.
export function medalsShot() {
  const run = newRun(['locksmith', 'dykewright', 'bellkeeper'], 12);
  run.mapIndex = 4;
  const summary = {
    won: true, standing: 3, companySize: 3, lost: 0, bridgeTurns: 6, boss: true,
    mapIndex: 4, bigKill: true, maxStatuses: 3, tokensLeft: 31, runes: 3, relics: 4,
    pushedWater: true, maxHit: 44, telegraphDodged: true, tokensSpent: 12, turns: 14,
    edicts: 1, bossesDown: 2,
  };
  return { run, medals: earnedMedals(summary) };
}

export function campaignShot() {
  const run = newRun(['locksmith', 'dykewright', 'bellkeeper'], 7);
  run.relics = ['brass-compass', 'tin-mirror'];
  run.runes = ['r01', 'r02'];
  run.mapIndex = 2;
  return run;
}

export function victoryShot() {
  const run = newRun(['locksmith', 'dykewright', 'bellkeeper'], 41);
  run.mapIndex = 1;
  const battle = createBattle({ map: MAPS[1], company: run.company, seed: 41 });
  battle.begin();
  // Play the map normally, then close the last foe through the ordinary damage path so the
  // ledger holds real order and kill rows.
  let u = battle.current;
  for (let guard = 0; guard < 120 && battle.phase !== 'won' && u; guard++) {
    if (u.side === 'ally') {
      const foe = battle.foes()[0];
      if (foe) for (let i = 0; i < u.skills.length; i++) {
        if (battle.useSkill(u, i, foe.x, foe.y)?.results) break;
      }
    } else {
      battle.runFoeTurn(u);
    }
    if (battle.phase === 'won') break;
    battle.endTurn();
    if (battle.phase === 'won') break;
    u = battle.begin();
  }
  if (battle.phase !== 'won') {
    for (const f of battle.foes().slice(0, -1)) battle.hurt(f, 999, 'shot');
    const last = battle.foes()[0];
    if (last) battle.hurt(last, 999, 'shot');
  }
  return { battle, run, won: battle.phase === 'won' };
}
