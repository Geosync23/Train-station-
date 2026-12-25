// A PASSENGER'S SEAT: the eye of somebody sitting in a real seat of a real train, looking out of the window.
import { Eye, cl, DEG } from './eye.js';
import { plans } from '../carplans.js';
const HEAD = { seat: 1.2, diner: 1.2, stool: 1.47, roomseat: 1.2, bed: .62 }, SIT = Object.keys(HEAD);
export const seatsOf = kind => plans[kind].spots.filter(s => SIT.includes(s.type));
// a good place to sit: a free window seat in the middle of the train, unless told otherwise
export function pickSeat(train, car, seat) { const C = train.cars; if (car == null) { let b = 1e9; C.forEach((c, i) => { if (c.plan.crewOnly || !c.plan.spots.some(s => s.type == 'seat' || s.type == 'roomseat')) return; const q = Math.abs(i - (C.length - 1) / 2) + (c.plan.cab ? 1 : 0); if (q < b) { b = q; car = i; } }); } const S = C[car].plan.spots; if (seat == null || !S[seat]) { const occ = train.occ?.[car] || []; let b = 1e9; S.forEach((s, i) => { if (!SIT.includes(s.type) || s.y > 1) return; const w = Math.abs(s.x) * .1 + (occ[i] >= 0 ? 6 : 0) + (Math.abs(s.z) < .9 ? 3 : 0) + (s.type == 'bed' ? 4 : 0) + (Math.sign(s.x) ? 0 : 0); if (w < b) { b = w; seat = i; } }); } return [car, seat]; }
export class SeatView extends Eye {
  constructor(E, train, car, seat, o = {}) { [car, seat] = pickSeat(train, car, seat); super(E, train, car, 'in'); const s = this.spot = train.cars[car].plan.spots[seat]; this.seat = seat; this._own = [s.x, s.z];
    const w = this.side = s.type == 'roomseat' || s.type == 'bed' ? -1 : Math.sign(s.z) || 1, f = this.face = Math.sin(s.ry) > .5 ? 1 : Math.sin(s.ry) < -.5 ? -1 : 0, y = (s.y || 0) + (HEAD[s.type] || 1.2);
    // sit back a little so that the window has a frame, and face the middle of the nearest pane
    const x = s.x + f * .1, z = w * Math.min(Math.abs(s.z), .8) , W = E.fleet.windows(train.cars[car].kind, train.livery, w); let c = x + f * .3, b = 9; for (const q of W) { const m = (q[0] + q[1]) / 2, e = Math.abs(m - (x + f * .25)); if (e < b && !(q[2]?.st == 8)) { b = e; c = m; } }
    this.pane = c; this.at = [x + cl(c - x, -.22, .22), y, z]; this.base = [...this.at]; this.yaw0 = Math.atan2(w * (1.47 - Math.abs(z)), cl(c - this.at[0], -.45, .45) * .9); this.yaw = this.yaw0; this.pitch = -3 * DEG; this.fovUp = 66; this.fovSide = 48; this.yawMax = o.free ? 9 : 165 * DEG; this.shadow = 70; this.bend = 0; this.kx = this.kz = 0; }
  // the head follows the look: towards the glass when you look along the train, a hand's breadth forward when you look down
  lean(dt) { const w = this.side, a = this.yaw - w * 90 * DEG, out = Math.cos(a), along = -Math.sin(a) * w, k = 1 - Math.exp(-dt * 4), gz = out > -.1 ? Math.abs(along) * .2 * cl(out * 3 + .3, 0, 1) : 0, gx = along * .1; this.kz += (gz - this.kz) * k; this.kx += (gx - this.kx) * k; const b = this.base, lim = 1.24; let z = b[2] + w * this.kz + (this.extra || 0) * w * .2; if (Math.abs(z) > lim) z = Math.sign(z) * lim; return [b[0] + this.kx, b[1] - Math.max(0, -this.pitch) * .06, z]; }
  // -1 back into the seat .. 1 close to the glass
  leanTo(v) { this.extra = cl(v, -1, 1); }
  update(dt) { this.E.focusOverride = { trainId: this.train.id, car: this.car, mode: 'in' }; return this.aim(dt); }
}
