// WALKING SPACE. A fine 0.25 m bitmap decides what is solid; a 1 m grid carries cached distance fields, one per destination.
import { platforms, solids, bins, entrances, parking, HALL, PLAZA, COLS } from '../layout.js';
export const X0 = -110, Z0 = -120, W = 290, H = 240, FR = 4, FW = W * FR, FH = H * FR;
export const PLAT_HALF = 3.7, PX1 = 178;
export const STAIR = 5.5, STAFF_DOOR = { x: -9, z: -48.6 };
export const fine = new Uint8Array(FW * FH);
export const blockedAt = (x, z) => { const i = ((x - X0) * FR) | 0, j = ((z - Z0) * FR) | 0; return x < X0 || z < Z0 || i >= FW || j >= FH || fine[j * FW + i] === 1; };
const paint = (x0, z0, x1, z1, v) => { const a = Math.max(0, Math.round((x0 - X0) * FR)), b = Math.min(FW, Math.round((x1 - X0) * FR)), c = Math.max(0, Math.round((z0 - Z0) * FR)), d = Math.min(FH, Math.round((z1 - Z0) * FR)); for (let j = c; j < d; j++) fine.fill(v, j * FW + a, j * FW + b); };
const pass = new Uint8Array(W * H), wall = new Uint8Array(W * H);
// neighbour order: E W S N SE SW NE NW
const NX = [1, -1, 0, 0, 1, -1, 1, -1], NZ = [0, 0, 1, 1 - 2, 1, 1, -1, -1], NC = [10, 10, 10, 10, 14, 14, 14, 14];
const edge = new Uint8Array(W * H);
export const LOT_Z = 60; // region 6 = north car park, 7 = south
export const regionOf = (x, z) => { if (x < -5) return z < -LOT_Z ? 6 : z > LOT_Z ? 7 : 0; for (let i = 0; i < 5; i++) if (Math.abs(z - platforms[i].z) < 5.2) return i + 1; return -1; };
export function los(x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0, n = Math.ceil(Math.sqrt(dx * dx + dz * dz) * 3.4) || 1; const sx = dx / n * FR, sz = dz / n * FR; let fx = (x0 - X0) * FR, fz = (z0 - Z0) * FR;
  for (let k = 1; k <= n; k++) { fx += sx; fz += sz; if (fx < 0 || fz < 0 || fx >= FW || fz >= FH || fine[(fz | 0) * FW + (fx | 0)]) return false; } return true;
}
let fields = new Map(), hubs = new Map();
export function buildNav(extra = [], staffDoor = null) {
  STAFF_DOOR.x = staffDoor ? staffDoor.x : -9; STAFF_DOOR.z = staffDoor ? staffDoor.z : -48.6;
  fields = new Map(); hubs = new Map(); fine.fill(1); const R = .2;
  paint(PLAZA.x0, -58, PLAZA.x1 + .3, 58, 0); paint(HALL.x0, HALL.z0 + .35, HALL.x1 - .3, HALL.z1 - .35, 0);
  for (const p of platforms) paint(-4.7, p.z - PLAT_HALF, PX1 - .4, p.z + PLAT_HALF, 0);
  for (const l of parking.lots) { const s = l.s, q = (x0, a, x1, b, v) => paint(x0, Math.min(s * a, s * b), x1, Math.max(s * a, s * b), v); q(l.x0 + .4, 57.5, l.x1 - .4, 117, 0); for (const cx of [-103.5, -92.5, -87.5, -76.5]) q(cx - 2.5, 74.55, cx + 2.5, 110.45, 1); }
  paint(-62.6, -60, -61.5, 60, 1); for (const e of entrances) if (e.kind == 'street') paint(-62.7, e.z - e.w / 2 + .3, -61.4, e.z + e.w / 2 - .3, 0);
  for (const s of [...solids, ...extra]) paint(s[0] - R, s[1] - R, s[2] + R, s[3] + R, 1);
  for (const b of bins) paint(b.x - .35, b.z - .35, b.x + .35, b.z + .35, 1);
  for (const e of entrances) if (e.kind == 'metro') { paint(e.x - STAIR - .3, e.z - 2.4, e.x, e.z + 2.4, 1); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) pass[j * W + i] = blockedAt(X0 + i + .5, Z0 + j + .5) ? 0 : 1;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const c = j * W + i; edge[c] = 0; wall[c] = 0; if (!pass[c]) continue; let m = 0, w = 0; for (let k = 0; k < 8; k++) { const a = i + NX[k], b = j + NZ[k]; if (a < 0 || b < 0 || a >= W || b >= H || !pass[b * W + a]) { w++; continue; } if (los(X0 + i + .5, Z0 + j + .5, X0 + a + .5, Z0 + b + .5)) m |= 1 << k; else w++; } edge[c] = m; wall[c] = Math.min(8, w * 2); }
}
const B = 32, bucket = Array.from({ length: B }, () => []);
function makeField(cell) {
  const ti = cell % W, tj = (cell / W) | 0, r = regionOf(X0 + ti + .5, Z0 + tj + .5); let i0 = 0, j0 = 60, w = 105, h = 120; if (r >= 6) { w = 46; h = 60; j0 = r == 6 ? 0 : 180; } else if (r > 0) { i0 = 105; w = W - 105; j0 = platforms[r - 1].z - 5 - Z0; h = 10; }
  const d = new Uint16Array(w * h).fill(65535); for (const b of bucket) b.length = 0; let left = 1; const s = (tj - j0) * w + ti - i0; d[s] = 0; bucket[0].push(s);
  for (let D = 0; left > 0; D++) { const b = bucket[D % B]; for (let q = 0; q < b.length; q++) { const u = b[q]; left--; if (d[u] !== D) continue; const i = u % w, j = (u / w) | 0, g = (j + j0) * W + i + i0, m = edge[g];
      for (let k = 0; k < 8; k++) if (m & (1 << k)) { const a = i + NX[k], c = j + NZ[k]; if (a < 0 || c < 0 || a >= w || c >= h) continue; const v = c * w + a, nd = D + NC[k] + wall[(c + j0) * W + a + i0]; if (nd < d[v]) { d[v] = nd; bucket[nd % B].push(v); left++; } } } b.length = 0; }
  return { i0, j0, w, h, d };
}
export const cellAt = (x, z) => (((z - Z0) | 0) * W + ((x - X0) | 0));
export function fieldFor(cell) { let f = fields.get(cell); if (!f) fields.set(cell, f = makeField(cell)); return f; }
// Many destinations share one field: pick a lattice cell that can see the target.
export function hubFor(x, z) {
  const key = (((z - Z0) * 2) | 0) * 1000 + (((x - X0) * 2) | 0); let h = hubs.get(key); if (h !== undefined) return h; h = -1; let best = 1e9; const r = regionOf(x, z), ci = (x - X0) | 0, cj = (z - Z0) | 0;
  for (let pass_ = 0; pass_ < 2 && h < 0; pass_++) for (let j = cj - 3; j <= cj + 3; j++) for (let i = ci - 3; i <= ci + 3; i++) { if (i < 0 || j < 0 || i >= W || j >= H || !pass[j * W + i]) continue; if (!pass_ && (i % 3 || ((r == 0 || r >= 6) && j % 3))) continue; const X = X0 + i + .5, Z = Z0 + j + .5; if (regionOf(X, Z) != r) continue; const D = Math.hypot(X - x, Z - z); if (D < best && los(X, Z, x, z)) { best = D; h = j * W + i; } }
  hubs.set(key, h); return h;
}
const visCell = (f, x, z) => { // best field cell reachable in a straight line from here
  const ci = (x - X0) | 0, cj = (z - Z0) | 0; let best = -1, bd = 1e9; for (let r = 1; r < 4 && best < 0; r++) for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { const a = i - f.i0, b = j - f.j0; if (a < 0 || b < 0 || a >= f.w || b >= f.h) continue; const v = f.d[b * f.w + a]; if (v === 65535) continue; const c = v + 10 * Math.hypot(X0 + i + .5 - x, Z0 + j + .5 - z); if (c < bd && los(x, z, X0 + i + .5, Z0 + j + .5)) { bd = c; best = b * f.w + a; } } return best; };
