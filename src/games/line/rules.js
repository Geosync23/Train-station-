// THE GAME WITHOUT A PICTURE: the campaign, the desk, the Stand-in, the till, the regulars, the marks on the floor. Runs in node too.
import { PARTS, partById, FENCES, OFFERS, offerById, facPart, DAYS, RUSH, layOn, strip } from './plan.js';
import { facilities, trackPlatform, platforms, FLOOR } from '../../layout.js';
import { STATE } from '../../sim/motion.js';
import { Rng } from '../../sim/rng.js';
export const VER = 1, ON_TIME = 5;
const shopCats = ['food', 'retail', 'vending', 'lounge', 'lockers', 'toilets', 'onboard'];
export const fresh = () => ({ v: VER, day: 0, phase: 'plan', money: 250, regulars: 0, own: ['south'], posts: [], extra: false, days: [], friends: [], promises: [], asks: 0, best: null, worst: null, seed: 1 + Math.floor(Math.random() * 1e6) });
export class Campaign {
  constructor(save) { this.s = save || fresh(); this.desk = true; this.orders = new Map(); this.view = new Map(); this.heat = []; this.live = null; this.t = {}; this.say = () => { }; this.scan = 0; this.fell = 0; }
  // ---- what is open
  has(id) { return this.s.own.includes(id); }
  get parts() { return PARTS.filter(p => this.has(p.id)); }
  get tracks() { return this.parts.flatMap(p => p.tracks).sort((a, b) => a - b); }
  get lines() { return ['N', 'E', 'S'].filter(l => this.parts.some(p => p.line == l)); }
  auto(l) { return this.has('auto' + l + 3) ? 3 : this.has('auto' + l + 2) ? 2 : this.has('auto' + l + 1) ? 1 : 0; }
  hallOpen(k) { return this.parts.some(p => p.hall == k); } shedOpen(k) { return this.parts.some(p => p.shed == k); }
  facOpen(id) { if (id == 'espresso') return true; if (/^tvm/.test(id)) return id == 'tvm1' || id == 'tvm7' || this.has('machines'); if (offerById[id] && offerById[id].kind == 'shop') return this.has(id); const p = facPart(id); return !!p && this.has(p); }
  // rules handed to the simulation
  rules() {
    const C = this, solids = []; for (let k = 0; k < 4; k++) { const a = this.hallOpen(k), b = this.hallOpen(k + 1); if (a && b) continue; if (!a && !b) continue; for (const f of FENCES[`${k + 1}|${k}`]) solids.push([Math.min(f[0], f[2]) - .1, Math.min(f[1], f[3]) - .1, Math.max(f[0], f[2]) + .1, Math.max(f[1], f[3]) + .1]); }
    // everything behind the boards is out of bounds, floor and all
    for (let k = 0; k < 5; k++) if (!this.hallOpen(k)) for (let x = -61; x < -5; x += 1) { let z0 = null; for (let z = -50; z <= 50.5; z += .5) { const inn = z < 50 && strip(x + .5, z + .25) == k; if (inn && z0 === null) z0 = z; if (!inn && z0 !== null) { solids.push([x + .2, z0 + .3, x + .8, z - .3]); z0 = null; } } }
    const open = f => this.facOpen(f), doors = this.has('north');
    return { manual: true, solids, staffDoor: { x: -9, z: 48.2 }, home: [-12, 40], cars: .22 + .16 * this.parts.length, turns: () => this.turnsAtStart || [], closed: id => !open(id), late: u => u.gameLate || [0, ''], weather: () => DAYS[this.s.day].wx,
      seat: s => s.x < -5 ? this.hallOpen(strip(s.x, s.z)) : this.has('benches') && this.shedOpen(platforms.findIndex(p => Math.abs(p.z - s.z) < 6)), roam: (x, z) => x < -5 ? (x < -62 || this.hallOpen(strip(x, z))) : this.shedOpen(platforms.findIndex(p => Math.abs(p.z - z) < 6)),
      ways: { metro: doors ? ['metro0', 'metro1'] : ['metro1'], street: doors ? ['walk0', 'walk1'] : ['walk1'] },
      post: p => p.fac ? open(p.fac.id) : p.role == 'gateline' || p.role == 'dispatcher' ? this.shedOpen(p.k) : p.role == 'security' ? p.k == 3 || p.k == 2 && this.parts.length > 2 || this.parts.length > 4 : p.role == 'cleaner' ? p.k <= this.parts.length : true,
      gatePace: this.s.posts.includes('gates') ? .55 : 1, doorPace: this.s.posts.includes('platform') ? .6 : 1, pace: f => this.s.posts.includes('counter') && (f.type == 'coffee' || f.type == 'tvm' || f.type == 'bakery') ? .55 : 1,
      hook: (k, i, o) => this.hook(k, i, o) };
  }
  attach(sim) { this.sim = sim; this.W = sim.world; }
  // ---- a day begins: the morning is built standing up, trains already on the line
  begin() {
    const s = this.s, D = DAYS[s.day]; this.rnd = new Rng(s.seed * 31 + s.day * 977 + 5); this.phase = 'morning'; s.phase = 'morning'; this.start = 440; this.t0 = this.start * 3; this.turnsAtStart = this.plan(false, this.t0); this.day = { fares: 0, shops: 0, away: 0, left: 0, sent: 0, lateSum: 0, onTime: 0, moved: 0, waitMax: 0, regulars: 0, gaveup: 0, names: [], wants: {}, best: null, worst: null, ask: null, moods: 0, moodN: 0, sold: {}, helped: [] };
    this.heat = []; this.scan = 0; this.pend = []; this.holds = []; this.thanks = []; this.count = new Map(); this.orders.clear(); this.view.clear(); this.missedBy = new Map(); this.sim.setGame(this.rules()); this.sim.jump(D.week, s.day, this.start); this.snap = { ...this.W.stats.today.revenue }; this.dayStart = s.regulars; this.lateUp(); this.open(); return this;
  }
  plan(evening, t0) { return layOn({ day: this.s.day, evening, t0, tracks: this.tracks, parts: this.s.own, regulars: this.s.regulars, extra: this.s.extra, steam: this.has('steam'), rnd: () => this.rnd.next() }); }
  lateUp() { const D = DAYS[this.s.day]; for (const u of this.W.turns) if (!u.gameLate) { const l = this.rnd.next() < (D.late || 0) && !u.tag ? 6 + this.rnd.next() * 18 : 0; u.gameLate = [l, l ? this.rnd.pick(['sheep on the line', 'a door that would not shut', 'slow through the rain', 'somebody held it for a friend', 'waiting for a green light up the valley']) : '']; } }
  open() { this.end = this.t0 + RUSH + 25; this.rushTurns = this.W.turns.filter(u => u.state != 'done' && u.dep > this.t0); this.rushDone = false; }
  // the next rush hour is laid on while the clock runs ahead
  prepare(lead) { const W = this.W; this.t0 = W.now + lead; const L = this.sim.addTurns(this.plan(true, this.t0)); this.lateUp(); for (const u of L) { const r = u.out; if (r.empty) continue; W.pax.preparePending(r); W.warping = true; while (r.pp < r.pending.length && r.pending[r.pp][0] <= W.now) { const q = r.pending[r.pp++]; q[3] = 0; W.pax.spawnOne(r, q, W.now - q[0]); } W.warping = false; } this.phase = this.s.phase = 'evening'; this.open();
    this.holds = this.s.promises.filter(q => !q.done).map((q, k) => { const T = L.filter(u => !u.out.empty && u.type != 'bullet'), u = T[Math.min(T.length - 1, 1 + k * 2)]; q.done = 1; return u && { ...q, turn: u, at: u.dep - 88, i: -1, state: 'away' }; }).filter(Boolean); return L; }
  promises() { const W = this.W, X = W.pax; for (const h of this.holds || []) if (h.state == 'away' && W.now >= h.at) { const run = h.turn.out, i = X.party(run, { kind: 'business', people: [{ seed: h.seed, age: h.age, acc: h.acc }] }); h.state = 'gone'; if (i < 0) continue; h.i = i; h.state = 'coming'; const p = W.M.P[i]; p.ticket.bought = true; p.unticketed = false; X.enter(i); p.plan = [{ k: 'platform', text: 'Run for the train' }, { k: 'board', text: 'Get on it' }]; p.si = -1; W.log(i, 'The conductor promised to hold it'); } }
  promised(i, ok) { const h = (this.holds || []).find(q => q.i == i && q.state == 'coming'); if (!h) return; h.state = ok ? 'kept' : 'broken'; const n = ok ? 30 : -30; this.s.regulars = Math.max(0, this.s.regulars + n); this.day.kept = (this.day.kept || 0) + (ok ? 1 : 0); this.s.friends.push({ seed: h.seed, day: this.s.day, kind: 'promise', good: ok, line: ok ? 'caught the train that was held, as promised' : 'watched the promised train leave' }); this.say('promise', { ok, name: h.name, n }); }
  // ---- things that happened to people
  hook(k, i, o) {
    const W = this.W, A = W && W.M && W.M.A, P = W && W.M.P; if (!this.day || W.warping) return; const d = this.day, p = i >= 0 ? P[i] : null, at = i >= 0 && A.train[i] < 0;
    if (k == 'aboard') { const f = p.stopAt || !p.ticket ? 0 : p.ticket.price * (this.s.extra ? .75 : 1); d.fares += f; this.s.money += f; this.till = (this.till || 0) + f; p.gameTrain = o.id; this.promised(i, true); }
    else if (k == 'missed') { this.promised(i, false); if (p.run && !p.child) { d.left++; this.s.regulars = Math.max(0, this.s.regulars - 2); d.names.length < 60 && d.names.push({ seed: p.seed, what: 'missed', to: o.dest, at: W.clock() }); } this.mark(i, 'missed'); this.missedBy.set(o.id, (this.missedBy.get(o.id) || 0) + 1); this.emote(i, 'missed'); }
    else if (k == 'gaveup') { d.gaveup++; const w = o.type; d.wants[w] = (d.wants[w] || 0) + 1; this.mark(i, 'queue'); this.emote(i, 'gaveup'); if (p && !p.child && d.names.length < 60) d.names.push({ seed: p.seed, acc: A.acc[i], age: p.age, what: o.type, fac: o.name, at: W.clock() }); }
    else if (k == 'nothing') { for (const w of o) d.wants[w] = (d.wants[w] || 0) + 1; this.mark(i, 'want'); }
    else if (k == 'moved') { d.moved++; this.mark(i, 'moved'); this.emote(i, 'moved'); }
    else if (k == 'gone') { if (p.phase == 'exit') { d.moods += A.mood[i]; d.moodN++; } }
    else if (k == 'departed') this.departed(o); void at;
  }
  emote() { } mark(i, kind) { const A = this.W.M.A; if (A.train[i] >= 0 || this.heat.length > 1500) return; this.heat.push([Math.round(A.x[i] * 2) / 2, Math.round(A.z[i] * 2) / 2, kind]); }
  departed(t) {
    const d = this.day, W = this.W, A = W.M.A, late = Math.max(0, Math.round((W.now - t.turn.dep) / 3)), n = t.pax; d.sent++; d.lateSum += late; if (late <= ON_TIME) d.onTime++; let happy = 0; for (let i = 0; i < A.n; i++) if (A.alive[i] && A.train[i] == t.slot && A.role[i] == 0 && W.M.P[i].gameTrain == t.id && !W.M.P[i].child) { if (late <= ON_TIME ? A.mood[i] > .5 : late < 12 ? A.mood[i] > .72 : false) happy++; }
    d.away += n; this.s.regulars += happy; const rec = { num: t.number, dest: t.dest, late, aboard: n, happy, id: t.id, run: t.run.id, at: W.now, clock: W.clock(), track: t.track, done: false }; this.pend = (this.pend || []); this.pend.push(rec);
  }
  settle(r) { const m = this.missedBy.get(r.run) || 0; r.left = m; r.done = true; const score = r.aboard + r.happy - m * 6 - r.late * 4, d = this.day; if (!d.best || score > d.best.score) d.best = { ...r, score }; if (!d.worst || score < d.worst.score) d.worst = { ...r, score }; this.say('sent', r); }
  // ---- the desk
  key(t) { return t.id; }
  order(t, n) { const r = this.W.T.setRoute(t, n); if (r.ok) { this.orders.delete(t.id); this.say('set', { t, n, who: 'you' }); return r; } if (this.auto(t.line) >= 1 && (r.why == 'throat' || r.why == 'platform')) { this.orders.set(t.id, n); return { ...r, kept: true }; } return r; }
  flag(t) { if (t.turn.tag == 'royal') return { ok: false, why: 'royal' }; const r = this.W.T.send(t); if (r.ok) { this.orders.delete(t.id); this.say('flag', { t, who: 'you' }); return r; } if (this.auto(t.line) >= 1 && (r.why == 'throat' || r.why == 'ahead')) { this.orders.set(t.id, 'go'); return { ...r, kept: true }; } return r; }
  choose(t) { const T = this.W.T; let r = T.tryRoute(t, t.track); if (r.ok) return t.track; if (r.why == 'throat') return 0; const own = this.tracks.filter(n => n != t.track).sort((a, b) => (trackPlatform(a) == trackPlatform(t.track) ? 0 : 1) - (trackPlatform(b) == trackPlatform(t.track) ? 0 : 1)); for (const n of own) if (T.tryRoute(t, n).ok) return n; return 0; }
  coming(run) { return this.count.get(run) || { hall: 0, plat: 0, door: 0 }; }
  runDesk() {
    const W = this.W, T = W.T, slow = this.has('standin') ? .55 : 1; for (const t of W.trains.slice()) { const a = this.auto(t.line), o = this.orders.get(t.id);
      if (t.dir == 'in' && !t.cleared) { const home = t.r.secs[t.r.secs.length - 2].s0, near = home - t.s; if (near < 60 && t.speed < .5) { const w = t.homeSince ? W.now - t.homeSince : 0; t.homeSince ||= W.now; t.homeWait = w; this.day.waitMax = Math.max(this.day.waitMax, w); if (w > (t.grumble || 15)) { t.grumble = (t.grumble || 15) + 15; for (let i = 0; i < W.M.A.n; i++) if (W.M.A.alive[i] && W.M.A.train[i] == t.slot && W.M.A.role[i] == 0) W.feel(i, -.05, 'sat outside the station, looking at it'); } }
        if (o > 0) { if (near < 420 && T.setRoute(t, o).ok) { this.orders.delete(t.id); this.say('set', { t, n: o, who: 'memory' }); } continue; }
        const wait = t.homeWait || 0, who = a >= 2 ? 'auto' : 'standin'; if (a >= 2 ? near < 230 && (T.tryRoute(t, t.track).ok || wait > 7) : wait > (this.desk ? 48 : 22) * slow) { const n = this.choose(t); if (n && T.setRoute(t, n).ok) this.say('set', { t, n, who }); } }
      else if (t.turn.tag == 'royal') { if (t.atPlatform && this.day.royalLate === undefined) { this.day.royalLate = Math.max(0, Math.round((t.arrivedAt - t.turn.arr) / 3)); this.day.royalAt = this.W.hm(t.arrivedAt); this.say('royal', { late: this.day.royalLate, t }); } }
      else if (t.atPlatform && t.state == 'boarding' && !t.flag) { if (o == 'go') { if (T.send(t).ok) { this.orders.delete(t.id); this.say('flag', { t, who: 'memory' }); } continue; } const over = W.now - t.turn.dep, c = this.coming(t.run.id); if (a >= 3 ? over >= -1 && (over > (c.plat + c.door > 4 ? 22 : 6) || c.plat + c.door == 0) : over > (this.desk ? 42 : 24) * slow) { if (T.send(t).ok) this.say('flag', { t, who: a >= 3 ? 'auto' : 'standin' }); } } }
  }
  // ---- keep count, every half second of station time
  tick() {
    const W = this.W; if (!this.day || W.now < this.scan) return; this.scan = W.now + .5; const A = W.M.A, P = W.M.P, C = this.count = new Map();
    for (let i = 0; i < A.n; i++) { if (!A.alive[i] || A.role[i] || A.train[i] >= 0) continue; const p = P[i]; if (!p.run || p.stopAt) continue; let c = C.get(p.run.id); if (!c) C.set(p.run.id, c = { hall: 0, plat: 0, door: 0 }); if (A.state[i] == STATE.boarding) c.door++; else if (A.x[i] > -4.5) c.plat++; else c.hall++; }
    if ((this.qn = (this.qn || 0) + 1) % 16 == 0) for (let i = 0; i < A.n; i++) if (A.alive[i] && A.state[i] == STATE.queue && W.now - P[i].joinT > 25) this.mark(i, 'queue');
    const r = W.stats.today.revenue; let sum = 0; for (const k of shopCats) sum += r[k] - (this.snap[k] || 0); const add = sum - this.day.shops; if (add > 0) { this.day.shops = sum; this.s.money += add; this.till = (this.till || 0) + add; }
    this.promises(); if (this.phase == 'morning' || this.phase == 'evening' || this.phase == 'ride' || this.phase == 'lapse') this.runDesk(); if (this.pend) for (const q of this.pend) if (!q.done && W.now > q.at + 6) this.settle(q); if (this.pend && this.pend.length && this.pend[0].done) this.pend.shift();
    if (!this.rushDone && this.rushTurns && this.rushTurns.every(u => u.state == 'done' || u.state == 'cancelled' || (u.train && u.train.dir == 'out' && !u.train.atPlatform && u.train.s - u.train.length > u.train.r.secs[1].s1) || (u.tag == 'royal' && this.day.royalLate !== undefined && W.now > u.train?.arrivedAt + 12))) this.rushDone = true;
  }
  get left() { return this.rushTurns ? this.rushTurns.filter(u => !(u.state == 'done' || u.state == 'cancelled' || (u.train && (u.train.flag || u.train.dir == 'out' && !u.train.atPlatform)))).length : 0; }
  // ---- the ask, the books, the night
  askNow() { const a = DAYS[this.s.day].ask, d = this.day, v = { left: d.left, delay: d.sent ? Math.round(d.lateSum / d.sent * 10) / 10 : 0, moved: d.moved, wait: Math.round(d.waitMax / 3), away: d.away, royal: d.royalLate ?? null }[a.id], n = a.id == 'wait' ? a.n / 3 : a.n; return { ...a, v, lim: n, ok: a.id == 'away' ? v >= n : a.id == 'royal' ? v !== null && v <= n : v < n + (a.id == 'left' ? 0 : a.id == 'delay' ? 0 : 1) }; }
  close() { const s = this.s, d = this.day; d.ask = this.askNow(); if (d.ask.ok) { s.money += d.ask.win; s.asks++; } d.upkeep = 150 * this.parts.length + 40 * OFFERS.filter(o => o.kind == 'shop' && this.has(o.id)).length; s.money = Math.max(0, s.money - d.upkeep); d.regulars = s.regulars - this.dayStart; const row = { ...d, name: DAYS[s.day].name, heat: this.heat, names: d.names.slice(0, 40), avg: d.sent ? Math.round(d.lateSum / d.sent * 10) / 10 : 0 }; s.days = s.days.map(q => ({ ...q, heat: [], names: q.names.slice(0, 4) })); s.days.push(row); for (const q of [d.best]) if (q && (!s.best || q.score > s.best.score)) s.best = { ...q, day: row.name }; for (const q of [d.worst]) if (q && (!s.worst || q.score < s.worst.score)) s.worst = { ...q, day: row.name }; s.phase = 'night'; this.phase = 'night'; return row; }
  canBuy(o) { const s = this.s; if (this.has(o.id)) return 'have'; if (o.needs && !this.has(o.needs)) return 'needs'; if (o.kind == 'shop' && !this.has(o.part)) return 'part'; if (o.kind == 'auto' && !this.lines.includes(o.line)) return 'line'; if (o.regulars && s.regulars < o.regulars) return 'regulars'; if (s.money < o.cost) return 'money'; return 'ok'; }
  buy(id) { const o = offerById[id]; if (this.canBuy(o) != 'ok') return false; this.s.money -= o.cost; this.s.own.push(id); return true; }
  wanted(o) { const d = this.s.days[this.s.days.length - 1]; if (!d) return 0; return o.want ? d.wants[o.want == 'ticket' ? 'tvm' : o.want] || 0 : 0; }
  nextDay() { this.s.day++; this.s.phase = 'plan'; this.phase = 'plan'; this.s.posts = []; this.s.extra = false; }
  get won() { const d = this.s.days[5]; return !!(d && d.ask && d.ask.v !== null && this.has('fast')); }
}
