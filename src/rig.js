// Camera rig: map-style gestures, smoothed; plus a train-focus mode that slides along the cars.
import * as THREE from 'three';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), DEG = Math.PI / 180;
export class Rig {
  constructor(cam, el) {
    this.cam = cam; this.el = el; this.t = new THREE.Vector3(-20, 1, 0); this.yaw = 208 * DEG; this.pitch = 34 * DEG; this.dist = 230; this.g = { t: this.t.clone(), yaw: this.yaw, pitch: this.pitch, dist: this.dist }; this.k = 7; this.ox = this.oy = 0; this.go = { x: 0, y: 0 }; this.focus = null; this.onTap = this.onUser = () => { }; const P = this.P = new Map(); let moved = 0, t0 = 0, last = null;
    // one finger turns, two fingers drag, pinch zooms. Mouse: left turns, right (or shift) drags, wheel zooms. The world always follows the finger.
    const two = () => { const [a, b] = [...P.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)) }; };
    let multi = false; // after a pinch, the finger that lifts last must not spin the view
    el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch { } P.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button }); if (P.size == 1) { moved = 0; t0 = performance.now(); multi = false; } else { moved = 99; multi = true; } last = P.size == 2 ? two() : null; });
    el.addEventListener('pointermove', e => {
      const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY; if (moved < 7) return; this.onUser();
      if (P.size == 1 && !multi) (p.b == 2 || p.b == 1 || e.shiftKey) ? this.pan(dx, dy) : this.turn(dx * .0062, dy * .005);
      else if (P.size == 2 && last) { const n = two(); this.pan(n.x - last.x, n.y - last.y); this.zoom(last.d / n.d, n.x, n.y); last = n; }
    });
    const up = e => { const p = P.get(e.pointerId); P.delete(e.pointerId); last = P.size == 2 ? two() : null; if (p && !P.size && !multi && moved < 7 && performance.now() - t0 < 450) this.onTap(e.clientX, e.clientY); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', e => { P.delete(e.pointerId); last = P.size == 2 ? two() : null; }); el.addEventListener('contextmenu', e => e.preventDefault());
    for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, e => e.preventDefault(), { passive: false });
    el.addEventListener('wheel', e => { e.preventDefault(); this.onUser(); e.ctrlKey || !e.shiftKey ? this.zoom(Math.exp(cl(e.deltaY, -120, 120) * .0016), e.clientX, e.clientY) : this.turn(e.deltaY * .003, 0); }, { passive: false });
    const keys = {}; addEventListener('keydown', e => keys[e.key.toLowerCase()] = 1); addEventListener('keyup', e => keys[e.key.toLowerCase()] = 0); this.keys = keys;
  }
  pan(dx, dy) { if (this.focus) { this.focus.drag(dx * this.unit()); return; } const u = this.unit(), s = Math.sin(this.yaw), c = Math.cos(this.yaw), v = dy / Math.max(.42, Math.sin(this.pitch)); this.g.t.x += (-s * dx - c * v) * u; this.g.t.z += (c * dx - s * v) * u; this.g.t.x = cl(this.g.t.x, -650, 1300); this.g.t.z = cl(this.g.t.z, -780, 780); this.t.lerp(this.g.t, .6); }
  unit() { return 2 * this.dist * Math.tan(this.cam.fov * DEG / 2) / innerHeight; }
  turn(a, b) { if (this.focus) { this.focus.turn?.(a, b); return; } this.g.yaw += a; this.g.pitch = cl(this.g.pitch + b, 7 * DEG, 86 * DEG); }
  zoom(f, x, y) { const d0 = this.g.dist; this.g.dist = cl(d0 * f, this.focus ? 9 : 7, 1900); if (this.focus) { this.focus.zoomed = this.g.dist; return; } const k = 1 - this.g.dist / d0, u = this.unit() * d0 / this.dist, s = Math.sin(this.yaw), c = Math.cos(this.yaw), dx = (innerWidth / 2 - this.ox - x), dy = (innerHeight / 2 - this.oy - y) / Math.max(.42, Math.sin(this.pitch)); this.g.t.x += (-s * dx - c * dy) * u * k; this.g.t.z += (c * dx - s * dy) * u * k; }
  fly(o, k = 2.4) { if (o.at) this.g.t.set(...o.at); if (o.d) this.g.dist = o.d * (innerWidth < innerHeight ? 1.35 : 1); if (o.yaw != null) { let y = o.yaw * DEG; while (y - this.yaw > Math.PI) y -= 2 * Math.PI; while (y - this.yaw < -Math.PI) y += 2 * Math.PI; this.g.yaw = y; } if (o.pitch != null) this.g.pitch = o.pitch * DEG; this.k = k; }
  update(dt) {
    const K = this.keys, w = this.g.dist * dt * .7, s = Math.sin(this.yaw), c = Math.cos(this.yaw); const mx = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0), my = (K.w || K.arrowup ? 1 : 0) - (K.s || K.arrowdown ? 1 : 0); if ((mx || my) && !this.focus) { this.g.t.x += (s * mx - c * my) * w; this.g.t.z += (-c * mx - s * my) * w; this.onUser(); } else if (mx && this.focus) this.focus.drag(-mx * dt * 9); if (K.q) this.turn(dt, 0); if (K.e) this.turn(-dt, 0);
    if (this.P.size) this.k = 20; const e = 1 - Math.exp(-this.k * dt), g = this.g, dl = Math.log(g.dist / this.dist); this.t.lerp(g.t, e); this.yaw += (g.yaw - this.yaw) * e; this.pitch += (g.pitch - this.pitch) * e; this.dist *= Math.exp(dl * e);
    const cp = Math.cos(this.pitch); this.cam.position.set(this.t.x + Math.cos(this.yaw) * cp * this.dist, this.t.y + Math.sin(this.pitch) * this.dist, this.t.z + Math.sin(this.yaw) * cp * this.dist); this.cam.lookAt(this.t);
    this.cam.near = this.nearClip ? Math.max(.5, this.dist - this.nearClip) : Math.max(.4, this.dist * .06); this.cam.far = this.dist < 60 ? 2600 : 5200; const q = 1 - Math.exp(-7 * dt), W = innerWidth, H = innerHeight; this.ox += (this.go.x - this.ox) * q; this.oy += (this.go.y - this.oy) * q; if (Math.abs(this.ox) + Math.abs(this.oy) > .5) this.cam.setViewOffset(W, H, this.ox, this.oy, W, H); else if (this.cam.view) this.cam.clearViewOffset();
    this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
  }
}
