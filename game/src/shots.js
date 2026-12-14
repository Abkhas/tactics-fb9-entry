// Screenshot modes. The hand-in program opens the game with ?shot=<mode> and takes one
// picture of each: combo (a battle mid-order, with the HIT / DMG / KILL preview open),
// campaign (the company roster and the run's map), and victory (the ledger after a win).
// The mode scripts the same game code the player uses: it sets up the state, then stops.

import { MAPS } from './data/maps.js';
import { createBattle } from './battle/battle.js';
import { newRun } from './campaign/campaign.js';

export function shotMode() {
  return new URLSearchParams(location.search).get('shot');
}

// A fixed, small battle used by the combo shot: three classes against the first map's foes,
// with the first order already aimed at the nearest foe.
export function comboBattle() {
  const run = newRun(['locksmith', 'dykewright', 'bellkeeper'], 41);
  run.relics = ['brass-compass', 'ledger-ribbon'];
  run.runes = ['r01'];
  const battle = createBattle({ map: MAPS[0], company: run.company, relics: run.relics, runes: run.runes, seed: 41 });
  battle.begin();
  // Play a few turns so the board has movement and the log has entries, then stop on the
  // first turn of a company unit: that is the frame the shot shows.
  for (let i = 0; i < 40; i++) {
    const u = battle.current;
    if (!u) break;
    if (u.side === 'ally') break;
    battle.runFoeTurn(u);
    battle.endTurn();
    battle.begin();
  }
  return { battle, run };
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
