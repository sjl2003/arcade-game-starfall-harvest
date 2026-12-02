// A tiny seeded RNG (mulberry32) so the screenshot scenes are the same
// frame every time they run with the same seed.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a value in [min, max) from the rng.
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

// Pick one entry of a weighted table: [[weight, value], ...].
export function weighted(rng, table) {
  let total = 0;
  for (const [w] of table) total += w;
  let roll = rng() * total;
  for (const [w, value] of table) {
    roll -= w;
    if (roll <= 0) return value;
  }
  return table[table.length - 1][1];
}
