// THE YEAR: 52 weeks starting on a Monday 1 January. Holidays, seasons, weather, and how many people want to travel.
import { hash01, clamp } from './rng.js';
const ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const dateOf = (week, day) => { let n = week * 7 + day, m = 0; while (n >= ML[m] && m < 11) n -= ML[m++]; return { dom: n + 1, month: m + 1, monthName: MN[m], label: `${DAYS[day].slice(0, 3)} ${n + 1} ${MN[m]}` }; };
// Named days: k = kind of traffic. 'holiday' runs the Sunday timetable, 'getaway' keeps weekdays but everybody leaves.
const D = {}; const put = (w, d, name, kind, f, o = {}) => D[w * 7 + d] = { name, kind, f, ...o };
put(0, 0, 'New Year\'s Day', 'holiday', .55); put(6, 0, 'Carnival Monday', 'holiday', 1.2, { mood: 'costumes' }); put(5, 5, 'Carnival Saturday', 'event', 1.3, { mood: 'costumes' }); put(5, 6, 'Carnival Sunday', 'event', 1.15, { mood: 'costumes' });
put(12, 3, 'Easter getaway', 'getaway', 1.45); put(12, 4, 'Good Friday', 'holiday', 1.05); put(12, 6, 'Easter Sunday', 'holiday', .8); put(13, 0, 'Easter Monday', 'holiday', 1.35);
put(17, 1, 'May Day', 'holiday', 1.0); put(18, 3, 'Ascension Day', 'holiday', 1.1); put(18, 2, 'Long weekend getaway', 'getaway', 1.25); put(19, 6, 'Pentecost Sunday', 'holiday', .95); put(20, 0, 'Pentecost Monday', 'holiday', 1.25);
put(25, 4, 'First day of summer holidays', 'getaway', 1.5); put(37, 5, 'Wine festival opens', 'event', 1.4); put(38, 5, 'Wine festival', 'event', 1.45); put(38, 6, 'Wine festival', 'event', 1.2); put(39, 2, 'Unity Day', 'holiday', 1.1); put(39, 5, 'Wine festival finale', 'event', 1.4);
put(43, 3, 'All Saints\' Day', 'holiday', .85); put(47, 5, 'Christmas market opens', 'event', 1.35); for (const w of [48, 49]) put(w, 5, 'Christmas market Saturday', 'event', 1.45); put(50, 5, 'Last market Saturday', 'event', 1.55); put(50, 6, 'Fourth Advent', 'event', 1.35); put(50, 4, 'Christmas getaway', 'getaway', 1.55);
put(51, 0, 'Christmas Eve', 'holiday', .7); put(51, 1, 'Christmas Day', 'holiday', .45); put(51, 2, 'Second Christmas Day', 'holiday', 1.05); put(51, 6, 'Day before New Year\'s Eve', 'event', 1.1);
export const dayInfo = (w, d) => D[w * 7 + d] || null;
export const isMatchDay = (w, d) => d == 5 && !dayInfo(w, d) && (w < 20 || w > 31) && w % 2 == 1;
export function weekTheme(w) {
  if (w == 0) return 'New Year'; if (w <= 4) return 'Deep winter'; if (w <= 6) return 'Carnival'; if (w <= 11) return 'Early spring'; if (w <= 13) return 'Easter holidays'; if (w <= 16) return 'Blossom weeks'; if (w <= 20) return 'Long weekends'; if (w <= 24) return 'Early summer';
  if (w <= 31) return 'Summer holidays'; if (w <= 36) return 'Late summer'; if (w <= 39) return 'Wine festival'; if (w <= 42) return 'Autumn leaves'; if (w <= 46) return 'Fog and lanterns'; if (w <= 50) return 'Christmas market'; return 'Christmas week';
}
export const season = w => w < 9 || w > 47 ? 'winter' : w < 22 ? 'spring' : w < 35 ? 'summer' : 'autumn';
export const schoolHoliday = w => w == 12 || w == 13 || (w >= 26 && w <= 31) || w == 41 || w == 42 || w == 51 || w == 0;
// What kind of day is it: timetable, demand multiplier per purpose, theme
export function dayProfile(w, d) {
  const h = dayInfo(w, d), sch = schoolHoliday(w); const table = h && h.kind == 'holiday' ? 'sunday' : d == 5 ? 'saturday' : d == 6 ? 'sunday' : 'weekday';
  let f = [1.02, 1.0, .98, 1.03, 1.12, .86, .78][d] * (1 + .06 * Math.sin((w - 14) / 52 * 6.283)) * (w <= 4 && w > 0 ? .93 : 1); if (h) f = h.f; else if (sch && d < 5) f *= .92; if (w >= 47 && w <= 50 && !h) f *= d >= 5 ? 1.25 : 1.1;
  const wk = table == 'weekday'; const summer = w >= 24 && w <= 35;
  const mix = { commute: wk ? (sch ? .62 : 1) : table == 'saturday' ? .12 : .06, business: wk ? (sch ? .6 : 1) : .12, student: wk && !sch ? .9 : .25, leisure: wk ? .45 : 1.4, visit: wk ? .35 : 1.1, tourist: (summer ? 1.1 : .45) * (wk ? .7 : 1.1), family: (wk ? .15 : .8) * (sch ? 2 : 1), shopping: table == 'saturday' ? 1.1 : wk ? .25 : .1, senior: wk ? .35 : .45, football: isMatchDay(w, d) ? 1.6 : 0, party: 0, market: w >= 47 && w <= 50 ? (wk ? .35 : 1.5) : 0 };
  if (h) { if (h.kind == 'getaway') { mix.family *= 4; mix.tourist *= 1.8; mix.visit *= 2.5; mix.commute *= .8; } if (h.mood == 'costumes' || /Wine/.test(h.name)) mix.party = 1.8; if (/Christmas|Easter/.test(h.name)) { mix.visit *= 1.8; mix.family *= 1.3; } }
  return { table, factor: f, mix, holiday: h ? h.name : null, kind: h ? h.kind : null, theme: weekTheme(w), school: sch, match: isMatchDay(w, d), costumes: !!(h && h.mood) };
}
const G = (h, m, s) => Math.exp(-((h - m) ** 2) / (2 * s * s));
// demand through the day, 0..1ish. dir 'in' = toward the city
export function hourShape(table, line, dir, h) {
  if (h < 0) h += 24; if (h >= 24) h -= 24; const night = clamp((h - 4.5) / 1.5) * clamp((24.5 - h) / 3);
  if (line == 'E') return night * (table == 'weekday' ? .55 + .4 * G(h, 7.8, 1.3) + .5 * G(h, 17.3, 1.8) : table == 'saturday' ? .55 + .45 * G(h, 10.8, 2.2) : .5 + .55 * G(h, 16.8, 2.6));
  if (table == 'weekday') return night * (dir == 'in' ? .24 + .85 * G(h, 7.9, 1.0) + .22 * G(h, 17.2, 1.5) : .22 + .24 * G(h, 8.0, 1.0) + .8 * G(h, 17.3, 1.35) + .15 * G(h, 13.2, 1));
  if (table == 'saturday') return night * (dir == 'in' ? .22 + .6 * G(h, 11, 1.9) + .12 * G(h, 19.5, 1.5) : .2 + .55 * G(h, 16.8, 2.2) + .15 * G(h, 22.8, .8)); return night * (dir == 'in' ? .18 + .4 * G(h, 11.5, 2) + .25 * G(h, 18, 1.6) : .18 + .35 * G(h, 10.5, 1.6) + .42 * G(h, 17, 1.9));
}
// WEATHER in four-hour spells that blend into each other
const spell = (seed, k) => { const w = Math.floor(k / 42) % 52, s = season(w), r = hash01(seed, k, 7), front = hash01(seed, Math.floor(k / 9), 8), q = r * .6 + front * .4, a = .35 + .65 * hash01(seed, k, 9); const cold = w < 8 || w > 48 ? .55 : w < 11 || w > 45 ? .22 : 0;
  if (q > .66) return { kind: hash01(seed, Math.floor(k / 9), 10) < cold ? 'snow' : 'rain', amount: a }; if (s != 'summer' && k % 6 <= 1 && q < (s == 'autumn' ? .3 : .2)) return { kind: 'fog', amount: a }; return q > .42 ? { kind: 'cloud', amount: a } : { kind: 'clear', amount: 1 }; };
export function weatherAt(seed, w, d, minute) {
  const t = ((w * 7 + d) * 1440 + minute) / 240, k = Math.floor(t), f = t - k, a = spell(seed, k), b = spell(seed, k + 1), edge = clamp(Math.min(f, 1 - f) * 8, .15, 1), amount = a.kind == 'clear' ? 1 : a.kind == b.kind ? a.amount + (b.amount - a.amount) * f : a.amount * (f > .5 ? edge : 1) * (f < .5 ? edge : 1);
  const doy = w * 7 + d, temp = 10.5 - 9.5 * Math.cos((doy - 18) / 364 * 6.283) + 4.2 * Math.sin((minute - 560) / 1440 * 6.283) + (hash01(seed, doy, 3) - .5) * 6; return { kind: a.kind, amount: clamp(amount), temp: a.kind == 'snow' ? Math.min(.5, temp - 4) : Math.round(temp * 10) / 10 };
}
export const sunTimes = w => { const a = Math.cos((w - 24.5) / 52 * 6.283); return { rise: 365 - 125 * a + (w > 12 && w < 43 ? 30 : 0), set: 1110 + 135 * a + (w > 12 && w < 43 ? 30 : 0) }; };
