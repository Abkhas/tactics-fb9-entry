// A small seeded random source (mulberry32), so a battle replays exactly from its seed:
// the HIT rolls, the foe AI's choices and the bridge rotations all draw from it in order.

export function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (n) => Math.floor(next() * n);
  const pick = (arr) => arr[int(arr.length)];
  const chance = (pct) => next() * 100 < pct;
  return { next, int, pick, chance, seed };
}
