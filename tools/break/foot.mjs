// A train ends out of sight at the very moment somebody is in its door. node tools/break/foot.mjs
import { createSim } from '../../src/sim/index.js'; import { ACT } from '../../src/sim/acts.js';
let failed = 0; for (const [name, act] of [['stepping in', ACT.DOOR_IN], ['stepping out', ACT.DOOR_OUT]]) for (const seed of [1, 2, 3]) {
  const sim = createSim({ seed, start: [21, 1, 470 + seed * 40] }), W = sim.world, H = W.M.H, A = sim.agents, P = W.M.P; let hit = -1, t = null, err = '';
  try { for (let n = 0; n < 12000 && hit < 0; n++) { sim.step(.1); if (n % 50 == 0) for (const q of sim.trains) if (q.dir == 'out' && !q.kept && !q.r.yard && !q.gone) sim.onward.keep(q, { legs: 2 }); for (let i = 0; i < A.n && hit < 0; i++) if (A.alive[i] && H.act[i] == act && H.mv[i]) { const q = P[i].doorTrain || W.trainSlots[A.train[i]] || sim.trains.find(q => q.away && q.state == 'stop' && q.doors.some(d => d.out > 0 || q.inDoor > 0)); if (q && q.away && q.dir == 'out' && q.kept) { hit = i; t = q; } } }
    if (hit >= 0) { sim.onward.release(t); for (let n = 0; n < 1200; n++) sim.step(.1); } } catch (e) { err = e.message + ' < ' + e.stack.split('\n').slice(1, 4).map(s => s.trim().split(' ')[1]).join(' < '); failed = 1; }
  console.log(`${name}, seed ${seed}: ${hit < 0 ? 'never happened' : err ? 'CRASH ' + err : `${t.number} gone ${t.gone}, all well`}`); } process.exitCode = failed;
