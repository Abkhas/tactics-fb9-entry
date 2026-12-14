import { MAPS } from '../game/src/data/maps.js';
import { createBattle } from '../game/src/battle/battle.js';
import { chooseFoeAction } from '../game/src/battle/ai.js';

let failures = 0;
const map = MAPS[0];
const battle = createBattle({ map, company: ['locksmith', 'dykewright', 'bellkeeper'], relics: [], runes: [], seed: 7 });
let u = battle.begin();
let guard = 0;
while (battle.phase !== 'won' && battle.phase !== 'lost' && guard < 3000) {
  guard++;
  if (!u) break;
  if (u.side === 'ally') {
    // simple ally policy: attack the nearest foe with the first affordable skill, else move
    const foes = battle.foes();
    if (foes.length === 0) break;
    const target = foes.sort((a, b) => (Math.abs(a.x - u.x) + Math.abs(a.y - u.y)) - (Math.abs(b.x - u.x) + Math.abs(b.y - u.y)))[0];
    let acted = false;
    for (let i = 0; i < u.skills.length; i++) {
      const skill = u.skills[i];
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
    }
    battle.endTurn();
  } else {
    battle.runFoeTurn(u);
    battle.endTurn();
  }
  if (battle.phase === 'won' || battle.phase === 'lost') break;
  u = battle.begin();
}
console.log('phase:', battle.phase, 'round:', battle.round, 'kills:', battle.kills, 'turns:', battle.turnCount, 'guard:', guard);
console.log('log lines:', battle.log.length, 'ledger entries:', battle.ledger.length);
const sample = battle.log.filter((l) => /HIT|DMG|KILL/.test(l.text)).slice(0, 8);
for (const s of sample) console.log(' -', s.text);
if (battle.phase !== 'won' && battle.phase !== 'lost') { console.log('FAIL: battle did not end'); failures++; }
if (battle.log.length === 0) { console.log('FAIL: no log'); failures++; }
console.log(failures === 0 ? 'SMOKE OK' : `${failures} FAILURES`);
process.exit(failures ? 1 : 0);