export function distTo(cell, x, z) { const f = fieldFor(cell), i = ((x - X0) | 0) - f.i0, j = ((z - Z0) | 0) - f.j0; if (i < 0 || j < 0 || i >= f.w || j >= f.h) return 60; let v = f.d[j * f.w + i]; if (v === 65535) { const c = visCell(f, x, z); if (c < 0) return 60; v = f.d[c]; } return v / 11; }
// Next point to walk to: follow the field downhill and keep the farthest cell still in plain view. Returns 2 when the target itself is visible.
export const wp = { x: 0, z: 0 };
export function waypoint(cell, x, z, tx, tz, reach = 13) {
  const ddx = tx - x, ddz = tz - z; if (ddx * ddx + ddz * ddz < 900 && los(x, z, tx, tz)) { wp.x = tx; wp.z = tz; return 2; }
  if (cell < 0) { wp.x = tx; wp.z = tz; return 0; }
  const f = fieldFor(cell); let i = ((x - X0) | 0) - f.i0, j = ((z - Z0) | 0) - f.j0, c = -1; const { w, h, d } = f;
  if (i >= 0 && j >= 0 && i < w && j < h) c = j * w + i;
  if (c < 0 || d[c] === 65535) { c = visCell(f, x, z); if (c < 0) { wp.x = tx; wp.z = tz; return 0; } i = c % w; j = (c / w) | 0; wp.x = X0 + i + f.i0 + .5; wp.z = Z0 + j + f.j0 + .5; }
  else { wp.x = X0 + i + f.i0 + .5; wp.z = Z0 + j + f.j0 + .5; }
  let got = 0; for (let s = 1; s <= reach; s++) { let b = d[c], bi = -1; const m = edge[(j + f.j0) * W + i + f.i0]; for (let k = 0; k < 8; k++) if (m & (1 << k)) { const a = i + NX[k], e = j + NZ[k]; if (a < 0 || e < 0 || a >= w || e >= h) continue; const v = d[e * w + a]; if (v < b) { b = v; bi = k; } } if (bi < 0) break; i += NX[bi]; j += NZ[bi]; c = j * w + i;
    if (s < 3 || s % 3 == 1) { const X = X0 + i + f.i0 + .5, Z = Z0 + j + f.j0 + .5; if (los(x, z, X, Z)) { wp.x = X; wp.z = Z; got = 1; } else if (got) break; } }
  return 1;
}
export const freeNear = (x, z, r = 3) => { if (!blockedAt(x, z)) return { x, z }; for (let q = .3; q < r; q += .3) for (let a = 0; a < 12; a++) { const X = x + Math.cos(a * .524) * q, Z = z + Math.sin(a * .524) * q; if (!blockedAt(X, Z)) return { x: X, z: Z }; } return { x, z }; };
export const navStats = () => ({ fields: fields.size, hubs: hubs.size });
