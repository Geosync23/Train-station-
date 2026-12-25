// THE CROWD. Three instanced draw calls (near / far / tiny detail) sharing one vertex rig. Joint angles are computed on the CPU per visible agent (cheap, blendable, no foot skating) and posed in the vertex shader.
import * as THREE from 'three';
import { personNear, personFar, personTiny, BIT } from './people/geo.js';
import { personMaterials } from './people/shader.js';
import { carPose, beyondPortal } from './trains/pose.js';
import { plans, CAR_FLOOR } from './carplans.js';
import * as L from './layout.js'; import { benches as TB, tables as TT, places as PL } from './town/plan.js';
const PI = Math.PI, hx = h => typeof h == 'string' ? parseInt(h.slice(1), 16) : h;
const SKIN = ['#f0c3a2', '#ecb893', '#e2a67d', '#d39570', '#bd7f58', '#a06742', '#835033', '#663d28', '#4c2e20', '#eebd9b'].map(hx);
const HAIR = ['#2a1c14', '#3d2817', '#1a1412', '#5a3a1f', '#7a5029', '#a8763a', '#d1a55a', '#9c4a22', '#8d8a86', '#c9c5be', '#e2dccf', '#6e2f1c'].map(hx);
// coordinated outfits: top, bottom, under/secondary, accent (bag, hat, case)
const FIT = [['#2f4a6d', '#2b2f38', '#e9e3d6', '#c9582f'], ['#b8432f', '#34445c', '#f0e6d2', '#2d4a4a'], ['#d9a441', '#3b3f4a', '#f4ede0', '#7a2e2a'], ['#4d6b57', '#c4ad8a', '#efe7d8', '#8c5a2c'], ['#e8ddc8', '#4a5a78', '#2f4a6d', '#b3402e'], ['#7b5a8c', '#2e2c34', '#e7dff0', '#e0b040'], ['#232833', '#232833', '#7e2230', '#4a3423'], ['#5c6470', '#4b525d', '#28406b', '#1d1f26'], ['#c97a5a', '#3a3b46', '#f3e3d3', '#476f73'], ['#8fb0bd', '#e2d8c5', '#ffffff', '#d2694a'], ['#a23b4f', '#22252e', '#f1dfe0', '#d8b35c'], ['#3e7d7a', '#30343f', '#eef0e6', '#e08a3c'], ['#cf9aa0', '#5b6b8a', '#fff6ee', '#7a4a5a'], ['#6b4a34', '#8f8468', '#e5d3b0', '#2f4f3f'], ['#f0ede6', '#7d8fa8', '#2f3c55', '#c23b34'], ['#d0562f', '#59503f', '#ecd9b8', '#33506e'], ['#b7a07a', '#3a4152', '#fbf4e6', '#8a2f38'], ['#4a5d8f', '#c9bfae', '#f3efe6', '#e6b23a']].map(r => r.map(hx));
const CASE = ['#c23b34', '#2f6f8f', '#e0a83a', '#3a3f4a', '#7fa8a0', '#d9d4ca', '#8a5a86', '#2f5b46', '#e07b4f'].map(hx);
export const POSES = ['stand', 'walk', 'sit', 'sleep', 'lean', 'type', 'phone', 'eat', 'play', 'read', 'run', 'cycle', 'lookup'];
const rnd = (s, k) => { s = Math.imul(s ^ (k * 0x9e3779b1), 0x85ebca6b); s = Math.imul(s ^ (s >>> 13), 0xc2b2ae35); return ((s ^ (s >>> 16)) >>> 0) / 4294967296; };
// people behind a counter: [shirt, trousers, apron (or tie and waistcoat), cap or 0, kind of top (see shader), apron?, cap: 'beanie' | 'hat']. A.trade picks the row; 0 = everybody else
const APRON = 4194304, TRADES = [0, [0xf3efe6, 0x3a4048, 0xf7f3ea, 0xf7f3ea, 6, 1, 'beanie'], [0x2a2c30, 0x23262c, 0x2f5a48, 0, 6, 1], [0x9db8cf, 0x2c3340, 0x9c4a2c, 0, 6, 1], [0xe9d3cf, 0x4a5a3c, 0x5f8a4a, 0, 6, 1], [0xf6f7f5, 0x39434f, 0x3c8a5a, 0, 2, 0], [0xf6f4ee, 0x1d1f24, 0x7a2430, 0, 6, 1], [0x6a4a34, 0x3b3f45, 0xe8dcc2, 0, 5, 0], [0xf3f1ea, 0x30343a, 0x2b3f63, 0x2b3f63, 6, 1, 'beanie']];
export function lookOf(seed, acc, role, out, o, trade = 0) { // writes scale, girth, C1(4), C2(4) at out[o..o+9]
  const r = k => rnd(seed | 0, k), si = r(1) * SKIN.length | 0, f = FIT[r(2) * FIT.length | 0], child = acc & BIT.child, old = !child && r(3) < .16;
  const hair = old ? HAIR[8 + (r(4) * 3 | 0)] : si > 4 && si < 9 ? HAIR[[0, 1, 2, 2][r(4) * 4 | 0]] : HAIR[r(4) < .04 ? 11 : r(19) * 8 | 0];
  let ts = r(5) * 8 | 0, top = f[0], bot = f[1], und = f[2], accC = f[3], bits = acc & 16383;
  if (acc & BIT.uniform) { top = role == 2 ? 0x6b1a2c : 0x22345a; bot = role == 2 ? 0x2a1c22 : 0x1c2436; und = role == 2 ? 0xc9a04a : 0x9c2336; bits &= ~(BIT.hat | BIT.coat); }
  const tr = TRADES[trade]; if (tr) { acc &= ~(BIT.uniform | BIT.hat); bits &= ~(BIT.uniform | BIT.hat | BIT.coat | BIT.hivis); top = tr[0]; bot = tr[1]; und = tr[2]; ts = tr[4]; if (tr[5]) bits |= APRON | BIT.coat; else if (ts == 2) bits |= BIT.coat; if (tr[6]) { bits |= BIT[tr[6]]; accC = tr[3]; } }
  if (acc & BIT.suitcase && r(6) < .7) accC = CASE[r(7) * CASE.length | 0];
  if ((acc & BIT.hat) && r(9) < .45) bits = bits & ~BIT.hat | BIT.beanie;
  if (!(acc & BIT.longHair) && r(10) < .12) bits |= BIT.bun; if (!(acc & (BIT.longHair | BIT.hat)) && !(bits & BIT.bun) && r(11) < .07) bits |= BIT.bald;
  if (acc & BIT.coat && ts == 0) ts = 2; const st = ts + 16 * (r(12) < .3 ? 1 : 0) + 32 * (r(13) < (old ? .6 : .2) ? 1 : 0) + 64 * (r(14) * 32 | 0);
  out[o] = child ? .6 + .22 * r(15) : .905 + .19 * (r(15) * .6 + r(16) * .4) + (acc & BIT.beard ? .02 : 0); out[o + 1] = child ? .92 + .1 * r(17) : .9 + .28 * r(17) * r(18) + .06 * r(16);
  out[o + 2] = SKIN[si]; out[o + 3] = hair; out[o + 4] = top; out[o + 5] = bot; out[o + 6] = accC; out[o + 7] = und; out[o + 8] = bits; out[o + 9] = st; }
