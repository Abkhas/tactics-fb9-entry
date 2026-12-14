// The self-check of the data tables: it counts what the canal promises (14 classes, 56 skills,
// 36 relics, 28 runes, 28 foes, 10 bosses, 24 maps, 18 terrains, 24 edicts, 20 medals) and
// checks every map's grid: 13 x 9 cells, every glyph a known terrain, one start cell per unit
// free of walls, every foe inside the grid on a walkable cell. It returns a report the boot
// logs and the receipt writes; a broken table throws with its reason.

import { CLASSES, SKILLS } from './classes.js';
import { FOES, BOSSES } from './foes.js';
import { RELICS } from './relics.js';
import { RUNES } from './runes.js';
import { TERRAINS, TERRAIN_BY_GLYPH } from './terrains.js';
import { EDICTS } from './edicts.js';
import { MEDALS } from './medals.js';
import { MAPS, MAP_W, MAP_H } from './maps.js';

export const PROMISED = {
  classes: 14, skills: 56, relics: 36, runes: 28, foes: 28, bosses: 10,
  maps: 24, terrains: 18, edicts: 24, medals: 20,
};

export function validateData() {
  const counts = {
    classes: CLASSES.length,
    skills: SKILLS.length,
    relics: RELICS.length,
    runes: RUNES.length,
    foes: FOES.length,
    bosses: BOSSES.length,
    maps: MAPS.length,
    terrains: TERRAINS.length,
    edicts: EDICTS.length,
    medals: MEDALS.length,
  };
  const problems = [];
  for (const [k, want] of Object.entries(PROMISED)) {
    if (counts[k] !== want) problems.push(`${k}: ${counts[k]} (expected ${want})`);
  }
  for (const c of CLASSES) {
    if (c.skills.length !== 4) problems.push(`class ${c.id} has ${c.skills.length} skills (expected 4)`);
  }
  const skillIds = new Set();
  for (const s of SKILLS) {
    if (skillIds.has(s.id)) problems.push(`skill id repeated: ${s.id}`);
    skillIds.add(s.id);
  }

  for (const map of MAPS) {
    const where = map.id;
    if (map.grid.length !== MAP_H) problems.push(`${where}: ${map.grid.length} rows (expected ${MAP_H})`);
    map.grid.forEach((line, y) => {
      if (line.length !== MAP_W) problems.push(`${where}: row ${y} is ${line.length} cells (expected ${MAP_W})`);
      line.forEach((g, x) => {
        if (!TERRAIN_BY_GLYPH[g]) problems.push(`${where}: unknown glyph '${g}' at ${x},${y}`);
      });
    });
    const cell = (x, y) => (map.grid[y] ? map.grid[y][x] : undefined);
    for (const [x, y] of map.start ?? []) {
      const g = cell(x, y);
      if (g === undefined) problems.push(`${where}: start ${x},${y} outside the grid`);
      else if (TERRAIN_BY_GLYPH[g].block) problems.push(`${where}: start ${x},${y} is a wall`);
    }
    for (const f of map.foes ?? []) {
      const g = cell(f.x, f.y);
      if (g === undefined) problems.push(`${where}: foe ${f.id} outside the grid at ${f.x},${f.y}`);
      else if (TERRAIN_BY_GLYPH[g].block) problems.push(`${where}: foe ${f.id} stands in a wall at ${f.x},${f.y}`);
    }
    for (const lane of map.lanes ?? []) {
      for (const [x, y] of lane.cells) {
        if (cell(x, y) === undefined) problems.push(`${where}: lane cell ${x},${y} outside the grid`);
      }
    }
  }
  if (problems.length > 0) throw new Error(`data tables: ${problems.join('; ')}`);
  return counts;
}
