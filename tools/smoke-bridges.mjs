// Bridge check: every bridge turns a quarter (90 degrees) each round, a unit standing on a
// turning bridge is shoved, and a shove into the canal hurts. Also checks the priced
// crossing: with tokens the bridge is held, without them the crossing is lost.
import { MAPS } from '../game/src/data/maps.js';
import { createBattle } from '../game/src/battle/battle.js';

let failures = 0;
const say = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) failures++; };

const map = MAPS.find((m) => (m.lanes ?? []).length > 0);
const battle = createBattle({ map, company: ['locksmith', 'dykewright', 'bellkeeper'], relics: [], runes: [], seed: 5 });

// A quarter turn is a swap of the axis: two turns return to the start.
const before = battle.bridges.map((b) => b.state);
battle.rotateBridges();
const once = battle.bridges.map((b) => b.state);
say(once.every((s, i) => s !== before[i]), `each bridge turned once (${before.join(',')} -> ${once.join(',')})`);
battle.rotateBridges();
const twice = battle.bridges.map((b) => b.state);
say(twice.every((s, i) => s === before[i]), 'two quarter turns return the bridge to its first axis');

// A unit on a bridge is shoved when it turns.
const bridge = battle.bridges[0];
const ally = battle.allies()[0];
const cell = bridge.cells[0];
ally.x = cell.x; ally.y = cell.y; ally.terrain = battle.terrainAt(cell.x, cell.y);
const at = `${ally.x},${ally.y}`;
battle.rotateBridges();
say(`${ally.x},${ally.y}` !== at || !bridge.cells.some((c) => c.x === ally.x && c.y === ally.y), `unit on the bridge was shoved from ${at} to ${ally.x},${ally.y}`);

// The toll: tokens are spent to hold the crossing; at zero the crossing turns anyway.
battle.tokens = 9;
const tokensBefore = battle.tokens;
const paidBefore = battle.tollPaid;
battle.rotateBridges();
say(battle.tollPaid > paidBefore && battle.tokens === tokensBefore - (battle.tollPaid - paidBefore), `holding the bridge costs tokens (${tokensBefore} -> ${battle.tokens}, toll ${battle.tollPaid})`);
battle.tokens = 0;
const missed = battle.tollMissed;
battle.rotateBridges();
say(battle.tollMissed > missed, 'with no tokens the crossing turns under the company');
say(battle.log.some((l) => /crossing turns under the company/.test(l.text)), 'the log says the crossing is lost');

console.log(failures === 0 ? 'BRIDGES OK' : `${failures} FAILURES`);
process.exit(failures ? 1 : 0);
