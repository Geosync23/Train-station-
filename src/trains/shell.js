// CAR BODY TOOLKIT: profile sweeps with real window/door apertures, sculpted noses, bogies, bellows. All coordinates car-local (rail top y=0).
import * as THREE from 'three';
import { m } from '../kit.js';
import { PT, wheelTag } from './shader.js';
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
export class Patch { // triangle soup that orients every triangle to its vertex normals
  constructor() { this.p = []; this.n = []; this.i = []; }
  v(x, y, z, nx, ny, nz) { this.p.push(x, y, z); this.n.push(nx, ny, nz); return this.p.length / 3 - 1; }
  tri(a, b, c) { const p = this.p, n = this.n; A.fromArray(p, a * 3); B.fromArray(p, b * 3).sub(A); C.fromArray(p, c * 3).sub(A); B.cross(C); if (B.lengthSq() < 1e-14) return; const d = B.x * (n[a * 3] + n[b * 3] + n[c * 3]) + B.y * (n[a * 3 + 1] + n[b * 3 + 1] + n[c * 3 + 1]) + B.z * (n[a * 3 + 2] + n[b * 3 + 2] + n[c * 3 + 2]); d >= 0 ? this.i.push(a, b, c) : this.i.push(a, c, b); }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  to(b, mt) { if (!this.i.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setIndex(this.i); b.geo(mt, g); }
}
// profile [[z,y]..] bottom → roof centre; normals (z,y) smooth unless the crease exceeds ~55 degrees
export function profile(pts) {
  const n = pts.length, seg = [];
  for (let i = 0; i < n - 1; i++) { const dz = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dz, dy) || 1; seg.push([dy / l, -dz / l]); }
  const nb = (s, t) => { if (!t || t[0] * s[0] + t[1] * s[1] < .57) return s; const x = s[0] + t[0], y = s[1] + t[1], l = Math.hypot(x, y); return [x / l, y / l]; };
  return { pts, n, lo: seg.map((s, i) => nb(s, seg[i - 1])), hi: seg.map((s, i) => i == n - 2 ? [0, 1] : nb(s, seg[i + 1])) };
}
const rrect = (x0, x1, y0, y1, r, k) => { const o = []; for (const [cx, cy, a0] of [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180], [x1 - r, y0 + r, 270]]) for (let i = 0; i <= k; i++) { const a = (a0 + 90 * i / k) * Math.PI / 180; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; };
// one wall-strip cell, optionally with a rounded hole
function cell(P, sg, S, j, xa, xb, hole, k, inner) {
  const [z0, y0] = S.pts[j], [z1, y1] = S.pts[j + 1], a = S.lo[j], c = S.hi[j], f = inner ? -1 : 1;
  const vv = (x, y) => { const t = (y - y0) / (y1 - y0 || 1), nz = a[0] + (c[0] - a[0]) * t, ny = a[1] + (c[1] - a[1]) * t, l = Math.hypot(nz, ny); return P.v(x, y, sg * (z0 + (z1 - z0) * t), 0, f * ny / l, f * sg * nz / l); };
  const q = [vv(xb, y1), vv(xa, y1), vv(xa, y0), vv(xb, y0)]; if (!hole) return P.quad(...q);
  const pts = rrect(hole.x0, hole.x1, hole.y0, hole.y1, hole.r, k), id = pts.map(p => vv(p[0], p[1]));
  for (let c4 = 0; c4 < 4; c4++) { const s = c4 * (k + 1); for (let i = 0; i < k; i++) P.tri(q[c4], id[s + i], id[s + i + 1]); P.quad(q[c4], id[s + k], id[(s + k + 1) % id.length], q[(c4 + 1) % 4]); }
}
export const zAt = (S, y) => { for (let j = 0; j < S.n - 1; j++) { const [z0, y0] = S.pts[j], [z1, y1] = S.pts[j + 1]; if (y >= y0 && y <= y1) return z0 + (z1 - z0) * (y - y0) / (y1 - y0 || 1); } return S.pts[0][0]; };
// reveal: extrudes a counter-clockwise outline from depth zo to zi, facing into the hole
function ring(P, sg, pts, zo, zi) { const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-5) continue; const nx = -dy / l, ny = dx / l; P.quad(P.v(a[0], a[1], sg * zo(a[1]), nx, ny, 0), P.v(b[0], b[1], sg * zo(b[1]), nx, ny, 0), P.v(b[0], b[1], sg * zi(b[1]), nx, ny, 0), P.v(a[0], a[1], sg * zi(a[1]), nx, ny, 0)); } }
function pane(P, sg, pts, z) { const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, c = P.v(cx, cy, sg * z(cy), 0, 0, sg), id = pts.map(p => P.v(p[0], p[1], sg * z(p[1]), 0, 0, sg)); for (let i = 0; i < id.length; i++) P.tri(c, id[i], id[(i + 1) % id.length]); }
/* o: outer, inner profiles; x0,x1 straight part; win:{j,y0,y1,r} strip index and aperture; iwin inner strip; windows [[xa,xb,{y0,y1,r,st}]] or {p,n};
   doors [x], doorW, leaves, sill, dtop, idtop, doorWin [y0,y1,r], doorMat; roofFrom, iroofFrom; paint, roof, lining, ceil, gasket, trim, trimW, glassStyle, cloth; cut, lo */
