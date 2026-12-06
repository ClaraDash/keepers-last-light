// A tiny seeded random generator (mulberry32) so the painted scene is
// identical on every run: the same stars, the same wood grain, the same
// speckle on the stone. Screenshots taken twice must match pixel for pixel.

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

// Pick a value in [min, max) from a generator.
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

// Pick one element of an array from a generator.
export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

// The frozen clock for screenshot staging: when the game runs with a shot
// query (?shot=start|play|end) the animation clock is pinned to this value
// so the flame and the sea never drift between runs.
export const FROZEN_TIME_MS = 42000;
