// AN EYE INSIDE A CAR: shared by the driver's cab and the passenger seat. Positions are car-local metres (plan coordinates, y above the car floor).
import * as THREE from 'three';
import { carPose, LAND } from '../trains/pose.js';
import { CAR_FLOOR } from '../carplans.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), DEG = Math.PI / 180, M = new THREE.Matrix4(), L = new THREE.Matrix4(), Q = new THREE.Quaternion(), E1 = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1), F = new THREE.Vector3(), R = new THREE.Vector3(), UP = new THREE.Vector3(), P = new THREE.Vector3();
export { cl, DEG };
export class Eye {
  constructor(E, train, car, mode) { this.E = E; this.train = train; this.car = car; this.mode = mode; this.closed = false; this.t = 0; this.at = [0, 1.2, 0]; this.yaw = 0; this.pitch = 0; this.ty = null; this.tp = null; this.yaw0 = 0; this.yawMax = 2.6; this.pitchMin = -60 * DEG; this.pitchMax = 50 * DEG; this.fovUp = 64; this.fovSide = 46; this.zoom = 1; this.near = .07; this.pose = {}; this.roll = 0; this.shake = 0; this.motion = 1;
    this.keep = { dof: E.dof, skip: E.crowd.skip, focus: E.focusOverride, tap: E.tapCars, away: E.away }; E.dof = 0; const prev = this.keep.skip; E.crowd.skip = (i, x, z) => this.hides(i) || (prev ? prev(i, x, z) : false); this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; E.S.scene.add(this.group); E.fleet.setFocus(train.id, car, mode); E.focusOverride = { trainId: train.id, car, mode }; E.eye = this;
    // a train somebody rides does not end at the edge of the map (src/sim/onward.js)
    if (!train.kept && E.sim.onward) { E.sim.onward.keep(train, { why: 'ridden' }); this.kept = train.kept; } }
  // the person whose head we borrow is not drawn
  hides(i) { const A = this.E.sim.agents; if (A.train[i] !== this.train.slot || A.car[i] !== this.car) return false; const e = this.lastEye || this.at; return Math.abs(A.x[i] - this.own[0]) < .32 && Math.abs(A.z[i] - this.own[1]) < .32 || Math.abs(A.x[i] - e[0]) < .36 && Math.abs(A.z[i] - e[2]) < .36; }
  get own() { return this._own || [this.at[0], this.at[2]]; }
  // turn the head: right and up are positive, in pixels of finger travel
  look(dx, dy) { const k = this.E.S.cam.fov * DEG / innerHeight * 1.15; this.ty = null; this.yaw = cl(this.yaw + dx * k, this.yaw0 - this.yawMax, this.yaw0 + this.yawMax); this.pitch = cl(this.pitch + dy * k, this.pitchMin, this.pitchMax); this.idle = 0; }
  // turn the head to a direction in degrees from straight ahead of the car, smoothly
  turnTo(yaw, pitch) { this.ty = yaw * DEG; this.tp = pitch * DEG; }
  zoomBy(f) { this.zoom = cl(this.zoom * f, .55, 1.15); }
  world(x, y, z, o = new THREE.Vector3()) { return o.set(x, y + CAR_FLOOR, z).applyMatrix4(this.m); }
  aim(dt) { const E = this.E, t = this.train, c = t.cars[this.car], a = E.paused || !E.speed ? 1 : E.sim.alpha; this.t += dt; const p = carPose(c, a, this.pose), v = t.speed || 0, T = this.t;
    // the car sways a little on its springs, more at speed
    const w = Math.min(1, v / 35) * this.motion, sy = (Math.sin(T * 7.1) * .4 + Math.sin(T * 11.7 + 1) * .3 + Math.sin(T * 2.3) * .5) * .006 * w, sr = (Math.sin(T * 1.9) + Math.sin(T * 3.7 + 2) * .5) * .0035 * w; this.sway = sy;
    this.m = M.compose(P.set(p.x, p.y, p.z), Q.setFromEuler(E1.set(0, p.h, p.pitch, 'YZX')), ONE); this.group.matrix.copy(M); this.group.matrixWorldNeedsUpdate = true;
    if (this.ty != null) { const k = 1 - Math.exp(-dt * 5); this.yaw += (this.ty - this.yaw) * k; this.pitch += (this.tp - this.pitch) * k; if (Math.abs(this.ty - this.yaw) + Math.abs(this.tp - this.pitch) < .002) this.ty = null; }
    const [x, y, z] = this.lastEye = this.lean ? this.lean(dt) : this.at, cp = Math.cos(this.pitch); F.set(Math.cos(this.yaw) * cp, Math.sin(this.pitch), Math.sin(this.yaw) * cp); UP.set(Math.cos(this.yaw) * -Math.sin(this.pitch), cp, Math.sin(this.yaw) * -Math.sin(this.pitch)); R.crossVectors(F, UP); const rr = this.roll + sr; UP.addScaledVector(R, rr).normalize(); R.crossVectors(F, UP); L.makeBasis(R, UP, F.negate()).setPosition(x, y + CAR_FLOOR + sy, z); L.premultiply(M);
    const S = E.S, cam = S.cam; cam.position.setFromMatrixPosition(L); cam.quaternion.setFromRotationMatrix(L); if (cam.view) cam.clearViewOffset(); cam.fov = (innerWidth < innerHeight ? this.fovUp : this.fovSide) * this.zoom; cam.near = this.near; cam.far = 4400; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const r = E.rig; r.t.copy(cam.position); r.dist = this.shadow || 60; r.g.t.copy(r.t); r.g.dist = r.dist; return true; }
  close() { if (this.closed) return; this.closed = true; const E = this.E, k = this.keep; if (this.kept && this.train.kept === this.kept) E.sim.onward.release(this.train, { seen: true }); E.dof = k.dof; E.crowd.skip = k.skip; E.focusOverride = k.focus; E.S.scene.remove(this.group); this.group.traverse(o => { if (o.isMesh || o.isPoints || o.isLineSegments) { if (!o.userData.keep) o.geometry.dispose(); } }); E.fleet.setFocus(null); E.S.cam.fov = 24; E.S.cam.near = 2; E.S.cam.updateProjectionMatrix(); if (E.eye === this) E.eye = null; }
}
export { LAND };
