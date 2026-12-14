// The eighteen terrains of the canal. A map's grid is written in glyphs (see maps.js); each
// glyph is one of these. move is the extra move cost to enter a cell (0 is a plain cell),
// block means no unit may enter, and cover is the damage reduction a unit standing there gets.
// tint is the base colour; the renderer draws each terrain from its shape as well as its tint.

export const TERRAINS = [
  { id: 'stone', name: 'Stone Quay', glyph: '.', move: 0, block: false, cover: 0, tint: '#efe3c8', shape: 'flag' },
  { id: 'water', name: 'Canal Water', glyph: '~', move: 2, block: false, cover: 0, tint: '#a8e6ea', shape: 'wave' },
  { id: 'bridge', name: 'Rotating Bridge', glyph: 'B', move: 0, block: false, cover: 0, tint: '#d9b06a', shape: 'bridge' },
  { id: 'tower', name: 'Lock Tower', glyph: '#', move: 0, block: true, cover: 0, tint: '#cfd8d2', shape: 'tower' },
  { id: 'grate', name: 'Iron Grate', glyph: 'G', move: 1, block: true, cover: 0, tint: '#a9b8b2', shape: 'grate' },
  { id: 'bollard', name: 'Bollard', glyph: 'o', move: 0, block: true, cover: 0, tint: '#c8bfa8', shape: 'post' },
  { id: 'reeds', name: 'Reed Bed', glyph: ',', move: 1, block: false, cover: 0, tint: '#cfe8b8', shape: 'reeds' },
  { id: 'bog', name: 'Bog', glyph: '%', move: 2, block: false, cover: 0, tint: '#bfd8a0', shape: 'bog', tick: 2 },
  { id: 'ice', name: 'Ice Shelf', glyph: '*', move: 1, block: false, cover: 0, tint: '#dff6ff', shape: 'ice' },
  { id: 'fog', name: 'Mist', glyph: '?', move: 1, block: false, cover: 0, tint: '#e6f2f0', shape: 'fog' },
  { id: 'crate', name: 'Cargo Crate', glyph: 'C', move: 0, block: true, cover: 0, tint: '#e0c48a', shape: 'crate' },
  { id: 'barrel', name: 'Tar Barrel', glyph: 'O', move: 0, block: true, cover: 0, tint: '#c99a6a', shape: 'barrel' },
  { id: 'moss', name: 'Moss Step', glyph: 'm', move: 0, block: false, cover: 1, tint: '#c2e0b8', shape: 'moss' },
  { id: 'stairs', name: 'Stair Flight', glyph: 's', move: 1, block: false, cover: 0, tint: '#e6dcc4', shape: 'stairs' },
  { id: 'lamp', name: 'Lamp Post', glyph: 'L', move: 0, block: true, cover: 0, tint: '#f2d98a', shape: 'lamp' },
  { id: 'flume', name: 'Sluice Flume', glyph: 'F', move: 1, block: false, cover: 0, tint: '#b8e0e8', shape: 'flume' },
  { id: 'sump', name: 'Sump Hole', glyph: 'u', move: 2, block: false, cover: 0, tint: '#8fae9f', shape: 'sump', tick: 3 },
  { id: 'gear', name: 'Gear Pit', glyph: 'X', move: 0, block: true, cover: 0, tint: '#b8b0a0', shape: 'gear' },
];

export const TERRAIN_BY_GLYPH = Object.fromEntries(TERRAINS.map((t) => [t.glyph, t]));
export const TERRAIN_BY_ID = Object.fromEntries(TERRAINS.map((t) => [t.id, t]));