// joint layout: hipL hipR kneeL kneeR | shL shR elL elR | lean twist headP headY | rollL rollR rootPitch drop
const NJ = 16, T = new Float32Array(NJ);
function legsSit(s, seatH) { T[0] = T[1] = 1.5; T[2] = T[3] = 1.46; T[15] = .89 * s - (seatH + .085); if (s < .85) T[2] = T[3] = 1.15; }
// fills T with the target joint angles. S seated, ph gait phase, v speed, t time, q personal random 0..1
function target(pose, S, seatH, ph, v, t, q, s, bits, bed) { T.fill(0); T[12] = T[13] = .07; const slow = t * (.5 + .4 * q) + q * 40;
  if (pose == 'walk' || pose == 'run') { const A = Math.min(.62, strideOf(v, s) / (4 * .88 * s)); const leg = (p, h, k) => { p -= Math.floor(p); if (p < .5) { const a = A * (1 - 4 * p); T[h] = Math.asin(a); T[k] = .1 * Math.sin(p * 2 * PI); } else { const u = (p - .5) * 2, e = u * u * (3 - 2 * u); T[h] = Math.asin(A * (-1 + 2 * e)) + .28 * Math.sin(u * PI); T[k] = (.95 + .5 * Math.max(0, v - 1.6)) * Math.pow(Math.sin(Math.min(1, u * 1.05) * PI), 1.2) + .06; } };
    leg(ph, 0, 2); leg(ph + .5, 1, 3); const p = (ph % .5) * 2, a = Math.asin(A * (1 - 2 * p)); T[15] = .89 * s * (1 - Math.cos(a)) * .96; const sw = Math.cos(ph * 2 * PI), amp = Math.min(.9, .28 + .22 * v); T[4] = -sw * amp; T[5] = sw * amp; const run = v > 2.3 ? 1 : 0; T[6] = .25 + run * 1.2 + .2 * Math.max(0, -sw); T[7] = .25 + run * 1.2 + .2 * Math.max(0, sw); T[8] = .035 + .05 * Math.max(0, v - 1.2); T[9] = sw * .1; T[11] = -sw * .04; T[10] = .02; }
  else if (S) { legsSit(s, seatH); T[8] = -.12 + .02 * Math.sin(slow); T[4] = T[5] = .42; T[6] = T[7] = .75; T[10] = .06 + .05 * Math.sin(slow * .7); T[11] = .5 * Math.sin(slow * .31) * Math.sin(slow * .13); if (q > .62 && seatH < .6 && s > .85) { T[0] = 1.72; T[2] = 1.35; } }
  else { const w = Math.sin(slow * .6); T[0] = .03 * w; T[1] = -.03 * w; T[9] = .06 * w; T[11] = .55 * Math.sin(slow * .37) * Math.sin(slow * .17 + 2 * q); T[10] = .03; T[4] = .05 + .04 * w; T[5] = .05 - .04 * w; T[6] = T[7] = .2; T[8] = .01 * w; if (q < .22 && pose == 'stand' && !(bits & 6276)) { T[4] = .42; T[5] = .5; T[6] = T[7] = 1.42; T[12] = -.2; T[13] = -.19; } }
  switch (pose) {
    case 'sleep': if (bed) { T.fill(0); T[14] = -PI / 2; T[12] = T[13] = .04; T[15] = 0; T[0] = .1; T[2] = .18; T[11] = q > .5 ? .5 : -.4; T[4] = T[5] = T[6] = T[7] = 0; } else { T[8] = -.2; T[10] = .34 + .03 * Math.sin(t * 1.4 + q * 9); T[11] = q > .5 ? .45 : -.45; T[9] = q > .5 ? .05 : -.05; T[4] = T[5] = .5; T[6] = T[7] = .95; } break;
    case 'lean': T[8] = -.09; T[0] = .16; T[1] = .5; T[3] = 1.0; T[4] = T[5] = .5; T[4] = .42; T[5] = .5; T[6] = T[7] = 1.42; T[12] = -.2; T[13] = -.19; T[15] = .012; break;
    case 'type': { const k = Math.sin(t * 9 + q * 9) * .05, k2 = Math.sin(t * 7.3 + q * 5) * .05; T[4] = .55 + k; T[5] = .55 + k2; T[6] = 1.05 - k; T[7] = 1.05 - k2; T[10] = .22; T[11] *= .3; T[8] = S ? .06 : .05; break; }
    case 'phone': T[5] = .62; T[7] = 1.62; T[10] = .38; T[11] = -.06; T[9] = 0; T[13] = -.02; if (q > .5 && !S) { T[4] = .55; T[6] = 1.6; } break;
    case 'eat': { const c = Math.max(0, Math.sin(t * .9 + q * 20)); const e = c * c * (3 - 2 * c); T[5] = .5 + .45 * e; T[7] = 1.15 + .95 * e; T[10] = .14 - .12 * e; T[11] *= .5; T[4] = .5; T[6] = .95; T[8] = S ? .04 : 0; break; }
    case 'play': { const k = Math.sin(t * 5 + q) * .1, k2 = Math.sin(t * 3.7) * .12; T[4] = .72 + k; T[5] = .72 - k2; T[6] = .85 - k; T[7] = .85 + k2; T[8] = .12 + .05 * Math.sin(t * 1.3); T[10] = .2 + .08 * Math.sin(t * 2.6); T[12] = .1 + k2; T[13] = .1 + k; break; }
    case 'cycle': { const go = v > .4 ? 1 : 0, k = t * 7 * go + q * 9, c = Math.sin(k), e = Math.cos(k); T[0] = 1.02 + .3 * c; T[1] = 1.02 - .3 * c; T[2] = 1.12 + .34 * e; T[3] = 1.12 - .34 * e; T[4] = T[5] = .92; T[6] = T[7] = .22; T[8] = .26; T[9] = 0; T[10] = -.12; T[11] = .15 * Math.sin(slow * .5); T[12] = T[13] = .02; T[15] = .89 * s - .87; break; }
    case 'lookup': T[10] = -.52; T[8] = -.07; T[11] = .1 * Math.sin(slow * .6); if (q > .74) { T[5] = 1.95; T[7] = .55; } else if (q < .16) { T[4] = 2.0; T[6] = 1.35; } /* some film it, some shade their eyes */ break;
    case 'read': T[4] = .66; T[5] = .6; T[6] = 1.45; T[7] = 1.4; T[10] = .36; T[11] = .12 * Math.sin(t * .5 + q * 9); T[13] = -.05; T[12] = -.02; break; }
  if (bits & BIT.suitcase && (pose == 'walk' || pose == 'run')) { T[5] = -.42; T[7] = .1; T[13] = .16; }
  if (bits & BIT.cup && !S && pose != 'eat' && pose != 'phone') { T[5] = .35 + .05 * Math.sin(ph * 4 * PI); T[7] = 1.25; T[13] = .02; }
  if (bits & BIT.flowers && pose != 'type') { T[4] = .45; T[6] = 1.35; T[12] = .02; }
  if (bits & BIT.umbrellaOpen) { T[4] = .75; T[6] = 1.75; } }
