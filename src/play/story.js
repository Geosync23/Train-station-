// STORY OF A TRAIN: one real train, followed from beginning to end, and you are whoever matters most right now. Scenes come from every group.
import { game, SCENES, GROUPS } from './reg.js';
const PARTS = { arrival: ['A'], quick: ['A', 'D'], turnaround: ['A', 'D'], first: ['C', 'D', 'O'], bad: ['A', 'D', 'O'] };
const KINDS = [
  { id: 'arrival', name: 'An arrival', text: 'A full train comes in. Five or six short jobs', n: 6 },
  { id: 'turnaround', name: 'Turnaround', text: 'In, emptied, cleaned, filled and out again', n: 10 },
  { id: 'quick', name: 'Quick stop', text: 'A local, a crowd and hardly any time', n: 7 },
  { id: 'first', name: 'First train of the day', text: 'From a cold depot to a full carriage', n: 10 },
  { id: 'bad', name: 'A bad day', text: 'Something breaks. The timetable does not care', n: 11 },
];
const MODE = { auto: 'Surprise me', on: 'Always', off: 'Never' }, NEXT = { auto: 'on', on: 'off', off: 'auto' };
const roles = K => K.load('roles') || {}, modeOf = (R, s) => R[s.id] || R[s.group] || 'auto', usable = () => Object.values(SCENES).filter(s => !s.solo && s.part && s.group != '_test');
let openG = null;
function extra(K) { const R = roles(K), S = usable(); return `<h2 style="font-size:20px;margin:8px 0 0">Which jobs may turn up</h2>` + GROUPS.filter(g => S.some(s => s.group == g.id)).map(g => `<div class="set"><button data-q="open:${g.id}" style="text-align:left;flex:1;min-height:48px;font-weight:800">${K.esc(g.name)} <small>${S.filter(s => s.group == g.id).length} scenes</small></button><button class="palt" data-q="mode:${g.id}">${MODE[R[g.id] || 'auto']}</button></div>` + (openG == g.id ? S.filter(s => s.group == g.id).map(s => `<div class="set" style="padding-left:16px"><span>${K.esc(s.name)}<small>${K.esc(s.role)}</small></span><button class="palt" data-q="mode:${s.id}">${R[s.id] ? MODE[R[s.id]] : 'As group'}</button></div>`).join('') : '')).join(''); }
function act(q, K) { const [a, id] = q.split(':'); if (a == 'open') { openG = openG == id ? null : id; return; } const R = roles(K), isScene = !!SCENES[id]; if (isScene) { const n = R[id] ? NEXT[R[id]] : 'on'; n == 'auto' ? delete R[id] : R[id] = n; } else R[id] = NEXT[R[id] || 'auto']; K.save('roles', R); }
// draw the cast: every locked scene, the key scenes, then others by weight, favouring groups not yet used and scenes not seen lately
export function cast(K, kind, n) {
  const R = roles(K), parts = PARTS[kind], seen = K.load('seen') || {}, pool = usable().filter(s => parts.includes(s.part) && modeOf(R, s) != 'off'), out = [], used = {}; const add = s => { if (out.includes(s) || s.alike && out.some(q => q.alike == s.alike) && R[s.id] != 'on') return; /* never two of the same sort in one story */ out.push(s); used[s.group] = (used[s.group] || 0) + 1; };
  pool.filter(s => R[s.id] == 'on').forEach(add); const strict = pool.some(s => modeOf(R, s) == 'on'); for (const g of GROUPS) if (R[g.id] == 'on') { const L = pool.filter(s => s.group == g.id && !out.includes(s) && modeOf(R, s) == 'on'); for (let k = 0; k < 3 && L.length; k++) add(L.splice(K.rng() * L.length | 0, 1)[0]); }
  if (!strict) pool.filter(s => s.key).forEach(add);
  while (out.length < n) { const L = pool.filter(s => !out.includes(s) && !(s.alike && out.some(q => q.alike == s.alike))); if (!L.length) break; const w = L.map(s => s.weight * (s.key ? 2 : 1) / (1 + (used[s.group] || 0) * 1.3) / (1 + (seen[s.id] || 0) * .6)); let r = K.rng() * w.reduce((a, b) => a + b, 0), i = 0; while ((r -= w[i]) > 0 && i < L.length - 1) i++; add(L[i]); }
  for (const k in seen) seen[k] *= .7; for (const s of out) seen[s.id] = (seen[s.id] || 0) + 1; K.save('seen', seen); return out.sort((a, b) => a.order - b.order);
}
// where a scene belongs, whatever else it asks for
const belongs = (s, t) => s.part == 'C' ? true : s.part == 'A' ? t.dir == 'in' || t.atPlatform : s.part == 'D' ? t.atPlatform || s.order >= 95 : t.dir == 'out' && !t.atPlatform && t.pax > 5;
const LATER = { D: 'A little later, at the platform', O: 'A little later, on the way', A: 'A little later', C: '' };
// the dull part passes in the dark: at most six seconds
function* nap(K, until, cap, text) { const t0 = K.W.now, sp = K.E.speed; K.ui.fade(true, K.esc(text)); let t = 0; try { yield .4; K.E.speed = 48; while (!until() && K.W.now - t0 < cap && t < 14) t += yield; } finally { K.E.speed = sp; K.ui.fade(false); } yield .3; }
const NUM = t => t.turn?.out?.number || t.number || '';
function findTrain(K, kind) {
  const W = K.W, sim = K.sim, q = { arrival: { state: 'coming', full: true }, turnaround: { state: 'coming', turnaround: true, full: true }, quick: { state: 'coming', type: 'local' }, first: { state: 'depot' }, bad: { state: 'coming', full: true, late: true } }[kind]; const f = sim.follow?.(q); if (f) return f.train || f;
  const L = sim.trains.filter(t => t.dir == 'in' && !t.atPlatform && t.turn && (kind != 'quick' || t.type == 'local')); return L.sort((a, b) => b.pax - a.pax)[0] || null; void W;
}
game({ id: 'story', group: 'story', name: 'Story of a Train', line: 'One real train, and you are whoever matters most right now', mins: 10, first: 'turnaround', go: 'Follow a train', extra, act,
  pitch: 'We pick a real train and stay with it. Now you are its driver, now the person holding the door, now someone running for it with an ice cream. What you do in one job is what the next one has to live with.',
  options: () => KINDS.map(k => ({ ...k })),
  *script(H, c, K) {
    const kind = KINDS.find(k => k.id == c.option) || KINDS[1]; if (kind.id == 'first' && !K.sim.follow({ state: 'depot' })) yield* K.fade(() => { const T = K.sim.time, D = K.sim.depot; let w = T.week, d = T.day, n = D?.next?.(); if (!n || n.minute > 1440 || n.minute < T.minute) { d = d >= 4 ? 0 : d + 1; if (!d) w = (w + 1) % 52; K.E.jumpTo(w, d, 150); n = D?.next?.(); } K.E.jumpTo(w, d, Math.max(125, (n?.minute ?? 300) - 80)); }, 'Before four in the morning. Nobody should be awake.');
    let t = findTrain(K, kind.id); if (!t) { const m = K.sim.time.minute; yield* K.fade(() => K.E.jumpTo(K.sim.time.week, K.sim.time.day, m > 1200 || m < 340 ? 1035 : m), 'Looking for a good train'); const t0 = K.t; while (!t && K.t - t0 < 25) { yield .5; K.speed(12); t = findTrain(K, kind.id); } K.speed(1); } if (!t) return { title: 'No train', text: 'The board is empty at this hour. Try again in the morning.', score: 0, quiet: false };
    const turn = t.turn, ctx = { train: t, turn, story: true, kind: kind.id, trail: {}, bad: kind.id == 'bad' }, sc = K.sim.stage?.(t, { why: kind.id == 'bad' ? 'defect' : 'crew', story: true }) || null, plan = cast(K, kind.id, kind.n), left = []; let last = null;
    if (plan.some(s => s.part == 'O')) K.sim.onward.keep(t, { why: 'story', legs: 1 }); H.plan = plan.map(s => s.id); const live = () => { const n = turn?.train || t; return n && K.sim.trains.includes(n) ? n : null; };
    try {
      K.cam(() => { const q = live(); if (!q) return null; const h = q.cars[q.cars.length >> 1]; return { at: [h.x, 2, h.z], yaw: 200 + K.t * 3, pitch: 38, dist: 74, k: 2 }; }); yield* H.card(`${kind.name}`, `${NUM(t)} ${turn?.out?.dest ? 'to ' + turn.out.dest : ''}`.trim(), `${Math.round(t.pax || 0)} people on board. They all think it is their train.`, 3.4);
      for (const s of plan) {
        const q = live(); if (!q) { left.push(s); continue; } ctx.train = q; sc?.scene?.(s); const gone = () => { const g = live(); if (!g) return true; ctx.train = g; return s.gone?.(ctx, K); }; const ok = () => belongs(s, ctx.train) && (!s.ready || s.ready(ctx, K));
        if (gone()) { left.push(s); continue; } if (!ok()) { const h = () => ctx.train.cars[0]; K.cam(() => h() && ({ at: [h().x, 2, h().z], yaw: 160 + K.t * 4, pitch: 36, dist: 48, k: 2 })); yield* H.idle(() => ok() || gone(), last ? `${last.role}: done. ${s.role} next.` : '', Math.min(s.cap, 70)); if (!ok() && !gone() && (!belongs(s, ctx.train) || s.cap > 70)) yield* nap(K, () => ok() || gone(), 460, LATER[s.part]); if (gone() || !ok()) { left.push(s); continue; } }
        yield* H.card(s.role, s.name, s.line); const r = yield* H.play(s, ctx); ctx.trail[s.id] = r; last = s;
      }
      const R = H.results.filter(r => !r.missing), sum = R.reduce((a, r) => a + r.score, 0) / Math.max(1, R.length), best = [...R].sort((a, b) => b.score - a.score)[0], worst = [...R].sort((a, b) => a.score - b.score)[0]; H.left = left.map(s => s.id);
      const text = !R.length ? 'It went without you. Trains do that.' : best === worst || worst.score > .7 ? `${NUM(t)} never knew how well it was looked after.` : `The ${best.role.toLowerCase()} saved the day. We will not mention the ${worst.role.toLowerCase()}.`;
      return { title: ['Nobody will write about this one', 'It arrived. It left', 'A proper railway', 'Like clockwork'][sum >= .84 ? 3 : sum >= .6 ? 2 : sum >= .32 ? 1 : 0], text, score: sum, rows: R.map(r => [r.role, r.note || Math.round(r.score * 100) + '%']) };
    } finally { sc?.release?.(); const q = turn?.train || t; if (q) K.sim.onward.release(q); }
  } });
