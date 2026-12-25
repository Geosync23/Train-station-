// TECHNICIAN: the train as air, steel and heat, without a picture. Cocks sit behind each carriage; the pump is at the front.
export const PARTS = { hose: 'the hose', valve: 'the valve', tank: 'the air tank', wheel: 'the wheel', box: 'the bearing', block: 'the brake block' };
export class Train {
  constructor(n, fault, rnd = Math.random) { Object.assign(this, { n, f: fault, p: Array(n).fill(4.6), open: Array(n - 1).fill(true), pump: false, wrong: 0, fixed: false, looks: 0 }); this.warm = {}; for (let i = 0; i < n; i++) for (let w = 0; w < 4; w++) this.warm[i + ':' + w] = .1 + rnd() * .22; const k = `${rnd() * n | 0}:${rnd() * 4 | 0}`; if (k != `${fault.car}:${fault.w}`) this.warm[k] = .52; }
  // carriages that share air with carriage i
  joined(i) { let a = i, b = i; while (a > 0 && this.open[a - 1]) a--; while (b < this.n - 1 && this.open[b]) b++; return [a, b]; }
  tick(dt) { for (let i = 0; i < this.n;) { const [a, b] = this.joined(i); let s = 0; for (let q = a; q <= b; q++) s += this.p[q]; let v = s / (b - a + 1); const k = Math.sqrt(b - a + 1); if (this.pump && a == 0) v += (5.2 - v) * Math.min(1, dt * 2.2 / k); v -= v * dt * (!this.fixed && this.f.kind == 'leak' && this.f.car >= a && this.f.car <= b ? .5 / k : .003); for (let q = a; q <= b; q++) this.p[q] += (Math.max(0, v) - this.p[q]) * Math.min(1, dt * 9); i = b + 1; } }
  get gauge() { return this.p[0]; }
  is(kind, i, w) { return !this.fixed && this.f.kind == kind && this.f.car == i && this.f.w == w; }
  // ---- what the senses say
  tap(i, w) { this.looks++; return this.is('crack', i, w) ? 'dull' : 'rings'; }
  heat(part, i, w) { const hot = this.is('hot', i, w), st = this.is('stuck', i, w); return part == 'box' ? hot ? .95 : st ? .5 : this.warm[i + ':' + w] : part == 'block' ? st ? .95 : hot ? .3 : .16 : part == 'wheel' ? hot || st ? .6 : .12 : 0; }
  hiss(part, i) { if (this.fixed || this.f.kind != 'leak' || this.f.car != i) return 0; const v = this.p[i] / 5; return v < .12 ? 0 : v * (this.f.part == part ? 1 : .22); }
  released(i, w) { return this.is('stuck', i, w) ? 0 : Math.max(0, Math.min(1, (this.p[i] - 2.6) / 1.4)); }
  answer() { const f = this.f; return f.kind == 'leak' ? `${f.part}:${f.car}:0` : `${{ crack: 'wheel', hot: 'box', stuck: 'block' }[f.kind]}:${f.car}:${f.w}`; }
  mend(key) { if (this.fixed) return true; if (key == this.answer()) return this.fixed = true; this.wrong++; return false; }
}
const pick = (L, r) => L[r() * L.length | 0];
export const make = (kind, n, r) => kind == 'leak' ? { kind, car: r() * n | 0, w: -1, part: pick(['hose', 'valve', 'tank'], r) } : { kind, car: r() * n | 0, w: r() * 4 | 0 };
const third = (c, n) => c < n / 3 ? 'near the front' : c >= n * 2 / 3 ? 'near the back' : 'somewhere in the middle';
// what the driver says. Truthful, unless it is that kind of driver
export const report = (f, n, r) => f.kind == 'leak' ? pick(['The pressure will not stay up. I pump, it sulks.', 'The gauge sinks while I look at it. It does it on purpose.'], r) : f.kind == 'crack' ? `Something knocks. Once for every turn of a wheel, ${third(f.car, n)}.` : `It smells of burnt toast ${third(f.car, n)}. The kitchen says it is not them.`;
export const CASES = [
  { id: 'knock', name: 'Something knocks', text: 'Sixteen wheels, one hammer', cars: 4, kinds: ['crack'], secs: 90, teach: 'crack' },
  { id: 'hiss', name: 'A quiet hiss', text: 'Four carriages, one leak', cars: 4, kinds: ['leak'], secs: 110, teach: 'leak' },
  { id: 'toast', name: 'Burnt toast', text: 'A smell with two possible causes', cars: 5, kinds: ['hot', 'stuck'], secs: 100, teach: 'hot' },
  { id: 'certain', name: 'The driver is certain', text: 'And has been wrong before', cars: 6, kinds: ['leak', 'crack', 'hot', 'stuck'], secs: 130, wrong: true },
  { id: 'three', name: 'Three before nine', text: 'Three trains, one after the other', cars: 6, kinds: ['leak', 'crack', 'hot', 'stuck'], secs: 95, rounds: 3 },
];
