// The town in front of the station. Looks only: positions come from plan.js, life from src/sim/town*.js.
import * as THREE from 'three'; import { Builder, Signs, U } from '../kit.js'; import { townMat, townGlass, leafMat, waterMat, Pools, T } from './mats.js'; import { TreeField } from './plants.js'; import * as Q from './quarter.js'; import * as D from './districts.js'; import * as P from './plan.js'; import { Ritual } from './clock.js'; import { Jets, Carousel, Smoke, Swings, Lights } from './fun.js'; import { chimneys } from './facade.js'; import { LAMPS as HL } from './harbour.js';
const sm = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
export class Town {
  constructor(world, height, railNear) {
    const g = this.group = new THREE.Group(); world.group.add(g); this.mat = townMat(); this.glass = townGlass(); this.leaf = leafMat(); this.pools = new Pools(); this.trees = new TreeField(this.leaf); this.signs = new Signs(2048); this.canalWater = new Builder(); const pond = new Builder(); this.parts = {};
    // opaque things tagged as leaves (hedges, flowers) must use the leaf material: they are collected in their own builder
    const mk = (n, cast = true, f) => { const b = new Builder(); f(b); return this.put(n, b, cast); }; const gr = new Builder();
    mk('street', true, b => Q.street(b, gr, this.signs, this.pools, this.trees)); mk('boulevard', true, b => Q.boulevard(b, gr, this.signs, this.pools, this.trees)); mk('kornmarkt', true, b => Q.kornmarkt(b, gr, this.signs, this.pools, this.trees)); mk('park', true, b => { this.shore = Q.parkland(b, gr, this.signs, this.pools, this.trees, pond); }); mk('forecourt', true, b => Q.forecourt(b, this.signs, this.pools, this.trees)); mk('hall', true, b => Q.marketHall(b, gr, this.signs, this.pools, this.trees));
    const ss = new Signs(1024); this.stalls = mk('stalls', true, b => Q.stalls(b, ss)); this.stalls.add(ss.mesh()); this.stalls.visible = false;
    D.build(world, this, height, railNear); this.put('ground', gr, false);
    const pl = [[-190.8, 4.4, -20], [-176, 4.4, -34.6], [-184.4, 4.4, -37.8], [-155.4, 4.4, -43.8], [-149, 4.4, -58], [-199, 4.4, -66.5], [-178, 4.4, -66.6], [-178, 3.6, -14.6]]; const w1 = new THREE.Mesh(pond.build().opaque, waterMat(pl)); w1.receiveShadow = true; g.add(w1); const cl = [-1, 1].flatMap(s => [83, 147].map(z => [205.5, 4.6, s * z])).concat(HL); const w2 = new THREE.Mesh(this.canalWater.build().opaque, waterMat(cl, { key: 'c' })); w2.receiveShadow = true; g.add(w2);
    const cr = P.square.carousel; this.carousel = new Carousel(g, this.mat, cr.x, cr.z, this.pools); this.jets = new Jets(g, [[-86, 2.95, 0, 1.45, .5, 8, .9], [-86, 1.5, 0, 0, 0, 0, 0], [-86, 4.4, 0, .5, 1.7, 5, 2.4], [-195, .9, -52, .8, 3.4, 9, 0], [-195, .9, -52, 2.2, 2.1, 12, 0], [-160, .9, -58, 1.2, 1.6, 8, 0]].filter(q => q[5])); this.smoke = new Smoke(g, chimneys.filter((_, i) => i % 3 == 0).slice(0, 60).concat(this.extraSmoke || []));
    this.swings = new Swings(g, this.mat); this.lights = new Lights(g); const pm = this.pools.mesh(); pm.material.uniforms.uNight = U.uNight; g.add(pm); this.ritual = new Ritual(g, this.mat, this.signs); g.add(this.signs.mesh());
  }
  finish() { this.treeTris = this.trees.build(this.group); } // after everybody has planted
  put(name, b, cast) { const o = new THREE.Group(); const r = b.build(); if (r.opaque) { // split leaves from the rest by tag 4 and 5
      const G = r.opaque, tg = G.attributes.aTag.array, ix = G.index.array, A = [], B = []; for (let i = 0; i < ix.length; i += 3) { const t = tg[ix[i]]; (t == 4 || t == 5 ? B : A).push(ix[i], ix[i + 1], ix[i + 2]); }
      for (const [I, mt] of [[A, this.mat], [B, this.leaf]]) if (I.length) { const q = new THREE.BufferGeometry(); for (const k in G.attributes) q.setAttribute(k, G.attributes[k]); q.setIndex(new THREE.Uint32BufferAttribute(I, 1)); q.boundingSphere = G.boundingSphere; q.boundingBox = G.boundingBox; const k = new THREE.Mesh(q, mt); k.castShadow = cast && mt == this.mat; k.receiveShadow = true; o.add(k); } }
    if (r.glass) { const k = new THREE.Mesh(r.glass, this.glass); k.renderOrder = 5; o.add(k); } this.group.add(o); this.parts[name] = o; return o; }
  season(week) { T.uAut.value = week > 37 && week < 49 ? sm(37, 42, week) : 0; T.uBare.value = week >= 44 ? sm(44, 48, week) : week < 15 ? 1 - sm(10, 15, week) : 0; T.uBloom.value = week >= 14 && week < 20 ? sm(14, 16, week) * (1 - sm(18, 20, week)) : 0; }
  update(sim, dt, t) {
    const mn = sim.time.minute, S = sim.town; T.uHour.value = mn / 60; const wk = sim.time.week + (sim.time.day || 0) / 7; if (this.wk != wk) { this.wk = wk; this.season(wk); }
    const o = T.uShop.value; P.shops.forEach((s, i) => { const live = S?.shops?.[s.id], on = live ? (live.open ? 1 : 0) : mn >= s.hours[0] && mn < s.hours[1] ? 1 : 0; o[i] += (on - o[i]) * Math.min(1, dt * 2); }); const st = mn > 420 && mn < 1260 ? 1 : .35; for (let i = P.shops.length; i < 32; i++) o[i] = i == 28 ? 1 : st;
    const day = sim.time.day; this.stalls.visible = S?.market != null ? S.market > 0 : (day == 2 || day == 5) && mn >= 420 && mn < 840;
    const u = S?.noon != null ? S.noon : mn >= 720 && mn < 728 ? (mn - 720) / 8 : 0; this.ritual.update(u, dt, t); this.swings.update(S?.swings); this.harbour.update(sim, t); this.fringe.update(t); this.lights.update(S?.lights, t); this.jets.update(null, T.uBare.value < .6); this.smoke.update(T.uBare.value); const c = P.square.carousel; this.carousel.update(mn > c.hours[0] && mn < c.hours[1], dt, t);
  }
}
