// WHAT THERE IS TO WAKE, AND WHAT EACH DAY BRINGS. Plain data plus the planner that lays on the trains.
import { conflicts } from '../../network.js';
import { facilities, platforms, benches, bins, tables, trackPlatform } from '../../layout.js';
export const RUSH = 300, LINES = { S: { name: 'Local line', ink: '#0d6b48' }, N: { name: 'Commuter line', ink: '#c98f00' }, E: { name: 'High speed line', ink: '#b8123a' } };
// parts of the building, in the order the builders can reach them. walls = hoarding runs that stand while this part sleeps.
export const PARTS = [
  { id: 'south', name: 'South wing', tracks: [9, 10], line: 'S', shed: 4, hall: 4 },
  { id: 'side', name: 'Market side', tracks: [7, 8], line: 'S', shed: 3, hall: 3, cost: 900, text: 'Tracks 7 and 8 for the local line, a second pair of rails to hide a late train on.' },
  { id: 'clock', name: 'The clock hall', tracks: [], hall: 2, cost: 900, text: 'The great clock, the main doors and the middle of the floor. Nobody has set the clock since 1987.' },
  { id: 'north', name: 'Platforms 3 and 4', tracks: [3, 4], line: 'N', shed: 1, hall: 1, cost: 1400, text: 'The commuter line comes back: long yellow trains, twice the people, no patience.' },
  { id: 'far', name: 'Platforms 1 and 2', tracks: [1, 2], line: 'N', shed: 0, hall: 0, cost: 3000, text: 'The far end of the hall, and two more tracks for the commuters.' },
  { id: 'fast', name: 'Platforms 5 and 6', tracks: [5, 6], line: 'E', shed: 2, cost: 12000, regulars: 2200, text: 'The high speed platform. Without it the first bullet train drives straight past, waving.' },
];
export const partById = Object.fromEntries(PARTS.map(p => [p.id, p]));
// hall strips by floor plan position. 4 = south ... 0 = north
export const strip = (x, z) => { const a = x > -28 ? 22.5 : 17, b = x > -35 ? -30.5 : -34.3; return z > a ? 4 : z > 7 ? 3 : z > -7 ? 2 : z > b ? 1 : 0; };
export const FENCES = { // the painted boards between one strip and the next: [x0, z0, x1, z1] centre lines
  '4|3': [[-61.4, 17, -39.6, 17], [-36.4, 17, -28, 17], [-28, 17, -28, 22.5], [-28, 22.5, -5.4, 22.5]], '3|2': [[-61.4, 6.9, -5.4, 6.9]], '2|1': [[-61.4, -7, -5.4, -7]], '1|0': [[-61.4, -34.3, -41.2, -34.3], [-34.8, -30.5, -5.4, -30.5]],
};
const shop = (id, cost, name, want, text) => ({ id, kind: 'shop', cost, name, want, text });
export const OFFERS = [
  ...PARTS.slice(1).map((p, i) => ({ ...p, kind: 'part', needs: p.id == 'fast' ? 'north' : PARTS[i].id })),
  shop('machines', 600, 'Ten more ticket machines', 'ticket', 'Two machines cannot sell a rush hour its tickets.'), shop('bakery', 900, 'Krume bakery', 'bakery', 'Rolls from five in the morning.'), shop('market', 1600, 'Quick Markt', 'grocery', 'Milk, bananas, forgotten birthday candles.'), shop('noodle', 1800, 'Nudelhaus', 'restaurant', 'Hot, quick, and people sit down.'), shop('wcS', 0, '', ''),
  shop('pretzel', 800, 'Brezel Wagen', 'bakery', 'A pretzel cart by the gates.'), shop('lockers', 500, 'Luggage lockers', 'lockers', 'Somewhere to leave the suitcase.'),
  shop('info', 900, 'Information desk', 'info', 'Two people who know everything, under the clock.'), shop('piano', 400, 'The station piano', 'piano', 'Tuned, mostly. Anyone may play.'),
  shop('tickets', 1800, 'Ticket office', 'ticketOffice', 'Six windows with a person behind each.'), shop('flowers', 900, 'Blumen Iris', 'florist', 'For hosts, sweethearts and apologies.'), shop('news', 1100, 'Tagblatt newsstand', 'news', 'Papers, books, gum.'), shop('photo', 400, 'Photo booth', 'photobooth', 'Four pictures, one with eyes open.'),
  shop('coffee', 2600, 'Kaffeewerk', 'coffee', 'The big coffee bar on the north wall.'), shop('wcN', 1200, 'Toilets', 'toilet', 'Fourteen cubicles. You will be thanked in letters.'), shop('pharmacy', 900, 'Apotheke am Gleis', 'pharmacy', 'Plasters and good sense.'), shop('book', 1200, 'Papier & Post', 'news', 'Books, stamps, postcards of the roof.'), shop('lounge', 3500, 'First Lounge', 'lounge', 'Armchairs for the bullet train crowd.'),
  ...['S', 'N', 'E'].flatMap((l, k) => [['1', 'Remembers orders', 500], ['2', 'Picks platforms', 900], ['3', 'Waves trains off', 1200]].map(([n, name, c], j) => ({ id: 'auto' + l + n, kind: 'auto', line: l, step: j + 1, name, cost: Math.round(c * [1, 1.6, 2.2][k] / 10) * 10, needs: j ? 'auto' + l + j : null, text: ['Give an order early. If the way is blocked, the desk waits and sets it for you.', 'Trains on this line find their own platform, the booked one if it is free.', 'Trains on this line leave by themselves, on time, once the last runner is in.'][j] }))),
  { id: 'helper', kind: 'staff', name: 'A second helper', cost: 900, text: 'One more pair of hands to post each morning.' }, { id: 'standin', kind: 'staff', name: 'Coffee for the Stand-in', cost: 500, text: 'Waits half as long before doing anything.' }, { id: 'benches', kind: 'staff', name: 'Platform benches', cost: 500, text: 'Take the dust sheets off the platform benches. Seated people forgive more.' },
  { id: 'steam', kind: 'staff', name: 'Old Matilda', cost: 3800, needs: 'side', text: 'The steam engine from the back shed. Fares of 22 euros and a great deal of whistling.' },
].filter(o => o.id != 'wcS');
export const offerById = Object.fromEntries(OFFERS.map(o => [o.id, o]));
// where every shop belongs, so it can only open once its part of the hall is awake
export const facPart = id => { const f = facilities.find(q => q.id == id); if (!f) return null; if (f.type == 'parkmeter') return 'south'; if (f.x > -5) { return PARTS.find(p => p.shed == platforms.findIndex(q => Math.abs(q.z - f.z) < 6))?.id; } return PARTS.find(p => p.hall == strip(f.x, f.z)).id; };
export const PLOTS = Object.fromEntries(OFFERS.filter(o => o.kind == 'shop').map(o => { const f = facilities.find(q => q.id == (o.id == 'machines' ? 'tvm1' : o.id)); o.part = facPart(f.id); return [o.id, { x: o.id == 'machines' ? -38 : f.x, z: o.id == 'machines' ? 26 : f.z, w: o.id == 'machines' ? 3 : f.w, d: o.id == 'machines' ? 17 : f.d }]; }));

