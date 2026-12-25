// THE TOWN AT THE DOOR: people really come from somewhere. This file walks them along the pavements, decides who takes which means of transport, and hands them to the station and back.
// Vehicles: townroads.js. Bicycles: townbikes.js. Residents, shops, animals: townfolk.js. Every position: ../town/plan.js.
import * as PLAN from '../town/plan.js';
import { STATE, POSE, ACC } from './motion.js';
import { ACT } from './acts.js';
import { homeOf } from './text.js';
import { createRoads } from './townroads.js';
import { createBikes } from './townbikes.js';
import { createFolk } from './townfolk.js';
const { nodes: N, edges: E } = PLAN.paths, ID = PLAN.nodeId;
export const TOWN_ACT = 60, townSolids = PLAN.solids;
// ---- pavements as a graph; one shortest-path tree per destination
const adj = N.map(() => []); E.forEach(([a, b, w, k], i) => { const L = Math.hypot(N[a][0] - N[b][0], N[a][1] - N[b][1]), c = L + (k == 'cross' ? 7 : 0); adj[a].push({ to: b, L, c, w, k, i }); adj[b].push({ to: a, L, c, w, k, i }); });
const trees = new Map();
function tree(to) { let t = trees.get(to); if (t) return t; const d = N.map(() => 1e9), via = N.map(() => null), done = new Uint8Array(N.length); d[to] = 0; for (; ;) { let u = -1; for (let i = 0; i < N.length; i++) if (!done[i] && d[i] < 1e9 && (u < 0 || d[i] < d[u])) u = i; if (u < 0) break; done[u] = 1; for (const e of adj[u]) if (d[u] + e.c < d[e.to]) { d[e.to] = d[u] + e.c; via[e.to] = adj[e.to].find(q => q.i == e.i); } } trees.set(to, t = { d, via }); return t; }
export const pathLen = (a, b) => tree(b).d[a];
const near = (x, z) => { let b = 0, bd = 1e9; for (let i = 0; i < N.length; i++) { const d = Math.hypot(N[i][0] - x, N[i][1] - z); if (d < bd) { bd = d; b = i; } } return b; };
// places where the forecourt and the town meet: people switch between free walking and pavements here
const PORTALS = [['portal', 2.4], ['tramGate', .9], ['bus', 1.5], ['taxi', 1.5], ['north', .8], ['walk0', 1.2], ['walk1', 1.2]].map(([k, w]) => ({ k, node: ID[k], x: N[ID[k]][0], z: N[ID[k]][1], w }));
// zebras: what crosses them decides when it is safe
const kindOf = ([a, b, , k]) => { if (k != 'cross') return null; const [x0, z0] = N[a], [x1, z1] = N[b], z = (z0 + z1) / 2, lo = Math.min(x0, x1), hi = Math.max(x0, x1); if (Math.abs(z) < 60 && lo < -138 && hi > -135) return 'tram'; if (Math.abs(z) < 60 && hi > -133) return 'light'; if (hi > -109) return 'lot'; return 'side'; };
const CROSS = E.map((e, i) => { const k = kindOf(e); if (!k) return null; const [a, b] = e, z = (N[a][1] + N[b][1]) / 2; return { i, kind: k, light: k == 'light' ? (z < -20 ? 2 : z > 10 ? 1 : 0) : -1, x0: Math.min(N[a][0], N[b][0]), x1: Math.max(N[a][0], N[b][0]), z0: Math.min(N[a][1], N[b][1]), z1: Math.max(N[a][1], N[b][1]), half: e[2] / 2, on: 0, x: (N[a][0] + N[b][0]) / 2, z }; });
export const LIGHTS = [{ id: 'axis', z: 0, half: 3.4 }, { id: 'tram stop', z: 22, half: 1.9 }, { id: 'park gate', z: -47, half: 1.9 }];
const PER = 29, GREEN = 14, CLEAR = 22; // seconds of one round of the pedestrian lights: people, clearing, cars
export const WAY_NAME = { metro: 'U-Bahn', tram: 'tram', bus: 'bus', taxi: 'taxi', bike: 'bicycle', street: 'foot', car: 'car', dropoff: 'car' };
export function createTown(W) {
  const { A, H, P } = W.M, M = W.M, X = W.pax, rng = W.rng;
  const born = !W.G, isOn = () => W.G && W.G.town !== undefined ? !!W.G.town : born; // a game laid on at creation plays without the town, one switched on later keeps it
  const T = W.town = { on: isOn(), plan: PLAN, noon: 0, market: 0, count: 0, crossings: CROSS.filter(Boolean), lights: LIGHTS.map(l => ({ ...l, walk: false, cars: true })), ID, N, near, pathLen, today: null };
  const walking = new Set(), bridge = new Set(); T.walking = walking;
  // ---- walking the pavements: straight from corner to corner, each keeping to an own line on the right-hand side
  T.send = (i, to, fin, cb, from = -1) => { const p = P[i]; p.tw = { cross: p.tw ? p.tw.cross : null, at: from < 0 ? near(A.x[i], A.z[i]) : from, to, fin: fin || null, cb, e: null, side: p.tw ? p.tw.side : .1 + rng.next() * .9, mode: 'walk', fresh: true }; A.state[i] = STATE.walk; H.run[i] = 1; step(i); };
  const open = c => c.kind == 'light' ? T.lights[c.light].walk : c.kind == 'tram' ? T.roads.tramClear(c) : c.kind == 'lot' ? T.roads.lotClear(c) : true;
  function step(i) {
    const p = P[i], t = p.tw; if (!t) return;
    if (t.fresh) { t.fresh = false; const q = N[t.at], d = Math.hypot(q[0] - A.x[i], q[1] - A.z[i]); if (d > 3.2) return M.direct(i, q[0] + (rng.next() - .5) * .8, q[1] + (rng.next() - .5) * .8, TOWN_ACT, q[2]); }
    if (t.at === t.to) { if (t.fin && !t.last) { t.last = 1; return M.direct(i, t.fin.x, t.fin.z, TOWN_ACT, t.fin.y ?? 1); } const cb = t.cb; t.cb = null; if (cb) t.mode = 'done'; if (t.fin && t.fin.ry !== undefined) H.fry[i] = t.fin.ry; A.pose[i] = POSE.stand; if (cb) cb(i); return; }
    const e = tree(t.to).via[t.at]; if (!e) { t.at = t.to; return step(i); } const c = CROSS[e.i];
    if (c && !W.warping && !open(c)) { c.since ??= W.now; t.mode = 'kerb'; A.pose[i] = POSE.stand; A.state[i] = STATE.wait; H.mv[i] = 0; const q = N[e.to]; H.fry[i] = Math.atan2(q[0] - A.x[i], q[1] - A.z[i]); H.wake[i] = W.now + .35 + rng.next() * .5; return; }
    const a = N[t.at], b = N[e.to], L = e.L || 1, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, off = e.w * .46 * t.side; let back = 0; if (e.to !== t.to) { const n = tree(t.to).via[e.to], cn = n && CROSS[n.i]; if (cn && !c) back = Math.min(L * .4, rng.next() * 2.4); else if (cn && c) back = rng.next() * 1.2; }
    if (c) { if (W.now - c.since > 14) c.open = W.now + 3; c.since = undefined; } if (t.cross) offCross(i); t.mode = 'walk'; A.state[i] = STATE.walk; t.e = e; t.at = e.to; if (c) { c.on++; t.cross = c; walking.add(i); H.holdT[i] = 0; } if (e.k == 'bridge') bridge.add(i); M.direct(i, b[0] - dz * off - dx * back, b[1] + dx * off - dz * back, TOWN_ACT, b[2]);
  }
  const offCross = i => { const t = P[i] && P[i].tw; if (t && t.cross) { t.cross.on--; t.cross = null; walking.delete(i); } bridge.delete(i); }; T.offCross = offCross;
  T.arrive = i => { const t = P[i] && P[i].tw; if (!t) return; offCross(i); step(i); };
  T.think = i => { const p = P[i], t = p.tw; if (t.mode == 'kerb') return step(i); if (t.mode == 'boss') { const b = P[p.boss]; if (b && b.tw && b.tw.mode != 'left') { H.wake[i] = W.now + .8; return; } return T.hand(i); } if (t.think) return t.think(i); };
  T.wait = (i, think, sec, mode = 'wait') => { const t = P[i].tw ||= {}; t.mode = mode; t.think = think; H.mv[i] = 0; H.wake[i] = W.now + sec; };
  // ---- into the station: from here on pax.js looks after them
  T.hand = i => { const p = P[i]; if (p.boss >= 0 && P[p.boss] && P[p.boss].tw) { p.tw.mode = 'boss'; A.state[i] = STATE.linger; A.pose[i] = POSE.stand; H.wake[i] = W.now + .8; return; } offCross(i); p.tw = null; A.y[i] = 1; A.state[i] = STATE.walk; if (A.role[i] == 0) { X.flow(p.way, 'hall'); count('in', p.way); } X.arrive(i, ACT.STEP); };
  T.joined = i => { const p = P[i]; offCross(i); p.tw = null; if (A.role[i] == 0) { X.flow(p.way, 'hall'); count('in', p.way); } };
  const count = (d, way, n = 1) => { const q = T.today[d]; q[way] = (q[way] || 0) + n; }; T.tally = count;
  const portalFor = (from, x = -70, z = 0) => { let b = null, bs = 1e9; for (const q of PORTALS) { const s = pathLen(from, q.node) + Math.hypot(q.x - x, q.z - z) * 1.02; if (s < bs) { bs = s; b = q; } } return b; }; T.portalFor = portalFor;
  T.walkIn = (i, from, fin0) => { const q = portalFor(from); T.send(i, q.node, null, T.hand, from); return q; };
  // ---- how people travel to and from the station. The U-Bahn stays the strongest line.
  const MIX = { business: { metro: 4.2, taxi: 2.6, tram: 1.3, bus: .5, street: 1.5, bike: .3 }, tourist: { metro: 4.4, taxi: 1.5, tram: 2.4, bus: .9, street: 1.8 }, family: { metro: 4.4, taxi: 1.2, tram: 2.4, bus: 1.2, street: 1.8 }, senior: { metro: 2.4, taxi: 1.8, tram: 2.8, bus: 1.6, street: 1 }, commute: { metro: 5, taxi: .2, tram: 1.7, bus: 1, street: 1.9, bike: 1 }, student: { metro: 4.4, taxi: .05, tram: 1.8, bus: 1.2, street: 2, bike: 1.5 }, leisure: { metro: 5, taxi: .4, tram: 1.8, bus: .8, street: 2.2, bike: .5 } };
  const wet = () => { const w = W.weather(); return w.kind == 'rain' || w.kind == 'snow' ? w.amount : 0; }; T.wet = wet;
  const wayOf = (kind, g, out, t = W.now) => { const w = { ...(MIX[kind] || MIX.leisure) }, r = wet(), m = ((t - W.day0) / 3 % 1440 + 1440) % 1440; if (out || g > 1) w.bike = 0; else if (w.bike) w.bike *= (1 - .75 * r) * (W.time.season == 'winter' ? .5 : 1); w.street *= 1 - .4 * r; w.taxi *= 1 + .6 * r; if (m < 315 || m > 1420) { w.tram = w.bus = 0; w.taxi *= 2; } return rng.weighted(w); };
  // a party that has to be on the forecourt at time `at`: when and where does it set out? null = by U-Bahn, handled by pax.js
  T.arrange = (kind, at, g) => { const way = wayOf(kind, g, false, at - 60); if (way == 'metro') return null;
    if (way == 'street') { const h = g < 3 && T.folk.places.way() || T.folk.door(), q = portalFor(h.node), L = (pathLen(h.node, q.node) + 8) * (h.harbour ? 1.15 : 1); return { way, at: at - L / 1.38 - 5, home: h }; }
    if (way == 'tram' || way == 'bus') { const t = T.roads.tripFor(way, at); return t ? { way, at: t.t - 40, trip: t } : null; }
    if (way == 'taxi') return T.roads.taxiRoom() ? { way, at: at - 105 } : null;
    if (way == 'bike') return { way, at: at - 100 }; return null; };
  T.come = (run, q, el) => { const j = q[3]; if (!T.on || !j || !j.way) return false; if (j.way == 'tram' || j.way == 'bus') return T.roads.ride(j.trip, { run, kind: q[1], n: q[2] }, el); if (j.way == 'taxi') return T.roads.bookTaxi({ run, kind: q[1], n: q[2] }, el); if (j.way == 'bike') return T.bikes.rideIn(run, q[1], el);
    const g = party(run, q[1], q[2], 'street', el); if (!g) return true; const h = j.home; g.forEach((k, n) => { M.put(k, h.x + (n % 2) * .5, h.z + (n >> 1) * .5, h.ry || 0, N[h.node][2]); P[k].came = `On foot from ${h.name}`; W.log(k, `Set out on foot from ${h.name}`); }); start(g, h.node, el); return true; };
  // create travellers with a train to catch; `el` seconds ago when filling a jump
  const party = (run, kind, n, way, el = 0) => { const T0 = W.now; W.now -= el; const i = X.party(run, { kind, max: n }); W.now = T0; if (i < 0) return null; const g = [i, ...(P[i].kids || [])]; for (const k of g) P[k].way = way; return g; }; T.party = party;
  // the party stands at `node`: plan the day, walk to the forecourt
  const start = (g, node, el = 0) => { const i = g[0], T0 = W.now; W.now -= el; X.plan(i); W.now = T0; for (const k of g) if (k != i) { P[k].plan = P[i].plan.map(s => ({ ...s })); P[k].si = -1; } const s = .2 + rng.next() * .6; g.forEach((k, n) => { P[k].tw = { side: Math.min(1, s + n * .16) }; T.walkIn(k, node); }); if (el > .5) { T.forward(g, el); } }; T.start = start;
  // jump helper: the whole party has been walking for `el` seconds
  T.forward = (g, el) => { const i = g[0]; X.forward(i, el); const t = A.alive[i] && P[i] && P[i].tw; if (!t) return; g.forEach((k, n) => { if (!n || !A.alive[k]) return; M.put(k, A.x[i] - (n % 2 ? .7 : 0), A.z[i] + .6 * (n >> 1), A.ry[i], A.y[i]); T.send(k, t.to, null, T.hand, t.at); }); };
  // ---- and home again
  T.exitFor = i => { if (!T.on) return null; const p = P[i]; const b = T.bikes.exitFor(i); if (b) return b; let way = wayOf(p.kind, 1 + (p.kids ? p.kids.length : 0), true); if (way == 'taxi' && T.roads.taxiQueue() + T.roads.heading('taxi', -1) > 9) { way = 'tram'; W.log(i, 'The taxi queue is too long'); } let stop = null; if (way == 'tram' || way == 'bus') { stop = T.roads.stopFor(way, homeOf(p.seed)); if (!stop) way = 'metro'; } if (stop || way == 'taxi') T.roads.heading(stop ? stop.id : 'taxi', i); if (way == 'metro') { p.way = 'metro'; p.goes = 'Home by U-Bahn'; return null; }
    p.way = way; const home = way == 'street' ? T.folk.places.way() || T.folk.door() : null, node = way == 'street' ? home.node : way == 'taxi' ? ID.taxi : stop.node; const q = portalFor(node, A.train[i] >= 0 ? -40 : A.x[i], A.train[i] >= 0 ? 0 : A.z[i]); p.goes = way == 'street' ? home.harbour ? 'On foot, with a look at the harbour first' : `On foot to ${home.name}` : way == 'taxi' ? 'Home by taxi' : `Home by ${stop.label}`; return { id: 'town', kind: 'town', way, name: p.goes, x: q.x, z: q.z, w: q.w, q, node, home, stop }; };
  T.out = (i, e) => { const p = P[i]; p.goes ||= e.name; p.tw = { side: .1 + rng.next() * .9 }; if (e.way == 'bike') return T.bikes.unlock(i, e); if (e.way == 'taxi') return T.roads.joinTaxi(i, e); if (e.way == 'street') { if (e.home.harbour) return T.send(i, e.node, null, T.folk.places.linger, e.q.node); if (p.boss < 0 && !p.child && rng.chance(.1) && T.folk.onTheWay(i, e)) return; return T.send(i, e.node, e.home, T.gone, e.q.node); } T.send(i, e.node, null, k => T.roads.waitAt(k, e.stop), e.q.node); };
  T.gone = i => { const p = P[i]; if (!p) return; offCross(i); if (p.tw) p.tw.mode = 'left'; if (A.role[i] != 4) { if (A.role[i] == 0) count('out', p.way); return X.gone(i); } T.folk.drop(i); M.release(i); };
  // no tram any more tonight: choose something else
  T.other = (i, why = 'Nothing came', to) => { const p = P[i]; if (A.role[i] == 4) return T.folk.goHome(i); const home = p.goes2 = to || T.folk.door(); p.tw.since = null; p.tw.think = null; p.way = 'street'; p.goes = `On foot to ${home.name}, because waiting took too long`; W.log(i, `${why}. Walking instead.`); W.feel(i, -.05, why.toLowerCase()); T.send(i, home.node, home, T.gone); };
  // ---- what cars have to look out for: 2 = red light, 1 = somebody on the road
  T.inWay = (x, z, c) => { if (x > -106.5 || x < -131) return 0; if (Math.abs(z) < 60) for (const l of T.lights) if (Math.abs(z - l.z) < l.half) { if (!l.cars && !(Math.abs(c.z - l.z) < l.half + c.len / 2 - .3)) return 2; for (const i of walking) if (Math.abs(A.x[i] - x) < 1.7 && Math.abs(A.z[i] - z) < 1.5) return 1; return 0; } if (Math.abs(z) > 60) { if (x > -121 && T.bikes.at(x, z)) return 1; if (x > -110) for (const i of walking) if (Math.abs(A.x[i] - x) < 1.5 && Math.abs(A.z[i] - z) < 1.5) return 1; } return 0; };
  T.reset = minute => { T.on = isOn(); walking.clear(); bridge.clear(); for (const c of T.crossings) { c.on = 0; c.since = undefined; c.open = 0; } T.today = { in: {}, out: {}, late: 0, takings: 0, taxiFares: 0, unjams: 0, ghosts: 0, gaveUp: 0 }; T.yesterday = null; T.roads.reset(minute); T.bikes.reset(minute); T.folk.reset(minute); };
  T.populate = () => { if (!T.on) return; T.roads.populate(); T.folk.populate(); };
  T.newDay = () => { T.yesterday = T.today; T.today = { in: {}, out: {}, late: 0, takings: 0, taxiFares: 0, unjams: 0, ghosts: 0, gaveUp: 0 }; T.roads.newDay(); T.folk.newDay(); };
  T.returning = (t, left) => T.on ? T.bikes.returning(t, left) : 0;
  // ---- noon: the clock tower plays for 24 seconds and the square stands still
  function noon() { const m = W.minute(), was = T.noon; T.noon = m >= 720 && m < 728 ? Math.min(1, Math.max(.001, (m - 720) / 8)) : 0; if (T.noon && !was && m < 721) { const c = PLAN.clock, h = W.now + 24; let n = 0; for (let i = 0; i < A.n; i++) { if (!A.alive[i] || A.train[i] >= 0 || A.state[i] == STATE.inside || A.state[i] == STATE.sit || A.role[i] == 1 || A.x[i] > -62.5 || A.x[i] < -200 || Math.abs(A.z[i]) > 62) continue; const p = P[i]; if (!p || p.tw && (p.tw.cross || p.tw.noNoon) || H.act[i] == ACT.GATETHRU || p.run && p.phase == 'depart' && p.run.sched - W.now - X.walkNeed(i) < 34 || rng.chance(.07)) continue; H.hold[i] = W.now + rng.next() * 3.5; H.holdT[i] = h - rng.next() * 6; H.holdR[i] = Math.atan2(c.x - A.x[i], c.z - A.z[i]); n++; if (rng.chance(.15)) W.log(i, 'Stopped to watch the clock tower at noon'); } W.event('noon', `Twelve o'clock. ${n} people on the square look up at the clock tower.`, { x: c.x, z: c.z }); T.watchers = n; } }
  T.tick = dt => {
    if (!T.on) return; const n = W.tickNo; T.lights.forEach((l, k) => { const q = (W.now + k * 11) % PER; l.walk = q < GREEN; let on = 0; if (q >= CLEAR - 2) for (const c of T.crossings) if (c.light == k) on += c.on; l.cars = q >= CLEAR - 2 && q < PER - 1 && (!on || q > CLEAR + 4); });
    for (const i of bridge) { const b = PLAN.park.bridge, u = (A.z[i] - b.z0) / (b.z1 - b.z0); if (A.alive[i]) A.y[i] = u > 0 && u < 1 ? 1 + .9 * Math.sin(Math.PI * u) : 1; else bridge.delete(i); }
    T.roads.tick(dt); T.bikes.tick(dt); T.folk.tick(dt); if (n % 5 == 0) noon(); if (n % 10 == 1) { let c = 0; for (let i = 0; i < A.n; i++) if (A.alive[i] && (A.role[i] == 4 || P[i] && P[i].tw)) c++; T.count = c; W.maxAgents = 3600 + Math.min(c, 1900); } };
  // ---- words
  T.stateText = i => { const p = P[i], t = p.tw; if (H.holdT[i] > W.now && H.hold[i] <= W.now) return 'Looking up at the clock tower'; const s = T.bikes.text(i) || T.folk.text(i) || T.roads.text(i); if (s) return s; if (t.mode == 'kerb') return t.e && CROSS[tree(t.to).via[t.at]?.i]?.kind == 'tram' ? 'Letting the tram pass' : 'Waiting for the green light'; if (t.mode == 'boss') return `Waiting for ${W.nameOf(p.boss)}`; if (p.phase == 'exit') return p.goes ? `${p.goes}` : 'Walking home'; return `Walking to the station${p.run ? ` for the ${W.hm(p.run.sched)}` : ''}`; };
  // how they came, how they will get home
  T.travel = i => { const p = P[i]; if (A.role[i] == 1 || A.role[i] == 2) return null; const wn = { metro: 'By U-Bahn', car: 'By car, parked here', dropoff: 'Dropped off by car' }, train = p.fromLine || p.phase == 'ride' && !p.boardedAt; const came = p.came || (p.greeter >= 0 && !p.run || train ? 'By train' : wn[p.way] || 'By U-Bahn'); let home = p.goes; if (!home) home = p.bike ? 'By bicycle: it is waiting in the rack' : p.carObj ? 'By car: it is waiting in the car park' : p.run && p.run.dir == 'out' ? `By train, then the same way back: ${{ metro: 'U-Bahn', tram: 'tram', bus: 'bus', taxi: 'taxi', street: 'on foot', bike: 'bicycle', car: 'car', dropoff: 'U-Bahn' }[p.way] || 'U-Bahn'}` : 'Not decided yet'; return { came, home }; };
  T.info = id => T.on || PLAN.shops.some(s => s.id == id) ? T.roads.info(id) || T.bikes.info(id) || T.folk.info(id) : null;
  T.roads = createRoads(W, T); T.bikes = createBikes(W, T); T.folk = createFolk(W, T);
  // what the page and the renderer read
  T.view = { get on() { return T.on; }, get noon() { return T.noon; }, get market() { return T.market; }, get count() { return T.count; }, get today() { return T.today; }, get yesterday() { return T.yesterday; }, lights: T.lights, crossings: T.crossings, trams: T.roads.trams, buses: T.roads.buses, get harbourBus() { return T.folk.places.bus; }, get gardenOpen() { return T.folk.places.gardenOpen(); }, taxis: T.roads.taxis, stops: T.roads.stops, bikes: T.bikes.list, shops: T.folk.shops, dogs: T.folk.dogs, ducks: T.folk.ducks, swings: T.folk.swings, get musician() { return T.folk.musician; }, board: n => T.roads.board(n) };
  return T;
}
