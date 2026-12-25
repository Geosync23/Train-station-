// A LONG STAND BY TIMETABLE, for a story that follows one train: its departure is moved ahead of time, as a real change of the timetable, so nobody is late and
// nobody is cross. Trains that wanted the platform go to another one. scene(s) says what comes next; the departure is placed to fit it; release() sends the train off soon.
import { lines, conflicts } from '../network.js';
import { regionOf } from './nav.js';
import { STATE } from './motion.js';
const LEAD = 45, AHEAD = 75, MOST = 900, SHUT = 8; // s before leaving in a scene about leaving; spare time in any other; longest stand; how long the doors may stay shut between two scenes
export function createStands(W) {
  const S = new Set(), { A, H, P } = W.M, O = {}, over = u => u.state == 'done' || u.state == 'cancelled'; O.reset = () => S.clear(); O.list = S;
  // ---- the timetable itself
  O.retime = (u, dep) => { const t = u.train, d = dep - u.dep; if (!d) return; u.dep = dep; u.d += d; u.out.sched = dep; u.out.t1 += d; const e = W.stats.timetable && W.stats.timetable.find(q => q.id == u.id); if (e) { e.dep += d / 3; e.mapOut += d / 3; } if (t && !t.gone) { t.sched.dep = dep / 3; t.est.dep = dep / 3; if (t.next) t.next.dep = dep / 3; } };
  const from = q => q.train ? q.train.atPlatform ? 0 : Math.max(q.arr, q.train.est.arr * 3) : q.arr + (q.late || 0), till = q => Math.max(q.dep, from(q) ? from(q) + 66 : W.now), hits = (q, n, a, b, not) => W.turns.filter(o => o !== q && o !== not && !over(o) && o.track == n && !(o.train && o.train.dir == 'out' && !o.train.atPlatform) && from(o) - 50 < b + 40 && till(o) + 40 > a - 50);
  const movable = q => !q.depot && !(q.train && (q.train.atPlatform || q.train.dir == 'out' || q.train.cleared || q.train.auth >= q.train.r.secs.length - 2));
  function place(q, u, deep) { if (!movable(q)) return false; const N = lines[q.line].serves.filter(n => n != q.track && n != u.track && !(W.G && W.G.track && !W.G.track(n, q.train))); for (const n of N) if (!hits(q, n, from(q), till(q), u).length && W.T.moveTo(q, n)) return true; if (deep > 0) for (const n of N) { const L = hits(q, n, from(q), till(q), u); if (L.length < 3 && L.every(movable) && L.every(o => place(o, u, deep - 1)) && !hits(q, n, from(q), till(q), u).length && W.T.moveTo(q, n)) return true; } return false; }
  const clearWay = u => { for (const q of hits(u, u.track, from(u), u.dep, null)) if (from(q) >= from(u)) place(q, u, 2); };
  // a minute in which the way out is free: arrivals over the same crossings and other lines are avoided, trains of the same line step aside a little
  const atPlat = q => q.train && !q.train.gone && q.train.atPlatform, leaves = q => Math.max(q.dep, W.now);
  function slot(u, dep) { const mine = `T${u.track}${u.line}out`, C = conflicts[mine] || [], busy = []; for (const q of W.turns) { if (q === u || over(q)) continue; if (!atPlat(q) && !(q.train && q.train.dir == 'out') && C.includes(`T${q.track}${q.line}in`)) busy.push([from(q) - 48, from(q) - 7, 10]); if ((!q.train || q.train.dir == 'in' || atPlat(q)) && !q.out.empty) { if (q.line == u.line) busy.push([leaves(q) - 2, leaves(q) + 38, 7]); else if (C.includes(`T${q.track}${q.line}out`)) busy.push([leaves(q), leaves(q) + 40, 6]); } }
    let best = dep, bc = 1e9; for (let d = 0; d <= 30; d += 3) { let c = d * .06; for (const [a, b, w] of busy) if (a < dep + d + 12 && b > dep + d) c += w; if (c < bc) { bc = c; best = dep + d; } } return best; }
  function aside(u) { let next = u.dep + 42; for (const q of W.turns.filter(q => q !== u && !over(q) && q.line == u.line && !q.out.empty && !q.home && !(q.train && q.train.dir == 'out' && (!q.train.atPlatform || !q.train.doorsWanted)) && q.dep > u.dep - 34 && q.dep < u.dep + 42).sort((a, b) => a.dep - b.dep)) { if (q.train && q.train.stand) continue; O.retime(q, next); next += 42; } }
  // ---- people of this train: once the old departure is near they come to the train, whatever the new time is
  const each = (u, f) => { for (let i = 0; i < A.n; i++) { const p = P[i]; if (A.alive[i] && p && A.role[i] == 0 && p.run === u.out && A.train[i] < 0 && !p.stopAt) f(i, p); } };
  function gather(u) { each(u, (i, p) => { if (p.phase != 'depart' || p.boss >= 0) return; const s = p.plan[p.si + 1]; if (s && s.k != 'platform' && s.k != 'board') p.plan = [...p.plan.slice(0, p.si + 1), ...p.plan.slice(p.si + 1).filter(q => q.pick || q.k == 'platform' || q.k == 'board')]; if ((A.state[i] == STATE.sit || A.state[i] == STATE.linger) && regionOf(A.x[i], A.z[i]) == 0) { p.leaveAt = W.now; p.night = 0; H.wake[i] = Math.min(H.wake[i], W.now + W.rng.next() * 3); } }); }
  // whoever cannot make it any more takes the next train, and is told so in time
  function rebook(u, secs) { u.out.pp = u.out.pending ? u.out.pending.length : 0; if (!u.out.pending) u.out.pending = []; const L = []; each(u, (i, p) => { if (p.boss < 0 && A.state[i] != STATE.boarding && !W.pax.atDoor?.(i) && W.pax.walkNeed(i) / 1.5 > secs - 4) L.push(i); }); for (const i of L) if (P[i] && P[i].run === u.out) W.pax.missed(i, true); return L.length; }
  O.make = (t, why) => {
    const u = t.turn, orig = u.dep, h = { train: t, why, orig, over: false, leading: false, want: 0, shut: 0, moved: 0, get until() { return u.dep; }, get late() { return Math.max(0, W.now - u.dep); } }; 
    const asleep = () => t.state == 'depot' && !t.swap && u.depot, coming = () => !t.gone && t.dir == 'in', here = () => !t.gone && t.atPlatform, arr = () => Math.max(W.now, t.est.arr * 3); let start = 0;
    const to = dep => { start ||= here() ? W.now : arr(); dep = Math.min(dep, start + MOST); if (dep > u.dep + .5) { O.retime(u, dep); h.moved++; clearWay(u); } t.readyAt = 0; return true; };
    const pull = secs => { h.want = 0; const dep = slot(u, Math.max(W.now + secs, t.boardFrom + 30)); if (dep > u.dep) { to(dep); aside(u); return true; } if (u.dep - dep > 1) { rebook(u, dep - W.now); O.retime(u, dep); each(u, i => { if (H.mv[i]) H.run[i] = Math.max(H.run[i], W.pax.walkNeed(i) > dep - W.now - 6 ? 1.6 : 1.15); }); gather(u); } aside(u); t.readyAt = 0; return true; };
    // the doors had just been shut: open them once more
    const reopen = () => { if (t.state != 'boarding' || t.doorsWanted || t.jobs && t.jobs.dispatch) return; if (t.auth == 1 && t.speed == 0) { W.T.routes.delete(t.r.secs[1].id); t.auth = 0; } t.doorsWanted = true; h.shut = 0; };
    h.extend = secs => { if (h.over || t.gone || !here() && !coming()) return false; h.leading = false; return to((here() ? W.now : arr()) + secs); };
    h.scene = (s = {}, secs) => { if (h.over || t.gone) return false; if (t.state == 'stop' && t.dir == 'out') { const d = secs ?? s.stay ?? s.cap ?? 45; if (t.leaveAt) t.leaveAt = Math.max(t.leaveAt, W.now + d); else t.stage = Math.max(29, t.stopT + d); return true; }
      if (asleep()) { const left = t.prep.filter(q => !q.done).length; W.depot.shift(t, s.part == 'C' ? Math.max(t.go, W.now + (secs ?? s.stay ?? s.cap ?? 60) + 15) : W.now + 4 + left * 7 + (t.split ? 16 : 0)); if (s.part == 'C') return true; } else if (!here() && !coming()) return false;
      const o = s.order ?? 50; if (o >= 84 && o <= 95) { const lead = s.lead ?? (o == 95 ? 15 : LEAD); h.leading = true; if (o == 95 && t.state == 'boarding' && !t.doorsWanted) return true; if (t.state == 'boarding') { reopen(); return pull(lead); } h.want = lead; return to(arr() + 100 + lead); }
      h.leading = false; h.want = 0; reopen(); return to((here() ? W.now : arr()) + (secs ?? s.stay ?? s.cap ?? 60) + AHEAD); };
    h.release = () => { if (h.over) return; h.over = true; h.want = 0; if (t.gone) return; if (t.state == 'stop' && t.dir == 'out') { if (t.stage) t.stage = Math.max(29, Math.min(t.stage, t.stopT + 6)); return; } if (asleep()) return; if (t.state == 'boarding' && t.doorsWanted) { const go = Math.max(25, orig - W.now); if (u.dep - W.now > go) pull(go); } else if (coming()) { const dep = Math.max(orig, arr() + 100); if (dep < u.dep) O.retime(u, dep); } };
    // ---- called by the railway: may it wait a moment with its doors shut; it is leaving now
    h.wait = dt => !h.over && (h.shut += dt) < SHUT; h.leaving = job => { S.delete(h); t.stand = null; if (!job && !W.jobs.signal(t) && W.now > u.dep && W.now - u.dep < 60) { O.retime(u, W.now); } };
    h.tick = () => { if (t.gone || t.dir == 'out' && !t.atPlatform) { S.delete(h); if (t.stand === h) t.stand = null; return; } const J = t.jobs && t.jobs.dispatch; if (!h.over && !h.leading && !asleep() && u.dep - W.now < 40 && (here() || arr() + 100 > u.dep) && !J) to(Math.max(W.now, here() ? 0 : arr() + 40) + 60); if (h.want && t.state == 'boarding') pull(h.want); if (h.leading && !h.over && J && t.auth < 1 && W.now > u.dep - 3 && !W.jobs.signal(t) && !W.T.canGo(t)) O.retime(u, W.now + 3); /* a red signal is nobody's fault */ if (!h.over && W.now > orig - 60) gather(u); if (W.tickNo % 50 == 0) clearWay(u); };
    t.stand = h; S.add(h);
    // still outside: a platform where a long stand is least in the way
    if (movable(u) && t.dir == 'in') { const a = arr(), cost = n => hits(u, n, a, a + 420, null).length * 2 + (n == u.track ? 0 : 1); const best = lines[u.line].serves.slice().sort((x, y) => cost(x) - cost(y))[0]; if (best != u.track && !hits(u, best, a, a + 60, null).length) W.T.moveTo(u, best); }
    return h; };
  O.tick = () => { if (S.size && W.tickNo % 10 == 0) for (const h of [...S]) h.tick(); };
  return O;
}
