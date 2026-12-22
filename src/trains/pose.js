// Interpolated car pose shared by trains and people. World = pose * (lx, ly, lz)
const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };
export const lerpAng = (a, b, t) => a + wrap(b - a) * t;
export function carPose(c, k, o = {}) { const far = Math.abs(c.x - c.px) + Math.abs(c.z - c.pz) > 40 || c.px === undefined; if (far) k = 1;
  o.x = far ? c.x : c.px + (c.x - c.px) * k; o.y = far ? c.y : c.py + (c.y - c.py) * k; o.z = far ? c.z : c.pz + (c.z - c.pz) * k; o.h = far ? c.h : lerpAng(c.ph ?? c.h, c.h, k); o.pitch = c.pitch || 0; o.c = Math.cos(o.h); o.s = Math.sin(o.h); return o; }
// Tunnel portals: the sim extrapolates cars past the end of each line's centre polyline. True when a point lies beyond such an end.
import { lines } from '../network.js';
const ENDS = Object.values(lines).map(l => { const p = l.centre.pts, b = p[p.length - 1], a = p[p.length - 3], d = Math.hypot(b[0] - a[0], b[2] - a[2]); return [b[0], b[2], (b[0] - a[0]) / d, (b[2] - a[2]) / d]; });
export function beyondPortal(x, z) { for (const [ex, ez, dx, dz] of ENDS) { const rx = x - ex, rz = z - ez, f = rx * dx + rz * dz; if (f > 0 && f < 600 && Math.abs(rx * dz - rz * dx) < 25) return true; } return false; }