export const strideOf = (v, s) => Math.min(2.4, .62 + .58 * Math.max(.3, v)) * Math.max(.6, s);
const I16 = 32767 / PI;
class Layer { constructor(geo, mats, max) { this.g = geo; this.max = max; this.attrs = []; const F = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); this.attrs.push(a); return a.array; };
    this.pos = F('iPos', 4); this.misc = F('iMisc', 4); this.c1 = F('iC1', 4); this.c2 = F('iC2', 4);
    const ib = this.ib = new THREE.InstancedInterleavedBuffer(new Int16Array(max * NJ), NJ, 1); ib.setUsage(THREE.DynamicDrawUsage); this.j = ib.array; for (let k = 0; k < 4; k++) geo.setAttribute('iJ' + k, new THREE.InterleavedBufferAttribute(ib, 4, k * 4, true));
    geo.instanceCount = 0; const m = this.mesh = new THREE.Mesh(geo, mats.mat); m.customDepthMaterial = mats.depth; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; this.n = 0; }
  flush() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (!this.n) return; for (const a of this.attrs) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; } this.ib.clearUpdateRanges(); this.ib.addUpdateRange(0, this.n * NJ); this.ib.needsUpdate = true; } }
const seatHash = new Set(), sk = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2);
for (const b of [...L.benches, ...L.tables, ...TB, ...TT, ...[PL.steps, PL.quay, PL.garden, PL.canteen, PL.bench].map(seats => ({ seats }))]) for (const s of b.seats) for (const dx of [-.25, .25]) for (const dz of [-.25, .25]) seatHash.add(sk(s.x + dx, s.z + dz));
for (const f of L.facilities) for (const s of f.seats || []) seatHash.add(sk(s.x, s.z));
const SEATED = { seat: .45, diner: .45, stool: .74, roomseat: .45, driver: .5, wc: .42 };
export class Crowd {
  constructor(scene, max = 3200) { const mats = this.mats = personMaterials(); this.max = max; this.near = new Layer(personNear(), mats, Math.min(max, 420)); this.far = new Layer(personFar(), mats, max); this.tiny = new Layer(personTiny(), mats, max); this.group = new THREE.Group(); this.group.name = 'crowd'; this.group.add(this.near.mesh, this.far.mesh, this.tiny.mesh); this.frame = 0; scene.add(this.group);
    this.joints = new Float32Array(max * NJ); this.phase = new Float32Array(max); this.age = new Float32Array(max); this.last = new Int8Array(max).fill(-1); this.lx = new Float32Array(max); this.lz = new Float32Array(max); this.key = new Float64Array(max).fill(-1); this.look = new Float64Array(max * 10); this.sit = new Float32Array(max); this.bed = new Uint8Array(max);
    this.wx = new Float32Array(max); this.wy = new Float32Array(max); this.wz = new Float32Array(max); this.wr = new Float32Array(max); this.drawn = new Uint32Array(max); this.nDrawn = 0; this.t = 0; this.vp = new THREE.Matrix4(); this.pl = new Float32Array(24); this.nearPx = 100; this.farPx = 42; this.stats = { near: 0, far: 0 }; }
  // colour the crowd by any quantity: fn(agentIndex) → 0xRRGGBB, or -1 to dim. null restores clothes. Sampled 5x a second.
  setLens(fn) { this.lens = fn || null; this.lensAge = 1; }
  _names(sim) { if (this._ps === sim.POSE) return this._nm; this._ps = sim.POSE; const p = sim.POSE; return this._nm = !p ? POSES : Array.isArray(p) ? p.slice() : (() => { const o = []; for (const k in p) if (typeof p[k] == 'number') o[p[k]] = k; else o[+k] = p[k]; return o; })(); }
  update(sim, alpha, dt, camera, focus, shown) { const A = sim.agents, N = Math.min(A.n, this.max), names = this._names(sim), nr = this.near, fr = this.far, ty = this.tiny, farPx = this.farPx, frame = ++this.frame, J = this.joints; dt = Math.min(.1, dt); this.t += dt; const t = this.t; nr.n = fr.n = ty.n = 0; this.nDrawn = 0;
    const lens = this.lens; let lensNow = false; if (lens) { this.lensCol ||= new Int32Array(this.max).fill(-2); this.lensAge += dt; if (this.lensAge > .2) { this.lensAge = 0; lensNow = true; } }
    const fid = focus == null ? null : typeof focus == 'object' ? (focus.mode === null ? null : focus.trainId ?? focus.id ?? null) : focus; let fslot = -1, poses = null, train = null;
    if (fid != null && sim.trainSlots) { for (let i = 0; i < sim.trainSlots.length; i++) { const tr = sim.trainSlots[i]; if (tr && tr.id === fid) { fslot = i; train = tr; break; } } if (train) poses = train.cars.map(c => carPose(c, alpha)); }
    let side = null; /* carriages near the eye whose riders are seen through the glass: slot → {train, cars, poses} */ if (shown?.size) for (let i = 0; i < sim.trainSlots.length; i++) { const tr = sim.trainSlots[i], cars = tr && i !== fslot && shown.get(tr.id); if (cars) (side ||= new Map()).set(i, { train: tr, cars, poses: tr.cars.map((c, k) => cars.has(k) ? carPose(c, alpha) : null) }); }
    camera.updateMatrixWorld(); const e = this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements, P = this.pl; for (let i = 0; i < 6; i++) { const r = i >> 1, sg = i & 1 ? -1 : 1; let a = e[3] + sg * e[r], b = e[7] + sg * e[4 + r], c = e[11] + sg * e[8 + r], d = e[15] + sg * e[12 + r]; const l = Math.hypot(a, b, c) || 1; P[i * 4] = a / l; P[i * 4 + 1] = b / l; P[i * 4 + 2] = c / l; P[i * 4 + 3] = d / l; }
    const cx = camera.matrixWorld.elements[12], cy = camera.matrixWorld.elements[13], cz = camera.matrixWorld.elements[14], persp = camera.isPerspectiveCamera, ky = camera.projectionMatrix.elements[5] * 450 * 1.75; // px height of a person on a 900px view at 1m
    const rain = sim.time?.weather && /rain/.test(sim.time.weather.kind) && sim.time.weather.amount > .15, minK = this.nearPx;
    for (let i = 0; i < N; i++) { if (!A.alive[i]) { this.last[i] = -1; this.key[i] = -1; continue; }
      const tr = A.train[i]; const nb = tr >= 0 && tr !== fslot ? side?.get(tr) : null; if (tr >= 0 && tr !== fslot && !nb?.cars.has(Math.max(0, A.car[i]))) { this.last[i] = -1; continue; }
      const dx = A.x[i] - A.px[i], dz = A.z[i] - A.pz[i], jump = dx * dx + dz * dz > 9, k = jump ? 1 : alpha; let x = A.px[i] + dx * k, y = A.py[i] + (A.y[i] - A.py[i]) * k, z = A.pz[i] + dz * k; let dr = A.ry[i] - A.pry[i]; dr -= Math.round(dr / (2 * PI)) * 2 * PI; let ry = A.pry[i] + dr * k; const lx = x, lz = z, ly = y; let kind = null;
      if (tr >= 0) { const c = Math.max(0, A.car[i]), q = (nb ? nb.poses : poses)[c]; if (!q || beyondPortal(q.x, q.z)) continue; kind = (nb ? nb.train : train).cars[c].kind; x = q.x + lx * q.c + lz * q.s; z = q.z - lx * q.s + lz * q.c; y = q.y + CAR_FLOOR + ly + Math.sin(q.pitch) * lx; ry += q.h; }
      this.wx[i] = x; this.wy[i] = y; this.wz[i] = z; this.wr[i] = ry; if (this.skip && this.skip(i, x, z)) continue; // a game may keep the view clear
      // cull
      let vis = true; for (let p = 0; p < 24; p += 4) if (P[p] * x + P[p + 1] * (y + .9) + P[p + 2] * z + P[p + 3] < -4) { vis = false; break; }
      const ddx = lx - this.lx[i], ddz = lz - this.lz[i], mv = Math.sqrt(ddx * ddx + ddz * ddz); this.lx[i] = lx; this.lz[i] = lz; if (!vis) { this.last[i] = -1; continue; }
      // look (only when it changes)
      const lo = i * 10, LK = this.look, key = A.look[i] * 65536 + A.acc[i] + (A.role[i] & 3) * .25 + (A.trade ? A.trade[i] : 0) / 64; if (key !== this.key[i]) { this.key[i] = key; lookOf(A.look[i], A.acc[i], A.role[i], LK, lo, A.trade ? A.trade[i] : 0); if (mv > 1) this.phase[i] = rnd(A.look[i] | 0, 40); }
      const s = LK[lo], g = LK[lo + 1], pi = A.pose[i], v = Math.min(5, A.speed ? A.speed[i] : mv / Math.max(dt, .001)); let pose = names[pi] || 'stand'; if (pose == 'walk' && v > 2.5) pose = 'run'; if (mv < 1.2) this.phase[i] = (this.phase[i] + mv / strideOf(v, s)) % 1;
      const fresh = this.last[i] < 0; if (pi !== this.last[i]) { this.last[i] = pi; this.age[i] = fresh ? 9 : 0; this._seat(i, pose, kind, lx, lz, ly); } else this.age[i] += dt;
      const S = this.sit[i] > 0 && pose != 'walk' && pose != 'run' && pose != 'stand' && pose != 'lean', bed = this.bed[i] && pose == 'sleep', q = (A.look[i] % 997) / 997; let bits = LK[lo + 8]; if (pose == 'phone') bits |= BIT.phone; else if (pose == 'read') bits |= BIT.book; else if (pose == 'eat' && !(bits & BIT.cup)) bits |= BIT.food; if (bed) { bits |= BIT.blanket; bits &= ~(1 | 2 | 4 | 8 | 32 | 64 | 128 | 2048 | 4096 | BIT.beanie); } if (S && tr >= 0) bits &= ~(1 | 2 | 4 | 8 | 2048 | BIT.beanie); if (pose == 'eat' || pose == 'type' || pose == 'play' || pose == 'read') { if (pose != 'eat') bits &= ~128; bits &= ~4096; }
      if (bits & BIT.umbrella && rain && tr < 0 && (x < L.HALL.x0 || x > L.SHED.x1)) bits = bits & ~BIT.umbrella | BIT.umbrellaOpen;
      // LOD by pixel height
      const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2), px = persp ? ky / Math.max(.1, d) : ky, Y = px > minK && nr.n < nr.max ? nr : px > farPx ? fr : ty, n = Y.n++, o = n * 4;
      const jo = i * NJ, age = this.age[i]; // far-off people who are not walking refresh their pose every 8th frame
      if (Y !== ty || age < .6 || pose == 'walk' || pose == 'run' || !(i + frame & 7)) { target(pose, S, this.sit[i], this.phase[i], v, t, q, s, bits, bed); const ar = this.arms && this.arms.get(i); if (ar) for (let m = 0; m < 4; m++) if (ar[m] != null) T[4 + m] = ar[m]; /* a game moves the arms */ const kk = age > .55 ? 1 : 1 - Math.exp(-dt * (7 + 60 * age * age)); if (kk >= 1) for (let m = 0; m < NJ; m++) J[jo + m] = T[m]; else for (let m = 0; m < NJ; m++) J[jo + m] += (T[m] - J[jo + m]) * kk; }
      let ox = x, oz = z, oy = y; if (S) { ox -= Math.sin(ry) * .1; oz -= Math.cos(ry) * .1; } if (bed) { oy = y + .11 * g; }
      Y.pos[o] = ox; Y.pos[o + 1] = oy; Y.pos[o + 2] = oz; Y.pos[o + 3] = ry; const mi = Y.misc; mi[o] = s; mi[o + 1] = nb ? g + 20 : tr >= 0 ? g + 10 : g; const tl = pose == 'walk' || pose == 'run' ? 1 : 0; mi[o + 2] = tl ? Math.min(1, age * 4 + (fresh ? 1 : 0)) : Math.max(0, 1 - age * 4); mi[o + 3] = S ? .35 : 0;
      const c1 = Y.c1, c2 = Y.c2; c1[o] = LK[lo + 2]; c1[o + 1] = LK[lo + 3]; c1[o + 2] = LK[lo + 4]; c1[o + 3] = LK[lo + 5]; c2[o] = LK[lo + 6]; c2[o + 1] = LK[lo + 7]; c2[o + 2] = bits; c2[o + 3] = LK[lo + 9] + (pose == 'sleep' ? .5 : 0);
      if (lens) { const LC = this.lensCol; if (lensNow || fresh || LC[i] === -2) LC[i] = lens(i); c1[o] = LC[i] < 0 ? 0x565b63 : LC[i]; c2[o + 3] = -1; }
      const jj = Y.j, jn = n * NJ; for (let m = 0; m < NJ; m++) jj[jn + m] = J[jo + m] * I16; if (!nb) /* a tap means the train, not a rider behind the glass */ this.drawn[this.nDrawn++] = i; }
    this.stats.near = nr.n; this.stats.far = fr.n; this.stats.tiny = ty.n; nr.flush(); fr.flush(); ty.flush(); }
  // is this agent on something to sit on? decides whether reading/typing/eating is done seated, and how high the seat is
  _seat(i, pose, kind, x, z, y) { this.bed[i] = 0; if (pose == 'walk' || pose == 'stand' || pose == 'lean' || pose == 'run' || pose == 'cycle' || pose == 'lookup') { this.sit[i] = 0; return; }
    if (kind) { if (pose == 'sleep' && y > .25) { this.bed[i] = 1; this.sit[i] = 0; return; } let h = 0; for (const s of plans[kind].spots) if (SEATED[s.type] && Math.abs(s.x - x) < .3 && Math.abs(s.z - z) < .3) { h = SEATED[s.type]; break; } this.sit[i] = h || (pose == 'sit' || pose == 'sleep' ? .45 : 0); return; }
    this.sit[i] = pose == 'sit' || pose == 'sleep' || pose == 'play' ? .45 : seatHash.has(sk(x, z)) ? .45 : 0; }
  worldPos(i, out = new THREE.Vector3()) { return out.set(this.wx[i], this.wy[i], this.wz[i]); }
  // nearest agent whose capsule the ray passes; forgiving radius that grows with distance so thumbs work
  pick(raycaster) { const o = raycaster.ray.origin, d = raycaster.ray.direction; let best = -1, bs = 1e9; for (let k = 0; k < this.nDrawn; k++) { const i = this.drawn[k], h = this.sit[i] > 0 ? .65 : .9, rx = this.wx[i] - o.x, rz = this.wz[i] - o.z, ry = this.wy[i] - o.y; const den = 1 - d.y * d.y; let t; // closest approach between ray and vertical segment
        if (den > 1e-5) { t = (rx * d.x + rz * d.z) / den; const yh = o.y + d.y * t - this.wy[i]; const yc = Math.max(.1, Math.min(h * 1.8, yh)); t = rx * d.x + rz * d.z + (ry + yc) * d.y; const ex = o.x + d.x * t - this.wx[i], ez = o.z + d.z * t - this.wz[i], ey = o.y + d.y * t - this.wy[i] - yc; const r = .28 + t * .006, dd = Math.sqrt(ex * ex + ez * ez + ey * ey); if (t > 0 && dd < r) { const sc = t + dd / r * 2; if (sc < bs) { bs = sc; best = i; } } } }
    return best; }
}
let prevMats = null, prevGeo = null;
// one posed person for an inspector portrait: {look, acc, role, pose:'name', t}. returns Mesh with .pose(name, t) to re-pose
export function personPreview(a = {}) { prevMats ||= personMaterials(); prevGeo ||= personNear(); const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'aP']) g.setAttribute(k, prevGeo.attributes[k]); g.setIndex(prevGeo.index); const L1 = new Layer(g, prevMats, 1); L1.mesh.castShadow = true; const lk = new Float64Array(10); lookOf(a.look >>> 0, a.acc | 0, a.role | 0, lk, 0);
  L1.mesh.pose = (name = 'stand', t = 0) => { const S = name == 'sit'; let bits = lk[8]; if (name == 'phone') bits |= BIT.phone; if (name == 'read') bits |= BIT.book; target(name, S, .45, (t * .9) % 1, 1.3, t, .5, lk[0], bits, false); for (let m = 0; m < NJ; m++) L1.j[m] = T[m] * I16; L1.pos.set([0, 0, 0, 0]); L1.misc.set([lk[0], lk[1], name == 'walk' ? 1 : 0, 0]); L1.c1.set([lk[2], lk[3], lk[4], lk[5]]); L1.c2.set([lk[6], lk[7], bits, lk[9]]); L1.n = 1; L1.flush(); return L1.mesh; }; L1.mesh.userData.height = lk[0] * 1.72; return L1.mesh.pose(a.pose || 'stand', a.t || 0); }
