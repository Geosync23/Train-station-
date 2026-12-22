import { Works, Dispatch } from '../src/works.js';
import { createSim } from '../src/sim/index.js';
const q = new URLSearchParams(location.search), sim = window.sim = createSim({ seed: 1 }); sim.jump(+(q.get('w') ?? 9), +(q.get('d') ?? 1), +(q.get('m') ?? 480)); window.log = []; const h = k => (...a) => log.push([k, ...a]);
const hooks = { focusTrain: h('train'), focusAgent: h('agent'), focusFacility: h('facility'), jump: (...a) => { h('jump')(...a); sim.jump(...a); }, close: h('close') };
const a = document.createElement('div'), b = document.createElement('div'); document.body.append(a, b); window.works = new Works(a, sim, hooks); window.dispatch = new Dispatch(b, sim, hooks);
window.run = (sec, dt = .1) => { for (let t = 0; t < sec; t += dt) sim.step(dt); };
window.frame = (n, sim_dt = .1) => { let t = performance.now(), mx = 0, sum = 0; for (let i = 0; i < n; i++) { if (sim_dt) sim.step(sim_dt); t += 101; const s = performance.now(); works.update(t); dispatch.update(t); const e = performance.now() - s; mx = Math.max(mx, e); sum += e; } return { mean: +(sum / n).toFixed(2), max: +mx.toFixed(1) }; };
window.ready = 1;
