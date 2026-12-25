// PERSON GEOMETRY. One mesh, bind pose standing, 1.72 m, +z forward, person's left = +x. aP = (part, colour slot, accessory bit test, shade)
// parts: 0 pelvis 1 torso 2 head 3 upper arm L 4 forearm L 5 upper arm R 6 forearm R 7 thigh L 8 shin L 9 thigh R 10 shin R 11 skirt 12 suitcase 13 blanket
// slots: 0 skin 1 hair 2 top 3 bottom 4 shoes 5 accent 6 dark 7 white 8 metal 9 hi-vis 10 cup 11 face 12 flowers 13 cap 14 sleeve lower (skin if short sleeves) 15 strap/leather
import * as THREE from 'three';
export const BIT = { suitcase: 1, backpack: 2, bag: 4, hat: 8, longHair: 16, coat: 32, phones: 64, cup: 128, uniform: 256, hivis: 512, child: 1024, umbrella: 2048, flowers: 4096, beard: 8192, blanket: 16384, umbrellaOpen: 32768, bun: 65536, bald: 131072, phone: 262144, book: 524288, beanie: 1048576, food: 2097152 };
class Sk { constructor() { this.p = []; this.n = []; this.a = []; this.i = []; this.acc = 0; this.part = 0; this.slot = 0; this.sh = 1; }
  set(part, slot, acc = 0, sh = 1) { this.part = part; this.slot = slot; this.acc = acc; this.sh = sh; return this; }
  raw(P, N, I) { const b = this.p.length / 3; this.p.push(...P); this.n.push(...N); for (let k = 0; k < P.length / 3; k++) this.a.push(this.part, this.slot, this.acc, this.sh); for (const i of I) this.i.push(b + i); return this; }
  // loft of ellipse sections [y, rx, rz, cx=0, cz=0]; poles close the ends
  loft(secs, seg, o = {}) { const P = [], N = [], I = [], W = seg + 1, sq = o.sq || 1; const S = secs;
    for (let j = 0; j < S.length; j++) { const [y, rx, rz, cx = 0, cz = 0] = S[j], a = S[Math.max(0, j - 1)], b = S[Math.min(S.length - 1, j + 1)]; const dy = b[0] - a[0], dr = (b[1] + b[2] - a[1] - a[2]) / 2;
      for (let k = 0; k < W; k++) { const t = k / seg * Math.PI * 2; let c = Math.cos(t), s = Math.sin(t); if (sq != 1) { c = Math.sign(c) * Math.pow(Math.abs(c), sq); s = Math.sign(s) * Math.pow(Math.abs(s), sq); } P.push(cx + rx * c, y, cz + rz * s); const q = Math.sign(dy) || 1; let nx = c / (rx + .01) * .1, nz = s / (rz + .01) * .1; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; let ny = -dr / (Math.abs(dy) + 1e-4) * 1; const m = Math.hypot(1, ny); N.push(nx / m, ny / m, nz / m); } }
    const up = S[S.length - 1][0] > S[0][0];
    for (let j = 0; j < S.length - 1; j++) for (let k = 0; k < seg; k++) { const a = j * W + k, b = a + 1, c = a + W, d = c + 1; up ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
    const cap = (j, dir) => { const [y, , , cx = 0, cz = 0] = S[j], c = P.length / 3, h = Math.min(S[j][1], S[j][2]) * (o.round ?? .4); P.push(cx, y + dir * h, cz); N.push(0, dir, 0); for (let k = 0; k < seg; k++) { const a = j * W + k; dir > 0 ? I.push(a, c, a + 1) : I.push(a, a + 1, c); } };
    if (!o.open0) cap(0, up ? -1 : 1); if (!o.open1) cap(S.length - 1, up ? 1 : -1); return this.raw(P, N, I); }
  ell(x, y, z, rx, ry, rz, seg = 8, rows = 5, warp) { const P = [], N = [], I = [], W = seg + 1; for (let j = 0; j <= rows; j++) { const f = j / rows * Math.PI, sy = Math.cos(f), r = Math.sin(f); for (let k = 0; k < W; k++) { const t = k / seg * Math.PI * 2; let d = [Math.cos(t) * r, sy, Math.sin(t) * r], q = [d[0] * rx, d[1] * ry, d[2] * rz]; if (warp) q = warp(q, d); P.push(x + q[0], y + q[1], z + q[2]); N.push(0, 0, 0); } }
    for (let j = 0; j < rows; j++) for (let k = 0; k < seg; k++) { const a = j * W + k, b = a + 1, c = a + W, e = c + 1; if (j) I.push(a, b, c); if (j < rows - 1) I.push(b, e, c); }
    smooth(P, N, I, W, rows); return this.raw(P, N, I); }
  box(x, y, z, w, h, d, o = {}) { const g = o.b ? rbox(w, h, d, o.b) : new THREE.BoxGeometry(w, h, d); if (o.rx || o.ry || o.rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0))); g.translate(x, y, z); return this.raw([...g.attributes.position.array], [...g.attributes.normal.array], [...g.index.array]); }
  geoRaw(g) { return this.raw([...g.attributes.position.array], [...g.attributes.normal.array], g.index ? [...g.index.array] : Array.from({ length: g.attributes.position.count }, (_, i) => i)); }
  build() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.n.map(v => Math.round(v * 127))), 3, true)); g.setAttribute('aP', new THREE.Float32BufferAttribute(this.a, 4)); g.setIndex(this.i); return g; }
}
function smooth(P, N, I, W, rows) { const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]]; A.fromArray(P, a * 3); B.fromArray(P, b * 3).sub(A); C.fromArray(P, c * 3).sub(A); B.cross(C); for (const q of [a, b, c]) { N[q * 3] += B.x; N[q * 3 + 1] += B.y; N[q * 3 + 2] += B.z; } }
  for (let j = 0; j <= rows; j++) { const a = j * W * 3, b = (j * W + W - 1) * 3; for (let k = 0; k < 3; k++) { const s = N[a + k] + N[b + k]; N[a + k] = N[b + k] = s; } if (j == 0 || j == rows) { let s = [0, 0, 0]; for (let k = 0; k < W; k++) for (let m = 0; m < 3; m++) s[m] += N[a + k * 3 + m]; for (let k = 0; k < W; k++) for (let m = 0; m < 3; m++) N[a + k * 3 + m] = s[m]; } }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } }
