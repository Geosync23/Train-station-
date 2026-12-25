// BODIES IN SPACE: structure-of-arrays agent state and the per-tick movement loop (crowd steering outdoors, aisle walking on board).
import { FLOOR, platforms } from '../layout.js';
import { CAR_FLOOR, GAP } from '../carplans.js';
import { X0, Z0, W as NW, H as NH, FR, FW, FH, fine, waypoint, wp, los, hubFor, distTo, regionOf } from './nav.js';
export const MAX = 6144;
export const STATE = { none: 0, walk: 1, queue: 2, served: 3, sit: 4, wait: 5, linger: 6, boarding: 7, alighting: 8, toSeat: 9, seated: 10, aisle: 11, cafe: 12, wc: 13, inside: 14, work: 15, greet: 16, gate: 17, crew: 18, asleep: 19 };
export const POSE = { stand: 0, walk: 1, sit: 2, sleep: 3, lean: 4, type: 5, phone: 6, eat: 7, play: 8, read: 9, cycle: 10, lookup: 11 };
export const ACC = { suitcase: 1, backpack: 2, bag: 4, hat: 8, longHair: 16, coat: 32, headphones: 64, coffee: 128, uniform: 256, hivis: 512, child: 1024, umbrella: 2048, flowers: 4096, beard: 8192 };
export function createAgents(W) {
  const f = () => new Float32Array(MAX), A = { MAX, n: 0, count: 0, alive: new Uint8Array(MAX), state: new Uint8Array(MAX), x: f(), y: f(), z: f(), ry: f(), px: f(), py: f(), pz: f(), pry: f(), train: new Int16Array(MAX).fill(-1), car: new Int8Array(MAX), pose: new Uint8Array(MAX), speed: f(), look: new Uint32Array(MAX), acc: new Uint16Array(MAX), role: new Uint8Array(MAX), trade: new Uint8Array(MAX), mood: f() };
  // private hot state
  const H = { mv: new Uint8Array(MAX), act: new Uint8Array(MAX), tx: f(), tz: f(), ty: f(), wx: f(), wz: f(), vis: new Uint8Array(MAX), fcell: new Int32Array(MAX), vx: f(), vz: f(), spd: f(), run: f(), lane: f(), fry: f(), reach: f(), wake: new Float64Array(MAX), ghost: f(), stuckT: f(), lx: f(), lz: f(), prog: f(), exp: f(), walkT: f(), ph: new Uint8Array(MAX), tcar: new Int8Array(MAX), ex: f(), room: new Int8Array(MAX), slot: new Int16Array(MAX), needT: new Float64Array(MAX), E: f(), Hu: f(), B: f(), C: f(), D: f(), finalX: f(), finalZ: f(), finalAct: new Uint8Array(MAX), hold: new Float64Array(MAX), holdT: new Float64Array(MAX), holdR: f(), holdP: new Uint8Array(MAX) };
  const P = new Array(MAX).fill(null), free = []; const world = { x: 0, z: 0 };
  const M = { A, H, P };
  M.reset = () => { head.fill(-1); A.alive.fill(0); A.n = 0; A.count = 0; P.fill(null); free.length = 0; A.train.fill(-1); A.state.fill(0); };
  M.alloc = () => { let i = free.length ? free.pop() : A.n < MAX ? A.n++ : -1; if (i < 0) return -1; A.count++; A.alive[i] = 1; A.state[i] = 0; A.train[i] = -1; A.car[i] = 0; A.pose[i] = 0; A.speed[i] = 0; A.acc[i] = 0; A.role[i] = 0; A.trade[i] = 0; A.mood[i] = .7; A.y[i] = FLOOR; A.ry[i] = 0; H.mv[i] = 0; H.act[i] = 0; H.vx[i] = H.vz[i] = 0; H.run[i] = 1; H.ghost[i] = 0; H.stuckT[i] = 0; H.walkT[i] = 0; H.wake[i] = 1e15; H.room[i] = -1; H.slot[i] = -1; H.fry[i] = 0; H.lane[i] = 0; H.reach[i] = .2; H.needT[i] = W.now; H.holdT[i] = 0; return i; };
  M.release = i => { if (!A.alive[i]) return; A.alive[i] = 0; A.count--; A.train[i] = -1; A.state[i] = 0; P[i] = null; H.mv[i] = 0; H.wake[i] = 1e15; free.push(i); if (i == A.n - 1) { while (A.n > 0 && !A.alive[A.n - 1]) A.n--; for (let k = free.length - 1; k >= 0; k--) if (free[k] >= A.n) { free[k] = free[free.length - 1]; free.pop(); } } };
  M.put = (i, x, z, ry, y = FLOOR) => { A.x[i] = A.px[i] = H.lx[i] = x; A.z[i] = A.pz[i] = H.lz[i] = z; A.y[i] = A.py[i] = y; A.ry[i] = A.pry[i] = H.fry[i] = ry; };
  M.walk = (i, x, z, act, reach = .22, cell = -2) => { H.mv[i] = 1; H.tx[i] = x; H.tz[i] = z; H.act[i] = act; H.reach[i] = reach; H.fcell[i] = cell == -2 ? hubFor(x, z) : cell; H.vis[i] = 0; H.stuckT[i] = 0; H.walkT[i] = 0; H.lx[i] = A.x[i]; H.lz[i] = A.z[i]; H.prog[i] = 0; H.wx[i] = 1e9; A.pose[i] = 1; H.exp[i] = 0; };
  M.direct = (i, x, z, act, y = FLOOR) => { H.mv[i] = 2; H.tx[i] = x; H.tz[i] = z; H.ty[i] = y; H.act[i] = act; A.pose[i] = 1; };
  M.stop = (i, ry) => { H.mv[i] = 0; H.vx[i] = H.vz[i] = 0; if (ry !== undefined) H.fry[i] = ry; };
  // on board: go to (car, x, z). room = compartment index or -1
  M.aboard = (i, car, x, z, act, room = -1, y = 0) => { H.mv[i] = 3; H.tcar[i] = car; H.tx[i] = x; H.tz[i] = z; H.ty[i] = y; H.act[i] = act; H.ph[i] = 0; const pl = W.trainSlots[A.train[i]].cars[car].plan; H.ex[i] = room >= 0 ? pl.rooms[room].doorX : x; H.fcell[i] = room; A.pose[i] = 1; A.y[i] = 0; };
  M.toCar = (i, t, c) => { const q = t.cars[c], ch = Math.cos(q.h), sh = Math.sin(q.h); const cv = (x, z) => { const dx = x - q.x, dz = z - q.z; world.x = dx * ch - dz * sh; world.z = dx * sh + dz * ch; }; cv(A.px[i], A.pz[i]); A.px[i] = world.x; A.pz[i] = world.z; cv(A.x[i], A.z[i]); A.x[i] = world.x; A.z[i] = world.z; const fl = q.y + CAR_FLOOR; A.py[i] -= fl; A.y[i] = 0; A.ry[i] -= q.h; A.pry[i] -= q.h; H.fry[i] -= q.h; A.train[i] = t.slot; A.car[i] = c; };
  M.toWorld = i => { const t = W.trainSlots[A.train[i]], q = t.cars[A.car[i]], ch = Math.cos(q.h), sh = Math.sin(q.h), g = (x, z) => { world.x = q.x + x * ch + z * sh; world.z = q.z - x * sh + z * ch; }; g(A.px[i], A.pz[i]); A.px[i] = world.x; A.pz[i] = world.z; g(A.x[i], A.z[i]); A.x[i] = world.x; A.z[i] = world.z; const fl = q.y + CAR_FLOOR; A.py[i] += fl; A.y[i] += fl; A.ry[i] += q.h; A.pry[i] += q.h; H.fry[i] += q.h; A.train[i] = -1; H.vx[i] = H.vz[i] = 0; };
  M.worldPos = (i, o) => { if (A.train[i] < 0) { o.x = A.x[i]; o.y = A.y[i]; o.z = A.z[i]; } else { const q = W.trainSlots[A.train[i]].cars[A.car[i]], ch = Math.cos(q.h), sh = Math.sin(q.h); o.x = q.x + A.x[i] * ch + A.z[i] * sh; o.z = q.z - A.x[i] * sh + A.z[i] * ch; o.y = q.y + CAR_FLOOR + A.y[i]; } return o; };
  const head = new Int16Array(NW * NH).fill(-1), nxt = new Int16Array(MAX), cellOf = new Int32Array(MAX);
  M.hash = () => { head.fill(-1); const n = A.n, { alive, train, x, z, state } = A; for (let i = 0; i < n; i++) { if (!alive[i] || train[i] >= 0 || state[i] == 14) { cellOf[i] = -1; continue; } const a = (x[i] - X0) | 0, b = (z[i] - Z0) | 0; if (a < 0 || b < 0 || a >= NW || b >= NH || x[i] < X0) { cellOf[i] = -1; continue; } const c = b * NW + a; cellOf[i] = c; nxt[i] = head[c]; head[c] = i; } };
  M.crowded = (x, z, r, me) => { const a = (x - X0) | 0, b = (z - Z0) | 0; for (let j = b - 1; j <= b + 1; j++) for (let k = a - 1; k <= a + 1; k++) { if (j < 0 || k < 0 || j >= NH || k >= NW) continue; for (let q = head[j * NW + k]; q >= 0; q = nxt[q]) if (q != me) { const dx = (H.mv[q] ? H.tx[q] : A.x[q]) - x, dz = (H.mv[q] ? H.tz[q] : A.z[q]) - z; if (dx * dx + dz * dz < r * r) return true; } } return false; };
  const solid = (x, z) => { const a = ((x - X0) * FR) | 0, b = ((z - Z0) * FR) | 0; return a < 0 || b < 0 || a >= FW || b >= FH || fine[b * FW + a] === 1; };
  const TURN = 6.5;
  M.move = dt => {
    const n = A.n, tk = W.tickNo, { alive, x, z, y, ry, px, py, pz, pry, train, pose, speed, car } = A, { mv, tx, tz, ty, wx, wz, vis, vx, vz, spd, run, lane, fry, ghost } = H; px.set(x); py.set(y); pz.set(z); pry.set(ry); M.hash();
    for (let i = 0; i < n; i++) {
      if (!alive[i]) continue; let m = mv[i];
      if (H.holdT[i] > 0 && W.now >= H.hold[i]) { if (W.now < H.holdT[i] && train[i] < 0) { if (pose[i] != POSE.lookup) { H.holdP[i] = pose[i]; pose[i] = POSE.lookup; } fry[i] = H.holdR[i]; m = 0; } else { H.holdT[i] = 0; pose[i] = m ? POSE.walk : H.holdP[i]; } } // looking up at the clock tower
      if (m === 0) { speed[i] = 0; let e = fry[i] - ry[i]; if (e > .01 || e < -.01) { while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; const mx = 3.2 * dt; ry[i] += Math.abs(e) < .012 ? e : Math.max(-mx, Math.min(mx, e * .35)); } continue; }
      const X = x[i], Z = z[i];
      if (m === 1) {
        let gx = wx[i] - X, gz = wz[i] - Z, gd = gx * gx + gz * gz;
        if ((tk + i) % 7 === 0 || gd < .3 || gd > 1e6) { const v = waypoint(H.fcell[i], X, Z, tx[i], tz[i]); vis[i] = v; let ax = wp.x, az = wp.z; const far = Math.hypot(ax - X, az - Z); if (lane[i] !== 0 && far > 3) { const k = lane[i] * Math.min(1, (far - 3) / 5) / far, ox = ax - (az - Z) * k, oz = az + (ax - X) * k; if (los(X, Z, ox, oz)) { ax = ox; az = oz; } } wx[i] = ax; wz[i] = az; gx = ax - X; gz = az - Z; gd = gx * gx + gz * gz; }
        const rx = tx[i] - X, rz = tz[i] - Z, td = Math.sqrt(rx * rx + rz * rz); H.walkT[i] += dt;
        if (td < H.reach[i] && (vis[i] === 2 || td < .5)) { speed[i] *= .5; vx[i] *= .3; vz[i] *= .3; mv[i] = 0; W.arrived(i); continue; }
        let d = Math.sqrt(gd) || 1e-4, sp = spd[i] * run[i]; if (td < .9 && H.reach[i] < 1) { sp *= Math.max(.3, td / .9); }
        const ux = gx / d, uz = gz / d; let fx = ux * sp, fz = uz * sp, slow = 1;
        if (ghost[i] > 0) ghost[i] -= dt; else if (td > .7) {
          const c = cellOf[i]; if (c >= 0) { const cx = c % NW, x0 = X - X0 - cx > .5 ? 0 : -1, cz = (c / NW) | 0, z0 = Z - Z0 - cz > .5 ? 0 : -1; let seen = 0;
            for (let b = z0; b <= z0 + 1; b++) for (let a = x0; a <= x0 + 1; a++) { if (cx + a < 0 || cx + a >= NW || cz + b < 0 || cz + b >= NH) continue; for (let j = head[(cz + b) * NW + cx + a]; j >= 0 && seen < 10; j = nxt[j]) { if (j === i) continue; const dx = X - x[j], dz = Z - z[j], r2 = dx * dx + dz * dz; if (r2 > 1.1 || r2 < 1e-6) continue; seen++; const r = Math.sqrt(r2), nx = dx / r, nz = dz / r, ah = -(nx * ux + nz * uz), st = mv[j] === 0; if (r < .62) { const w = (.62 - r) * (st ? 1.7 : 2.4); fx += nx * w; fz += nz * w; }
                if (ah > .45) { const side = nx * -uz + nz * ux >= -.12 ? 1 : -1, w = (1.05 - r) * (st ? 1.5 : .8) * side; fx += -uz * w; fz += ux * w; if (!st) { const rel = vx[j] * ux + vz[j] * uz; if (rel >= 0 && rel < sp && r < .85) slow = Math.min(slow, Math.max(.3, rel / sp + .15)); } } } } } }
        fx *= slow; fz *= slow; const k = Math.min(1, dt * 5); let ax = vx[i] + (fx - vx[i]) * k, az = vz[i] + (fz - vz[i]) * k; const s = Math.sqrt(ax * ax + az * az), cap = sp * 1.12 + .05; if (s > cap) { ax *= cap / s; az *= cap / s; }
        let NXx = X + ax * dt, NZz = Z + az * dt; if (solid(NXx, NZz)) { if (!solid(X, Z)) { if (!solid(NXx, Z)) { NZz = Z; az = 0; } else if (!solid(X, NZz)) { NXx = X; ax = 0; } else { NXx = X; NZz = Z; ax = az = 0; } wx[i] = 1e9; } else { NXx = X + ux * sp * dt; NZz = Z + uz * sp * dt; } }
        x[i] = NXx; z[i] = NZz; vx[i] = ax; vz[i] = az; const v = Math.sqrt(ax * ax + az * az); speed[i] += (v - speed[i]) * .3; if (v > .12) face(i, Math.atan2(ax, az), dt);
        if ((H.stuckT[i] += dt) > 1.5) { const dx = NXx - H.lx[i], dz = NZz - H.lz[i]; if (dx * dx + dz * dz < .4) { H.prog[i]++; ghost[i] = 1.2 + H.prog[i] * .5; wx[i] = 1e9; if (H.prog[i] > 25) { W.stuck++; W.stuckAt.push([NXx, NZz, tx[i], tz[i], H.act[i]]); mv[i] = 2; ty[i] = y[i]; } } else if (H.prog[i] > 0) H.prog[i]--; H.stuckT[i] = 0; H.lx[i] = NXx; H.lz[i] = NZz; if (H.exp[i] === 0) H.exp[i] = 20 + 1.7 * (H.fcell[i] >= 0 ? distTo(H.fcell[i], NXx, NZz) : td) / spd[i]; else if (H.walkT[i] > H.exp[i]) { ghost[i] = 3; if (H.walkT[i] > H.exp[i] * 1.6 + 15) { W.stuck++; W.stuckAt.push([NXx, NZz, tx[i], tz[i], H.act[i]]); mv[i] = 2; ty[i] = y[i]; } } }
      } else if (m === 2) {
        const dx = tx[i] - X, dz = tz[i] - Z, d = Math.sqrt(dx * dx + dz * dz), st = spd[i] * run[i] * dt; if (d <= st + .02) { x[i] = tx[i]; z[i] = tz[i]; y[i] = ty[i]; mv[i] = 0; speed[i] *= .6; W.arrived(i); continue; }
        x[i] = X + dx / d * st; z[i] = Z + dz / d * st; y[i] += (ty[i] - y[i]) * st / d; vx[i] = dx / d * spd[i]; vz[i] = dz / d * spd[i]; speed[i] += (spd[i] - speed[i]) * .3; face(i, Math.atan2(dx, dz), dt);
      } else aboardStep(i, dt);
    }
  };
  function face(i, a, dt) { let e = a - A.ry[i]; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; const m = TURN * dt; A.ry[i] += Math.max(-m, Math.min(m, e * .4)); H.fry[i] = A.ry[i]; if (A.ry[i] > 6.2832) { A.ry[i] -= 6.2832; A.pry[i] -= 6.2832; H.fry[i] = A.ry[i]; } else if (A.ry[i] < -6.2832) { A.ry[i] += 6.2832; A.pry[i] += 6.2832; H.fry[i] = A.ry[i]; } }
  const aisleOf = c => c.plan.crewOnly ? .92 : c.plan.aisleZ;
  function aboardStep(i, dt) {
    const t = W.trainSlots[A.train[i]], { x, z, car } = A, st = H.spd[i] * .82 * H.run[i] * dt; let c = car[i], q = t.cars[c]; const same = c === H.tcar[i], az = aisleOf(q); let gx = x[i], gz = z[i], done = false;
    const go = (a, b) => { const dx = a - x[i], dz = b - z[i], d = Math.sqrt(dx * dx + dz * dz); if (d <= st) { x[i] = a; z[i] = b; return true; } x[i] += dx / d * st; z[i] += dz / d * st; gx = dx; gz = dz; return false; };
    let ph = H.ph[i]; const inRoom = H.room[i];
    if (ph === 0) { // leave the seat or room and reach the aisle
      if (same && inRoom === H.fcell[i] && Math.abs(x[i] - H.tx[i]) < .3 && Math.abs(z[i] - H.tz[i]) < 1.2) ph = 4; else if (inRoom >= 0) { const r = q.plan.rooms[inRoom]; if (z[i] < .55) { if (Math.abs(x[i] - r.doorX) > .06) go(r.doorX, Math.abs(z[i] - .15) > .3 && Math.abs(x[i] - r.doorX) > .3 ? z[i] + Math.sign(.15 - z[i]) * Math.min(.3, Math.abs(.15 - z[i])) : .15); else go(r.doorX, az); } else { H.room[i] = -1; } } else if (go(x[i], az)) ph = 1; }
    else if (ph === 1) { if (same) { if (go(H.ex[i], az)) { ph = H.fcell[i] >= 0 ? 2 : 4; } } else { const up = H.tcar[i] > c ? 1 : -1, s = (q.flip ? 1 : -1) * up, end = s * (q.plan.len / 2 + GAP / 2 + .02); if (go(end, Math.abs(end - x[i]) < 1.3 ? 0 : az)) { const n = t.cars[c + up], sn = n.flip ? 1 : -1, s2 = -sn * up; const ne = s2 * (n.plan.len / 2 + GAP / 2 - .02), turn = q.flip !== n.flip, dx = A.px[i] - x[i], dz = A.pz[i] - z[i]; car[i] = c + up; W.trainCarMoved(t, i, c, c + up); x[i] = ne; const zz = turn ? -z[i] : z[i]; z[i] = zz; A.px[i] = ne + (turn ? -dx : dx); A.pz[i] = zz + (turn ? -dz : dz); if (turn) { A.ry[i] += Math.PI; A.pry[i] += Math.PI; H.fry[i] += Math.PI; } return; } } }
    else if (ph === 2) { if (go(H.ex[i], .15)) { ph = 4; H.room[i] = H.fcell[i]; } }
    else done = go(H.tx[i], H.tz[i]);
    H.ph[i] = ph; const dx = x[i] - A.px[i], dz = z[i] - A.pz[i]; A.speed[i] += (H.spd[i] * .82 - A.speed[i]) * .3; if (dx * dx + dz * dz > 1e-6) face(i, Math.atan2(dx, dz), dt); if (done) { A.speed[i] = 0; A.y[i] = H.ty[i]; H.mv[i] = 0; W.arrived(i); }
  }
  return M;
}
