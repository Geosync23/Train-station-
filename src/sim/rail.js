// RUNNING: paths cut into signalled sections, speed limits, station stops, and the speed controller shared by timetable planning and live trains.
import { edges, lines, arrivalPath, departurePath } from '../network.js';
import { consists } from '../carplans.js';
export const VLINE = { N: 31, E: 42, S: 25 }, VTHROAT = 19, VPLAT = 16, BRK = 1.15, STOP_DWELL = 29;
export const blocksOf = {}; for (const k in lines) for (const d of ['in', 'out']) { const e = edges[k + d], n = Math.max(2, Math.round(e.len / 300)); blocksOf[k + d] = Array.from({ length: n }, (_, i) => ({ id: `${k}${d}#${i}`, line: k, dir: d, s0: e.len * i / n, s1: e.len * (i + 1) / n, owner: null })); }
const project = (e, x, z) => { let b = 0, bd = 1e9; for (let i = 0; i < e.pts.length; i++) { const q = (e.pts[i][0] - x) ** 2 + (e.pts[i][2] - z) ** 2; if (q < bd) { bd = q; b = i; } } return e.s[b]; };
export const stopS = {}; for (const k in lines) for (const st of lines[k].stops) for (const d of ['in', 'out']) stopS[st.id + d] = project(edges[k + d], st.x, st.z);
export const stopById = Object.fromEntries(Object.values(lines).flatMap(l => l.stops.map(s => [s.id, s])));
const cache = {};
export function route(line, track, dir, type, calls) { // calls: small-station ids where this train stops
  const key = [line, track, dir, type, calls.join('+')].join(); if (cache[key]) return cache[key]; const path = dir == 'in' ? arrivalPath(line, track) : departurePath(line, track), L = consists[type].length, vm = consists[type].vmax;
  const secs = [], lim = [], stops = []; for (const p of path.parts) { const e = p.e; if (e.kind == 'line') { for (const b of blocksOf[e.id]) secs.push({ id: b.id, kind: 'block', block: b, s0: p.s0 + b.s0, s1: p.s0 + b.s1 }); lim.push({ s0: p.s0, s1: p.s0 + e.len, v: Math.min(vm, VLINE[line]) }); }
    else { secs.push({ id: e.id, kind: e.kind, s0: p.s0, s1: p.s0 + e.len }); lim.push({ s0: p.s0, s1: p.s0 + e.len, v: Math.min(vm, e.kind == 'throat' ? VTHROAT : VPLAT) }); } }
  const lp = path.parts.find(p => p.e.kind == 'line'); for (const c of calls) stops.push({ s: lp.s0 + stopS[c + dir] + L / 2, stop: stopById[c] }); stops.sort((a, b) => a.s - b.s);
  const r = cache[key] = { key, path, L, secs, lim, stops, end: dir == 'in' ? path.len - 2 : path.len + L, start: dir == 'in' ? 0 : 2 + L }; r.profile = profile(r, consists[type]); return r;
}
export function control(v, s, L, lim, stopAt, acc, dt) {
  let a = 1e9; for (let i = 0; i < lim.length; i++) { const z = lim[i]; if (s < z.s0) { const q = Math.sqrt(z.v * z.v + 2 * BRK * (z.s0 - s)); if (q < a) a = q; } else if (s - L < z.s1 && z.v < a) a = z.v; }
  const d = stopAt - s; let q = d <= 0 ? 0 : Math.max(Math.sqrt(2 * BRK * .92 * d) - .06, Math.min(.35, d / dt * .5)); if (q < a) a = q;
  let n = v + acc * dt; if (n > a) n = Math.max(a, v - 2.6 * dt); return n < 0 ? 0 : n;
}
export function profile(r, C) { // free run: position every second, call times. r.inn: runs into the terminus, r.v0: speed at the start (both given by onward.js only)
  const inn = r.inn ?? r.start == 0; let v = r.v0 ?? (r.start == 0 ? Math.min(C.vmax, r.lim[0].v) : 0), s = r.start, t = 0, k = 0, hold = 0; const pts = [], call = []; for (let n = 0; n < 9000 && s < r.end - .06; n++) { if (n % 10 == 0) pts.push(s); const tgt = k < r.stops.length ? r.stops[k].s : (inn ? r.end : 1e9);
    if (hold > 0) { hold -= .1; } else if (k < r.stops.length && tgt - s < .1) { call.push(t); hold = STOP_DWELL; k++; v = 0; } else { v = control(v, s, r.L, r.lim, tgt, C.acc * .8, .1); s += v * .1; } t += .1; }
  pts.push(s); return { pts, T: t, call };
}
export const profileAt = (r, t) => { const p = r.profile.pts, i = Math.floor(t); return i < 0 ? r.start : i >= p.length - 1 ? p[p.length - 1] : p[i] + (p[i + 1] - p[i]) * (t - i); };
export const profileV = (r, t) => Math.max(0, profileAt(r, t + .5) - profileAt(r, t - .5));