export function shell(b, o) { b.windows = Array.isArray(o.windows) ? { p: o.windows, n: o.windows } : o.windows; // kept for the passenger's view
  const { outer, inner, x0, x1, cut, lo } = o, K = lo ? 1 : o.k || 4, dW = o.doorW || .95, tg = (mt, t) => ({ ...mt, t: cut ? t : 0 }), N = () => new Patch();
  const wall = N(), roof = N(), iw = N(), ic = N(), rev = N(), trim = N(), jamb = N(), ves = N(), zo = y => zAt(outer, y);
  const pane20 = m(o.cloth || '#35507a', { p: PT.window, e: (o.glassStyle || 1) / 8, r: .05 }), clear = m('#bcd2d8', { g: 1, a: .2, r: .05 }), glass = N();
  for (const sg of [1, -1]) {
    const wl = (Array.isArray(o.windows) ? o.windows : sg > 0 ? o.windows.p : o.windows.n).map(([a, c, e = {}]) => ({ x0: a, x1: c, y0: e.y0 ?? o.win.y0, y1: e.y1 ?? o.win.y1, r: Math.min(e.r ?? o.win.r, (c - a) / 2 - .001), st: e.st })), D = (o.doors || []).map(x => [x - dW / 2, x + dW / 2]);
    const xs = new Set([x0, x1]); for (const d of D) { xs.add(d[0]); xs.add(d[1]); } for (const w of wl) { xs.add(w.x0 - .045); xs.add(w.x1 + .045); } const X = [...xs].sort((a, b) => a - b);
    for (let c = 0; c < X.length - 1; c++) { const xa = X[c], xb = X[c + 1]; if (xb - xa < 1e-4) continue; const mid = (xa + xb) / 2, dr = D.some(d => mid > d[0] && mid < d[1]), w = !dr && wl.find(w => mid > w.x0 - .045 && mid < w.x1 + .045);
      for (let j = 0; j < outer.n - 1; j++) { if (dr && j >= o.sill && j < o.dtop) continue; cell(j >= o.roofFrom ? roof : wall, sg, outer, j, xa, xb, w && j == o.win.j ? w : null, K); }
      if (cut) for (let j = 0; j < inner.n - 1; j++) { if (dr && j < o.idtop) continue; cell(j >= o.iroofFrom ? ic : iw, sg, inner, j, xa, xb, w && j == o.iwin ? w : null, K, true); } }
    for (const w of wl) { const pts = rrect(w.x0, w.x1, w.y0, w.y1, w.r, K), d = o.flush ?? .028;
      if (cut) { ring(rev, sg, pts, zo, y => zAt(inner, y)); pane(glass, sg, pts, y => zo(y) - d); }
      else { if (!lo) ring(rev, sg, pts, zo, y => zo(y) - d); const g = N(); pane(g, sg, pts, y => zo(y) - (lo ? 0 : d)); g.to(b, w.st ? { ...pane20, e: w.st / 8 } : pane20); }
      if (o.trim && !lo) { const e = o.trimW || .035, q = rrect(w.x0 - e, w.x1 + e, w.y0 - e, w.y1 + e, w.r + e, K), v = p => trim.v(p[0], p[1], sg * (zo(p[1]) + .008), 0, 0, sg); for (let i = 0; i < pts.length; i++) { const k = (i + 1) % pts.length; trim.quad(v(pts[i]), v(pts[k]), v(q[k]), v(q[i])); } } }
    if (!D.length) continue; const ys = outer.pts[o.sill][1], yt = outer.pts[o.dtop][1];
    for (const [d0, d1] of D) {
      ring(jamb, sg, [[d1, yt], [d0, yt], [d0, ys], [d1, ys]], zo, cut ? () => 1.38 : y => zo(y) - .12);
      if (!cut) { const v = (x, y) => ves.v(x, y, sg * (zo(y) - .1), 0, 0, sg); ves.quad(v(d0, ys), v(d1, ys), v(d1, yt), v(d0, yt)); }
      const n = o.leaves || 1, W = (d1 - d0) / n, [wy0, wy1, wr] = o.doorWin || [1.72, 2.86, .1], off = .012;
      for (let l = 0; l < n; l++) {
        const la = d0 + l * W + .012, lb = d0 + (l + 1) * W - .012, dir = n == 1 ? (d0 + d1 > 0 ? -1 : 1) : l ? 1 : -1, tag = sg > 0 ? (dir > 0 ? 1 : 2) : (dir > 0 ? 3 : 4), hole = { x0: la + .11, x1: lb - .11, y0: wy0, y1: wy1, r: wr };
        const leaf = N(), back = N(), edge = N(), g = N(), T = { n: 4, pts: [ys, wy0 - .05, wy1 + .05, yt].map(y => [zo(y) + off, y]), lo: [[1, 0], [1, 0], [1, 0]], hi: [[1, 0], [1, 0], [1, 0]] }, T2 = { ...T, pts: T.pts.map(p => [p[0] - .05, p[1]]) };
        for (let j = 0; j < 3; j++) { cell(leaf, sg, T, j, la, lb, j == 1 ? hole : null, K); if (cut) cell(back, sg, T2, j, la, lb, j == 1 ? hole : null, K, true); }
        const pts = rrect(hole.x0, hole.x1, hole.y0, hole.y1, hole.r, K); if (!lo) { ring(edge, sg, [[la, ys], [lb, ys], [lb, yt], [la, yt]], y => zo(y) + off, y => zo(y) + off - .05); ring(edge, sg, pts, y => zo(y) + off, y => zo(y) + off - (cut ? .05 : .02)); } pane(g, sg, pts, y => zo(y) + off - (lo ? 0 : .02));
        leaf.to(b, { ...o.doorMat, t: tag }); back.to(b, { ...o.lining, t: tag }); edge.to(b, m('#15171b', { r: .6, t: tag })); g.to(b, cut ? clear : { ...pane20, e: 5 / 8, t: tag });
        if (!lo) b.box(m('#e8c14a', { r: .5, t: tag }), n == 1 ? (dir > 0 ? lb - .06 : la + .06) : l ? la + .035 : lb - .035, 1.55, sg * (zo(1.55) + .03), .025, .32, .03);
      }
      if (!lo) b.box(m('#e9b92f', { r: .7 }), (d0 + d1) / 2, ys - .02, sg * (zo(ys) + .02), d1 - d0 - .1, .035, .06);
    }
  }
  wall.to(b, tg(o.paint, 61)); roof.to(b, tg(o.roof || o.paint, 60)); rev.to(b, tg(o.gasket || m('#0c0d10', { r: .6 }), 61)); if (o.trim) trim.to(b, tg(o.trim, 61)); jamb.to(b, tg(m('#2b2e33', { r: .5 }), 61)); ves.to(b, m('#8a7a60', { p: PT.window, e: 5 / 8 })); glass.to(b, clear);
  if (cut) { iw.to(b, tg(o.lining, 61)); ic.to(b, tg(o.ceil || m('#efe9dc', { r: .8 }), 60)); }
}
const both = H => [...H, ...H.slice(0, -1).reverse().map(p => [-p[0], p[1]])];
// flat car end: rounded rim, doorway (cut only) and bellows
export function carEnd(b, o, x, sg) {
  const { outer, inner, cut, lo } = o, tg = (mt, t) => ({ ...mt, t: cut ? t : 0 }), rim = new Patch(), yc = 1.9, sc = (p, k) => [p[0] * k, yc + (p[1] - yc) * k], full = both(outer.pts);
  for (let i = 0; i < full.length - 1; i++) { const a = full[i], c = full[i + 1]; let nz = c[1] - a[1], ny = a[0] - c[0]; const l = Math.hypot(nz, ny) || 1; nz /= l; ny /= l; const v = (p, X, w) => rim.v(X, p[1], p[0], sg * w, ny * (1 - w), nz * (1 - w)); rim.quad(v(a, x, .15), v(c, x, .15), v(sc(c, .965), x + sg * .05, .75), v(sc(a, .965), x + sg * .05, .75)); }
  rim.to(b, tg(o.endMat || o.paint, 61));
  const face = (prof, k, X, dir, mt, hole) => { const s = new THREE.Shape(prof.map(p => new THREE.Vector2(...sc(p, k)))); if (hole) s.holes.push(new THREE.Path([[-.44, 1.06], [-.44, 3.05], [.44, 3.05], [.44, 1.06]].map(p => new THREE.Vector2(...p)))); const g = new THREE.ShapeGeometry(s), P = new Patch(), q = g.attributes.position, ix = g.index.array; for (let i = 0; i < q.count; i++) P.v(X, q.getY(i), q.getX(i), dir, 0, 0); for (let i = 0; i < ix.length; i += 3) P.tri(ix[i], ix[i + 1], ix[i + 2]); P.to(b, mt); };
  face(full, .965, x + sg * .05, sg, tg(m('#1b1e24', { r: .75 }), 61), cut); if (cut) face(both(inner.pts), 1, x - sg * .06, -sg, tg(o.lining, 61), true);
  if (o.noBellows) return; const rub = tg(m('#1f2125', { r: .9 }), 63), n = lo ? 1 : 4, w = .28 / n;
  for (let i = 0; i < n; i++) { const X = x + sg * (.05 + w * (i + .5)), k = lo ? 1 : i % 2 ? 1 : .94; if (cut) { for (const z of [-.56, .56]) b.box(rub, X, 2.03, z * k, w, 2.2 * k, .14); b.box(rub, X, 3.12, 0, w, .1, 1.2 * k); } else b.box(rub, X, 2.05, 0, w, 2.26 * k, 1.26 * k); }
  if (cut) b.box(m('#6d7075', { r: .4, m: .6 }), x + sg * .18, 1.03, 0, .36, .04, .9);
}
// sculpted surface: f(u, p) with p = {z,y,s (arc fraction from the bottom)} → [x,y,z>=0]; mirrored to both sides
export function loft(b, mt, o, f, nu, sub = 2, glass) {
  const H = [], pts = o.outer.pts, acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = acc[acc.length - 1];
  for (const k of [0, .5]) H.push({ z: pts[0][0], y: pts[0][1], s: 0, belly: k }); // close the underside
  for (let i = 0; i < pts.length - 1; i++) { const n = acc[i + 1] - acc[i] < .22 ? 1 : sub; for (let k = 0; k < n; k++) { const t = k / n; H.push({ z: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, s: (acc[i] + (acc[i + 1] - acc[i]) * t) / L }); } } H.push({ z: 0, y: pts[pts.length - 1][1], s: 1 });
  const row = [...H.map(p => ({ ...p, side: 1 })), ...H.slice(0, -1).reverse().map(p => ({ ...p, side: -1 }))], nv = row.length, W = [], N = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) { const q = f(i / nu, row[j]); W.push([q[0], q[1], q[2] * row[j].side * (row[j].belly ?? 1)]); }
  const D = new THREE.Vector3(); for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) { D.set(0, 0, 0); const p = W[i * nv + j]; for (const dj of [1, -1]) for (const di of [1, -1]) { const j2 = j + dj, i2 = i + di; if (j2 < 0 || j2 >= nv || i2 < 0 || i2 > nu) continue; const q = W[i * nv + j2], r = W[i2 * nv + j]; B.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); C.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]); B.cross(C); if (di * dj < 0) B.negate(); D.add(B); } const pole = D.lengthSq() < 1e-14; D.normalize(); N.push(pole ? null : [D.x, D.y, D.z]); }
  const s = N[nv * 1 + (nv >> 1)][1] < 0 ? -1 : 1; for (let i = 0; i < N.length; i++) N[i] ||= [s * (o.fx || 1), 0, 0];
  const G = inset => { const P = new Patch(), k = s * (inset > .05 ? -1 : 1); for (let i = 0; i < W.length; i++) { const n = N[i], w = W[i]; P.v(w[0] - n[0] * s * inset, w[1] - n[1] * s * inset, w[2] - n[2] * s * inset, n[0] * k, n[1] * k, n[2] * k); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv - 1; j++) { const a = i * nv + j; if (inset > .05 && Math.abs(P.p[(a + nv) * 3]) > (o.innerMax ?? 99)) continue; P.quad(a, a + 1, a + nv + 1, a + nv); } return P; };
  G(0).to(b, { ...mt, t: o.cut ? 61 : 0 }); if (o.cut) { G(.07).to(b, { ...o.lining, t: 61 }); if (glass) G(.02).to(b, { ...mt, g: 1, a: .3, t: 0 }); }
}
// superellipsoid front: Lf(y) length at each height, n squareness of the face, q edge roundness, fx ±1 direction
export const domeFront = (x0, Lf, yc, n = 5, q = 2.4, fx = 1) => (u, p) => { const rho = Math.pow(Math.max(0, 1 - u), .55), y = yc + (p.y - yc) * rho; return [fx * (x0 + Lf(y) * Math.pow(Math.max(0, 1 - Math.pow(rho, n)), 1 / q)), y, p.z * rho]; };
// BOGIE: two axles, frame, springs, dampers, brake discs
export function bogie(b, x, o = {}) {
  const { lo, r = .45, wb = 2.5, style = 'modern', col = '#3a3d42', z = .76 } = o, st = m('#8f949a', { r: .32, m: .85 }), dk = m(col, { r: .6, m: .2 }), bl = m('#1c1e21', { r: .7 }), sN = lo ? 8 : 18, R = { rx: Math.PI / 2 };
  for (const dx of [-wb / 2, wb / 2]) { const T = { t: wheelTag(x + dx, r) }, X = x + dx;
    for (const s of [-1, 1]) { b.cyl({ ...bl, ...T, c: '#33363b' }, X, r, s * z, r, r, .12, sN, R); if (lo) continue; b.cyl({ ...st, ...T }, X, r, s * (z - .075), r + .028, r + .028, .03, sN, R); b.cyl({ ...st, ...T }, X, r, s * (z + .065), r * .78, r * .8, .02, sN, R); b.cyl({ ...dk, ...T }, X, r, s * (z + .08), r * .3, r * .36, .05, 10, R); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; b.cyl({ ...bl, ...T }, X + Math.cos(a) * r * .55, r + Math.sin(a) * r * .55, s * (z + .078), .05, .05, .012, 6, R); } }
    if (!lo) b.cyl({ ...st, ...T }, X, r, 0, .08, .08, z * 2, 8, R); }
  for (const s of [-1, 1]) { const zf = s * (z + .2); if (lo) { b.box(dk, x, r + .08, zf, wb + .5, .2, .12); continue; }
    if (style == 'heritage') { b.extrude(dk, [[-wb / 2 - .3, .52], [-wb / 2 - .3, .66], [-.5, .74], [.5, .74], [wb / 2 + .3, .66], [wb / 2 + .3, .52], [.5, .4], [-.5, .4]], .07, x, 0, zf); for (const dx of [-.28, 0, .28]) b.cyl(m('#6a2f22', { r: .5 }), x + dx, .56, zf + s * .06, .075, .075, .3, 8); }
    else { b.extrude(dk, [[-wb / 2 - .28, r + .02], [-wb / 2 - .28, r + .2], [-wb / 2 + .35, r + .22], [-.55, r + .02], [.55, r + .02], [wb / 2 - .35, r + .22], [wb / 2 + .28, r + .2], [wb / 2 + .28, r + .02], [wb / 2 - .3, r - .02], [.6, r - .2], [-.6, r - .2], [-wb / 2 + .3, r - .02]], .1, x, 0, zf, { b: .02 }); b.cyl(bl, x, r + .22, zf, .2, .23, .24, 12); b.cyl(st, x, r + .22, zf, .235, .235, .03, 12); b.bar(m('#d9a62e', { r: .4 }), [x + .35, r + .1, zf + s * .1], [x + .95, r + .32, zf + s * .1], .05); }
    for (const dx of [-wb / 2, wb / 2]) { b.box(dk, x + dx, r, zf + s * .02, .32, .3, .16, { b: .04 }); b.cyl(st, x + dx, r, zf + s * .11, .1, .1, .03, 10, R); if (style != 'heritage') for (const q of [-.2, .2]) b.cyl(m('#c8443a', { r: .5 }), x + dx + q, r + .14, zf, .05, .05, .2, 7); } b.box(bl, x, r - .3, s * z, .5, .1, .1); }
  b.box(dk, x, r + .1, 0, .5, .22, z * 2 + .3);
}
export function pantograph(b, x, y, o = {}) {
  const { up = true, s = 1, t = 0, lo } = o, g = m('#c9343a', { r: .45, m: .2, t }), k = m('#2a2c30', { r: .5, m: .4, t }), cr = m('#8b5b3c', { r: .25, t });
  for (const dx of [-.5, .5]) for (const z of [-.5, .5]) { b.cyl(cr, x + dx, y + .1, z, .05, .07, .2, lo ? 4 : 8); if (!lo) b.cyl(cr, x + dx, y + .1, z, .09, .09, .03, 8); }
  for (const z of [-.5, .5]) b.box(k, x, y + .22, z, 1.3, .05, .05); for (const dx of [-.5, .5]) b.box(k, x + dx, y + .22, 0, .05, .05, 1.05);
  const top = up ? 5.35 : y + .55, kx = x + s * (up ? 1 : .95), ky = y + .24 + (up ? .55 : .1), hx = x + s * (up ? .25 : -.55), M = (t, z) => [kx + (hx - kx) * t, ky + (top - .08 - ky) * t, z];
  b.bar(g, [x - s * .45, y + .26, 0], [kx, ky, 0], .075); b.bar(k, [x - s * .3, y + .26, .12], [kx - s * .06, ky - .06, .04], .025); for (const z of [-.32, .32]) b.bar(g, [kx, ky, z * .3], [hx, top - .08, z], .04); if (!lo) { b.bar(g, M(.5, -.21), M(.8, .28), .022); b.bar(g, M(.5, .21), M(.8, -.28), .022); }
  for (const d of [-.13, .13]) { b.box(k, hx + d, top, 0, .05, .035, 1.25); for (const z of [-1, 1]) b.bar(k, [hx + d, top, z * .62], [hx + d, top - .16, z * .82], .035); } b.box(k, hx, top - .06, 0, .3, .03, .7);
}
