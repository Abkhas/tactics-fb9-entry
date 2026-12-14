// Plays every map with a simple company policy, to prove each one builds, runs and ends.
import { MAPS } from '../game/src/data/maps.js';
import { CLASSES } from '../game/src/data/classes.js';
import { createBattle } from '../game/src/battle/battle.js';

let failed = 0;
for (let mi = 0; mi < MAPS.length; mi++) {
  const company = [CLASSES[mi % 14].id, CLASSES[(mi + 3) % 14].id, CLASSES[(mi + 7) % 14].id];
  const battle = createBattle({ map: MAPS[mi], company, seed: 100 + mi, rank: mi });
  let u = battle.begin();
  let guard = 0;
  while (battle.phase !== 'won' && battle.phase !== 'lost' && u && guard < 5000) {
    guard++;
    if (u.side === 'ally') {
      const foes = battle.foes();
      if (foes.length === 0) break;
      const target = foes.sort((a, b) => (Math.abs(a.x - u.x) + Math.abs(a.y - u.y)) - (Math.abs(b.x - u.x) + Math.abs(b.y - u.y)))[0];
      let acted = false;
      for (let i = 0; i < u.skills.length; i++) {
        const r = battle.useSkill(u, i, target.x, target.y);
        if (r && !r.refused) { acted = true; break; }
      }
      if (!acted) {
        const cells = battle.legalMoves(u);
        let best = null;
        for (const [key] of cells) {
          const [x, y] = key.split(',').map(Number);
          const d = Math.abs(x - target.x) + Math.abs(y - target.y);
          if (!best || d < best.d) best = { x, y, d };
        }
        if (best) battle.moveTo(u, best.x, best.y);
        for (let i = 0; i < u.skills.length; i++) {
          const r = battle.useSkill(u, i, target.x, target.y);
          if (r && !r.refused) break;
        }
      }
      battle.endTurn();
    } else {
      battle.runFoeTurn(u);
      battle.endTurn();
    }
    if (battle.phase === 'won' || battle.phase === 'lost') break;
    u = battle.begin();
  }
  const ok = (battle.phase === 'won' || battle.phase === 'lost') && guard < 5000;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} map ${String(mi + 1).padStart(2)} ${MAPS[mi].name.padEnd(28)} phase=${battle.phase} round=${battle.round} kills=${battle.kills} turns=${battle.turnCount}${MAPS[mi].boss ? ' boss=' + MAPS[mi].boss : ''}`);
}
console.log(failed === 0 ? 'ALL MAPS OK' : `${failed} MAPS FAILED`);
process.exit(failed ? 1 : 0);
