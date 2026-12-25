// NIGHT SHIFT, the rules without a picture. Every consumer gulps when it is switched on and sips afterwards; the fuse holds `limit`.
// frozen: these only turn once the heating has run for THAW seconds; before that the motor stalls and keeps pulling. thief: one that never stops pulling
export const LIMIT = 100, THAW = 10, USE = { lights: [46, 9, 'Lights'], heating: [66, 22, 'Heating'], doors: [38, 5, 'Doors'], brakes: [58, 12, 'Air'], lamps: [16, 5, 'Lamps'] }, IDS = Object.keys(USE);
export class Current {
  constructor(o = {}) { this.limit = o.limit || LIMIT; this.frozen = o.frozen || []; this.thief = o.thief || null; this.on = {}; this.jam = {}; this.heat = 0; this.blown = 0; this.jams = 0; this.fuse = true; this.amps = 0; }
  isFrozen(id) { return this.frozen.includes(id) && this.heat < THAW; }
  pull(id) { if (this.on[id] === undefined) return 0; const [g, s] = USE[id], rest = id == this.thief ? 44 : s; return this.jam[id] ? g : rest + Math.max(0, g - rest) * Math.exp(-this.on[id] / 2.6); }
  flip(id) { if (!this.fuse) return null; if (this.on[id] !== undefined) { delete this.on[id]; delete this.jam[id]; return 'off'; } this.on[id] = 0; if (this.isFrozen(id)) { this.jam[id] = 1; this.jams++; return 'jam'; } return 'on'; }
  runs(id) { return this.fuse && this.on[id] > 2.2 && !this.jam[id]; }
  get all() { return IDS.every(id => this.runs(id)); }
  tick(dt) { let a = 0, ev = null; if (this.on.heating !== undefined) { const h = this.heat; this.heat += dt; if (h < THAW && this.heat >= THAW && this.frozen.length) { ev = 'thaw'; for (const id in this.jam) { delete this.jam[id]; this.on[id] = 0; } } } for (const id in this.on) { this.on[id] += dt; a += this.pull(id); } this.amps = a; if (a > this.limit) { this.fuse = false; this.blown++; this.lost = Object.keys(this.on).filter(id => this.on[id] < 2.2 || this.jam[id]); return 'blown'; } return ev; }
  mend() { for (const id of this.lost || []) { delete this.on[id]; delete this.jam[id]; } this.lost = null; this.fuse = true; }
}
// somebody who understands (skill > .6) or only presses: the next switch to touch, or null
export function next(c, skill, mem) {
  if (!c.fuse) return null; if (c.blown > (mem.n || 0)) { mem.n = c.blown; if (mem.last) mem[mem.last] = 1; }
  if (skill < .6) { const L = IDS.filter(id => c.on[id] === undefined); if (L.length) return L[0]; const j = Object.keys(c.jam)[0]; return j && c.jams < 4 ? j : null; }
  const bad = IDS.find(id => c.on[id] > 5 && c.pull(id) > 40 && !c.jam[id]), off = IDS.filter(id => c.on[id] === undefined); if (bad && off.length && !mem[bad]) { mem[bad] = 1; return bad; }
  const id = ['heating', 'brakes', 'lights', 'doors', 'lamps'].filter(q => off.includes(q) && !c.isFrozen(q)).sort((a, b) => (mem[a] || 0) - (mem[b] || 0))[0]; return id && c.amps + Math.max(USE[id][0], mem[id] ? 44 : 0) < c.limit - 4 ? (mem.last = id) : null; }
export const NIGHTS = [
  { id: 'first', name: 'Five degrees', text: 'Everything is thirsty when it wakes up', at: [13, 3, 250], par: 24 },
  { id: 'frost', name: 'Frost', text: 'Two switches are frozen, and the rails are ice', at: [2, 2, 250], frozen: ['doors', 'brakes'], ice: true, par: 30 },
  { id: 'thief', name: 'Something drinks', text: 'One of five never stops pulling. And there is no light at the coupling', at: [47, 4, 250], thief: ['lights', 'doors', 'lamps'], fuses: 3, dark: true, par: 38 },
];
