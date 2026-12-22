// WORKS: eight live pictures of everything the simulation does. DISPATCH: the overhead panel. Drawing kit in works/ui.js.
import { el, btn, style, baseStyle, attempt } from './works/ui.js';
import { flow } from './works/flow.js';
import { ring } from './works/ring.js';
import { year } from './works/year.js';
import { money } from './works/money.js';
import { strings } from './works/strings.js';
import { people } from './works/people.js';
import { staff } from './works/staff.js';
import { systems } from './works/systems.js';
export { Dispatch } from './works/dispatch.js';
export const TABS = [['flow', 'Flow', flow], ['day', 'Day', ring], ['year', 'Year', year], ['money', 'Money', money], ['trains', 'Trains', strings], ['people', 'People', people], ['staff', 'Staff and shops', staff], ['systems', 'How it works', systems]];
const FRAME = 100; // ms between redraws: at most ten a second
const BURST = 32; // and about thirty for the 0.9 s in which the People dots regroup

export class Works {
  constructor(rootEl, sim, hooks = {}) {
    baseStyle(); this.sim = sim; this.isOpen = false; this.cur = 0; this.last = 0; this.views = [];
    const wrap = k => (...a) => { if (!hooks.keep?.()) this.close(); hooks[k]?.(...a); }; this.hooks = { focusTrain: wrap('focusTrain'), focusAgent: wrap('focusAgent'), focusFacility: wrap('focusFacility'), jump: wrap('jump'), tab: k => this.go(k) };
    const r = this.box = el('div', 'wk-root'); r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'Station works'); const top = el('div', 'wk-top'), tabs = this.tabs = el('div', 'wk-tabs'); tabs.setAttribute('role', 'tablist');
    this.pager = el('div', 'wk-pager'); TABS.forEach(([k, label], i) => { const b = btn('wk-tab', label, () => this.go(k)); b.setAttribute('role', 'tab'); tabs.append(b); const p = el('section', 'wk-pane'); p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-label', label); this.pager.append(p); });
    const x = btn('wk-x', '', () => { this.close(); hooks.close?.(); }); x.setAttribute('aria-label', 'Close'); top.append(tabs, x); r.append(top, this.pager); rootEl.append(r);
    this.pager.addEventListener('scroll', () => { if (!this.isOpen || !this.pager.clientWidth) return; const i = Math.round(this.pager.scrollLeft / this.pager.clientWidth); if (i != this.cur && !this.jumping) this.mark(i); clearTimeout(this.st); this.st = setTimeout(() => { this.jumping = false; if (!this.isOpen) return; const j = Math.round(this.pager.scrollLeft / this.pager.clientWidth); if (j != this.cur) this.mark(j); }, 90); }, { passive: true });
    r.addEventListener('keydown', e => { if (e.key == 'Escape') { this.close(); hooks.close?.(); } else if (e.key == 'ArrowRight' || e.key == 'ArrowLeft') { const n = this.cur + (e.key == 'ArrowRight' ? 1 : -1); if (TABS[n]) this.go(TABS[n][0]); } });
    this.ro = new ResizeObserver(() => { if (this.isOpen) { this.pager.scrollLeft = this.cur * this.pager.clientWidth; this.last = 0; } }); this.ro.observe(this.pager);
  }
  open(tab) { this.isOpen = true; this.box.classList.add('wk-on'); this.box.tabIndex = -1; this.box.focus({ preventScroll: true }); this.go(tab || TABS[this.cur][0], true); }
  close() { if (!this.isOpen) return; this.isOpen = false; this.box.classList.remove('wk-on'); for (const v of this.views) v?.hide?.(); }
  go(k, now) { const i = Math.max(0, TABS.findIndex(t => t[0] == k)); this.jumping = true; this.pager.scrollLeft = i * this.pager.clientWidth; this.mark(i); }
  view(i) { if (!TABS[i]) return null; if (!this.views[i]) { const pane = this.pager.children[i]; this.views[i] = TABS[i][2]({ sim: this.sim, hooks: this.hooks, pane }); } return this.views[i]; }
  mark(i) { const old = this.cur; this.cur = i; [...this.tabs.children].forEach((b, n) => b.setAttribute('aria-selected', n == i)); const b = this.tabs.children[i]; this.tabs.scrollTo({ left: b.offsetLeft - this.tabs.offsetLeft - (this.tabs.clientWidth - b.offsetWidth) / 2, behavior: 'auto' }); this.views.forEach((v, n) => { if (Math.abs(n - i) > 1) v?.hide?.(); }); this.last = 0; this.update(performance.now()); }
  // only the picture you are looking at is redrawn (plus the one sliding in under your finger)
  update(now) { if (!this.isOpen || now >= this.last && now - this.last < (this.views[this.cur]?.moving?.(now) ? BURST : FRAME)) return; const dt = Math.min(.5, (now - (this.last || now)) / 1000); this.last = now; const w = this.pager.clientWidth; if (!w) return; const f = this.pager.scrollLeft / w, a = Math.floor(f + .02), b = Math.ceil(f - .02); for (let i = a; i <= b; i++) { const v = this.view(i); if (v) attempt(() => (v.draw(now, dt), 1)); } }
}
