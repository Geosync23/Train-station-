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
