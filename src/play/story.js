// STORY OF A TRAIN: one real train, followed from beginning to end, and you are whoever matters most right now. Scenes come from every group.
import { game, SCENES, GROUPS } from './reg.js';
const PARTS = { arrival: ['A'], quick: ['A', 'D'], turnaround: ['A', 'D'], first: ['C', 'D', 'O'], bad: ['A', 'D', 'O'] };
const KINDS = [
  { id: 'arrival', name: 'An arrival', text: 'A full train comes in, and everybody wants out', n: 6 },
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
export function cast(K, kind, n, type) {
  const R = roles(K), parts = PARTS[kind], seen = K.load('seen') || {}, pool = usable().filter(s => (!s.types || !type || s.types.includes(type)) && parts.includes(s.part) && (!s.kinds || s.kinds.includes(kind)) && modeOf(R, s) != 'off'), out = [], used = {}; const add = s => { if (out.includes(s) || s.alike && out.some(q => q.alike == s.alike) && R[s.id] != 'on') return; /* never two of the same sort in one story */ out.push(s); used[s.group] = (used[s.group] || 0) + 1; };
  pool.filter(s => R[s.id] == 'on').forEach(add); const strict = pool.some(s => modeOf(R, s) == 'on'); for (const g of GROUPS) if (R[g.id] == 'on') { const L = pool.filter(s => s.group == g.id && !out.includes(s) && modeOf(R, s) == 'on'); for (let k = 0; k < 3 && L.length; k++) add(L.splice(K.rng() * L.length | 0, 1)[0]); }
  if (!strict) { let keys = pool.filter(s => s.key && !out.includes(s)).sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0) + K.rng() * .5 - .25); if (kind == 'bad') keys = [...keys.filter(s => s.bad), ...keys.filter(s => !s.bad)]; keys.slice(0, Math.max(2, Math.round(n * .35))).forEach(add); if (kind == 'bad') pool.filter(s => s.bad).slice(0, 2).forEach(add); if (parts.includes('O')) { const L = pool.filter(s => s.part == 'O' && !out.includes(s) && s.group == 'crew'); if (!out.some(s => s.part == 'O') && L.length) add(L[K.rng() * L.length | 0]); } }
  while (out.length < n) { const L = pool.filter(s => !out.includes(s) && !(s.alike && out.some(q => q.alike == s.alike))); if (!L.length) break; const w = L.map(s => s.weight * 1 / (1 + (used[s.group] || 0) * 1.3) / (1 + (seen[s.id] || 0) * 1.5)); let r = K.rng() * w.reduce((a, b) => a + b, 0), i = 0; while ((r -= w[i]) > 0 && i < L.length - 1) i++; add(L[i]); }
  for (const k in seen) seen[k] *= .7; for (const s of out) seen[s.id] = (seen[s.id] || 0) + 1; K.save('seen', seen); return out.sort((a, b) => a.order - b.order);
}
// WHAT ONE JOB LEAVES FOR THE NEXT: a sentence on the next card, and something real in the simulation
const feel = (K, t, d, why) => { const A = K.sim.agents; if (t) for (let i = 0; i < A.n; i++) if (A.alive[i] && A.role[i] == 0 && A.train[i] == t.slot) K.W.feel(i, d, why); };
const LINKS = {
  halves: r => r.score < .6 ? ['The two halves met rather firmly. Something in the galley is still rolling.', () => [-.05, 'a train that rattles']] : null,
  wake: r => r.score < .6 ? ['It is still cold in there. The first ones keep their gloves on.', () => [-.08, 'a cold train']] : r.score > .9 ? ['It is warm in there already. Somebody got up early for that.', () => [.05, 'a warm train before dawn']] : null,
  sig_in: r => r.score < .55 ? ['They stood outside the station long enough to read everything twice.', () => [-.1, 'a red signal outside the station']] : null,
  drive_in: r => r.water < .8 ? ['They come off that train holding their heads, and their coffee, and each other.', () => [-.12, 'thrown about in the last metres']] : r.water > .96 ? ['They step off that train in a good mood and could not say why.', () => [.06, 'a gentle arrival']] : null,
  pass_case: r => r.score < .7 ? ['Somebody with a suitcase came through here. You can tell by the ankles.', () => [-.04, 'a suitcase with a bad wheel']] : null,
  desk_announce: r => r.score >= .55 ? null : r.kind && r.kind != 'move' ? ['Nobody told them why they are waiting. They have theories.', () => [-.08, 'waited without a word']] : ['Half of them ran to the wrong platform and back. They are here now, and warm.', () => [-.08, 'sent to the wrong platform']],
  desk_ask: r => r.wrong > 0 ? ['Somebody on this train has seen the whole station twice.', () => [-.03, 'sent the wrong way']] : null,
  arr_gates: r => r.score < .5 ? ['Some of them are still queueing at the gates. The next ones have to climb round them.', () => [-.05, 'a crush at the gates']] : null,
  arr_left: r => r.back > 1 ? [`${r.back == 3 ? 'Three' : 'Two'} people walk home with something they had already given up.`, () => [.04, 'somebody ran after a stranger with a scarf']] : null,
  arr_crowd: r => r.angry > 2 ? ['A handful of people have not calmed down. They are getting on this train.', () => [-.1, 'nobody would tell them anything']] : r.gone > 8 ? [`${r.gone} people have left by other ways. There are free seats, and it is quieter.`, () => [.06, 'a seat for the coat as well']] : null,
  plat_dispatch: r => /left behind/.test(r.note || '') ? ['There is a face missing on this train. Everybody saw the door shut on it.', () => [-.08, 'saw somebody left behind']] : /late|waiting/.test(r.note || '') && r.score < .7 ? ['It left late, and all of them know a connection they will miss.', () => [-.07, 'left late']] : null,
  drive_out: r => r.water < .85 ? ['People in the aisle are still picking up their things.', () => [-.1, 'a rough start']] : null,
};
// where a scene belongs, whatever else it asks for
const belongs = (s, t) => s.part == 'C' ? true : s.part == 'A' ? t.dir == 'in' || t.atPlatform : s.part == 'D' ? t.atPlatform || s.order >= 95 : t.dir == 'out' && !t.atPlatform && t.pax >= (s.pax || 2);
const LATER = { D: 'A little later, at the platform', O: 'A little later, on the way', A: 'A little later', C: '' };
// the dull part passes in the dark: at most six seconds
function* nap(K, until, cap, text) { const t0 = K.W.now, sp = K.E.speed; K.ui.fade(true, K.esc(text)); let t = 0; try { yield .4; K.E.speed = 48; while (!until() && K.W.now - t0 < cap && t < 14) t += yield; } finally { K.E.speed = sp; K.ui.fade(false); } yield .3; }
const NUM = t => t.turn?.out?.number || t.number || '';
function findTrain(K, kind) {
  const W = K.W, sim = K.sim, q = { arrival: { state: 'coming', full: true }, turnaround: { state: 'coming', turnaround: true, full: true }, quick: { state: 'coming', type: 'local' }, first: { state: 'depot' }, bad: { state: 'coming', full: true, late: true } }[kind]; const f = sim.follow?.(q); if (f) return f.train || f;
  const L = sim.trains.filter(t => t.dir == 'in' && !t.atPlatform && t.turn && (kind != 'quick' || t.type == 'local')); return L.sort((a, b) => b.pax - a.pax)[0] || null; void W;
}
game({ id: 'story', group: 'story', name: 'Story of a Train', line: 'One real train, and you are whoever matters most right now', mins: 5, first: 'turnaround', go: 'Follow a train', extra, act,
  pitch: 'We pick a real train and stay with it. Now you are its driver, now the person holding the door, now someone running for it with an ice cream. What you do in one job is what the next one has to live with.',
  options: () => KINDS.map(k => ({ ...k })),
  *script(H, c, K) {
    const kind = KINDS.find(k => k.id == c.option) || KINDS[1]; if (kind.id == 'first' && !K.sim.follow({ state: 'depot' })) yield* K.fade(() => { const T = K.sim.time, D = K.sim.depot; let w = T.week, d = T.day, n = D?.next?.(); if (!n || n.minute > 1440 || n.minute < T.minute) { d = d >= 4 ? 0 : d + 1; if (!d) w = (w + 1) % 52; K.E.jumpTo(w, d, 150); n = D?.next?.(); } K.E.jumpTo(w, d, Math.max(125, (n?.minute ?? 300) - 80)); }, 'Before four in the morning. Nobody should be awake.');
    let t = findTrain(K, kind.id); if (!t) { const m = K.sim.time.minute; yield* K.fade(() => K.E.jumpTo(K.sim.time.week, K.sim.time.day, m > 1200 || m < 340 ? 1035 : m), 'Looking for a good train'); const t0 = K.t; while (!t && K.t - t0 < 25) { yield .5; K.speed(12); t = findTrain(K, kind.id); } K.speed(1); } if (!t) return { title: 'No train', text: 'The board is empty at this hour. Try again in the morning.', score: 0, quiet: false };
    const turn = t.turn, ctx = { train: t, turn, story: true, kind: kind.id, trail: {}, chain: [], bad: kind.id == 'bad' }, sc = K.sim.stage?.(t, { why: kind.id == 'bad' ? 'defect' : 'crew', story: true }) || null, plan = cast(K, kind.id, kind.n, t.type), left = []; let last = null, early = 0;
    if (plan.some(s => s.part == 'O')) K.sim.onward.keep(t, { why: 'story', legs: 1 }); H.plan = plan.map(s => s.id); const drop = s => { left.push(s); const q = ctx.train; (H.why ||= {})[s.id] = `${K.hm(K.sim.time.minute)} ${q.state} ${q.dir} ${q.atPlatform ? 'platform' : 'line'} auth ${q.auth} pax ${Math.round(q.pax)}${q.away ? ' away' : ''}${sim_(q) ? '' : ' no longer there'} belongs ${belongs(s, q)} ready ${!s.ready || !!s.ready(ctx, K)} gone ${!!s.gone?.(ctx, K)}`; }, sim_ = q => K.sim.trains.includes(q); const live = () => { const n = turn?.train || t; return n && K.sim.trains.includes(n) ? n : null; };
    try {
      K.cam(() => { const q = live(); if (!q) return null; const h = q.cars[q.cars.length >> 1]; return { at: [h.x, 2, h.z], yaw: 200 + K.t * 3, pitch: 38, dist: 74, k: 2 }; }); yield* H.card(`${kind.name}`, `${NUM(t)} ${turn?.out?.dest ? 'to ' + turn.out.dest : ''}`.trim(), `${Math.round(t.pax || 0)} people on board. They all think it is their train.`, 3.4);
      for (const s of plan) {
        const q = live(); if (!q) { drop(s); continue; } ctx.train = q; if (plan.some(z => z.part == 'O') && !q.kept && q.dir == 'out' && !q.r.yard) K.sim.onward.keep(q, { why: 'story', legs: 1 }); if (kind.id == 'first' && !early && q.atPlatform && q.dir == 'out' && q.run) { early = 1; for (let k = 0; k < 16; k++) K.W.pax.spawnOne(q.run, [0, k % 4 == 3 ? 'student' : 'commute', 1], 20 + K.rng() * 45); } /* the first train has its regulars */ sc?.scene?.(s); const gone = () => { const g = live(); if (!g) return true; ctx.train = g; return s.gone?.(ctx, K); }; const ok = () => belongs(s, ctx.train) && (!s.ready || s.ready(ctx, K));
        if (gone()) { drop(s); continue; } if (!ok()) { const h = () => ctx.train.cars[0]; K.cam(() => h() && ({ at: [h().x, 2, h().z], yaw: 160 + K.t * 4, pitch: 36, dist: 48, k: 2 })); yield* H.idle(() => ok() || gone(), last ? `${last.role}: done. ${s.role} next.` : '', Math.min(s.cap, 70)); if (!ok() && !gone() && (!belongs(s, ctx.train) || s.cap > 70)) yield* nap(K, () => ok() || gone(), 460, LATER[s.part]); if (gone() || !ok()) { drop(s); continue; } }
        yield* H.card(s.role, s.name, ctx.echo || s.line, ctx.echo ? 3.6 : 2.3); const r = yield* H.play(s, ctx); ctx.trail[s.id] = r; last = s; ctx.echo = null; const k = !r.broken && !r.missing && LINKS[s.id]?.(r); if (k) { ctx.echo = k[0]; ctx.chain.push(k[0]); feel(K, live(), ...k[1]()); }
      }
      const R = H.results.filter(r => !r.missing), sum = R.reduce((a, r) => a + r.score, 0) / Math.max(1, R.length), best = [...R].sort((a, b) => b.score - a.score)[0], worst = [...R].sort((a, b) => a.score - b.score)[0]; H.left = left.map(s => s.id);
      const text = ctx.chain.length ? ctx.chain.slice(-2).join(' ') : !R.length ? 'It went without you. Trains do that.' : best === worst || worst.score > .7 ? `${NUM(t)} never knew how well it was looked after.` : `The ${best.role.toLowerCase()} saved the day. We will not mention the ${worst.role.toLowerCase()}.`;
      return { title: ['Nobody will write about this one', 'It arrived. It left', 'A proper railway', 'Like clockwork'][sum >= .84 ? 3 : sum >= .6 ? 2 : sum >= .32 ? 1 : 0], text, score: sum, rows: R.map(r => [r.role, `${r.note || ''} ${'★'.repeat(r.score >= .84 && !/left behind/.test(r.note || '') ? 3 : r.score >= .6 ? 2 : r.score >= .32 ? 1 : 0) || '–'}`.trim()]) };
    } finally { sc?.release?.(); const q = turn?.train || t; if (q) K.sim.onward.release(q); }
  } });
