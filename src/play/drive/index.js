// THE DRIVER: six shifts and an open cab, and two scenes for Story of a Train. Design: docs/games/driver.md
import { scene, game } from '../reg.js'; import { run } from './run.js';
const L = [
  { id: 'local', name: 'The local', text: 'One lever, one glass of water, two stops', type: 'local', stops: 2, day: 1, min: 610, o: { ghost: true, slack: 1.35, goal: 'Auental and back again' }, end: 'Nobody looked up from the newspaper. That is applause.' },
  { id: 'late', name: 'Full and late', text: 'Win back the time without spilling it', type: 'commuter', stops: 2, day: 0, min: 1040, o: { slack: 1.06, water: .92 }, end: 'Seven hundred people got home and never thought of you once.' },
  { id: 'leaves', name: 'Leaves', text: 'Rain, wet rails, small movements', type: 'local', stops: 2, day: 3, min: 960, week: 43, o: { wet: true, slack: 1.32 }, wx: { kind: 'rain', amount: .8 }, end: 'Leaves on the line. People laugh, until they drive.' },
  { id: 'bullet', name: 'Three hundred', text: 'A bullet train and a ration of electricity', type: 'bullet', stops: 1, day: 4, min: 830, o: { ration: 62, slack: 1.2 }, end: 'Most of it was rolling. The best part always is.' },
  { id: 'night', name: 'Do not wake them', text: 'A fuller glass, and no horn', type: 'night', stops: 1, day: 5, min: 1312, o: { quiet: true, water: .99, slack: 1.32 }, end: 'Two hundred people asleep. You were the lullaby.' },
  { id: 'steam', name: 'Coal', text: 'Steam answers ten seconds after you ask', type: 'heritage', stops: 1, day: 6, min: 670, o: { coal: true, slack: 1.35 }, end: 'Black hands, wet glass, happy children.' },
];
const pause = (K, f) => { let n = 0; return () => f() || ++n > 1200; }; void pause;
function* findOut(K, type) { const q = { state: 'boarding', ...(type ? { type } : {}), dep: [2, 45] }; const ok = t => t && t.dir && t.cars; let t = K.sim.follow({ ...q, dep: [3, 16] }) || K.sim.follow(q); if (ok(t)) return t; K.speed(14); for (let s = 0; s < 14; s += yield) { t = K.sim.follow(q); if (ok(t)) break; t = null; } K.speed(1); return t; }
const minutes = s => s < 5 ? 'On time' : `${Math.round(s)} s late`;
game({ id: 'driver', group: 'drive', name: 'Nobody noticed', line: 'Four hundred tonnes, one lever and a glass of water', order: 1, go: 'Take the seat', mins: 5,
  pitch: 'Somebody left a glass of water on your desk. Pull, roll and brake a real train so gently that it is still full when you hand over. There is a timetable, too.',
  options: K => { const S = K.load('stars') || {}; return [...L.map((l, i) => ({ id: l.id, name: l.name, text: l.text, stars: S['driver.' + l.id], locked: i > 0 && !(S['driver.' + L[i - 1].id] > 0) })), { id: 'open', name: 'Open cab', text: 'Whatever leaves next', free: true }]; },
  *script(H, c, K) {
    const l = L.find(q => q.id == c.option), E = K.E, T = K.sim.time; let t, clock = false;
    try {
      if (l) { const w = l.week ?? T.week; if (T.week != w || T.day != l.day || Math.abs(T.minute - l.min) > 25 || !K.sim.follow({ state: 'boarding', type: l.type, dep: [2, 60] })) yield* K.fade(() => E.jumpTo(w, l.day, l.min), l.name); } t = yield* findOut(K, l?.type); if (!t && l) { yield* K.fade(() => E.jumpTo(l.week ?? T.week, l.day, l.min + 40), 'Waiting for a train'); t = yield* findOut(K, l.type); } if (!t) return { title: 'No train', text: 'Nothing is leaving just now. Try again in a minute.', score: 0 };
      if (l?.wx) { clock = true; K.on({ update() { E.clock = { minute: T.minute, week: T.week, weather: l.wx }; } }); K.W.slip = .9; }
      K.sim.onward.keep(t, { why: 'driver', legs: 1 }); const def = { id: 'drive_run', group: 'drive', name: 'Run', role: 'Driver', *play(cc, K2) { return yield* run(cc, K2, { stops: l?.stops || 2, ...(l?.o || {}), ...(cc.o || {}) }); } }; yield* H.card('Driver', `${t.number} to ${t.dest}`, `${t.pax} people behind you. Somebody left a glass of water.`, 3); const r = yield* H.play(def, { train: t });
      const i = L.indexOf(l), nx = L[i + 1], mk = r.marks?.length ? r.marks.reduce((a, b) => a + b, 0) / r.marks.length : null; if (r.none || r.broken) return { title: 'Not today', text: r.note, score: 0 }; return { score: r.score, title: r.water > .985 && !r.guard ? 'Not a drop' : r.score > .6 ? 'Nobody noticed' : r.score > .32 ? 'Somebody noticed' : 'Everybody noticed', text: r.score > .55 ? l?.end || 'The next driver finds the seat warm and the glass full.' : r.note + '.', rows: [['Left in the glass', Math.round(r.water * 100) + '%'], ['Timetable', minutes(r.late)], ...(mk != null ? [['From the mark', mk.toFixed(1) + ' m']] : []), ...(l?.o.ration ? [['Ration used', Math.round(r.used / l.o.ration * 100) + '%']] : []), ...(r.guard ? [['The train braked for you', r.guard + '×']] : []), ...(r.kids ? [['Waves returned', r.kids]] : [])], next: nx && r.score >= .32 ? { id: 'driver', option: nx.id, label: nx.name } : null };
    } finally { if (clock) { E.clock = null; K.W.slip = 0; } if (t) K.sim.onward.release(t); }
  } });
scene({ id: 'drive_in', group: 'drive', role: 'Driver', name: 'Into the buffers', line: 'Softly. They are already standing in the aisle', part: 'A', order: 24, key: true, cap: 90,
  ready: c => c.train.dir == 'in' && !c.train.atPlatform && c.train.r.end - c.train.s < 620 && c.train.stopK >= c.train.r.stops.length, gone: c => c.train.dir != 'in' || c.train.atPlatform || c.train.r.end - c.train.s < 90,
  *play(c, K) { return yield* run(c, K, { ghost: true, bare: true, slack: 1.4, goal: 'Platform ahead', line: 'Stop at the buffers, spill nothing', until: ({ job, t }) => job.stops.length > 0 || t.atPlatform }); } });
scene({ id: 'drive_out', group: 'drive', role: 'Driver', name: 'Pull away', line: 'Half of them are still looking for a seat', part: 'D', order: 95, key: true, cap: 60,
  ready: c => c.train.state == 'departing' || c.train.state == 'boarding' && c.turn && c.train.doorOpen < .05 && !c.train.doorsWanted, gone: c => c.train.dir == 'out' && !c.train.atPlatform && c.train.state != 'departing',
  *play(c, K) { let T = 0; return yield* run(c, K, { bare: true, goal: 'Right away', line: 'Up, gently', until: ({ t }) => { if (t.speed > .3) T += 1 / 60; return t.s > (t.r.secs[0].s1 || 0) + t.length + 240 || T > 45; } }); } });
