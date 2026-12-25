// THE DEPOT'S TRACKS: five dead-end sidings side by side, fanning into one lead that joins the track out of the city on the S line. Pure geometry, for the
// simulation and for whoever draws the rails. Metres, y = rail height as everywhere (0).
import { Edge, edges } from '../network.js';
const STEP = 2, R_FAN = 110, R_LEAD = 125, X0 = 226, Z = [80, 85, 90, 95, 100], MID = 90;
const S = edges.Sout;
// the lead: from (x, MID) heading east, a left bend and a right bend, both of radius R, ending on Sout in its direction
function lead(sj) { const p = S.at(sj), th = Math.atan2(p.dz, p.dx), c = (1 + Math.cos(th) + (p.z - MID) / R_LEAD) / 2, a = Math.acos(Math.min(1, c)), len = R_LEAD * (2 * a + th), x = p.x - R_LEAD * (2 * Math.sin(a) + Math.sin(th)), n = Math.ceil(len / STEP), pts = []; for (let i = 0; i <= n; i++) { const d = len * i / n, f = d / R_LEAD; if (f <= a) pts.push([x + R_LEAD * Math.sin(f), 0, MID - R_LEAD * (1 - Math.cos(f))]); else { const h = f - 2 * a; pts.push([x + R_LEAD * (2 * Math.sin(a) + Math.sin(h)), p.y * Math.max(0, (f - a) / (a + th)), MID - R_LEAD * (1 + Math.cos(h) - 2 * Math.cos(a))]); } } return { pts, x }; }
let sj = 60; for (let s = 60; s < 240; s += .5) if (Math.abs(lead(s).x - 372) < Math.abs(lead(sj).x - 372)) sj = s;
const L = lead(sj);
export const join = sj, xm = L.x; // metres along Sout where the lead comes in; x where all sidings have become one track
export const leadEdge = new Edge('yardLead', L.pts, { kind: 'yard' });
export const sidings = Z.map((z, k) => { const d = MID - z, w = Math.abs(d), sg = Math.sign(d), a = w ? Math.acos(1 - w / 2 / R_FAN) : 0, dx = 2 * R_FAN * Math.sin(a), xs = xm - dx, pts = []; for (let x = X0; x < xs - .5; x += STEP) pts.push([x, 0, z]); pts.push([xs, 0, z]); const n = Math.ceil(2 * a * R_FAN / STEP); for (let i = 1; i <= n; i++) { const f = 2 * a * i / n; if (f <= a) pts.push([xs + R_FAN * Math.sin(f), 0, z + sg * R_FAN * (1 - Math.cos(f))]); else { const h = 2 * a - f; pts.push([xm - R_FAN * Math.sin(h), 0, MID - sg * R_FAN * (1 - Math.cos(h))]); } } if (!w) for (let x = xs; x < xm; x += STEP) if (x > pts[pts.length - 1][0] + .5) pts.push([x, 0, z]); if (!w) pts.push([xm, 0, z]); const e = new Edge(`yard${k + 1}`, pts, { kind: 'yard' }); return { k, z, x0: X0, edge: e, len: e.len, points: { x: xs, z }, clear: 0 }; });
// up to where a carriage may stand without being in the way of its neighbours (distance from the buffers)
for (const a of sidings) { let c = a.len; for (const b of sidings) if (Math.abs(a.k - b.k) == 1) for (const p of a.edge.pts) { let m = 99; for (const q of b.edge.pts) m = Math.min(m, Math.hypot(p[0] - q[0], p[2] - q[2])); if (m < 4) { c = Math.min(c, p[0] - X0 - 1); break; } } a.clear = c; }
const part = S.pts.filter((p, i) => S.s[i] > sj + .5 && S.s[i] < sj + 170), pj = S.at(sj); const mainEdge = new Edge('yardMain', [[pj.x, pj.y, pj.z], ...part], { kind: 'yard' });
export { mainEdge }; // the piece of the main track a train runs onto before it turns back towards the platforms
export const YARD = { x0: X0, x1: xm, z: Z, turntable: { x: 308, z: 118 }, join, sidings, lead: leadEdge };