function rbox(w, h, d, b) { // chamfered box via hull of 24 points: 6 faces + 12 edges + 8 corners
  const P = [], N = [], I = [], H = [w / 2, h / 2, d / 2], q = Math.SQRT1_2, t = 1 / Math.sqrt(3); const face = (pts, n) => { const s = P.length / 3; for (const p of pts) { P.push(...p); N.push(...n); } const u = pts[1].map((v, i) => v - pts[0][i]), v = pts[2].map((x, i) => x - pts[0][i]); const f = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0; for (let i = 1; i < pts.length - 1; i++) f ? I.push(s, s + i, s + i + 1) : I.push(s, s + i + 1, s + i); };
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3; for (const s of [-1, 1]) { const mk = (x, y) => { const r = [0, 0, 0]; r[a] = s * H[a]; r[u] = x * (H[u] - b); r[v] = y * (H[v] - b); return r; }, n = [0, 0, 0]; n[a] = s; face([mk(-1, -1), mk(1, -1), mk(1, 1), mk(-1, 1)], n); }
    for (const su of [-1, 1]) for (const sv of [-1, 1]) { const mk = (sa, k) => { const r = [0, 0, 0]; r[a] = sa * (H[a] - b); r[u] = su * (H[u] - (k ? b : 0)); r[v] = sv * (H[v] - (k ? 0 : b)); return r; }, n = [0, 0, 0]; n[u] = su * q; n[v] = sv * q; face([mk(-1, 0), mk(1, 0), mk(1, 1), mk(-1, 1)], n); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) face([[x * H[0], y * (H[1] - b), z * (H[2] - b)], [x * (H[0] - b), y * H[1], z * (H[2] - b)], [x * (H[0] - b), y * (H[1] - b), z * H[2]]], [x * t, y * t, z * t]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
const L2 = Math.log2, on = b => L2(b) + 1, off = b => -(L2(b) + 1);
export const HEAD_Y = 1.572;
const headWarp = (q, d) => { const k = Math.max(0, -d[1]); q[0] *= 1 - .24 * k * k; if (d[2] < 0) q[2] *= 1 - .1 * k; q[2] += .012 * k; return q; };
export function personNear() { const s = new Sk(), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // legs
  for (const [m, a, b] of [[1, 7, 8], [-1, 9, 10]]) { const x = .082 * m; s.set(a, 3).loft([[.965, .066, .098, x, -.004], [.87, .077, .1, x, -.003], [.78, .083, .095, x, 0], [.62, .071, .078, x, .003], [.47, .056, .06, x, .004], [.44, .05, .052, x, .003]], 7, { open0: 1 });
    s.set(b, 3).loft([[.50, .05, .053, x, .005], [.46, .056, .059, x, .003], [.33, .057, .063, x, -.008], [.15, .047, .052, x, -.004], [.07, .054, .063, x, .002]], 7, { open0: 1, open1: 1 });
    s.set(b, 4).loft([[.1, .034, .042, x, -.012], [.06, .044, .092, x, .035], [.022, .049, .118, x, .05], [0, .047, .116, x, .05]], 8, { sq: .8, round: .02 }); }
  // pelvis, torso
  s.set(0, 3).loft([[.835, .06, .05, 0, -.008], [.88, .14, .088, 0, -.012], [.95, .153, .1, 0, -.006], [1.02, .142, .1]], 10, { round: .15, open1: 1 });
  s.set(1, 2).loft([[.935, .174, .13, 0, -.002], [.99, .162, .118], [1.06, .148, .104, 0, .003], [1.18, .163, .113, 0, .006], [1.28, .182, .113, 0, .002], [1.335, .187, .1, 0, -.004], [1.372, .162, .085, 0, -.007], [1.402, .108, .073, 0, -.007], [1.43, .064, .061, 0, -.003]], 12, { open0: 1, round: 0 });
  s.set(1, 0).loft([[1.36, .056, .056, 0, -.004], [1.43, .049, .05, 0, -.001], [1.5, .05, .052, 0, .004]], 8, { open0: 1, open1: 1 });
  // arms
  for (const [m, a, b] of [[1, 3, 4], [-1, 5, 6]]) { const x = .2 * m; s.set(a, 2).loft([[1.362, .03, .044, x - .03 * m, -.004], [1.335, .047, .056, x - .013 * m, -.004], [1.26, .047, .053, x - .002 * m, -.002], [1.12, .041, .046, x, 0], [1.065, .036, .04, x, 0]], 7);
    s.set(b, 14).loft([[1.115, .036, .038, x, 0], [1.08, .041, .044, x, 0], [.96, .036, .039, x, .003], [.865, .031, .034, x, .006]], 7, { round: .1 });
    s.set(b, 0).loft([[.875, .02, .025, x, .006], [.835, .021, .036, x, .01], [.79, .02, .037, x, .014], [.752, .014, .024, x, .016]], 6); s.ell(x - .016 * m, .815, .042,   .012, .03, .012, 4, 3); }
  // head
  s.set(2, 11).ell(0, HEAD_Y, .008, .104, .137, .12, 14, 10, headWarp); s.set(2, 0).ell(0, HEAD_Y - .012, .127, .0135, .019, .017, 5, 4); for (const m of [1, -1]) s.set(2, 0).ell(m * .105, HEAD_Y - .008, -.004, .014, .026, .02, 5, 3);
  // hair cap: skin-tight shell that dives inside the head below the hairline
  const cap = (line, puff, slot, acc) => s.set(2, slot, acc).ell(0, HEAD_Y + .004, -.002, .104, .137, .12, 13, 8, (q, d) => { headWarp(q, d); const front = d[2], hl = line(d), k = ss(hl - .1, hl + .1, d[1]); const f = .9 + (puff - .9) * k; const up = Math.max(0, d[1]); return [q[0] * f, q[1] * (f + .02 * up * k), q[2] * f - (front > 0 ? .004 * k : 0)]; });
  cap(d => d[2] > .25 ? .5 + .18 * Math.abs(d[0]) - .5 * ss(.55, .95, Math.abs(d[0])) : d[2] > -.2 ? .1 : -.48, 1.13, 1, off(BIT.bald));
  s.set(2, 1, off(BIT.bald)).ell(.035, HEAD_Y + .112, .062, .07, .034, .056, 7, 4); // fringe
  s.set(2, 1, on(BIT.longHair)).loft([[1.66, .098, .06, 0, -.055], [1.58, .124, .072, 0, -.05], [1.48, .122, .062, 0, -.062], [1.37, .118, .05, 0, -.09], [1.27, .088, .034, 0, -.108]], 8, { round: .2 });
  s.set(2, 1, on(BIT.bun)).ell(0, HEAD_Y + .1, -.115, .054, .052, .05, 6, 4);
  // hats
  s.set(2, 5, on(BIT.hat)).loft([[HEAD_Y + .07, .112, .128, 0, 0], [HEAD_Y + .12, .11, .124, 0, 0], [HEAD_Y + .185, .096, .108, 0, 0], [HEAD_Y + .198, .07, .08]], 10, { open0: 1, round: .06 }); s.set(2, 5, on(BIT.hat), .9).loft([[HEAD_Y + .062, .165, .18, 0, .006], [HEAD_Y + .072, .172, .187, 0, .006], [HEAD_Y + .08, .11, .125]], 12, { round: 0 }); s.set(2, 6, on(BIT.hat)).loft([[HEAD_Y + .078, .1135, .13], [HEAD_Y + .102, .1125, .128]], 10, { open0: 1, open1: 1 });
  s.set(2, 5, on(BIT.beanie)).loft([[HEAD_Y + .035, .118, .134, 0, -.004], [HEAD_Y + .075, .12, .136, 0, -.004], [HEAD_Y + .13, .1, .115, 0, -.008], [HEAD_Y + .172, .05, .06, 0, -.012]], 9, { open0: 1 }); s.set(2, 7, on(BIT.beanie)).ell(0, HEAD_Y + .198, -.012, .032, .03, .032, 5, 3);
  s.set(2, 13, on(BIT.uniform)).loft([[HEAD_Y + .062, .11, .126, 0, 0], [HEAD_Y + .1, .112, .128, 0, 0], [HEAD_Y + .13, .142, .152, 0, .004], [HEAD_Y + .158, .13, .138, 0, -.004]], 10, { open0: 1, round: .08 }); s.set(2, 6, on(BIT.uniform)).box(0, HEAD_Y + .062, .142, .15, .012, .075, { rx: .32, b: .005 }); s.set(2, 8, on(BIT.uniform)).ell(0, HEAD_Y + .108, .134, .016, .018, .008, 6, 3);
  // headphones
  for (const m of [1, -1]) s.set(2, 5, on(BIT.phones)).ell(m * .118, HEAD_Y - .005, 0, .022, .042, .038, 6, 3); { const g = new THREE.TorusGeometry(.126, .01, 3, 8, Math.PI); g.scale(1, 1.2, 1); g.translate(0, HEAD_Y, 0); s.set(2, 6, on(BIT.phones)).geoRaw(g); }
  // skirt / coat tails
  s.set(11, 2, on(BIT.coat)).loft([[1.0, .17, .126, 0, -.002], [.9, .2, .16, 0, 0], [.76, .206, .168, 0, 0], [.6, .212, .176, 0, .004], [.53, .216, .182, 0, .006]], 12, { open0: 1, round: -.25 });
  // backpack
  s.set(1, 5, on(BIT.backpack)).box(0, 1.17, -.175, .27, .38, .15, { b: .045 }); s.set(1, 5, on(BIT.backpack), .8).box(0, 1.1, -.265, .2, .17, .05, { b: .02 }); for (const m of [1, -1]) s.set(1, 15, on(BIT.backpack)).box(m * .098, 1.24, .108, .034, .26, .012, { rx: .06 }), s.box(m * .098, 1.395, .0, .034, .014, .2, { rx: .1 });
  // bag on the left hip + strap
  s.set(0, 5, on(BIT.bag)).box(.225, .86, .03, .075, .2, .27, { b: .022 }); s.set(0, 8, on(BIT.bag)).box(.264, .885, .03, .008, .025, .04); { const g = new THREE.TorusGeometry(.285, .009, 3, 10, Math.PI); g.scale(.72, 1.62, 1); g.rotateY(.35); g.rotateZ(-.42); g.translate(.045, .96, 0); s.set(1, 15, on(BIT.bag)).geoRaw(g); }
  // suitcase (own space: stands at origin, handle up)
  s.set(12, 5, on(BIT.suitcase)).box(0, .37, 0, .4, .58, .23, { b: .045 }); for (const x of [-.12, -.04, .04, .12]) s.set(12, 5, on(BIT.suitcase), .72).box(x, .37, 0, .02, .5, .242); s.set(12, 8, on(BIT.suitcase)); for (const x of [-.09, .09]) s.box(x, .8, -.07, .014, .3, .014); s.set(12, 6, on(BIT.suitcase)).box(0, .955, -.07, .22, .03, .035); for (const x of [-.15, .15]) for (const z of [-.08, .08]) s.box(x, .035, z, .035, .07, .06);
  // held things
  const HR = [-.2, .775, .03], HL = [.2, .775, .03];
  { const g = new THREE.CylinderGeometry(.037, .028, .105, 7); g.rotateX(Math.PI / 2); g.translate(HR[0], .775, .07); s.set(6, 10, on(BIT.cup)).geoRaw(g); const l = new THREE.CylinderGeometry(.04, .04, .014, 7); l.rotateX(Math.PI / 2); l.translate(HR[0], .775, .127); s.set(6, 6, on(BIT.cup)).geoRaw(l); }
  s.set(6, 6, on(BIT.phone)).box(HR[0] + .015, .745, .058, .076, .15, .01, { rx: .1 });
  s.set(4, 5, on(BIT.book)).box(HL[0] - .11, .76, .07, .23, .17, .022); s.set(4, 7, on(BIT.book)).box(HL[0] - .11, .762, .084, .21, .155, .016);
  s.set(6, 12, on(BIT.food), 1).ell(HR[0], .755, .06, .032, .032, .07, 7, 4);
  s.set(4, 7, on(BIT.flowers)).loft([[HL[1] - .14, .02, .02, HL[0], .1], [HL[1] + .02, .05, .05, HL[0], .1], [HL[1] + .15, .1, .1, HL[0], .1]], 8, { open1: 1 }); for (let k = 0; k < 5; k++) s.set(4, 12, on(BIT.flowers), k / 5).ell(HL[0] + Math.cos(k * 1.57) * .055 * (k ? 1 : 0), HL[1] + .175 + (k ? 0 : .03), .1 + Math.sin(k * 1.57) * .055 * (k ? 1 : 0), .042, .036, .042, 5, 3);
  { const g = new THREE.CylinderGeometry(.034, .012, .58, 7); g.translate(HL[0], HL[1] - .3, .03); s.set(4, 5, on(BIT.umbrella)).geoRaw(g); const h = new THREE.TorusGeometry(.03, .008, 4, 7, Math.PI); h.translate(HL[0] - .03, HL[1] + .03, .03); s.set(4, 15, on(BIT.umbrella)).geoRaw(h); }
  { const g = new THREE.SphereGeometry(.56, 8, 3, 0, Math.PI * 2, 0, 1.0); g.translate(0, 1.55, .06); s.set(1, 5, on(BIT.umbrellaOpen)).geoRaw(g); const c = new THREE.CylinderGeometry(.008, .008, 1.1, 5); c.translate(.12, 1.55, .12); s.set(1, 8, on(BIT.umbrellaOpen)).geoRaw(c); }
  // blanket for beds (person space, will be rotated with the root)
  s.set(13, 5, on(BIT.blanket)).loft([[1.27, .29, .11, 0, .02], [1.24, .33, .135, 0, .02], [.95, .345, .135, 0, .015], [.6, .335, .112, 0, .005], [.25, .33, .108, 0, 0], [.08, .325, .15, 0, .03], [-.03, .31, .15, 0, .03], [-.06, .28, .1, 0, 0]], 14, { sq: .55, round: .1 }); s.set(13, 7, on(BIT.blanket)).loft([[1.3, .3, .115, 0, .02], [1.27, .34, .143, 0, .02], [1.12, .35, .146, 0, .018], [1.1, .34, .13, 0, .018]], 14, { sq: .55, round: .1 });
  return s.build(); }
export function personFar() { const s = new Sk();
  for (const [m, a, b] of [[1, 7, 8], [-1, 9, 10]]) { const x = .082 * m; s.set(a, 3).loft([[.92, .08, .09, x], [.45, .056, .06, x]], 4, { open0: 1, open1: 1 }); s.set(b, 3).loft([[.49, .056, .06, x], [.05, .05, .056, x]], 4, { open0: 1, open1: 1 }); s.set(b, 4).box(x, .035, .045, .09, .07, .22); }
  s.set(1, 2).loft([[.84, .155, .11], [1.0, .152, .108], [1.28, .178, .114], [1.4, .1, .07]], 6, { open0: 1, round: .2 });
  for (const [m, a, b] of [[1, 3, 4], [-1, 5, 6]]) { const x = .2 * m; s.set(a, 2).loft([[1.37, .05, .055, x], [1.07, .042, .046, x]], 3, { open1: 1 }); s.set(b, 14).loft([[1.1, .042, .046, x], [.78, .03, .036, x]], 3, { open0: 1 }); }
  s.set(2, 11).ell(0, HEAD_Y - .01, .012, .1, .145, .118, 6, 4); s.set(2, 1, off(BIT.bald)).ell(0, HEAD_Y + .035, -.022, .113, .125, .122, 6, 3);
  s.set(2, 1, on(BIT.longHair)).box(0, 1.46, -.075, .22, .3, .08); s.set(2, 5, on(BIT.hat)).loft([[HEAD_Y + .065, .165, .18], [HEAD_Y + .17, .1, .115]], 6, { open0: 1 }); s.set(2, 13, on(BIT.uniform)).loft([[HEAD_Y + .07, .12, .14], [HEAD_Y + .15, .13, .15]], 6, { open0: 1 }); s.set(2, 5, on(BIT.beanie)).loft([[HEAD_Y + .04, .12, .135], [HEAD_Y + .17, .05, .06]], 6, { open0: 1 });
  s.set(11, 2, on(BIT.coat)).loft([[1.0, .16, .115], [.55, .21, .175]], 6, { open0: 1, round: 0 });
  s.set(1, 5, on(BIT.backpack)).box(0, 1.17, -.18, .27, .38, .16); s.set(12, 5, on(BIT.suitcase)).box(0, .37, 0, .4, .58, .23); s.set(12, 8, on(BIT.suitcase)).box(0, .8, -.07, .18, .3, .012); s.set(0, 5, on(BIT.bag)).box(.225, .86, .03, .08, .2, .27);
  { const g = new THREE.SphereGeometry(.56, 6, 2, 0, Math.PI * 2, 0, 1.0); g.translate(0, 1.55, .06); s.set(1, 5, on(BIT.umbrellaOpen)).geoRaw(g); }
  s.set(13, 5, on(BIT.blanket)).box(0, .62, .01, .66, 1.3, .26);
  return s.build(); }
// ~100 triangles: the crowd seen from the roof
export function personTiny() { const s = new Sk(), O = { open0: 1, open1: 1 }; for (const [m, a, b] of [[1, 7, 8], [-1, 9, 10]]) { const x = .082 * m; s.set(a, 3).loft([[.92, .09, .1, x], [.46, .06, .065, x]], 3, O); s.set(b, 3).loft([[.49, .06, .065, x], [0, .055, .08, x, .02]], 3, O); }
  s.set(1, 2).loft([[.86, .155, .112], [1.3, .19, .118], [1.41, .09, .07]], 5, { open0: 1, round: .1 }); for (const [m, a] of [[1, 3], [-1, 5]]) s.set(a, 2).loft([[1.37, .05, .055, .2 * m], [.8, .04, .045, .2 * m]], 3, O);
  s.set(2, 0).ell(0, HEAD_Y - .01, .012, .1, .145, .118, 5, 3); s.set(2, 1, off(BIT.bald)).ell(0, HEAD_Y + .04, -.03, .115, .125, .12, 5, 2); s.set(2, 5, on(BIT.hat)).loft([[HEAD_Y + .065, .165, .18], [HEAD_Y + .17, .1, .115]], 5, { open0: 1 }); s.set(2, 13, on(BIT.uniform)).loft([[HEAD_Y + .07, .13, .15], [HEAD_Y + .16, .13, .14]], 5, { open0: 1 }); s.set(11, 2, on(BIT.coat)).loft([[1.0, .16, .115], [.55, .21, .175]], 5, O); s.set(12, 5, on(BIT.suitcase)).box(0, .37, 0, .4, .58, .23); s.set(1, 5, on(BIT.backpack)).box(0, 1.17, -.18, .27, .38, .16);
  { const g = new THREE.SphereGeometry(.56, 5, 1, 0, Math.PI * 2, 0, 1.0); g.translate(0, 1.55, .06); s.set(1, 5, on(BIT.umbrellaOpen)).geoRaw(g); } s.set(13, 5, on(BIT.blanket)).box(0, .62, .01, .66, 1.3, .26); return s.build(); }
// a handful of boxes that walk: somebody a finger's breadth high, and the shadow of anybody seen from far away
export function personSpeck() { const s = new Sk(), O = { open0: 1, open1: 1 }; for (const [m, a, b] of [[1, 7, 8], [-1, 9, 10]]) { const x = .082 * m; s.set(a, 3).loft([[.94, .09, .1, x], [.46, .07, .075, x]], 3, O); s.set(b, 3).loft([[.49, .07, .075, x], [0, .06, .09, x, .02]], 3, O); }
  s.set(1, 2).loft([[.86, .2, .12], [1.42, .22, .12]], 4, { open0: 1, round: 0 }); s.set(2, 1).loft([[HEAD_Y - .14, .1, .11], [HEAD_Y + .17, .12, .13]], 4, { open0: 1, round: 0 }); s.set(11, 2, on(BIT.coat)).loft([[1.0, .17, .125], [.55, .22, .18]], 4, O); s.set(12, 5, on(BIT.suitcase)).loft([[.05, .24, .16], [.66, .24, .16]], 4, { open0: 1, round: 0 });
  { const g = new THREE.SphereGeometry(.56, 5, 1, 0, Math.PI * 2, 0, 1.0); g.translate(0, 1.55, .06); s.set(1, 5, on(BIT.umbrellaOpen)).geoRaw(g); } return s.build(); }
