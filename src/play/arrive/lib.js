// ARRIVALS, SHARED: a clear sheet over the station to draw arrows, signs and strings on, and small helpers. Borrowing people comes from the passenger games.
export { borrow, look, cl, pick, mmss, num, Cap, regionOf, freeNear, blockedAt, FLOOR, trackPlatform, platforms, arms, clearView, STATE, POSE, ACC, ACT, colour } from '../pass/lib.js';
import { regionOf, trackPlatform, platforms } from '../pass/lib.js';
export const C = { paper: '#fff6e4', ink: '#0c2236', coral: '#f0532d', gold: '#f2b632', green: '#1f9d6b', blue: '#2a86a0', red: '#c42d12' };
const NONE = new Proxy(function () { }, { get: (t, k) => k == 'measureText' ? () => ({ width: 40 }) : NONE, set: () => true, apply: () => NONE });
// a canvas under the cards and buttons. Everything on it is drawn again every frame, in screen points
export function sheet(K) {
  const e = document.createElement('canvas'); e.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; K.ui.root.prepend(e); const g = e.getContext?.('2d') || NONE; let w = 0, h = 0;
  const S = { g, begin() { const d = Math.min(2, globalThis.devicePixelRatio || 1); if (w != innerWidth * d || h != innerHeight * d) { e.width = w = innerWidth * d; e.height = h = innerHeight * d; } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; },
    font(px) { g.font = `800 ${px}px ${S.fam ||= globalThis.getComputedStyle?.(K.ui.root)?.fontFamily || 'sans-serif'}`; },
    disc(x, y, r, fill, line = C.paper, lw = 3) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = lw; g.strokeStyle = line; g.stroke(); } },
    text(t, x, y, px, fill = C.ink) { S.font(px); g.fillStyle = fill; g.fillText(t, x, y + px * .05); },
    line(P, col, lw) { if (P.length < 2) return; g.beginPath(); g.moveTo(...P[0]); for (const p of P) g.lineTo(...p); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); },
    rope(P, col, lw = 7) { S.line(P, C.paper, lw + 5); S.line(P, col, lw); },
    arrow(x, y, a, r, col = C.paper, lw = 5) { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + c * u - s * v, y + s * u + c * v]; S.line([q(-r, 0), q(r, 0)], col, lw); S.line([q(r * .15, -r * .75), q(r, 0), q(r * .15, r * .75)], col, lw); },
    box(x, y, bw, bh, r, fill, line, lw = 3) { g.beginPath(); g.roundRect(x, y, bw, bh, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } },
    close() { e.remove(); } }; return S;
}
export const platOf = t => platforms[trackPlatform(t.track)], here = c => !!c.train && !c.train.gone && c.train.atPlatform;
// people of this platform on their way out, still in front of the gates
export function leaving(K, t, x1 = 200) { const { A, P } = K.W.M, r = trackPlatform(t.track) + 1, L = []; for (let i = 0; i < A.n; i++) if (A.alive[i] && !A.role[i] && P[i] && A.train[i] < 0 && P[i].phase == 'exit' && A.x[i] > -5 && A.x[i] < x1 && regionOf(A.x[i], A.z[i]) == r) L.push(i); return L; }
