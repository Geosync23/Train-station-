// OPENED UP WHERE IT STANDS: whatever stands between the camera and the train you look into (columns, roofs over the platform, trains on other tracks, trees) is left out above platform height.
// The test sits in kit.js (peel): a pixel goes when the line of sight through it would meet the side of the train.
import * as THREE from 'three';
import { U, peelable } from '../kit.js';
import { carPose } from '../trains/pose.js';
export function peel(E, tf, dt) { const P = U.uPeel.value, D = U.uPeelD.value, t = tf && tf.mode == 'iso' && !E.eye && E.sim.trains.find(t => t.id == tf.id); D.w = Math.max(0, Math.min(1, D.w + (t ? dt : -dt) * 2.5)); if (!t) return; if (!E.peelSet) { E.peelSet = 1; const plain = Object.getPrototypeOf(new THREE.Material()).onBeforeCompile; E.st.group.traverse(o => { for (const m of [].concat(o.material || [])) if (m.isMeshStandardMaterial && m.onBeforeCompile === plain) peelable(m); }); }
  const a = E.sim.alpha, n = t.cars.length, A = carPose(t.cars[0], a), ax = A.x, az = A.z, Z = carPose(t.cars[n - 1], a), l = Math.hypot(Z.x - ax, Z.z - az) || 1, i = Math.max(0, Math.min(n - 1, Math.round(tf.u))), M = carPose(t.cars[i], a), mx = M.x, mz = M.z, my = M.y, h = M.h, c = E.S.cam.position;
  // on a straight track the whole train is laid open, on a curve the car in the middle and half of its neighbours
  let ux = Math.cos(h), uz = -Math.sin(h); const straight = Math.abs((Z.x - ax) * uz - (Z.z - az) * ux) < .4; let cx = mx, cz = mz, half = t.cars[i].plan.len; if (straight) { cx = (ax + Z.x) / 2; cz = (az + Z.z) / 2; half = l / 2 + 12; }
  let nx = -uz, nz = ux; if ((c.x - cx) * nx + (c.z - cz) * nz < 0) { nx = -nx; nz = -nz; } P.set(cx, my, cz, half); D.set(nx, nz, 1.78, D.w); }
