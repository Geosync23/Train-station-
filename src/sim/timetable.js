// THE TIMETABLE: a clock-face pattern per line, shaped by day type, then a planner that finds a platform and a free path through the throat.
import { lines, conflicts } from '../network.js';
import { consists, plans } from '../carplans.js';
import { route } from './rail.js';
import { dayProfile, hourShape } from './calendar.js';
import { Rng, hash } from './rng.js';
export const HOME = 'Hauptbahnhof';
export const DEST = {
  N: [['Nordhafen', 38, 'Lindenhof'], ['Birkental', 46, 'Lindenhof'], ['Flughafen', 27, 'Lindenhof'], ['Rosenau', 33, 'Lindenhof']],
  E: [['Paris Est', 510, 'Strasbourg'], ['Wien', 720, 'Salzburg'], ['Milano Centrale', 490, 'Zürich'], ['Praha', 430, 'Nürnberg'], ['Amsterdam', 460, 'Köln'], ['Zürich', 220, 'Basel'], ['Bruxelles', 400, 'Liège'], ['København', 830, 'Hamburg']],
  S: [['Seeblick', 24, 'Alte Mühle, Seebad'], ['Auental', 31, 'Alte Mühle, Seebad']], night: [['Roma Termini', 1080, 'Verona'], ['Stockholm', 1290, 'Malmö'], ['Zagreb', 790, 'Ljubljana'], ['Budapest', 960, 'Wien']], heritage: [['Seeblick', 24, 'Seebad']],
};
export const TYPE_NAME = { bullet: 'High speed', commuter: 'Commuter', local: 'Local', night: 'Night train', heritage: 'Heritage steam' };
const PRE = { bullet: 'ICX', commuter: 'S', local: 'RB', night: 'NJ', heritage: 'D' };
const LOAD = { commuter: { in: 176, out: 122 }, local: { in: 84, out: 60 }, bullet: { in: 168, out: 172 }, night: { in: 62, out: 62 }, heritage: { in: 58, out: 70 } };
export const CAP = {}; for (const k in consists) CAP[k] = consists[k].cars.reduce((a, [c]) => a + plans[c].spots.filter(s => s.reservable).length, 0) - (k == 'night' ? 12 : 0); // each sleeper room is sold to one or two people
function pattern(table, prof) { // [line, type, arr, dep] in minutes
  const o = [], wk = table == 'weekday', busy = prof.factor > 1.15 || prof.kind == 'event', pk = m => wk ? (m >= 345 && m <= 585) || (m >= 930 && m <= 1155) : table == 'saturday' ? m >= 570 && m <= 1140 : busy ? m >= 600 && m <= 1200 : m >= 870 && m <= 1170;
  for (let m = wk ? 290 : 330; m <= 1410; m += pk(m) ? 20 : 30) o.push(['N', 'commuter', m - (pk(m) ? 38 : 34), m]);
  for (let m = wk ? 312 : 372; m <= 1370; m += wk && pk(m) ? 20 : 30) o.push(['S', 'local', m - (pk(m) ? 34 : 30), m]);
  for (let m = 335; m <= 1295; m += 30) if (m % 60 == 35 || pk(m) || busy && m > 480 && m < 1200) o.push(['E', 'bullet', m - (m < 400 ? 80 : 56), m]);
  if (!wk) for (const m of [680, 800, 920, 1040]) o.push(['S', 'heritage', m - 80, m]);
  o.push(['E', 'night', 1240, 1320], ['E', 'night', 405, 495]); if (prof.kind == 'getaway' || prof.mix.tourist > .9 || prof.mix.family > 1) o.push(['E', 'night', 1300, 1385], ['E', 'night', 465, 555]);
  const first = t => t == 'night' || t == 'heritage' ? 0 : 1; return o.sort((a, b) => first(a[1]) - first(b[1]) || a[2] - b[2]); // the showpieces pick their platforms first
}
const IN0 = 46, IN1 = 9, OUT1 = 37; // seconds a throat route is held before arrival / after departure
let serial = 0;
export function buildDay(seed, week, day, base) {
  const prof = dayProfile(week, day), rng = new Rng(hash(seed, week, day, 77)), pat = pattern(prof.table, prof), turns = [], windows = []; const seq = { bullet: 401, commuter: 101, local: 6201, night: 40421, heritage: 1927 };
  const clash = (rid, a, b) => windows.some(w => w.a < b && w.b > a && (w.r == rid || conflicts[rid].includes(w.r)));
  for (const [line, type, a0, d0] of pat) {
    const serves = lines[line].serves; let best = null; const order = serves.slice().sort((p, q) => (p == 4 || p == 7) - (q == 4 || q == 7) || 0), pref = type == 'heritage' ? [10, 9, 8, 7] : order; if (type != 'heritage') { const k = turns.length % (pref.length - 1); const own = pref.slice(0, -1), sh = pref[pref.length - 1]; pref.splice(0, 9, ...own.slice(k % own.length), ...own.slice(0, k % own.length), sh); }
    outer: for (const sa of [0, -1, 1, -2, 2, 3, -3, 4, 5, 6, 8, 10]) for (const tr of pref) { const A = (a0 + sa) * 3; if (turns.some(t => t.track == tr && t.a - 60 < d0 * 3 + 45 && t.d + 45 > A - 50)) continue; if (clash(`T${tr}${line}in`, A - IN0, A - IN1)) continue;
      for (const sd of [0, 1, -1, 2, 3, 4, 5, 6, 7, 8]) { const Dp = (d0 + sd) * 3; if (Dp - A < 66 || clash(`T${tr}${line}out`, Dp, Dp + OUT1)) continue; if (turns.some(t => t.track == tr && t.a - 60 < Dp + 45 && t.d + 45 > A - 50)) continue; best = { A, Dp, tr }; break outer; } }
    if (!best) continue; const { A, Dp, tr } = best; windows.push({ r: `T${tr}${line}in`, a: A - IN0, b: A - IN1 }, { r: `T${tr}${line}out`, a: Dp, b: Dp + OUT1 });
    const pool = DEST[type == 'night' ? 'night' : type == 'heritage' ? 'heritage' : line], oI = pool[rng.int(pool.length)], oD = pool[(turns.length + rng.int(2)) % pool.length], calls = type == 'commuter' ? ['linden'] : type == 'local' ? ['muhle', 'seebad'] : type == 'heritage' ? ['seebad'] : [];
    const n = seq[type]; seq[type] += type == 'night' ? 1 : 2; const emptyOut = type == 'night' && Dp < 2200, emptyIn = type == 'night' && !emptyOut, arrM = A / 3, depM = Dp / 3, lineF = type == 'heritage' ? 1.0 : type == 'night' ? 1 : 0;
    const f = prof.factor, sIn = lineF || hourShape(prof.table, line, 'in', arrM / 60), sOut = lineF || hourShape(prof.table, line, 'out', depM / 60), cap = CAP[type], jit = () => .85 + rng.next() * .3;
    const R = (dir, num, od, empty, sh) => { const r = route(line, tr, dir, type, dir == 'in' ? calls : calls), load = empty ? 0 : Math.min(cap * (type == 'commuter' ? 1.08 : type == 'local' ? 1.05 : .95), Math.round(LOAD[type][dir] * sh * f * jit())); return { id: ++serial, num: `${PRE[type]} ${num}`, dir, line, type, far: od[0], km: od[1], via: od[2], origin: dir == 'in' ? od[0] : HOME, dest: dir == 'in' ? HOME : od[0], callIds: calls, load, empty, route: r, seats: null, boarded: 0, expected: load, cancelled: false }; };
    const In = R('in', n, oI, emptyIn, sIn), Out = R('out', n + (type == 'night' ? 60 : 1), oD, emptyOut, sOut); In.sched = base + A; Out.sched = base + Dp; In.t0 = base + A - In.route.profile.T; Out.t1 = base + Dp + Out.route.profile.T;
    const T = { id: serial, day: week * 7 + day, line, type, track: tr, planTrack: tr, a: A, d: Dp, arr: base + A, dep: base + Dp, in: In, out: Out, state: 'planned', train: null, livery: consists[type].liveries[rng.int(consists[type].liveries.length)], unit: 1 + rng.int(18) }; In.turn = Out.turn = T; turns.push(T);
  }
  turns.sort((a, b) => a.arr - b.arr); return { turns, prof };
}
// Turns written out by hand: a game lays on its own trains. Each item: {line, type, track, arr, dep (absolute motion s), in, out (people), from, to, emptyIn, emptyOut, tag}
let gameSerial = 5e5; export function handTurns(seed, list, day0) {
  return list.map((q, k) => { const id0 = gameSerial, type = q.type, calls = type == 'commuter' ? ['linden'] : type == 'local' ? ['muhle', 'seebad'] : type == 'heritage' ? ['seebad'] : [], pool = DEST[type == 'night' || type == 'heritage' ? type : q.line], h = hash(seed, id0, k), oI = q.from || pool[h % pool.length], oD = q.to || pool[(h >>> 5) % pool.length], n = q.num || (type == 'bullet' ? 401 : type == 'commuter' ? 101 : type == 'local' ? 6201 : type == 'night' ? 40421 : 1927) + (h >>> 9) % 40 * 2;
    const R = (dir, num, od, empty, load) => ({ id: ++gameSerial, num: `${PRE[type]} ${num}`, dir, line: q.line, type, far: od[0], km: od[1], via: od[2], origin: dir == 'in' ? od[0] : HOME, dest: dir == 'in' ? HOME : od[0], callIds: calls, load: empty ? 0 : Math.round(load), empty: !!empty, route: route(q.line, q.track, dir, type, calls), seats: null, boarded: 0, expected: Math.round(load), cancelled: false });
    const In = R('in', n, oI, q.emptyIn, q.in || 0), Out = R('out', n + 1, oD, q.emptyOut, q.out || 0); In.sched = q.arr; Out.sched = q.dep; In.t0 = q.arr - In.route.profile.T; Out.t1 = q.dep + Out.route.profile.T; const T = { id: ++gameSerial, day: 0, line: q.line, type, track: q.track, planTrack: q.track, a: q.arr - day0, d: q.dep - day0, arr: q.arr, dep: q.dep, in: In, out: Out, state: 'planned', train: null, livery: q.livery || consists[type].liveries[h % consists[type].liveries.length], unit: q.unit || 1 + h % 18, tag: q.tag }; In.turn = Out.turn = T; return T; });
}
// Cheap outlook used by the calendar and the forecast panel (no planning, same demand curves)
export function forecastDay(seed, week, day) {
  const prof = dayProfile(week, day), hourly = new Array(24).fill(0), trains = new Array(24).fill(0); let rev = 0; for (const [line, type, a, d] of pattern(prof.table, prof)) { const ha = Math.min(23, Math.floor(a / 60)), hd = Math.min(23, Math.floor(d / 60)), lf = type == 'night' || type == 'heritage' ? 1 : 0, i = Math.min(CAP[type], LOAD[type].in * (lf || hourShape(prof.table, line, 'in', a / 60)) * prof.factor), o = Math.min(CAP[type], LOAD[type].out * (lf || hourShape(prof.table, line, 'out', d / 60)) * prof.factor); const eo = type == 'night' && d < 800, ei = type == 'night' && !eo; if (!ei) hourly[ha] += i; if (!eo) { hourly[hd] += o; rev += o * ({ bullet: 74, commuter: 4.9, local: 4.1, night: 128, heritage: 22 })[type]; } trains[ha]++; trains[hd]++; }
  const pax = hourly.reduce((a, b) => a + b, 0); rev += pax * 1.9; return { hourly: hourly.map(Math.round), trains, revenue: Math.round(rev), passengers: Math.round(pax), holiday: prof.holiday, theme: prof.theme, timetable: prof.table };
}
