// Readers for the simulation's published state. Everything here tolerates fields that are not there yet.
import { num, arr, attempt, words, cap, clamp } from './ui.js';
export const T = sim => sim.time || {};
export const today = sim => { const s = sim.stats || {}; return s.today || s; };
export const sum = o => o ? Object.values(o).reduce((a, b) => a + num(b), 0) : 0;
export const hist = sim => sim.stats?.history || {};
export const nowMin = sim => num(T(sim).minute);
export const LABEL = { tickets: 'Tickets', food: 'Food and drink', retail: 'Shops', vending: 'Vending machines', lounge: 'First Lounge', lockers: 'Lockers', onboard: 'Café cars', wages: 'Wages', energy: 'Traction and light', trackAccess: 'Track access', stock: 'Stock for shops', maintenance: 'Maintenance', cleaning: 'Cleaning', toilets: 'Toilets', photo: 'Photo booth', fines: 'Fines', rent: 'Rent', compensation: 'Refunds for delays' };
export const label = k => LABEL[k] || cap(words(k));
// year in one shape: [week][day] = {d: demand, name}
let yc = null, ys = null;
export function yearOf(sim) { if (yc && ys === sim) return yc; const y = attempt(() => sim.year(), []); const W = arr(y.weeks || y.days || y), out = []; for (let w = 0; w < 52; w++) { const q = W[w], ds = arr(q?.days || q), row = { theme: q?.theme || '', days: [] }; for (let d = 0; d < 7; d++) { const c = ds[d] ?? W[w * 7 + d]; row.days.push(typeof c == 'number' ? { d: c, name: null } : { d: num(c?.demand ?? c?.factor ?? c?.d ?? c?.value), name: c?.holiday || c?.name || null, date: c?.date?.label || c?.label || '', kind: c?.kind }); if (!row.theme && c?.theme) row.theme = c.theme; } out.push(row); } ys = sim; return yc = out; }
const fc = new Map();
export function forecast(sim, w, d) { const k = w * 7 + d; if (!fc.has(k)) { const f = attempt(() => sim.forecast(w, d), null); if (!f) return { hourly: new Array(24).fill(0), trains: new Array(24).fill(0) }; fc.set(k, f); } return fc.get(k); }
const ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; export const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const dateOf = (w, d) => { let n = w * 7 + d, m = 0; while (m < 11 && n >= ML[m]) n -= ML[m++]; return { dom: n + 1, m }; };
// the day's plan as flat movements: {dir, m (minute at the terminus), line, type, number, place, track, run (minutes between platform and map edge), late}
let tk = null, tv = null;
export function movements(sim) {
  const src = attempt(() => { let t = sim.stats.timetable ?? sim.timetable; return typeof t == 'function' ? t() : t; }, null), L = arr(src?.turns || src), key = L.length + ':' + (L[0]?.number ?? L[0]?.id ?? '') + num(T(sim).week) * 7 + num(T(sim).day); if (key == tk && tv) return tv; const o = [];
  const put = (dir, m, q, r, u) => o.push({ dir, m, line: u.line, type: u.type, number: r?.num ?? r?.number ?? u.number, place: r?.far ?? (dir == 'in' ? u.origin : u.dest) ?? u.place ?? '', track: u.track, run: num(r?.route?.profile?.T) / 3 || num(u.run) || { N: 24, E: 14, S: 24 }[u.line] || 20, calls: arr(r?.callIds) });
  for (const u of L) { if (u.in && u.out && typeof u.in == 'object') { put('in', num(u.a) / 3 || num(u.arr), u, u.in, u); put('out', num(u.d) / 3 || num(u.dep), u, u.out, u); } else if (u.sched || u.arr != null && u.dep != null) { const a = u.sched?.arr ?? u.arr, d = u.sched?.dep ?? u.dep; if (u.dir != 'out' && a != null) put('in', a, u, { number: u.numberIn ?? u.arrNumber ?? u.number, far: u.origin }, u); if (u.dir != 'in' && d != null) put('out', d, u, { number: u.numberOut ?? u.depNumber ?? u.number, far: u.dest }, u); } else { const m = u.time ?? u.minute ?? u.t ?? u.dep ?? u.arr; if (m != null) put(u.dir || (/arr|in$/.test(u.type || u.kind || '') ? 'in' : 'out'), m, u, u, u); } }
  tk = key; return tv = o.sort((a, b) => a.m - b.m); }
export const graph = sim => arr(sim.stats?.trainGraph);
// staff shifts as {a,b} minutes, whatever the rota calls them
const mins = v => v == null ? null : typeof v == 'string' ? (([h, m]) => +h * 60 + +(m || 0))(v.split(':')) : v <= 30 ? v * 60 : v;
export const shifts = sim => arr(sim.staffList).map(s => { const q = s.shift, a = mins(Array.isArray(q) ? q[0] : q?.from ?? q?.start ?? s.from ?? s.start), b = mins(Array.isArray(q) ? q[1] : q?.to ?? q?.end ?? s.to ?? s.end); return a == null || b == null ? null : { a: a % 1440, b: b % 1440 || 1440, role: s.role, s }; }).filter(Boolean);
// people counted moving between parts of the station today: flowOf('metro','hall')
export function flowReader(sim) { const F = sim.stats?.flows || sim.stats?.today?.flows || {}; const m = {}; const put = (a, b, n) => { m[a + '>' + b] = (m[a + '>' + b] || 0) + num(n); }; if (F instanceof Map) for (const [k, v] of F) { const [a, b] = String(k).split(/\s*(?:→|>|->|:|\|)\s*/); put(a, b, v); } else if (Array.isArray(F)) for (const f of F) put(f.from ?? f.a ?? f[0], f.to ?? f.b ?? f[1], f.n ?? f.count ?? f.value ?? f[2]); else for (const k in F) { const v = F[k]; if (v && typeof v == 'object') for (const j in v) put(k, j, v[j]); else { const [a, b] = k.split(/\s*(?:→|->|>|:|\|)\s*/); put(a, b, v); } } return (a, b) => m[a + '>' + b] || 0; }