export const DAYS = [
  { name: 'Monday', head: 'Station not quite dead', week: 14, wx: { kind: 'clear', amount: 1, temp: 11 }, load: .72, S: 62, news: 'A new manager is expected at Sankt Aurel this morning. The last one left a note and most of the lights off.', ask: { id: 'left', n: 6, text: 'Leave fewer than 6 people behind today', win: 300 } },
  { name: 'Tuesday', head: 'Rain, and a school trip', week: 14, wx: { kind: 'rain', amount: .7, temp: 9 }, load: .9, S: 54, late: .25, news: 'Forty umbrellas and one school class are travelling today. Please count both.', ask: { id: 'delay', n: 3, text: 'Send trains off less than 3 minutes late, on average', win: 400 } },
  { name: 'Wednesday', head: 'Market day in town', week: 15, wx: { kind: 'cloud', amount: .5, temp: 13 }, load: 1, S: 52, N: 64, late: .2, news: 'The market opens at eight. Stallholders ask that the leeks travel upright.', ask: { id: 'moved', n: 15, text: 'Send no more than 15 people to a different platform', win: 500 } },
  { name: 'Thursday', head: 'Fog down to the rails', week: 41, wx: { kind: 'fog', amount: .8, temp: 7 }, load: 1.05, S: 52, N: 56, late: .5, news: 'Drivers report seeing the signals, then not, then a cow, then the signals.', ask: { id: 'wait', n: 45, text: 'No train waits outside for more than 15 minutes', win: 600 } },
  { name: 'Friday', head: 'Everybody leaves at five', week: 20, wx: { kind: 'clear', amount: 1, temp: 19 }, load: 1.25, len: 350, S: 50, N: 52, late: .25, news: 'Long weekend. The Tagblatt advises taking an earlier train. So does everyone.', ask: { id: 'away', n: 2200, text: 'Get 2,200 people away today', win: 800 } },
  { name: 'Saturday', head: 'The bullet train comes today', week: 21, wx: { kind: 'clear', amount: 1, temp: 22 }, load: 1.35, len: 360, S: 50, N: 50, E: 150, late: .15, news: 'The first high speed train is due this evening, with the Queen aboard. Somebody has found a carpet.', ask: { id: 'royal', n: 3, text: 'Bring the Queen in on time, on the carpet at track 5', win: 0 } },
];
const DW = { local: 66, commuter: 72, heritage: 92, bullet: 100 }, LD = { local: [78, 72], commuter: [130, 120], heritage: [50, 66], bullet: [120, 150] };
// Lay on a rush hour that can be worked without a single conflict, if nobody dawdles.
export function layOn({ day, evening, t0, tracks, parts, regulars, extra, steam, rnd }) {
  const D = DAYS[day], LEN = D.len || RUSH, out = [], win = []; const hit = (r, a, b) => win.some(w => w.a < b && w.b > a && (w.r == r || conflicts[r].includes(w.r)));
  const demand = D.load * (evening ? 1.08 : 1) * (.85 + Math.min(.5, regulars / 5000)) * (evening && day == 4 ? 1.25 : 1) * (extra ? 1.3 : 1); const jobs = [];
  const every = (line, type, p, from, to) => { for (let a = from; a < to; a += p) jobs.push({ line, type, a }); };
  const tut = day == 0 && !evening; every('S', 'local', D.S, 30, LEN - 46);
  if (parts.includes('north') && D.N) every('N', 'commuter', D.N, 52, LEN - 46);
  if (steam) jobs.push({ line: 'S', type: 'heritage', a: evening ? 120 : 150 });
  if (day == 5 && parts.includes('fast')) { if (evening) jobs.unshift({ line: 'E', type: 'bullet', a: LEN - 45, tag: 'royal', fix: 5 }); }
  jobs.sort((p, q) => (q.tag ? 1 : 0) - (p.tag ? 1 : 0) || (q.type == 'heritage') - (p.type == 'heritage') || p.a - q.a); const last = {};
  for (const j of jobs) { const pool = j.fix ? [j.fix] : tracks.filter(n => (j.line == 'S' ? n >= 7 : j.line == 'N' ? n <= 4 : n == 5 || n == 6)); if (!pool.length) continue; let ok = null;
    for (let d = 0; d < 75 && !ok; d += 3) { const A = t0 + j.a + d, rot = pool.map((_, i) => pool[(i + out.length) % pool.length]); const gap = o => (o.type == 'heritage' || j.type == 'heritage' ? 74 : 56); if (out.some(o => o.line == j.line && Math.abs(o.arr - A) < gap(o))) continue; for (const n of rot) { if (hit(`T${n}${j.line}in`, A - 40, A - 10)) continue; for (let e = 0; e < 45 && !ok; e += 5) { const B = A + DW[j.type] + e; if (hit(`T${n}${j.line}out`, B, B + 31) || out.some(o => o.line == j.line && Math.abs(o.dep - B) < gap(o)) || out.some(o => o.track == n && o.arr - 38 < B + 12 && o.dep + 12 > A - 38)) continue; ok = { A, B, n }; } if (ok) break; } }
    if (!ok) continue; const { A, B, n } = ok, L = LD[j.type], v = () => .85 + rnd() * .3; win.push({ r: `T${n}${j.line}in`, a: A - 40, b: A - 10 }, { r: `T${n}${j.line}out`, a: B, b: B + 31 });
    out.push({ line: j.line, type: j.type, track: n, arr: A, dep: B, in: L[0] * demand * v() * (evening ? .7 : 1.1), out: Math.min(j.type == 'local' ? 112 : 210, L[1] * demand * v() * (evening ? 1.2 : .9)), tag: j.tag, emptyOut: j.tag == 'royal', num: j.tag == 'royal' ? 1 : undefined }); }
  out.sort((a, b) => a.arr - b.arr); const n0 = { local: 6211, commuter: 111, heritage: 1927 }, c = {}; for (const o of out) if (!o.num) { c[o.type] = (c[o.type] || 0) + 1; o.num = n0[o.type] + (evening ? 40 : 0) + 2 * c[o.type]; } return out; // every number once a day, and the last two digits tell trains apart
}
