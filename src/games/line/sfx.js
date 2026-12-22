// Small mechanical sounds through the station's own reverb.
export class Sfx {
  constructor(snd) { this.s = snd; } get ok() { return this.s.on && this.s.c; }
  n(f, d, g, l, ty = 'sine', rev = 1) { if (this.ok) this.s.note(f, this.s.c.currentTime + d, g, l, ty, rev); }
  thud(d = 0, f = 150, g = .3) { if (!this.ok) return; const c = this.s.c, t = c.currentTime + d, o = c.createOscillator(), a = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 2.4, t); o.frequency.exponentialRampToValueAtTime(f, t + .04); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0005, t + .13); o.connect(a); a.connect(this.s.m); a.connect(this.s.rev); o.start(t); o.stop(t + .2); }
  tap() { this.thud(0, 260, .13); } lock() { for (let i = 0; i < 6; i++) this.thud(i * .055, 190 + i * 14, .14); this.n(880, .36, .05, .5); } no() { this.thud(0, 90, .3); this.thud(.11, 80, .3); }
  whistle() { this.n(2350, 0, .05, .16, 'square', .4); this.n(2350, .2, .06, .5, 'square', .4); } bell() { this.n(1320, 0, .09, .9); this.n(1980, .01, .03, .6); } coin() { this.n(1568, 0, .04, .22); this.n(2093, .07, .05, .35); }
  bad() { this.n(247, 0, .08, .5, 'triangle'); this.n(233, .16, .08, .7, 'triangle'); } good() { [523, 659, 784, 1047].forEach((f, i) => this.n(f, i * .09, .07, .8, 'triangle')); }
  wake() { [196, 262, 330, 392, 523, 659, 784].forEach((f, i) => this.n(f, i * .16, .07, 2.6, 'triangle')); for (let i = 0; i < 14; i++) this.thud(.1 + i * .11, 110 + i * 9, .1); }
  fanfare() { [[392, 0], [392, .18], [392, .3], [523, .45], [659, .8], [523, 1.1], [659, 1.3], [784, 1.55]].forEach(([f, d]) => { this.n(f, d, .09, 1.1, 'sawtooth', 1); this.n(f / 2, d, .06, 1.1, 'triangle', 1); }); } paper() { this.thud(0, 420, .05); this.thud(.05, 320, .05); }
}
