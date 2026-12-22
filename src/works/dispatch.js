// The dispatcher's panel: the whole railway as a straightened diagram. u runs out from the buffers, v runs across the tracks.
import { edges, lines, THROAT } from '../network.js';
import { trackZ } from '../layout.js';
import { C, lineFill, lineInk, onLine, font, text, fit, rr, disc, Canvas, el, btn, setText, style, baseStyle, hhmm, num, int, clamp, lerp, arr, attempt, delayText, cap, pct, mod, alpha, mix } from './ui.js';

style.dispatch = `
.wk-dtop{flex:none;height:56px;display:flex;align-items:center;background:${C.deep};padding-left:16px;gap:14px}
.wk-clock{font-weight:800;font-size:27px;letter-spacing:-.01em;font-variant-numeric:tabular-nums;padding-top:4px}
.wk-dsay{flex:1;min-width:0;font-size:15px;line-height:1.15;color:${C.dim};font-weight:600;padding-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.wk-map{flex:1;min-height:0;position:relative;overflow:hidden}
.wk-deps{flex:none;display:flex;overflow-x:auto;background:${C.deep};scrollbar-width:none;padding:0 4px max(6px,env(safe-area-inset-bottom));overscroll-behavior:contain}
.wk-deps::-webkit-scrollbar{display:none}
.wk-root .wk-dep{flex:none;width:180px;padding:10px 12px 8px;text-align:left;display:grid;grid-template-columns:1fr auto;gap:0 8px;line-height:1.2;min-height:84px;align-content:start}
.wk-dep b{font-size:21px;font-weight:800;font-variant-numeric:tabular-nums}.wk-dep i{font-style:normal;font-weight:800;font-size:15px;border-radius:4px;min-width:28px;height:25px;line-height:27px;text-align:center;padding:0 5px;color:${C.ink};background:${C.paper}}
.wk-dep span{grid-column:1/3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;font-size:16px}.wk-dep em{grid-column:1/3;font-style:normal;font-size:14px;color:${C.dim};font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wk-det{position:absolute;left:0;right:0;bottom:0;background:${C.paper};color:${C.ink};padding:14px 18px max(16px,env(safe-area-inset-bottom));display:none;z-index:2;animation:wk-in .22s ease-out}
.wk-det.wk-on{display:block}.wk-det.wk-up{bottom:auto;top:0;padding-bottom:18px}
.wk-det h3{margin:0;font-size:25px;font-weight:800;line-height:1.1;padding-right:50px;letter-spacing:-.01em}.wk-det h3 small{font-size:18px;font-weight:700}
.wk-det p{margin:5px 0 0;font-size:16px;font-weight:600;color:#40596c}
.wk-cars{display:flex;gap:3px;margin:13px 0 4px;height:46px}.wk-car{flex:1;position:relative;background:#e9dcc2;border-radius:4px;overflow:hidden;min-width:0}.wk-car:first-child{border-radius:18px 4px 4px 4px}.wk-car:last-child{border-radius:4px 18px 4px 4px}
.wk-car u{position:absolute;left:0;right:0;bottom:0;transition:height .4s}.wk-car s{position:absolute;inset:0;text-decoration:none;text-align:center;font-weight:800;font-size:15px;line-height:49px;color:${C.ink}}
.wk-det .wk-btns{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
.wk-root .wk-det .wk-alt{background:${C.ink};color:${C.paper}}.wk-root .wk-det .wk-go{color:#fff}
.wk-root .wk-det .wk-shut{position:absolute;right:4px;top:4px;width:48px;height:48px}.wk-shut:before,.wk-shut:after{content:"";position:absolute;left:14px;top:22px;width:20px;height:3px;background:${C.ink};transform:rotate(45deg)}.wk-shut:after{transform:rotate(-45deg)}
@container (min-width:760px){.wk-det{left:auto;right:18px;bottom:18px;width:430px;border-radius:6px;padding-bottom:18px}}
@media(max-height:500px){.wk-dtop{height:44px}.wk-root .wk-dep{min-height:56px;width:210px;padding:5px 12px 4px}.wk-dep em{display:none}.wk-dep b{font-size:18px}.wk-det{right:8px;bottom:8px;padding:10px 14px}}
`;
const K = ['N', 'E', 'S'], laneOf = { N: 2.7, E: 5.5, S: 8.3 };
const nearestS = (e, x, z) => { let b = 0, bd = 1e12; for (let i = 0; i < e.pts.length; i++) { const q = (e.pts[i][0] - x) ** 2 + (e.pts[i][2] - z) ** 2; if (q < bd) { bd = q; b = i; } } return e.s[b]; };

