// THE FIGURE: one more agent in the crowd, moved by a thumb instead of a timetable. Feet, walls, doors, carriages, routes, the camera behind and the view from above.
import * as THREE from 'three';
import { gates, facilities, FLOOR, HALL, trackZ, platforms, benches, tables } from '../layout.js';
import { blockedAt } from '../sim/nav.js';
import { CAR_FLOOR, GAP } from '../carplans.js';
import { canStand, nearest, path as carPath } from '../ride/stand.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), DEG = Math.PI / 180;
const lerpA = (a, b, t) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };
// where a person can stand inside each carriage (car-local metres)
export class Walker {
  constructor(E, look, set) { this.set = set || { invert: true, look: 1 };
    this.E = E; const W = this.W = E.sim.world, M = this.M = W.M, i = this.i = M.alloc(); const p = M.P[i] = W.pax.newP(i, 'crew', { seed: look, age: 24 }); p.phase = 'crew'; p.job = 'conductor'; p.roster = { name: 'You', role: 'conductor', morale: 1, shift: 'tonight' };
    const A = this.A = M.A; A.role[i] = 2; A.look[i] = look; A.state[i] = 18; M.H.wake[i] = 1e15; M.H.mv[i] = 0; this.x = this.z = 0; this.y = FLOOR; this.ry = 0; this.v = 0; this.train = null; this.car = 0; this.stick = { x: 0, y: 0 }; this.frozen = false; this.yaw = 0; this.pitch = 17 * DEG; this.dist = innerWidth < innerHeight ? 8.2 : 6.6; this.pose = 0; this.sit = null; this.cam = { x: 0, y: 2, z: 0, yaw: 0, pitch: .3, dist: 6 }; this.shot = null; this.outside = null; this.auto = null; this.steps = 0; this.onStep = null;
  }
  put(x, z, ry, y = FLOOR) { this.train = null; Object.assign(this, { x, z, y, ry, sit: null, pose: 0 }); this.A.train[this.i] = -1; this.sync(); }
  board(t, car, x, z) { const q = nearest(t.cars[car], x, z); if (q) { x = q.x; z = q.z; } this.train = t; this.car = car; this.x = x; this.z = z; this.y = 0; this.sit = null; this.pose = 0; this.outside = null; this.sync(); }
  sync() { const A = this.A, i = this.i; A.x[i] = A.px[i] = this.x; A.z[i] = A.pz[i] = this.z; A.y[i] = A.py[i] = this.y; A.ry[i] = A.pry[i] = this.ry; A.speed[i] = this.v; A.pose[i] = this.v > .15 ? 1 : this.pose; A.train[i] = this.train ? this.train.slot : -1; A.car[i] = this.car; this.M.H.fry[i] = this.ry; this.M.H.mv[i] = 0; }
  world(x = this.x, z = this.z) { if (!this.train) return { x, y: this.y, z }; const c = this.E.carPose(this.train.cars[this.car], this.E.sim.alpha), C = Math.cos(c.h), s = Math.sin(c.h); return { x: c.x + x * C + z * s, y: c.y + CAR_FLOOR, z: c.z - x * s + z * C, h: c.h }; }
  free(x, z) {
    if (this.train) return canStand(this.train.cars[this.car], x, z);
    if (this.outside) return this.outside(x, z);
    if (Math.abs(x + 5) < .9) { for (const g of gates) if (Math.abs(z - g.z) < .38) return true; if (x > -5.5 && x < -4.5) return false; }
    if (blockedAt(x, z)) return false;
    return true;
  }
  update(dt) {
    if (this.i < 0) return; const P = this, A = P.A; let sx = P.stick.x, sy = P.stick.y; if (P.frozen) sx = sy = 0; let mag = Math.min(1, Math.hypot(sx, sy)); const w0 = P.world(); let dx = 0, dz = 0;
    if (mag > .12 || P.steer) { P.lead = null; P.trail = null; } if (!P.steer) { P.round = null; P.roundT = P.pushT = 0; P.was = null; } if (!P.lead && P.trail) { const q = P.trail.shift(); q ? P.lead = { x: q[0], z: q[1] } : P.trail = null; }
    if (P.lead && mag <= .12) { const q = P.lead, X = q.x - P.x, Z = q.z - P.z, d = Math.hypot(X, Z); if (d < .3) { P.lead = null; mag = 0; } else { q.t = (q.t || 0) + dt; if (q.t > 1 && q.d != null && q.d - d < .1 * (q.t - (q.tt || 0))) q.n = (q.n || 0) + dt; else { q.d = d; q.tt = q.t; } if ((q.n || 0) > 2.5) { P.lead = null; P.trail = null; } dx = X / d; dz = Z / d; mag = P.hurry ? 1 : .8; if (P.train) { const h = w0.h, a = dx, b = dz; dx = a * Math.cos(h) + b * Math.sin(h); dz = -a * Math.sin(h) + b * Math.cos(h); } } }
    else if (P.auto) { const a = P.auto, q = P.train ? { x: a.x - P.x, z: a.z - P.z } : { x: a.x - P.x, z: a.z - P.z }, d = Math.hypot(q.x, q.z); a.t = (a.t || 0) + dt; if (d < .12 || a.t > 6) { P.auto = null; mag = 0; if (a.ry != null) P.ry = a.ry; a.done(); } else { dx = q.x / d; dz = q.z / d; mag = Math.min(.5, .15 + d); if (P.train) { const h = w0.h; const X = dx * Math.cos(h) + dz * Math.sin(h), Z = -dx * Math.sin(h) + dz * Math.cos(h); dx = X; dz = Z; } } }
    else if (P.steer && !P.frozen && !P.train && mag <= .12) { let X = P.steer.x - P.x, Z = P.steer.z - P.z, d = Math.hypot(X, Z); mag = d < .5 ? 0 : cl(d / 6, .3, 1);
      // a bench in between: after a moment of pushing, find the way round it
      const adv = P.was ? ((P.x - P.was[0]) * X + (P.z - P.was[1]) * Z) / (d || 1) : 1; P.was = [P.x, P.z]; P.pushT = mag && adv < .4 * dt && !(P.roundT > 0) ? (P.pushT || 0) + dt : 0;
      if (P.pushT > .3) { P.round = null; for (const l of [d, 9, 14, 20]) if (l >= d) { const r = P.route(P.x + X / d * l, P.z + Z / d * l); if (r && r.length) { P.round = r; break; } } P.roundT = P.round ? 4 : .5; P.pushT = 0; P.aim0 = [X / d, Z / d]; } else if (P.round && X * P.aim0[0] + Z * P.aim0[1] < .6 * d) { P.round = null; P.roundT = 0; } if (P.roundT > 0) { P.roundT -= dt; const r = P.round; if (r) { while (r.length && Math.hypot(r[0][0] - P.x, r[0][1] - P.z) < .4) r.shift(); if (r.length) { X = r[0][0] - P.x; Z = r[0][1] - P.z; d = Math.hypot(X, Z) || 1; } else P.roundT = 0; } } else if (P.round) P.round = null;
      if (mag) { dx = X / d; dz = Z / d; } }
    else if (mag > .12) { const y = P.camYaw(), fx = -Math.cos(y), fz = -Math.sin(y), rx = Math.sin(y), rz = -Math.cos(y); dx = (fx * -sy + rx * sx) / mag; dz = (fz * -sy + rz * sx) / mag; if (P.sit) { P.sit = null; P.pose = 0; if (P.stand) { P.x = P.stand.x; P.z = P.stand.z; P.stand = null; } P.y = P.train ? 0 : P.y; } }
    const run = P.train ? 2.1 : P.top || 4.6, want = mag < .13 ? 0 : P.train ? .7 + 1.4 * mag : mag > .82 ? run : 2.3 * mag; P.v += (want - P.v) * Math.min(1, dt * 9); if (P.v < .05) P.v = 0;
    if (want && !P.sit) {
      let lx = dx, lz = dz; if (P.train) { const h = w0.h; lx = dx * Math.cos(h) - dz * Math.sin(h); lz = dx * Math.sin(h) + dz * Math.cos(h); }
      if (!P.train) for (let j = 0, n = 0; j < A.n && n < 14; j++) { if (!A.alive[j] || j == P.i || A.train[j] >= 0 || A.state[j] == 14) continue; const ex = P.x - A.x[j], ez = P.z - A.z[j], q = ex * ex + ez * ez; if (q > .3 || q < 1e-6) continue; n++; const d = Math.sqrt(q), k = (.55 - d) * 1.6; lx += ex / d * k; lz += ez / d * k; if (this.M.H.mv[j] == 1) { A.x[j] -= ex / d * dt * .8; A.z[j] -= ez / d * dt * .8; } }
      const st = P.v * dt; let nx = P.x + lx * st, nz = P.z + lz * st, moved = true; const f = (a, b) => P.free(a, b), stuck = !f(P.x, P.z) && !P.train;
      if (!stuck && !f(nx, nz)) {
        if (f(nx, P.z) && Math.abs(lx) > .12) nz = P.z; else if (f(P.x, nz) && Math.abs(lz) > .12) nx = P.x; else { let ok = false; // slide round corners, into doorways and gate lanes
          for (const s of P.train ? [.2, -.2, .4, -.4, .6, -.6, .8, -.8, 1, -1, 1.2] : [.25, -.25, .5, -.5, .8, -.8]) { if (Math.abs(lz) >= Math.abs(lx) ? f(P.x + s, nz) || f(P.x + s, P.z + Math.sign(lz) * .25) : f(nx, P.z + s) || !P.train && f(P.x + Math.sign(lx) * .4, P.z + s)) { const e = Math.sign(s) * Math.min(st, Math.abs(s)); if (Math.abs(lz) >= Math.abs(lx)) { nx = P.x + e; nz = P.z; } else { nx = P.x; nz = P.z + e; } if (f(nx, nz)) { ok = true; break; } } } if (!ok) { nx = P.x; nz = P.z; moved = false; } }
      }
      const ax = nx - P.x, az = nz - P.z; P.x = nx; P.z = nz; if (P.train) P.cross(); if (moved) { P.steps += Math.hypot(ax, az); if (P.steps > (P.v > 3 ? 1.5 : .85)) { P.steps = 0; P.onStep?.(P.v); } } else P.v *= .5; const ang = Math.atan2(lx, lz); P.ry = lerpA(P.ry, ang, Math.min(1, dt * 11));
    } else if (P.sit) P.v = 0;
    P.sync();
  }
  cross() { const t = this.train, c = t.cars[this.car], L = c.plan.len / 2 + GAP / 2; if (Math.abs(this.x) < L) return; const up = (c.flip ? 1 : -1) * Math.sign(this.x), n = t.cars[this.car + up]; if (!n || n.plan.crewOnly || (this.noCar && this.noCar(this.car + up))) { this.x = Math.sign(this.x) * (L - .05); return; } this.car += up; this.x = -Math.sign(this.x) * (n.plan.len / 2 + GAP / 2 - .06); if (c.flip != n.flip) { this.x = -this.x; this.z = -this.z; this.ry += Math.PI; } this.onCar?.(this.car); }
  go(x, z, ry) { return new Promise(done => { this.auto = { x, z, ry, done }; }); }
  // ---- camera. Outdoors it follows behind the shoulder; on board it looks through the cut wall.
  // the carriage you are in is cut open, so that you can see yourself
  open(on) { const E = this.E, t = on ? this.train : null; if (t) { E.focusOverride = { trainId: t.id, car: this.car, mode: 'iso' }; E.fleet.setFocus(t.id, this.car, 'iso'); this.opened = true; E.fleet.veil = this.veil ||= p => { const c = E.S.cam.position, w = this.world(), X = c.x - w.x, Z = c.z - w.z, L = Math.hypot(X, Z) || 1, a = ((p.x - w.x) * X + (p.z - w.z) * Z) / L, b = Math.abs((p.x - w.x) * Z - (p.z - w.z) * X) / L; return a > 1.6 && a < L + 3 && b < 34; }; } else if (this.opened) { this.opened = false; E.fleet.veil = null; E.focusOverride = null; E.fleet.setFocus(null); } }
  camYaw() { return this.cam.yaw; }
  // walk somewhere the way a person would: a coarse search over the floor, then straight lines between corners. Also used by tap-to-walk.
  route(x1, z1) { return findPath((x, z) => this.free(x, z), this.x, this.z, x1, z1); }
  inCar(x1, z1) { const L = this.train.cars[this.car].plan.len / 2; if (Math.abs(x1) > L) return [[x1, 0]]; const P = carPath(this.train.cars[this.car], this.x, this.z, x1, z1); return P && P.slice(1).map(p => [p.x ?? p[0], p.z ?? p[1]]); }
  *walk(x1, z1, ry, max = 60) { const pts = this.train ? this.inCar(x1, z1) : this.route(x1, z1); if (!pts) return false; let t = 0; for (const [x, z] of pts) { this.lead = { x, z }; while (this.lead && t < max) t += (yield) || 0; } this.lead = null; if (ry != null) this.ry = ry; return Math.hypot(this.x - x1, this.z - z1) < .8; }
  follow(pts) { this.trail = pts && pts.slice(); this.lead = null; }
  // a ring and an arrow, so that you can find yourself in the crowd from above
  mark(w) { const on = this.above && !this.train && !this.shot; if (!this.ring) { if (!on) return; const m = new THREE.MeshBasicMaterial({ color: '#ff5a2c' }), g = this.ring = new THREE.Group(), r = new THREE.Mesh(new THREE.RingGeometry(.62, .86, 36).rotateX(-Math.PI / 2), m), a = new THREE.Mesh(new THREE.ConeGeometry(.3, .55, 4).rotateX(Math.PI), m); r.position.y = .05; g.add(r, a); this.E.S.scene.add(g); } this.ring.visible = on; if (!on) return; const t = performance.now() / 1000; this.ring.position.set(w.x, w.y, w.z); this.ring.children[0].scale.setScalar(1 + .07 * Math.sin(t * 4)); this.ring.children[1].position.y = 2.5 + .12 * Math.sin(t * 4); }
  behind() { this.yaw = Math.atan2(-Math.cos(this.ry), -Math.sin(this.ry)); this.snap = true; }
  release() { this.open(false); if (this.ring) { this.E.S.scene.remove(this.ring); for (const c of this.ring.children) { c.geometry.dispose(); c.material.dispose(); } this.ring = null; } const i = this.i; if (i < 0) return; this.M.release(i); this.i = -1; }
  look(dx, dy) { if (this.shot) return; if (this.above && !this.train) { this.aYaw = (this.aYaw ?? this.yaw) + dx * .005; return; } if (this.train) { this.tYaw = cl((this.tYaw || 0) + dx * .004, -.7, .7); this.tPitch = cl((this.tPitch || 0) + dy * .003 * (this.set.invert ? -1 : 1), -.22, .5); } else { this.yaw += dx * .0058 * this.set.look; this.pitch = cl(this.pitch + dy * .004 * (this.set.invert ? -1 : 1) * this.set.look, 4 * DEG, 62 * DEG); this.lookT = 2.2; } }
  zoom(f) { if (this.above && !this.train) this.aDist = cl((this.aDist || 30) * f, 14, 75); else if (this.train) this.tZoom = cl((this.tZoom || 1) * f, .6, 1.9); else this.dist = cl(this.dist * f, 3, 30); }
  camera(dt) {
    const E = this.E, S = E.S, c = this.cam, w = this.world(), port = innerWidth < innerHeight; this.mark(w); this.open(!!this.train && !this.shot); let g, k = 7, near = .15;
    if (this.shot) { g = this.shot(dt, w, port); k = g.k ?? 4; near = g.near ?? .15; }
    else if (this.train) { const side = this.camSide || 1, base = Math.atan2(Math.cos(w.h) * side, Math.sin(w.h) * side), hf = Math.atan(Math.tan(S.cam.fov * DEG / 2) * S.cam.aspect), q = this.with && this.with(), d = (port ? q ? 2.05 : 2.75 : q ? 4.2 : 5.6) / Math.tan(hf) * (this.tZoom || 1); g = { x: q ? (w.x + q.x) / 2 : w.x, y: w.y + (port ? .55 : .8), z: q ? (w.z + q.z) / 2 : w.z, yaw: base + (this.tYaw || 0) + (q ? .22 : .1), pitch: (port ? 21 : 17) * DEG + (this.tPitch || 0), dist: d }; near = .5; k = 8; }
    else if (this.above) { const L = this.v > .3 && !this.aOff ? 2.2 : 0, o = this.aOff; /* aOff: a game that wants more than the figure in the picture */ g = { x: w.x + (o ? o.x : Math.sin(this.ry) * L), y: w.y + .6, z: w.z + (o ? o.z : Math.cos(this.ry) * L), yaw: this.aYaw ?? (this.aYaw = this.yaw), pitch: 1.2, dist: this.aDist || (port ? 34 : 27) }; k = 5; near = Math.max(1, this.cam.dist - 5.5); }
    else { if (this.lookT > 0) this.lookT -= dt; else if (this.v > .5) { const b = Math.atan2(-Math.cos(this.ry), -Math.sin(this.ry)); let e = b - this.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); if (Math.abs(e) < 2.3 || this.lead) this.yaw += e * Math.min(1, dt * .9 * Math.min(1, this.v / 2)); } let d = this.clear(w, this.yaw, this.pitch, this.dist), pi = this.pitch; if (d < 3.2) for (const q of [.55, .8, 1.05, 1.25]) { if (q <= pi) continue; const e = this.clear(w, this.yaw, q, this.dist); if (e > d + .8) { d = e; pi = q; if (e > 4.5) break; } } g = { x: w.x, y: w.y + 1.45, z: w.z, yaw: this.yaw, pitch: pi, dist: d }; k = d < c.dist - .4 ? 16 : 9; }
    const cut = this.shot?.cut || (this.shotKey != (this.shot || null)); if (g.snap || this.snap) { Object.assign(c, { x: g.x, y: g.y, z: g.z, yaw: g.yaw, pitch: g.pitch, dist: g.dist }); this.snap = false; } this.shotKey = this.shot || null; void cut;
    const e = 1 - Math.exp(-k * dt), e2 = 1 - Math.exp(-(this.shot ? k : 26) * dt); c.x += (g.x - c.x) * e2; c.y += (g.y - c.y) * e; c.z += (g.z - c.z) * e2; c.yaw = lerpA(c.yaw, g.yaw, this.shot || this.train ? e : 1 - Math.exp(-22 * dt)); c.pitch += (g.pitch - c.pitch) * e; c.dist += (g.dist - c.dist) * e;
    const cp = Math.cos(c.pitch), cam = S.cam; cam.position.set(c.x + Math.cos(c.yaw) * cp * c.dist, c.y + Math.sin(c.pitch) * c.dist, c.z + Math.sin(c.yaw) * cp * c.dist); if (this.shake) { cam.position.y += (Math.random() - .5) * this.shake; cam.position.x += (Math.random() - .5) * this.shake; } cam.lookAt(c.x, c.y, c.z); if (cam.view) cam.clearViewOffset(); const lift = this.lift || 0; this.liftV = (this.liftV || 0) + (lift - (this.liftV || 0)) * Math.min(1, dt * 5); if (this.liftV > .003) cam.setViewOffset(innerWidth, innerHeight, 0, this.liftV * innerHeight, innerWidth, innerHeight); cam.near = Math.max(.12, near); cam.far = 3600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const r = E.rig; r.t.set(c.x, c.y, c.z); r.dist = c.dist; r.yaw = c.yaw; r.pitch = c.pitch; r.g.t.copy(r.t); r.g.dist = r.dist; return true;
  }
  clear(w, yaw, pitch, d) { if (this.outside) { const s = Math.sin(yaw) * Math.cos(pitch), room = w.z - this.zmin; return s < -.01 && this.zmin ? Math.max(1.1, Math.min(d, room / -s)) : d; } const cp = Math.cos(pitch), sp = Math.sin(pitch), X = Math.cos(yaw) * cp, Z = Math.sin(yaw) * cp; for (let q = .6; q <= d; q += .2) { const x = w.x + X * q, y = w.y + 1.45 + sp * q, z = w.z + Z * q; if (solidAt(this.E, x, y, z)) return Math.max(1.1, q - .35); } return d; }
}
const TALL = facilities.filter(f => f.foot && f.type != 'piano' && f.type != 'parkmeter').map(f => [...f.foot, f.type == 'info' ? 2.6 : f.type == 'vending' || f.type == 'atm' || f.type == 'lockers' || f.type == 'photobooth' ? 3.2 : f.type == 'ticketOffice' ? 4.6 : 4.4]);
export function solidAt(E, x, y, z) {
  if (y < FLOOR + .25) return true; for (const f of TALL) if (x > f[0] - .25 && x < f[2] + .25 && z > f[1] - .25 && z < f[3] + .25 && y < f[4] + FLOOR) return true;
  if (y < 13 && x > HALL.x0 - .6 && x < HALL.x0 + .6 && Math.abs(z) < 51) { let door = false; for (const [d, w] of [[-40, 6], [-20, 6], [0, 10], [20, 6], [40, 6]]) if (Math.abs(z - d) < w / 2 - .3 && y < 6) door = true; if (!door) return true; }
  if (x > -62 && x < 166 && Math.abs(z) > 49.4 && y < 14) return true;
  if (x > -7.1 && x < -5.3 && y < 14) for (const c of [9, 27, 45, 50]) if (Math.abs(Math.abs(z) - c) < .9) return true; // the stone pillars before the gates
  if (x > -4.9 && x < -3.1 && y > FLOOR + 3.6 && y < FLOOR + 5.8 && platforms.some(p => Math.abs(z - p.z) < 4.4)) return true; // the portal with the numbers hangs where the camera flies
  if (x > 3 && y < 4.6) for (const t of E.sim.trains) { if (!t.atPlatform && t.state != 'arriving' && t.state != 'departing') continue; const tz = trackZ(t.track); if (Math.abs(z - tz) < 1.75) for (const c of t.cars) if (Math.abs(x - c.x) < c.plan.len / 2 + .4) return true; }
  return false;
}
// shortest way over a half-metre grid (A*), corners smoothed by line of sight
export function findPath(free, x0, z0, x1, z1, cap = 60000) {
  const S = .5, k = (i, j) => (i + 4000) * 8000 + j + 4000, gi = v => Math.round(v / S), ok = (i, j) => free(i * S, j * S); let ti = gi(x1), tj = gi(z1); const si = gi(x0), sj = gi(z0);
  if (!ok(ti, tj)) { let b = null; for (let r = 1; r < 8 && !b; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) if (Math.max(Math.abs(a), Math.abs(c)) == r && ok(ti + a, tj + c) && (!b || a * a + c * c < b[2])) b = [ti + a, tj + c, a * a + c * c]; if (!b) return null; [ti, tj] = b; }
  const G = new Map([[k(si, sj), 0]]), from = new Map(), heap = [[0, si, sj]], push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
  let n = 0, hit = false; while (heap.length && n++ < cap) { const [, i, j] = pop(); if (i == ti && j == tj) { hit = true; break; } const g = G.get(k(i, j)); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { if (!a && !c) continue; const I = i + a, J = j + c; if (!ok(I, J) || a && c && (!ok(I, j) || !ok(i, J))) continue; const ng = g + (a && c ? 1.414 : 1), q = k(I, J); if (ng < (G.get(q) ?? 1e9)) { G.set(q, ng); from.set(q, [i, j]); push([ng + Math.hypot(I - ti, J - tj), I, J]); } } }
  if (!hit) return null; let P = [[ti, tj]], c = [ti, tj]; while (from.has(k(...c)) && !(c[0] == si && c[1] == sj)) { c = from.get(k(...c)); P.push(c); } P.reverse(); P = P.map(q => [q[0] * S, q[1] * S]);
  const los = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .2); for (let i = 1; i < n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const out = []; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 40); while (j > i + 1 && !los(P[i], P[j])) j--; out.push(P[j]); i = j; } return out.length ? out : [[x1, z1]];
}
