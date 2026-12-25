// Test page for src/ride: the engine without any interface. See tools/ride.cjs
import { createEngine, TEST } from '../src/engine.js'; import * as Ride from '../src/ride/index.js'; import { consists } from '../src/carplans.js';
const c = document.getElementById('c');
(async () => { const q = new URLSearchParams(location.search), E = await createEngine({ canvas: c, start: [20, 1, 480] }), G = E, sim = E.sim; Object.assign(window, { Ride, consists });
  E.camera = dt => { const v = window.V; if (!v) return false; v.update(dt); return true; };
  window.T = (type, f) => { const L = sim.trains.filter(t => t.type == type && (!f || f(t))); return L.find(t => t.pax > 0) || L[0]; };
  // cab('night', t => t.dir == 'in'), seat('local', f, car, seat): changes the hour if no such train runs
  const get = (y, f) => { const q = () => sim.trains.filter(t => t.type == y); let L = q(); if (!L.length || f && !L.some(f)) { for (const m of { night: [470, 485, 1290, 1300], heritage: [672, 690, 700, 792] }[y] || [480, 484, 488, 492]) { window.V?.close(); window.V = null; E.jump(20, 5, m); L = q(); if (L.length && (!f || L.some(f))) break; } } return f && L.find(f) || L[0]; };
  window.cab = (y, f = t => t.state == 'line' && t.dir == 'in') => { const t = get(y, f); window.V?.close(); window.V = Ride.cabView(E, t); return [t.state, t.dir, t.s | 0]; };
  window.seat = (y, f = t => t.state == 'line', c, s) => { const t = get(y, f); window.V?.close(); window.V = Ride.seatView(E, t, c, s); return [t.state, t.dir, t.pax]; };
  // drive a real train by hand to d metres past the end of its line, before the simulation can do it. v: speed
  window.out = (t, d, v = 0) => { t.story = true; t.state = 'line'; t.doorOpen = 0; t.atPlatform = false; t.v = v; t.s = t.path.len + d; t.byHand = true; put(t); for (const c of t.cars) { c.px = c.x; c.py = c.y; c.pz = c.z; c.ph = c.h; } t.speed = v; };
  const A = {}, B = {}; function put(t) { for (const c of t.cars) { const off = t.reversed ? t.length - c.off : c.off, q = c.plan.len * .36; t.path.at(t.s - off + q, A); t.path.at(t.s - off - q, B); c.x = (A.x + B.x) / 2; c.y = (A.y + B.y) / 2; c.z = (A.z + B.z) / 2; let h = Math.atan2(-(A.z - B.z), A.x - B.x); if (c.flip !== t.reversed) h += Math.PI; c.h = h; } }
  E.before = dt => { for (const t of sim.trains) if (t.byHand) { for (const c of t.cars) { c.px = c.x; c.py = c.y; c.pz = c.z; c.ph = c.h; } t.speed = t.v; t.s += t.v * dt; put(t); for (const c of t.cars) { c.px = c.x; c.py = c.y; c.pz = c.z; c.ph = c.h; } } };
  // away('commuter', d, v, dir): cab or seat view (V kept open by kind) of a train d metres beyond the map
  window.away = (y, d, v = 30, kind = 'cab', line) => { const t = get(y, t => t.dir == 'out' && (!line || t.line == line)); window.out(t, d, v); window.V?.close(); window.V = kind == 'cab' ? Ride.cabView(E, t) : Ride.seatView(E, t); return [t.line, t.type, E.land?.plan?.list.filter(f => f.d1 > d - 200 && f.d0 < d + 1200).map(f => f.type + (f.d0 | 0) + '-' + (f.d1 | 0)).join(' ')]; };
  window.wx = (kind, amount = .8, minute, week) => { E.clock = { minute: minute ?? sim.time.minute, week: week ?? sim.time.week, weather: { kind, amount } }; if (E.land) E.land.weather = { kind, amount }; E.relight(); };
  window.calls = () => { const i = E.S.r.info.render; return [i.calls, i.triangles]; };
  if (!TEST) E.start(); window.ready = 1; })().catch(e => { window.fail = 1; console.error(e.stack || e); });
