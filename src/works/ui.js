// Shared drawing kit for the Works overlay and the Dispatch view: palette, type, canvas, hit areas, tolerant readers.
export const C = {
  ink: '#12304a', deep: '#0c2438', ink2: '#1b3f5d', ink3: '#2a5271', paper: '#fff6e4', dim: '#a9bac4', faint: '#4d6f89',
  coral: '#f0532d', teal: '#2d8a93', sea: '#6cc4c6', N: '#e8a800', E: '#d3123f', S: '#1f9d6b', Nl: '#f5bd2b', El: '#f7436a', Sl: '#3cc48c',
};
export const lineFill = k => C[k] || C.teal, lineInk = k => C[k + 'l'] || C.sea, onLine = k => k == 'N' ? C.ink : C.paper;
export const FONT = 'Overpass, "Helvetica Neue", Arial, sans-serif';
export const font = (px, w = 600) => `${w} ${px}px ${FONT}`;
export const reduced = () => typeof matchMedia != 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const num = (v, d = 0) => typeof v == 'number' && isFinite(v) ? v : d;
export const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
export const arr = v => Array.isArray(v) ? v : v && typeof v == 'object' && v[Symbol.iterator] && typeof v != 'string' ? [...v] : [];
const nf = new Intl.NumberFormat('en-GB'), nf1 = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });
export const int = v => nf.format(Math.round(num(v))), dec = v => nf1.format(num(v));
export const eur = v => (v < 0 ? '−' : '') + '€' + nf.format(Math.round(Math.abs(num(v))));
export const eur2 = v => (v < 0 ? '−' : '') + '€' + Math.abs(num(v)).toFixed(2);
export const pct = v => Math.round(num(v) * 100) + '%';
export const mod = (a, n) => ((a % n) + n) % n;
export const hhmm = m => { m = mod(Math.floor(num(m)), 1440); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const delayText = d => d == null || !isFinite(d) ? '' : Math.round(d) > 0 ? `+${Math.round(d)}` : 'on time';
export const words = k => String(k).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').toLowerCase();
export const cap = s => { s = String(s ?? ''); return s ? s[0].toUpperCase() + s.slice(1) : s; };
export const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * clamp(t)).toString(16).padStart(2, '0')).join(''); };
export const alpha = (h, a) => h + Math.round(clamp(a) * 255).toString(16).padStart(2, '0');
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
export const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
export const setText = (e, t) => { t = String(t); if (e._t !== t) { e._t = t; e.textContent = t; } };
// "queue as you go" reader: never throws while the simulation is being rebuilt
export const attempt = (f, d) => { try { const v = f(); return v === undefined || v === null ? d : v; } catch (e) { if (!attempt.seen.has(String(e))) { attempt.seen.add(String(e)); console.warn('works:', e); } return d; } }; attempt.seen = new Set();

export class Canvas {
  constructor(cls) { this.el = el('canvas', 'wk-cv' + (cls ? ' ' + cls : '')); this.x = this.el.getContext('2d'); this.w = this.h = 0; this.hits = []; this.el.addEventListener('click', e => { const r = this.el.getBoundingClientRect(); this.tap(e.clientX - r.left, e.clientY - r.top); }); }
  size(w, h) { const d = Math.min(3, window.devicePixelRatio || 1); w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); const W = Math.round(w * d), H = Math.round(h * d); if (this.el.width != W || this.el.height != H) { this.el.width = W; this.el.height = H; this.el.style.width = w + 'px'; this.el.style.height = h + 'px'; } this.w = w; this.h = h; this.d = d; this.x.setTransform(d, 0, 0, d, 0, 0); }
  begin() { this.hits.length = 0; const x = this.x; x.setTransform(this.d, 0, 0, this.d, 0, 0); x.clearRect(0, 0, this.w, this.h); x.globalAlpha = 1; x.lineCap = 'butt'; x.lineJoin = 'round'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; return x; }
  free() { if (this.w) { this.el.width = this.el.height = 1; this.w = this.h = 0; } }
  hit(x, y, w, h, fn) { this.hits.push({ x, y, w, h, fn }); }
  tap(px, py) { // nearest hit area, with every area grown to a 44px finger target
    let best = null, bd = 1e9; for (const q of this.hits) { const gx = Math.max(0, (44 - q.w) / 2), gy = Math.max(0, (44 - q.h) / 2); if (px < q.x - gx || px > q.x + q.w + gx || py < q.y - gy || py > q.y + q.h + gy) continue; const dx = Math.max(q.x - px, 0, px - q.x - q.w), dy = Math.max(q.y - py, 0, py - q.y - q.h), cx = q.x + q.w / 2 - px, cy = q.y + q.h / 2 - py, d = Math.hypot(dx, dy) * 100 + Math.hypot(cx, cy); if (d < bd) { bd = d; best = q; } }
    if (best) best.fn(px, py); return !!best; }
}
export const text = (x, s, px, py, size = 14, col = C.paper, al = 'left', w = 600) => { x.font = font(size, w); x.fillStyle = col; x.textAlign = al; x.fillText(s, px, py); };
export const fit = (x, s, max) => { s = String(s ?? ''); if (x.measureText(s).width <= max) return s; let l = 0, h = s.length; while (l < h) { const m = (l + h + 1) >> 1; x.measureText(s.slice(0, m) + '…').width <= max ? l = m : h = m - 1; } return l > 1 ? s.slice(0, l).trimEnd() + '…' : ''; };
export const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
export const disc = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 6.2832); };

