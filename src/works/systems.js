// Everything the simulation works out, drawn as a transit map: one line per subject, one stop per system, each with a live reading.
import { facilities as DEF, bins as BINS } from '../layout.js';
import { C, el, head, style, num, arr, int, dec, eur, pct, setText, attempt, clamp, cap, hhmm } from './ui.js';
import { today, sum, T, movements, nowMin, graph, yearOf } from './data.js';
style('systems', `.wk-sys{padding:6px 18px 50px}.wk-ln{--c:${C.coral};break-inside:avoid;padding-bottom:26px}.wk-ln h3{margin:0;display:inline-block;background:var(--c);color:var(--t);font-size:21px;font-weight:800;padding:8px 16px 4px;border-radius:5px}.wk-ln ol{list-style:none;margin:0;padding:12px 0 0 16px}.wk-ln li{position:relative;padding:3px 0 15px 32px;min-height:58px}.wk-ln li:before{content:"";position:absolute;left:0;top:-12px;bottom:0;width:8px;background:var(--c)}.wk-ln li:last-child:before{bottom:auto;height:30px}.wk-ln li:after{content:"";box-sizing:border-box;position:absolute;left:-11px;top:4px;width:30px;height:30px;border-radius:50%;background:${C.ink};border:5px solid ${C.paper}}.wk-ln li:last-child:after{border-radius:3px;height:18px;top:9px;width:30px;background:${C.paper}}
.wk-ln li div{display:flex;gap:10px;align-items:baseline;justify-content:space-between}.wk-ln b{font-size:18px;font-weight:800;line-height:1.2}.wk-ln output{font-size:18px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}.wk-ln p{margin:2px 0 0;font-size:15px;line-height:1.35;color:${C.dim};font-weight:400;text-wrap:pretty}@container (min-width:760px){.wk-sys{columns:2;column-gap:52px;padding:10px 32px 60px}}@container (min-width:1150px){.wk-sys{columns:3}}`);
const many = (n, w, r) => `${n} ${w}${n == 1 ? '' : 's'} ${r}`;
const alive = (s, f) => { const A = s.agents; let n = 0; if (A) for (let i = 0; i < A.n; i++) if (A.alive[i] && f(A, i)) n++; return n; };
const fac = (s, f) => Object.values(s.facilities || {}).filter(f), st = (s, ...k) => { const v = k.map(q => s.STATE?.[q]); return alive(s, (A, i) => v.includes(A.state[i])); };
export const SYSTEMS = [
  ['Railway', C.E, C.paper, [
    ['Timetable', 'Rebuilt for every date. Finds each train a platform and a free path so no two routes cross.', s => `${movements(s).length} trains today`],
    ['Driving', 'Every train speeds up, brakes and obeys its limits on real track lengths.', s => `${int(Math.max(0, ...arr(s.trains).map(t => num(t.speed))) * 3.6)} km/h top now`],
    ['Block signals', 'The lines are cut into sections that hold one train at a time.', s => { const b = arr(s.interlocking?.blocks); return `${b.filter(q => q.trainId != null).length} of ${b.length} occupied`; }],
    ['Station throat', 'Routes that would foul each other cannot be set together, so trains sometimes wait.', s => many(arr(s.interlocking?.routes).length, 'route', 'set')],
    ['Delays and causes', 'Snow, deer, late crews and crowded doors make trains late, and lateness spreads.', s => `${arr(s.trains).filter(t => t.delay > 2).length} late now`],
    ['Platform changes', 'A blocked train is moved to a free track, and its passengers walk over.', s => `${arr(s.events).filter(e => e.kind == 'platform').length} lately`],
    ['Doors and dwell', 'Doors open, people get off first, then others board. Crowded doors take longer.', s => `${arr(s.trains).filter(t => t.doorOpen > 0).length} with doors open`],
    ['Traction energy', 'Worked out from weight, speed and acceleration, with braking power fed back.', s => `${int(arr(s.trains).reduce((a, t) => a + num(t.energyKWh), 0))} kWh on the map`]]],
  ['People', C.N, C.ink, [
    ['Individuals', 'Each has a name, an age, a purpose, a purse and a ticket. Tap one anywhere to meet them.', s => `${int(alive(s, () => 1))} alive`],
    ['Bodily needs', 'Energy, hunger, the need for a toilet, comfort and boredom rise and fall by the minute.', s => `${st(s, 'wc', 'inside')} in toilets or lounge`],
    ['Plans', 'Everyone keeps a list of errands before the train and drops some when time runs short.', s => `${st(s, 'walk')} on the move`],
    ['Walking', 'People steer round each other and round every bench, planter and counter.', s => `${int(alive(s, (A, i) => A.pose[i] == 1))} walking`],
    ['Mood', 'Queues, delays and good coffee change how people feel, and they remember why.', s => { let a = 0, n = 0; const A = s.agents; if (A) for (let i = 0; i < A.n; i++) if (A.alive[i]) { a += A.mood[i]; n++; } return n ? `${pct(a / n)} content` : ''; }],
    ['Groups and families', 'Parties walk together, sit together and hold a train for the last child.', s => `${alive(s, (A, i) => A.acc[i] & 1024)} children`],
    ['Seats and berths', 'Every seat on every train can be booked, from commuter bays to sleeper rooms.', s => `${int(st(s, 'seated', 'asleep'))} seated aboard`],
    ['Life on board', 'Passengers walk to the café car, queue for the toilet, read and fall asleep.', s => `${st(s, 'cafe')} in café cars`],
    ['Air and tidiness on board', 'Each car warms up with people, cools through open doors and collects litter.', s => { const c = arr(s.trains).flatMap(t => arr(t.cars)); return c.length ? `up to ${dec(Math.max(...c.map(q => num(q.temp))))}°` : ''; }]]],
  ['Station', C.S, C.paper, [
    ['Queues', 'Lines form at every counter, move up one by one, and people give up on long ones.', s => `${st(s, 'queue')} queueing`],
    ['Tickets and fares', 'Prices follow distance, class and how early people booked. A few travel without.', s => `${int(today(s).ticketsSold)} sold today`],
    ['Ticket gates', 'Thirty lanes, some in and some out. A few tickets are refused.', s => `${st(s, 'gate')} at the gates`],
    ['Shelves and deliveries', 'Goods sell out and are restocked, and the stock has to be paid for.', s => `${int(fac(s, f => f.stock).reduce((a, f) => a + Object.values(f.stock).reduce((b, g) => b + num(g.sold), 0), 0))} items sold`],
    ['Breakdowns', 'Machines fail now and then and wait for the fitter.', s => `${fac(s, f => f.broken).length} broken now`],
    ['Litter', 'Bins fill with every coffee, and cleaners come when they are nearly full.', s => { const o = BINS.map(b => num(s.objectInfo?.(b.id)?.fill)); return `${pct(o.reduce((a, b) => a + b, 0) / o.length)} full`; }],
    ['Benches and tables', 'Each seat holds one person. Older travellers look for one first.', s => `${st(s, 'sit')} sitting`]]],
  ['Staff and money', C.coral, '#fff', [
    ['Rota', 'Shifts start and end, and a counter without staff stays shut.', s => `${sum(Object.fromEntries(Object.entries(s.staff || {}).map(([k, v]) => [k, v?.onDuty])))} on duty`],
    ['Train crews', 'Drivers and conductors join their train, and a late crew holds it.', s => `${alive(s, (A, i) => A.role[i] == 2)} aboard now`],
    ['Ticket checks', 'Conductors work through the cars. Riding without a ticket costs €60.', s => `${int(today(s).checked)} checked`],
    ['Income', 'Every ticket, sandwich, locker and lounge visit is a separate sale.', s => eur(sum(today(s).revenue))],
    ['Costs', 'Wages by the minute, power by the kilowatt-hour, track fees by the train.', s => eur(sum(today(s).costs))]]],
  ['Time and weather', C.teal, C.paper, [
    ['Calendar', 'Fifty-two weeks with public holidays, school breaks, festivals and match days.', s => `week ${num(T(s).week) + 1}, ${T(s).season || ''}`],
    ['Demand', 'Who travels depends on the hour, the day, the line and the direction.', s => `${pct(T(s).demandFactor)} of normal`],
    ['Weather', 'Four-hour spells of sun, cloud, rain, snow and fog that slow trains down.', s => `${cap(T(s).weather?.kind || '')}${T(s).weather?.temp != null ? `, ${Math.round(T(s).weather.temp)}°` : ''}`],
    ['Small stories', 'Missed trains, reunions, lost things and other moments worth watching.', s => `${arr(s.events).length} remembered`]]],
];
export function systems({ sim, hooks, pane }) {
  const n = SYSTEMS.reduce((a, g) => a + g[3].length, 0), H = head(`${n} systems, all running at once`, 'Each stop on this map is a set of rules that runs by itself. The figure beside it is what those rules are doing at this moment.'), box = el('div', 'wk-sys'), live = []; pane.append(H.el, box);
  for (const [name, c, t, items] of SYSTEMS) { const s = el('section', 'wk-ln'), ol = el('ol'); s.style.setProperty('--c', c); s.style.setProperty('--t', t); s.append(el('h3', '', name), ol); for (const [k, d, f] of items) { const li = el('li'), r = el('div'), o = el('output'); r.append(el('b', '', k), o); li.append(r, el('p', '', d)); ol.append(li); live.push([o, f]); } box.append(s); }
  let i = 0; return { draw() { const m = i ? 2 : live.length; for (let k = 0; k < m; k++) { const [o, f] = live[i++ % live.length]; setText(o, attempt(() => f(sim), '')); } if (i > 1e6) i = 1; }, hide() {} };
}
