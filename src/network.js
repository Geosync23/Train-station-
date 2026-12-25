// RAIL GEOMETRY as an arc-length parametrised graph. Shared by the simulation (movement, interlocking) and the renderer (rails, terrain).
import { trackZ } from './layout.js';
const STEP = 2;
export class Edge { // polyline sampled ~every 2m
  constructor(id, pts, meta) { Object.assign(this, meta); this.id = id; this.pts = pts; const s = this.s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])); this.len = s[s.length - 1]; }
  at(d, out = {}) { const { s, pts } = this; d = Math.max(0, Math.min(this.len, d)); let lo = 0, hi = s.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; s[m] <= d ? lo = m : hi = m; } const t = (d - s[lo]) / (s[hi] - s[lo] || 1), a = pts[lo], b = pts[hi]; out.x = a[0] + (b[0] - a[0]) * t; out.y = a[1] + (b[1] - a[1]) * t; out.z = a[2] + (b[2] - a[2]) * t; out.dx = b[0] - a[0]; out.dz = b[2] - a[2]; return out; }
}
const cat = (P, n = 24) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i].map((v, k) => 2 * v - P[i + 1][k]), p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1].map((v, k) => 2 * v - P[i][k]); for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1, 2].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3))); } } o.push(P[P.length - 1]); return o; };
const resample = pts => { const e = new Edge('', pts), n = Math.max(2, Math.round(e.len / STEP)); return Array.from({ length: n + 1 }, (_, i) => { const p = e.at(e.len * i / n); return [p.x, p.y, p.z]; }); };
const offset = (pts, d) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z) || 1; return [p[0] - z / l * d, p[1], p[2] + x / l * d]; });
export const THROAT = { x0: 190, x1: 420 };
// Three double-track lines, centre-line control points, starting at the throat. Seen from the station, trains leave on the right (+z side = out).
export const lines = {
  N: { name: 'Commuter line', color: '#e8a800', z: -26, serves: [1, 2, 3, 4], ctl: [[420, 0, -26], [500, 0, -30], [600, 0, -70], [690, 1, -170], [710, 3, -290], [650, 5, -400], [540, 6, -480], [400, 7, -540], [240, 8, -590], [60, 9, -640], [-140, 10, -700], [-330, 10, -760]], exit: 'Nordhafen', stops: [{ id: 'linden', name: 'Lindenhof', at: 560, len: 122 }] },
  E: { name: 'High speed line', color: '#d3123f', z: 0, serves: [4, 5, 6, 7], ctl: [[420, 0, 0], [520, 0, 0], [640, 2, 6], [780, 7, 24], [920, 11, 40], [1060, 13, 44], [1200, 14, 40], [1360, 14, 30]], exit: 'Paris · Wien · Milano', stops: [] },
  S: { name: 'Local line', color: '#1f9d6b', z: 26, serves: [7, 8, 9, 10], ctl: [[420, 0, 26], [500, 0, 30], [600, 0, 66], [680, 0, 150], [690, 1, 260], [620, 2, 360], [500, 3, 420], [360, 3, 440], [220, 3, 470], [80, 4, 530], [-60, 5, 600], [-220, 5, 660], [-380, 5, 700]], exit: 'Seeblick', stops: [{ id: 'muhle', name: 'Alte Mühle', at: 330, len: 66 }, { id: 'seebad', name: 'Seebad', at: 800, len: 66 }] },
};
export const SEP = 2.7; // half distance between the two tracks of a line
const E = {}, mk = (id, pts, m) => E[id] = new Edge(id, pts, m);
// platform tracks, running from the buffer (s=0) outward
for (let n = 1; n <= 10; n++) mk(`P${n}`, resample([[3, 0, trackZ(n)], [THROAT.x0, 0, trackZ(n)]]), { kind: 'platform', track: n });
for (const [k, L] of Object.entries(lines)) {
  const c = resample(cat(L.ctl)); L.centre = new Edge(k, c, {});
  mk(`${k}out`, offset(c, SEP), { kind: 'line', line: k, dir: 'out' });            // s grows away from the station
  mk(`${k}in`, offset(c, -SEP).reverse(), { kind: 'line', line: k, dir: 'in' });  // s grows toward the station
  L.stops.forEach(st => { const p = L.centre.at(st.at + st.len / 2); Object.assign(st, { line: k, x: p.x, y: p.y, z: p.z, heading: Math.atan2(-p.dz, p.dx), outEnd: st.at + st.len, inEnd: L.centre.len - st.at }); });
  for (const n of L.serves) for (const dir of ['out', 'in']) { // throat curves: always stored station -> line for 'out', line -> station for 'in'
    const za = trackZ(n), zb = L.z + (dir == 'out' ? SEP : -SEP), pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60, e = t * t * t * (t * (6 * t - 15) + 10); pts.push([THROAT.x0 + (THROAT.x1 - THROAT.x0) * t, 0, za + (zb - za) * e]); }
    const r = resample(pts); mk(`T${n}${k}${dir}`, dir == 'out' ? r : r.reverse(), { kind: 'throat', track: n, line: k, dir }); }
}
export const edges = E;
// interlocking: which throat routes foul each other
export const conflicts = {}; { const T = Object.values(E).filter(e => e.kind == 'throat'); for (const a of T) conflicts[a.id] = []; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { let hit = false; for (let k = 0; k < T[i].pts.length && !hit; k += 2) { const p = T[i].pts[k]; for (let m = 0; m < T[j].pts.length; m += 2) { const q = T[j].pts[m]; if (Math.abs(p[0] - q[0]) < 4 && Math.abs(p[2] - q[2]) < 3.6) { hit = true; break; } } } if (hit) { conflicts[T[i].id].push(T[j].id); conflicts[T[j].id].push(T[i].id); } } }
// A path is a list of edges with direction, giving one continuous distance axis. Trains arriving run line -> throat -> platform (platform edge reversed), departing the opposite.
export class Path {
  constructor(parts) { this.parts = []; let s = 0; for (const [id, rev] of parts) { const e = typeof id == 'string' ? E[id] : id; this.parts.push({ e, rev: !!rev, s0: s }); s += e.len; } this.len = s; }
  part(s) { const P = this.parts; let i = P.length - 1; while (i > 0 && s < P[i].s0) i--; return P[i]; }
  at(s, out = {}) { const p = this.part(s), over = s < 0 ? s : s > this.len ? s - this.len : 0; p.e.at(p.rev ? p.e.len - (s - p.s0) : s - p.s0, out); if (p.rev) { out.dx = -out.dx; out.dz = -out.dz; } if (over) { const l = Math.hypot(out.dx, out.dz); out.x += out.dx / l * over; out.z += out.dz / l * over; } return out; }
}
export const arrivalPath = (line, track) => new Path([[`${line}in`], [`T${track}${line}in`], [`P${track}`, true]]);
export const departurePath = (line, track) => new Path([[`P${track}`], [`T${track}${line}out`], [`${line}out`]]);
