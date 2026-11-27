// Deterministic randomness: a small seeded generator so a screenshot run
// with the same seed always builds the same sky, terrain and traffic.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickRange(rand, min, max) {
  return min + rand() * (max - min);
}

export function pickInt(rand, min, max) {
  return Math.floor(pickRange(rand, min, max + 1));
}