export class Dispatch {
  constructor(rootEl, sim, hooks = {}) {
    baseStyle(); style('dispatch', style.dispatch); this.sim = sim; this.hooks = hooks; this.root = rootEl; this.isOpen = false; this.last = 0; this.sel = null; this.sigS = {};
    const r = this.box = el('div', 'wk-root'); r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'Dispatcher');
    const top = el('div', 'wk-dtop'); this.clock = el('div', 'wk-clock'); this.say = el('div', 'wk-dsay'); const x = btn('wk-x', '', () => { this.close(); this.hooks.close?.(); }); x.setAttribute('aria-label', 'Close'); x.style.alignSelf = 'stretch'; top.append(this.clock, this.say, x);
    this.map = el('div', 'wk-map'); this.cv = new Canvas(); this.map.append(this.cv.el); this.cv.el.addEventListener('click', () => { if (!this.tapped) this.pick(null); this.tapped = false; });
    this.back = document.createElement('canvas'); this.det = el('section', 'wk-det'); this.map.append(this.det); this.deps = el('div', 'wk-deps'); r.append(top, this.map, this.deps); rootEl.append(r); this.buildDetail();
  }
  open() { this.isOpen = true; this.box.classList.add('wk-on'); this.last = 0; this.update(performance.now()); }
  close() { this.isOpen = false; this.box.classList.remove('wk-on'); this.pick(null); this.cv.free(); this.geoKey = ''; this.back.width = this.back.height = 1; }
  pick(id) { this.sel = id; this.det.classList.toggle('wk-on', id != null); if (id != null) this.detail(); }

  // ---------- geometry: every network edge becomes a straightened polyline in (u,v) pixels
  layout() {
    const w = this.map.clientWidth, h = this.map.clientHeight, key = w + 'x' + h + (window.devicePixelRatio || 1); if (key == this.geoKey || !w || !h) return; this.geoKey = key; this.cv.size(w, h);
    const P = this.portrait = h > w * .95, U = P ? h : w, V = P ? w : h, g = this.g = { U, V, w, h };
    g.cell = V / 10; g.v = l => (l - .5) * g.cell; g.uBuf = P ? 40 : 46; g.uEnd = U - (P ? 84 : 176); const span = g.uEnd - g.uBuf;
    g.uP = g.uBuf + span * .33; g.uT = g.uBuf + span * .56; g.sep = Math.min(9, g.cell * .2); g.body = clamp(g.cell * .5, 13, 26);
    g.v = l => { const p = (l - 1) >> 1, side = l % 2 ? -1 : 1; return (p * 2 + 1) * g.cell + side * g.cell * .5; };
    g.vl = (k, d) => laneOf[k] * g.cell - g.cell * .5 + (d == 'out' ? g.sep : -g.sep);
    this.poly = {}; for (let n = 1; n <= 10; n++) this.poly['P' + n] = [[g.uBuf, g.v(n)], [g.uP, g.v(n)]];
    const c = (g.uP + g.uT) / 2, half = (g.uT - g.uP) / 2 - 6; let dm = 1; for (const k of K) for (const n of lines[k].serves) for (const d of ['in', 'out']) dm = Math.max(dm, Math.abs(g.vl(k, d) - g.v(n)));
    for (const k of K) { for (const d of ['in', 'out']) { const lv = g.vl(k, d); this.poly[k + d] = d == 'out' ? [[g.uT, lv], [g.uEnd, lv]] : [[g.uEnd, lv], [g.uT, lv]]; for (const n of lines[k].serves) { const tv = g.v(n), r = Math.abs(lv - tv) / dm * half; const p = [[g.uP, tv], [c - r, tv], [c + r, lv], [g.uT, lv]]; this.poly[`T${n}${k}${d}`] = d == 'out' ? p : p.reverse(); } } }
    for (const id in this.poly) { const p = this.poly[id], s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); p.s = s; p.len = s[s.length - 1]; }
    this.paintBack();
  }
  xy(u, v) { return this.portrait ? [v, this.g.h - u] : [u, v]; }
  at(id, f) { const p = this.poly[id], d = clamp(f) * p.len; let i = 1; while (i < p.length - 1 && p.s[i] < d) i++; const t = (d - p.s[i - 1]) / (p.s[i] - p.s[i - 1] || 1); return [lerp(p[i - 1][0], p[i][0], t), lerp(p[i - 1][1], p[i][1], t)]; }
  trace(x, pts) { x.beginPath(); pts.forEach((p, i) => { const q = this.xy(p[0], p[1]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); }
  roundTrace(x, pts, r = 10) { x.beginPath(); const q = pts.map(p => this.xy(p[0], p[1])); x.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) x.arcTo(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r); x.lineTo(...q[q.length - 1]); }
  // a stretch of an edge between two fractions, corners kept
  slice(id, a, b) { const p = this.poly[id]; if (a > b) [a, b] = [b, a]; const o = [this.at(id, a)]; for (let i = 1; i < p.length - 1; i++) { const f = p.s[i] / p.len; if (f > a && f < b) o.push(p[i]); } o.push(this.at(id, b)); return o; }

  paintBack() { // everything that never changes, painted once
    const { w, h, cell } = this.g, g = this.g, d = this.cv.d, b = this.back; b.width = w * d; b.height = h * d; const x = b.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.lineJoin = 'round';
    const rect = (u0, v0, u1, v1, col) => { const p = this.xy(u0, v0), q = this.xy(u1, v1); x.fillStyle = col; x.fillRect(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])); };
    x.fillStyle = C.ink; x.fillRect(0, 0, w, h); rect(0, 0, g.uP + 8, g.V, C.ink2); // station shed ground
    for (const k of K) { const i = K.indexOf(k); rect(g.uEnd + 2, i * g.V / 3 + (i ? 2 : 0), g.U, (i + 1) * g.V / 3 - (i < 2 ? 2 : 0), lineFill(k)); }
    for (let i = 0; i < 5; i++) { const v = (i * 2 + 1) * cell; rect(g.uBuf - 6, v - Math.min(6, cell * .16), g.uP - 4, v + Math.min(6, cell * .16), C.paper); }
    x.lineCap = 'round'; for (const pass of [0, 1]) { x.strokeStyle = pass ? '#40637f' : C.ink; x.lineWidth = pass ? 3 : 7; for (const id in this.poly) if (id[0] == 'T') { this.roundTrace(x, this.poly[id]); x.stroke(); } }
    x.strokeStyle = '#4d6f89'; x.lineWidth = 4; x.lineCap = 'butt'; for (let n = 1; n <= 10; n++) { this.trace(x, this.poly['P' + n]); x.stroke(); rect(g.uBuf - 4, g.v(n) - 8, g.uBuf, g.v(n) + 8, C.coral); }
    for (let n = 1; n <= 10; n++) { const q = this.xy(g.uBuf - 23, g.v(n)); x.textBaseline = 'middle'; text(x, String(n), q[0], q[1] + 1, Math.min(21, cell * .72), C.paper, 'center', 800); }
    x.textBaseline = 'alphabetic';
  }

  frac(id, s) { const e = edges[id]; return clamp(s / e.len); }
  trainPieces(t) { // stretches of diagram covered by the train between s and s-length
    const o = [], L = num(t.length, arr(t.cars).length * 19.6 || 100), a = t.s - L, b = t.s; if (!t.path?.parts) return o; for (const p of t.path.parts) { const lo = Math.max(a, p.s0), hi = Math.min(b, p.s0 + p.e.len); if (hi - lo < .5) continue; const f = s => p.rev ? 1 - (s - p.s0) / p.e.len : (s - p.s0) / p.e.len; o.push({ id: p.e.id, a: f(lo), b: f(hi) }); } return o; }

  update(now) {
    if (!this.isOpen || now - this.last < 100 && now >= this.last) return; this.last = now; this.layout(); if (!this.g) return; const S = this.sim, T = S.time || {}, x = this.cv.begin(), g = this.g, P = this.portrait; x.drawImage(this.back, 0, 0, g.w, g.h);
    const trains = arr(S.trains), byId = {}; for (const t of trains) byId[t.id] = t; const IL = attempt(() => S.interlocking, {}) || {}; this.cv.hits.length = 0;
    // sections of line
    x.lineCap = 'butt'; const cnt = {}; for (const b of arr(IL.blocks)) { const id = b.line + b.dir, e = edges[id]; if (!e || !this.poly[id]) continue; const gp = 1.6 / this.poly[id].len; this.trace(x, this.slice(id, b.s0 / e.len + gp, b.s1 / e.len - gp)); const busy = b.trainId != null; x.strokeStyle = busy ? lineInk(b.line) : '#4d6f89'; x.lineWidth = busy ? 6 : 3.5; x.stroke(); cnt[id] = 1; }
    for (const k of K) for (const d of ['in', 'out']) if (!cnt[k + d]) { this.trace(x, this.poly[k + d]); x.strokeStyle = '#4d6f89'; x.lineWidth = 3.5; x.stroke(); }
    // routes through the throat
    x.lineCap = 'round'; for (const r of arr(IL.routes)) { const p = this.poly[r.edge]; if (!p) continue; this.roundTrace(x, p); x.strokeStyle = C.ink; x.lineWidth = 11; x.stroke(); const k = edges[r.edge].line; this.roundTrace(x, p); x.strokeStyle = r.state == 'occupied' ? lineInk(k) : C.paper; x.lineWidth = r.state == 'occupied' ? 6 : 4; x.stroke(); }
    // stations out on the line
    const plates = []; for (const k of K) for (const st of lines[k].stops) { const f = (st.at + st.len / 2) / lines[k].centre.len, u = lerp(g.uT, g.uEnd, f), v = g.vl(k, 'out'), v0 = g.vl(k, 'in'), a = this.xy(u - 9, v0 - 9), b = this.xy(u + 9, v + 9); x.fillStyle = C.paper; rr(x, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), 9); x.globalAlpha = .28; x.fill(); x.globalAlpha = 1; x.strokeStyle = C.paper; x.lineWidth = 2.5; x.stroke(); plates.push({ k, u, name: st.name }); }
    // signals: bar = stop, ring = caution, dot = clear, so colour is never the only cue
    for (const s of arr(IL.signals)) { const eid = String(s.edge || '').split('#')[0], e = edges[eid]; if (!e || !this.poly[eid]) continue; const ss = this.sigS[s.id] ??= nearestS(e, s.x, s.z); let [u, v] = this.at(eid, ss / e.len); const out = e.dir == 'in' ? -1 : 1; if (e.kind == 'platform') u = g.uP - 1; else v += out * 8; const q = this.xy(u, v);
      if (s.aspect == 'red') { x.fillStyle = '#ff4d3a'; const hw = e.kind == 'platform' ? 7 : 4.5; P ? x.fillRect(q[0] - hw, q[1] - 1.8, hw * 2, 3.6) : x.fillRect(q[0] - 1.8, q[1] - hw, 3.6, hw * 2); } else if (s.aspect == 'amber') { x.strokeStyle = '#ffc02e'; x.lineWidth = 2; disc(x, q[0], q[1], 3); x.stroke(); } else { x.fillStyle = '#4be08f'; disc(x, q[0], q[1], e.kind == 'platform' ? 5 : 3); x.fill(); } }
    // trains
    const board = this.board(T), byTrack = {}; for (const d of board) if (d.track && d.est >= num(T.minute) - 1 && !byTrack[d.track]) byTrack[d.track] = d; const full = new Set(), chips = [];
    for (const t of trains) { const pcs = this.trainPieces(t); if (!pcs.length) continue; const parked = pcs.every(p => p.id[0] == 'P'); const col = lineFill(t.line); if (pcs.some(p => p.id[0] == 'P')) full.add(t.track);
      if (parked) { this.parked(x, t, pcs[0]); continue; }
      x.lineCap = 'round'; for (const [lw, cc] of [[g.sep * 2 - 3 > 12 ? 13 : 12, C.paper], [7, col]]) for (const p of pcs) { this.roundTrace(x, this.slice(p.id, p.a, p.b), 8); x.strokeStyle = cc; x.lineWidth = lw; x.stroke(); }
      const hd = pcs[pcs.length - 1], [u, v] = this.at(hd.id, (hd.a + hd.b) / 2), sq = this.xy(u, v); chips.push({ t, u, v, out: t.dir == 'out', k: t.line, thr: hd.id[0] == 'T' }); this.cv.hit(sq[0] - 12, sq[1] - 12, 24, 24, () => this.tap(t.id)); }
    for (let n = 1; n <= 10; n++) if (!full.has(n)) { const d = byTrack[n]; if (d) this.along(x, `${hhmm(d.est)} ${d.number}`, g.uBuf + 12, g.v(n), g.uP - g.uBuf - 26, C.dim, 13, 600); }
    this.chips(x, chips, plates); this.exits(x, trains, board);
    setText(this.clock, hhmm(T.minute)); const moving = trains.filter(t => t.speed > .3).length, held = trains.filter(t => t.state == 'holding'), hold = trains.filter(t => t.hold); setText(this.say, hold.length ? `You are holding ${hold.map(t => t.number).join(', ')}` : held.length ? `${held[0].number} is waiting at a signal` : `${trains.length} trains on the map, ${moving} moving`);
    if (now - (this.slow || 0) > 900) { this.slow = now; this.strip(board, T); } if (this.sel != null) this.detail();
  }
  board(T) { // departures and arrivals in one list, times as minutes
    const b = attempt(() => this.sim.board(12), {}), now = num(T.minute), M = (L, dir) => arr(L).map(q => { const est = now + num(q.minutes), [h, m] = String(q.time).split(':').map(Number); let time = h * 60 + m; if (time - est > 720) time -= 1440; if (est - time > 720) time += 1440; return { ...q, dir, est, time }; }); return [...M(b.departures, 'out'), ...M(b.arrivals, 'in')].sort((p, q) => p.est - q.est); }
  tap(id) { this.tapped = true; this.pick(id); }
  along(x, s, u, v, max, col, size, w) { x.save(); x.font = font(size, w); const q = this.xy(u, v); x.translate(q[0], q[1]); if (this.portrait) x.rotate(-Math.PI / 2); x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = C.ink2; x.lineWidth = 5; s = fit(x, s, max); x.textAlign = 'left'; x.strokeText(s, 0, 1); x.fillStyle = col; x.fillText(s, 0, 1); x.restore(); }
  parked(x, t, pc) { // a train at a platform: each car a box that fills up with people
    const g = this.g, id = pc.id, v = g.v(t.track), side = t.track % 2 ? -1 : 1, B = g.body, vv = v + side * Math.max(0, (B - g.cell * .5) / 2 - 1), u0 = lerp(g.uBuf, g.uP, Math.min(pc.a, pc.b)), u1 = lerp(g.uBuf, g.uP, Math.max(pc.a, pc.b)), cars = arr(t.cars), n = cars.length || 1, cu = (u1 - u0) / n;
    // car 0 is the outbound end whichever way the train is about to run
    for (let i = 0; i < n; i++) { const c = cars[i] || {}, k = num(c.px) , far = cars.length > 1 && cars[0].x < cars[n - 1].x ? i : n - 1 - i, a = u0 + far * cu + 1, b = a + cu - 2, f = c.cap ? clamp(c.load / c.cap) : 0; const p = this.xy(a, vv - B / 2), q = this.xy(b, vv + B / 2), X = Math.min(p[0], q[0]), Y = Math.min(p[1], q[1]), W = Math.abs(p[0] - q[0]), H = Math.abs(p[1] - q[1]); x.fillStyle = mix(lineFill(t.line), C.deep, .62); rr(x, X, Y, W, H, 3); x.fill(); x.fillStyle = lineFill(t.line); if (f > .02) { rr(x, X, Y, this.portrait ? W : W * f, this.portrait ? H : H, 3); if (this.portrait) { x.save(); x.clip(); x.fillRect(X, Y + H * (1 - f), W, H * f); x.restore(); } else x.fill(); } }
    if (this.sel == t.id) { const p = this.xy(u0 - 2, vv - B / 2 - 3), q = this.xy(u1 + 2, vv + B / 2 + 3); x.strokeStyle = C.paper; x.lineWidth = 2.5; rr(x, Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), 5); x.stroke(); }
    const inn = t.dir == 'in', late = Math.round(num(t.delay)), s = `${t.number}  ${inn ? 'from ' + (t.origin || '') : t.dest || ''}${late > 0 ? '  +' + late : ''}`; x.save(); const len = u1 - u0 - 12; x.font = font(Math.min(15, B * .78), 800); const q = this.xy(u0 + 6, vv); x.translate(q[0], q[1]); if (this.portrait) x.rotate(-Math.PI / 2); x.textBaseline = 'middle'; x.fillStyle = C.paper; x.strokeStyle = alpha(C.deep, .75); x.lineWidth = 3.5; const tx = fit(x, s, Math.max(len, g.uP - u0 - 18)); x.strokeText(tx, 0, 1.5); x.fillText(tx, 0, 1.5); x.restore(); x.textBaseline = 'alphabetic';
    const p = this.xy(u0, v - g.cell / 2), r = this.xy(u1, v + g.cell / 2); this.cv.hit(Math.min(p[0], r[0]), Math.min(p[1], r[1]), Math.abs(p[0] - r[0]), Math.abs(p[1] - r[1]), () => this.tap(t.id)); }
  chips(x, list, plates) {
    const g = this.g, P = this.portrait, cw = P ? clamp(g.cell * 1.5 - g.sep - 14, 44, 92) : 0, ch = P ? 33 : 21, groups = {}, gk = (k, out) => P ? K.indexOf(k) + (out ? 1 : 0) : k + out; x.font = font(13, 600);
    // station names live in the same columns as the chips, so they are laid out together
    for (const p of plates) (groups[gk(p.k, !P)] ||= []).push({ plate: p, k: p.k, out: !P, u: p.u, v: g.vl(p.k, 'out'), size: P ? 16 : x.measureText(p.name).width + 8, fixed: true, tier: !P && g.cell * 1.5 > 66 });
    for (const c of list) (groups[gk(c.k, c.out)] ||= []).push(c);
    for (const key in groups) { const L = groups[key];
      for (const c of L) if (!c.plate) { const t = c.t, late = Math.round(num(t.delay)), f = t.capacity ? clamp(num(t.pax) / t.capacity, 0, 1.2) : 0; c.a = String(t.number); c.b = `${late > 0 ? '+' + late : 'on time'}`; c.f = f; x.font = font(13, 800); const wa = x.measureText(c.a).width; x.font = font(13, 700); const wb = x.measureText(late > 0 ? c.b : '').width; c.late = late; c.w = P ? Math.max(wa + 10, 50) : wa + (wb ? wb + 6 : 0) + 50; c.size = P ? ch : c.w; }
      L.sort((a, b) => a.u - b.u); for (const c of L) c.pu = c.u; const Q = L.filter(c => !c.tier); for (let it = 0; it < 20; it++) for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], need = (a.size + b.size) / 2 + 4, gap = b.pu - a.pu; if (gap < need) { const m = need - gap; if (a.fixed) b.pu += m; else if (b.fixed) a.pu -= m; else { a.pu -= m / 2; b.pu += m / 2; } } }
      for (const c of L) { const out = c.out, sgn = out ? 1 : -1, col = laneOf[c.k] * g.cell - g.cell * .5; if (!c.fixed) c.pu = clamp(c.pu, g.uBuf + c.size / 2, g.uEnd - c.size / 2 - 2);
        if (c.plate) { const q = this.xy(c.u, col + sgn * (g.sep + (P ? 14 : c.tier ? 50 : 17))); x.lineWidth = 4; x.strokeStyle = C.ink; x.font = font(13, 700); x.fillStyle = C.paper; if (P) { x.textAlign = out ? 'left' : 'right'; x.strokeText(c.plate.name, q[0], q[1] + 5); x.fillText(c.plate.name, q[0], q[1] + 5); } else { x.textAlign = 'center'; x.strokeText(c.plate.name, q[0], q[1] + 9); x.fillText(c.plate.name, q[0], q[1] + 9); } continue; }
        const t = c.t, off = c.thr ? Math.abs(c.v - col) + 14 : g.sep + 12; let X, Y; const base = (c.thr ? c.v : col) + sgn * (c.thr ? 14 : g.sep + 12), q = this.xy(c.pu, base); if (P) { X = out ? q[0] : q[0] - c.w; Y = q[1] - ch / 2; X = clamp(X, 2, g.w - c.w - 2); } else { X = q[0] - c.w / 2; Y = out ? q[1] : q[1] - ch; Y = clamp(Y, 2, g.h - ch - 2); }
        const tr = this.xy(c.u, c.v), near = [clamp(tr[0], X, X + c.w), clamp(tr[1], Y, Y + ch)]; x.strokeStyle = C.paper; x.lineWidth = 1.5; x.beginPath(); x.moveTo(...tr); x.lineTo(...near); x.stroke();
        x.fillStyle = t.hold || t.state == 'holding' ? C.coral : C.paper; rr(x, X, Y, c.w, ch, 4); x.fill(); if (this.sel == t.id) { x.strokeStyle = lineInk(c.k); x.lineWidth = 3; x.stroke(); } const ink = t.hold || t.state == 'holding' ? '#fff' : C.ink;
        text(x, c.a, X + 5, Y + 15, 13, ink, 'left', 800); const bx = P ? X + 5 : X + c.w - 39, by = P ? Y + 21 : Y + 7, bw = P ? (c.late > 0 ? c.w - 38 : c.w - 10) : 34; if (c.late > 0) text(x, c.b, P ? X + c.w - 5 : X + c.w - 43, P ? Y + 29 : Y + 15, 13, ink == '#fff' ? '#fff' : '#b32a0c', 'right', 800);
        x.fillStyle = '#d9caa9'; x.fillRect(bx, by, bw, 7); x.fillStyle = lineFill(c.k); x.fillRect(bx, by, bw * Math.min(1, c.f), 7); this.cv.hit(X, Y, c.w, ch, () => this.tap(t.id)); } }
  }
  exits(x, trains, board) { // beyond the edge of the map: who is coming next, per line
    const g = this.g, P = this.portrait, live = new Set(trains.filter(t => t.dir == 'in').map(t => t.number));  const list = board.filter(b => b.dir == 'in');
    for (const k of K) { const ink = onLine(k), nx = list.filter(b => b.line == k && !live.has(b.number)).slice(0, 2), names = { N: 'Nordhafen', E: 'Paris, Wien', S: 'Seeblick' };
      if (P) { const X = K.indexOf(k) * g.V / 3 + 14, w = g.V / 3 - 24; x.font = font(17, 800); text(x, fit(x, names[k], w), X, 24, 17, ink, 'left', 800); nx.forEach((b, i) => { x.font = font(13, 700); text(x, fit(x, `${hhmm(b.est ?? b.time)} ${b.number}`, w), X, 45 + i * 18, 13, ink, 'left', 700); }); if (!nx.length) text(x, 'nothing due yet', X, 45, 13, ink, 'left', 600); }
      else { const X = g.uEnd + 14, y = (K.indexOf(k) + .5) * g.V / 3; x.font = font(17, 800); text(x, fit(x, names[k], 150), X, y - (nx.length ? 13 : -6), 17, ink, 'left', 800); nx.forEach((b, i) => { x.font = font(14, 700); text(x, fit(x, `${hhmm(b.est ?? b.time)} ${b.number}`, 150), X, y + 9 + i * 19, 14, ink, 'left', 700); }); } } }
  strip(board, T) {
    const list = board.filter(b => b.dir == 'out'); while (this.deps.children.length > list.length) this.deps.lastChild.remove();
    list.forEach((b, i) => { let e = this.deps.children[i]; if (!e) { e = btn('wk-dep', '', () => { const t = arr(this.sim.trains).find(q => q.id == e._d.trainId || q.number == e._d.number || q.next?.number == e._d.number); if (t) this.pick(t.id); }); e.p = [el('b'), el('i'), el('span'), el('em')]; e.append(...e.p); this.deps.append(e); } e._d = b; const late = Math.round(num(b.est) - num(b.time)); setText(e.p[0], hhmm(b.time)); setText(e.p[1], b.track ?? '–'); const col = b.color || C.paper; e.p[1].style.background = col; e.p[1].style.color = col == C.N ? C.ink : C.paper; setText(e.p[2], b.dest || ''); setText(e.p[3], `${b.number || ''} ${/cancel/i.test(b.status || '') ? 'cancelled' : late > 0 ? `leaves ${hhmm(b.est)}` : String(b.status || 'on time').toLowerCase()}`); });
  }
  buildDetail() { const d = this.det; const shut = btn('wk-shut', '', () => this.pick(null)); shut.setAttribute('aria-label', 'Close train'); this.dH = el('h3'); this.dP = el('p'); this.dC = el('div', 'wk-cars'); this.dN = el('p'); const b = el('div', 'wk-btns'); this.dHold = btn('wk-alt', 'Hold departure', () => { const t = arr(this.sim.trains).find(q => q.id == this.sel); if (t) attempt(() => this.sim.hold(t.id, !t.hold)); this.detail(); }); b.append(btn('wk-go', 'Show in 3D', () => { const id = this.sel; this.close(); this.hooks.focusTrain?.(id); }), this.dHold); d.append(shut, this.dH, this.dP, this.dC, this.dN, b); }
  detail() {
    const t = arr(this.sim.trains).find(q => q.id == this.sel); if (!t) { this.pick(null); return; } const inn = t.dir == 'in', late = Math.round(num(t.delay)), st = { approaching: 'approaching the station', holding: 'waiting at a signal', arriving: 'rolling into platform ' + t.track, dwell: 'at platform ' + t.track + ', people getting off', boarding: 'boarding at platform ' + t.track, departing: 'pulling out', line: 'running on the line', stop: 'stopped at ' + (t.atStop?.name || 'a small station') }[t.state] || t.state;
    this.det.classList.toggle('wk-up', !!this.portrait && ['dwell', 'boarding', 'arriving'].includes(t.state)); setText(this.dH, `${t.number} ${inn ? 'from ' + (t.origin || '') : 'to ' + (t.dest || '')}`); const cause = arr(t.delayCauses).at(-1)?.cause; setText(this.dP, `${cap(st)}, ${late > 0 ? late + ' min late' + (cause ? ': ' + cause : '') : 'on time'}`);
    const cars = arr(t.cars); while (this.dC.children.length > cars.length) this.dC.lastChild.remove(); cars.forEach((c, i) => { let e = this.dC.children[i]; if (!e) { e = el('div', 'wk-car'); e.append(el('u'), el('s')); this.dC.append(e); } const f = c.cap ? clamp(c.load / c.cap) : 0; e.firstChild.style.height = f * 100 + '%'; e.firstChild.style.background = alpha(lineFill(t.line), .55); setText(e.lastChild, c.cap ? int(c.load) : c.plan?.cls == 'cafe' ? 'café' : ''); });
    const nx = t.next; setText(this.dN, `${int(t.pax)} of ${int(t.capacity)} seats taken${t.driver ? ', driver ' + t.driver : ''}. ${nx?.dest ? `Next: ${nx.number} to ${nx.dest} at ${hhmm(nx.dep)}.` : !inn && t.sched ? `Booked out ${hhmm(t.sched.dep)}.` : ''}`);
    const can = ['dwell', 'boarding', 'stop'].includes(t.state) || t.hold; this.dHold.style.display = can ? '' : 'none'; setText(this.dHold, t.hold ? 'Release departure' : 'Hold departure');
  }
}
