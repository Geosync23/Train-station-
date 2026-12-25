// Interpolated car pose shared by trains and people. World = pose * (lx, ly, lz)
import { lines } from '../network.js';
const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };
export const lerpAng = (a, b, t) => a + wrap(b - a) * t;
// THE LAND BEYOND THE MAP (src/ride/country.js switches these). on: the country is drawn instead of the valley. inside: the camera is in the valley but in or near the tunnel of line `ax`.
// Out there the simulated track is dead straight; the picture bends it. bend(d) gives [sideways shift, slope] at d metres past the end of the line, zero at the point of interest.
export const LAND = { on: false, inside: false, ax: null, bend: null };
export const AXES = Object.entries(lines).map(([id, l]) => { const p = l.centre.pts, b = p[p.length - 1], a = p[p.length - 3], n = Math.hypot(b[0] - a[0], b[2] - a[2]), dx = (b[0] - a[0]) / n, dz = (b[2] - a[2]) / n; return { id, x: b[0], y: b[1], z: b[2], dx, dz, h: Math.atan2(-dz, dx) }; });
// metres past the end of the line, and metres to the right of its centre line seen outwards
export const along = (ax, x, z) => (x - ax.x) * ax.dx + (z - ax.z) * ax.dz, aside = (ax, x, z) => (z - ax.z) * ax.dx - (x - ax.x) * ax.dz;
export const axisAt = (x, z, w = 25) => { for (const a of AXES) if (along(a, x, z) > 0 && Math.abs(aside(a, x, z)) < w) return a; return null; };
const B = [0, 0];
// move a world point (and heading) from the straight track onto the bent one
export function bendPoint(o) { const a = LAND.ax; if (!LAND.on || !LAND.bend || !a) return o; LAND.bend(along(a, o.x, o.z), B); if (!B[0] && !B[1]) return o; o.x -= a.dz * B[0]; o.z += a.dx * B[0]; if (o.h !== undefined) o.h -= Math.atan(B[1]); return o; }
export function carPose(c, k, o = {}) { const far = Math.abs(c.x - c.px) + Math.abs(c.z - c.pz) > 40 || c.px === undefined; if (far) k = 1;
  o.x = far ? c.x : c.px + (c.x - c.px) * k; o.y = far ? c.y : c.py + (c.y - c.py) * k; o.z = far ? c.z : c.pz + (c.z - c.pz) * k; o.h = far ? c.h : lerpAng(c.ph ?? c.h, c.h, k); o.pitch = c.pitch || 0; if (LAND.on) bendPoint(o); o.c = Math.cos(o.h); o.s = Math.sin(o.h); return o; }
// True when something out here must not be drawn: past the tunnel mouth while the valley is shown, or in the valley while the country is shown.
export function beyondPortal(x, z) { if (LAND.on) { const d = along(LAND.ax, x, z); return d < -230 || d > 4200 + LAND.d || Math.abs(aside(LAND.ax, x, z)) > 700; } const a = axisAt(x, z); return !!a && !(LAND.inside && a === LAND.ax && along(a, x, z) < 420); }
