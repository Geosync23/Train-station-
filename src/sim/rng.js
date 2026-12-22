// Seeded randomness. `Rng` is a small stateful stream; `hash` gives a stable number for a set of integers.
export class Rng {
  constructor(seed = 1) { this.s = seed >>> 0; }
  next() { let t = (this.s = (this.s + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  range(a, b) { return a + (b - a) * this.next(); }
  int(n) { return (this.next() * n) | 0; }
  chance(p) { return this.next() < p; }
  pick(a) { return a[(this.next() * a.length) | 0]; }
  gauss() { return (this.next() + this.next() + this.next() + this.next() - 2) * 1.0; } // roughly -1..1
  weighted(obj) { let t = 0; for (const k in obj) t += obj[k]; let r = this.next() * t; for (const k in obj) if ((r -= obj[k]) <= 0) return k; for (const k in obj) return k; }
}
export const hash = (...a) => { let h = 2166136261; for (const v of a) { h = Math.imul(h ^ (v | 0), 16777619); h ^= h >>> 13; } h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); return (h ^ (h >>> 16)) >>> 0; };
export const hash01 = (...a) => hash(...a) / 4294967296;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
