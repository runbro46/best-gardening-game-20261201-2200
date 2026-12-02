// A tiny seeded random generator (mulberry32): the same seed always gives the same stream,
// so a screenshot staged from a seed is the same frame every time.

export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    /** An integer in [min, max). */
    int(min, max) {
      return min + Math.floor(next() * (max - min));
    },
    /** Pick one element of an array. */
    pick(items) {
      return items[Math.floor(next() * items.length)];
    },
  };
}
