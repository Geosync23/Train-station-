// A PASSENGER'S SEAT: the eye of somebody sitting in a real seat of a real train, looking out of the window.
import { Eye, cl, DEG } from './eye.js';
import * as THREE from 'three';
import { plans } from '../carplans.js';
import { Pane, Fall, Mirror } from './pane.js';
import { U } from '../kit.js';
const INV = new THREE.Matrix4(), PT = new THREE.Vector3(), NN = new THREE.Vector3();
const HEAD = { seat: 1.2, diner: 1.2, stool: 1.47, roomseat: 1.2, bed: .62 }, SIT = Object.keys(HEAD);
export const seatsOf = kind => plans[kind].spots.filter(s => SIT.includes(s.type));
// a good place to sit: a free window seat in the middle of the train, unless told otherwise
export function pickSeat(train, car, seat) { const C = train.cars; if (car == null) { let b = 1e9; C.forEach((c, i) => { if (c.plan.crewOnly || !c.plan.spots.some(s => s.type == 'seat' || s.type == 'roomseat')) return; const q = Math.abs(i - (C.length - 1) / 2) + (c.plan.cab ? 1 : 0); if (q < b) { b = q; car = i; } }); } const S = C[car].plan.spots; if (seat == null || !S[seat]) { const occ = train.occ?.[car] || []; let b = 1e9; S.forEach((s, i) => { if (!SIT.includes(s.type) || s.y > 1) return; const w = Math.abs(s.x) * .1 + (occ[i] >= 0 ? 2.5 : 0) + (Math.abs(s.z) < .9 ? 6 : 0) + (s.type == 'bed' ? 4 : 0) + S.reduce((q, o, j) => q + (o === s || !(occ[j] >= 0) || !SIT.includes(o.type) || o.z * s.z < 0 ? 0 : Math.abs(o.x - s.x) < .3 ? 2 : Math.abs(o.x - s.x) < 1.7 && o.ry != s.ry && (o.x - s.x) * Math.sin(s.ry) > 0 ? -1.2 : 0), 0); /* somebody opposite is company, somebody beside is in the way */ if (w < b) { b = w; seat = i; } }); } return [car, seat]; }
export class SeatView extends Eye {
  constructor(E, train, car, seat, o = {}) { [car, seat] = pickSeat(train, car, seat); super(E, train, car, 'in'); const s = this.spot = train.cars[car].plan.spots[seat]; this.seat = seat; this._own = [s.x, s.z];
    const w = this.side = s.type == 'roomseat' || s.type == 'bed' ? -1 : Math.sign(s.z) || 1, f = this.face = Math.sin(s.ry) > .5 ? 1 : Math.sin(s.ry) < -.5 ? -1 : 0, y = (s.y || 0) + (HEAD[s.type] || 1.2);
    // sit back a little so that the window has a frame, and face the middle of the nearest pane
    const x = s.x + f * .1, z = w * Math.min(Math.abs(s.z), .8) , W = E.fleet.windows(train.cars[car].kind, train.livery, w); let c = x + f * .3, b = 9; for (const q of W) { const m = (q[0] + q[1]) / 2, e = Math.abs(m - (x + f * .25)); if (e < b && !(q[2]?.st == 8)) { b = e; c = m; } }
    this.pane = c; this.at = [x + cl(c - x, -.22, .22), y, z]; this.base = [...this.at]; this.yaw0 = Math.atan2(w * (1.47 - Math.abs(z)), cl(c - this.at[0], -.45, .45) * .9); this.yaw = this.yaw0; this.pitch = -3 * DEG; this.fovUp = 80; this.fovSide = 48; this.yawMax = o.free ? 9 : 165 * DEG; this.shadow = 70; this.kx = this.kz = 0; this.w0 = z; this.home = this.yaw0; this.up = null;
    // rain, snow and reflections on every pane of the car, one draw
    const p = [], uv = [], ix = []; for (const g of [1, -1]) for (const [x0, x1, e = {}] of E.fleet.windows(train.cars[car].kind, train.livery, g)) { const b = p.length / 3, y0 = (e.y0 ?? 1.9) - 1.05, y1 = (e.y1 ?? 2.9) - 1.05; for (const [X, Y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { p.push(X, Y + 1.05, g * 1.452); uv.push(X * 1.0 + g * 40, Y); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix);
    this.fwd = train.reversed === !!train.cars[car].flip ? 1 : -1; this.glass = new Pane(E, geo, { ext: [-99, 99, .8, 3], wind: [0, -1], tint: .02 }); this.group.add(this.glass.mesh); this.fall = new Fall(E); this.mirror = null; }
  // upright: sit back towards the aisle and look along the car, so that the window has an edge and somebody sits in the picture
  frame() { const up = innerWidth < innerHeight; if (up === this.up) return; this.up = up; const w = this.side, f = this.face || 1, bed = this.spot.type == 'bed'; if (up && !bed) { this.base[2] = w * Math.min(this.w0, .42); this.base[0] = this.at[0] - f * .16; this.yaw0 = w * (90 - f * 36) * DEG; this.yaw = this.yaw0; this.pitch = -7 * DEG; } else { this.base[2] = w * Math.abs(this.w0); this.base[0] = this.at[0]; this.yaw0 = this.yaw = this.home; this.pitch = -3 * DEG; } }
  // the head follows the look: towards the glass when you look along the train, a hand's breadth forward when you look down
  lean(dt) { const w = this.side, a = this.yaw - w * 90 * DEG, out = Math.cos(a), along = -Math.sin(a) * w, k = 1 - Math.exp(-dt * 4), gz = out > -.1 ? Math.abs(along) * .2 * cl(out * 3 + .3, 0, 1) : 0, gx = along * .1; this.kz += (gz - this.kz) * k; this.kx += (gx - this.kx) * k; this.frame(); const b = this.base, lim = 1.24; let z = b[2] + w * this.kz + (this.extra || 0) * w * .2; if (Math.abs(z) > lim) z = Math.sign(z) * lim; return [b[0] + this.kx, b[1] - Math.max(0, -this.pitch) * .06, z]; }
  // -1 back into the seat .. 1 close to the glass
  leanTo(v) { this.extra = cl(v, -1, 1); }
  weather() { const E = this.E, w = E.clock?.weather || E.sim.time.weather || { kind: 'clear' }, p = E.S.cam.position, dry = !E.away && p.x > -62 && p.x < 160 && Math.abs(p.z) < 50 || E.land?.covered?.(p), a = dry ? 0 : w.amount ?? .5; return { kind: w.kind, amount: a, wet: w.kind == 'rain' && a ? .3 + a * .6 : 0, snow: w.kind == 'snow' && a ? .3 + a * .4 : 0 }; }
  update(dt) { const E = this.E, t = this.train; E.focusOverride = { trainId: t.id, car: this.car, mode: 'in' }; this.aim(dt); const w = this.weather(), v = t.speed || 0, c = t.cars[this.car], dir = c.flip === t.reversed ? 1 : -1; this.glass.u.uWind.value.set(-dir * v / 12, -1); this.glass.update(dt, w.wet, w.snow, v, null);
    this.fall.update(dt, w.kind, w.amount, { x: Math.cos(this.pose.h) * v * dir, y: 0, z: -Math.sin(this.pose.h) * v * dir }, INV.copy(this.m).invert()); if (E.wd?.wx) E.wd.wx.visible = false;
    const n = U.uNight.value, u = this.glass.u; if (n > .3 && E.quality !== 'low') { this.mirror ||= new Mirror(E); const g = Math.sign(Math.sin(this.yaw)) || this.side; PT.set(0, 2.4, g * 1.45).applyMatrix4(this.m); NN.set(0, 0, -g).transformDirection(this.m); u.uMir.value = this.mirror.rt.texture; u.uMT.value = this.mirror.mt; this.wantMirror = [PT, NN]; u.uMirK.value = (n - .3) * .17; } else { u.uMirK.value = 0; this.wantMirror = null; } return true; }
  // called when everything else has been placed for this frame
  late() { if (this.wantMirror) this.mirror.update(...this.wantMirror); }
  close() { if (this.closed) return; this.fall.dispose(); this.mirror?.dispose(); this.glass.mesh.material.dispose(); super.close(); }
}