const css = `
.wk-root{position:fixed;inset:0;display:none;flex-direction:column;background:${C.ink};color:${C.paper};font-family:${FONT};font-size:16px;line-height:1.35;overflow:hidden;z-index:40;-webkit-font-smoothing:antialiased;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left);box-sizing:border-box}
.wk-root.wk-on{display:flex;animation:wk-in .28s cubic-bezier(.2,.8,.2,1)}
@keyframes wk-in{from{opacity:0;transform:translateY(18px)}}
.wk-root *{box-sizing:border-box}
.wk-root button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;min-height:44px}
.wk-root button:focus-visible{outline:3px solid ${C.N};outline-offset:-3px}
.wk-top{display:flex;flex:none;align-items:stretch;background:${C.deep};height:56px}
.wk-tabs{flex:1;display:flex;overflow-x:auto;scrollbar-width:none;padding-left:6px}
.wk-tabs::-webkit-scrollbar,.wk-pager::-webkit-scrollbar{display:none}
.wk-root .wk-tab{flex:none;padding:3px 13px 0;font-weight:600;font-size:17px;color:${C.dim};border-bottom:5px solid transparent}
.wk-root .wk-tab[aria-selected=true]{color:${C.paper};border-bottom-color:${C.coral};font-weight:800}
.wk-root .wk-x{flex:none;width:58px;position:relative;background:${C.coral}}
.wk-x:before,.wk-x:after{content:"";position:absolute;left:18px;top:26px;width:22px;height:4px;background:${C.paper};border-radius:2px;transform:rotate(45deg)}.wk-x:after{transform:rotate(-45deg)}
.wk-pager{flex:1;min-height:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior:contain}
.wk-pane{flex:none;width:100%;height:100%;overflow-y:auto;overflow-x:hidden;scroll-snap-align:start;scroll-snap-stop:always;position:relative;overscroll-behavior-y:contain;scrollbar-width:thin;scrollbar-color:${C.ink3} transparent}
.wk-head,.wk-pick{flex:none}.wk-head{padding:20px 18px 12px;max-width:1000px}
.wk-head h2{margin:0;font-size:30px;line-height:1.08;font-weight:800;letter-spacing:-.015em;text-wrap:balance}
.wk-head p{margin:7px 0 0;font-size:16px;color:${C.dim};font-weight:400;max-width:62ch;text-wrap:pretty}
.wk-cv{display:block;touch-action:pan-x pan-y;cursor:pointer}
.wk-pick{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;padding:0 14px 8px;overscroll-behavior-x:contain}
.wk-pick::-webkit-scrollbar{display:none}
.wk-root .wk-pick button{flex:none;padding:3px 15px 0;border-radius:22px;font-weight:700;font-size:16px;color:${C.paper};background:${C.ink2}}
.wk-root .wk-pick button[aria-pressed=true]{background:${C.paper};color:${C.ink}}
.wk-root .wk-go{background:${C.coral};border-radius:24px;padding:4px 22px 1px;font-weight:800;font-size:17px;min-height:48px}
.wk-root .wk-alt{background:${C.ink3};border-radius:24px;padding:4px 20px 1px;font-weight:700;font-size:16px;min-height:48px}
.wk-row{display:flex;align-items:center;gap:12px;width:100%;text-align:left}
.wk-num{font-variant-numeric:tabular-nums}
@container (min-width:900px){.wk-head{padding:26px 32px 14px}.wk-head h2{font-size:38px}.wk-pick{padding:0 28px 8px}.wk-root .wk-tab{padding:3px 17px 0}}
@media(max-height:500px){.wk-top{height:46px}.wk-x:before,.wk-x:after{top:21px}.wk-head{padding:12px 18px 8px}.wk-head h2{font-size:24px}}
@media(prefers-reduced-motion:reduce){.wk-root.wk-on{animation:none}}
`;
const sheets = new Set();
export function style(key, txt) { if (sheets.has(key)) return; sheets.add(key); const s = document.createElement('style'); s.dataset.wk = key; s.textContent = txt; document.head.append(s); }
export const baseStyle = () => style('base', css);
export function head(title, sub) { const h = el('header', 'wk-head'), a = el('h2', '', title), b = el('p', '', sub); h.append(a, b); return { el: h, title: t => setText(a, t), sub: t => setText(b, t) }; }
export function picker(items, on) { const w = el('div', 'wk-pick'), bs = {}; for (const [k, label] of items) { const b = bs[k] = btn('', label, () => { sel(k); on(k); }); w.append(b); } const sel = k => { for (const q in bs) bs[q].setAttribute('aria-pressed', q == k); }; sel(items[0][0]); return { el: w, sel }; }
