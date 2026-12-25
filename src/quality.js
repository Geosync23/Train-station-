// QUALITY BY ITSELF: keeps the picture fluid on a phone that cannot keep up, and gives the quality back when it can. No three.js here, so it can be tested in seconds: node tools/break/quality.mjs
// Looks at whole seconds, not at single frames. Two slow seconds: one step down. A good while: one step up, on trial; if that does not hold, down again, and the next trial waits twice as long, so nothing flickers.
// If even the lowest step is no faster than the first, the drawing is not what is slow (a phone that saves power shows 30 pictures whatever we do): everything is given back and it waits, a minute at first, then longer.
// (Not to be decided earlier: a screen shows 60 or 30 and nothing between, so real gains stay invisible until the last one.)
export const SLOW = 1 / 47, GOOD = 1 / 54;
export function levels(q) { const L = [{ ...q, every: 1 }], add = o => { const a = { ...L[L.length - 1], ...o }; if (JSON.stringify(a) != JSON.stringify(L[L.length - 1])) L.push(a); }, d = f => ({ dpr: Math.min(q.dpr, Math.max(1, Math.round(q.dpr * f * 100) / 100)) });
  add(d(.88)); add(d(.77)); add(d(.67)); add({ shadow: Math.min(q.shadow, 1536) }); add({ every: 2 }); add({ ao: false }); add({ ...d(.55), shadow: Math.min(q.shadow, 1024), every: 3 }); return L; }
export class Quality {
  constructor(L, apply) { this.L = L; this.apply = apply; this.i = 0; this.rest = 3; this.need = 10; this.reset(); this.good = 0; this.bad = 0; this.trial = 0; this.from = null; }
  reset() { this.t = 0; this.n = 0; }
  go(i, rest = 1.2) { this.i = i; this.apply(this.L[i], i); this.rest = rest; this.bad = this.good = 0; this.reset(); }
  // dt: real seconds since the last picture
  frame(dt) {
    if (dt >= .1) return; /* a hitch, a hidden page, something being built: says nothing about drawing */ if (this.rest > 0) { this.rest -= dt; return; }
    this.t += dt; this.n++; if (this.trial > 0 && (this.trial -= dt) <= 0) this.need = Math.max(10, this.need / 2); /* it held: the next one may come sooner */ if (this.t < 1) return; const a = this.t / this.n; this.reset();
    if (a > SLOW) { this.good = 0; if (++this.bad < 2) return; if (this.trial > 0) { this.trial = 0; this.need = Math.min(300, this.need * 2); } // the last step up did not hold
      this.from ||= { i: this.i, a }; if (this.i < this.L.length - 1) return this.go(this.i + 1);
      const f = this.from; this.bad = 0; if (f.i < this.i && a > f.a * .93) { this.from = null; this.vain = Math.min(1200, (this.vain || 30) * 2); this.go(f.i, this.vain); } }
    else { this.bad = 0; this.from = null; if (a < GOOD) { if (++this.good >= this.need && this.i > 0) { this.go(this.i - 1); this.trial = 12; } } else this.good = Math.max(0, this.good - 1); } }
}
