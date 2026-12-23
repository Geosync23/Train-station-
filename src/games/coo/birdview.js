// THE BIRDS: one low-poly bird, posed in the vertex shader, instanced. Pigeons, gulls and the hawk share it.
import * as THREE from 'three';
import { U } from '../../kit.js';
import { POSTS } from './data.js';
import { FLY, GROUND, ROOST } from './colony.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), PI = Math.PI;
// aP: part, neck weight, along (s), across (c). aO: wing position when open. parts: 0 body+neck+head, 2 wing, 3 tail, 4 beak, 5 iris, 6 pupil, 7 leg left, 8 leg right, 9 ring, 10 cere
function birdGeo() {
  const p = [], n = [], a = [], o = [], ix = []; let v = 0; const V = (x, y, z, nx, ny, nz, part, w, s, c, ox = x, oy = y, oz = z) => { p.push(x, y, z); n.push(nx, ny, nz); a.push(part, w, s, c); o.push(ox, oy, oz); return v++; };
  // body, neck and head: rings along a curve [z, y, rx, ry, tilt, neck weight]
  const RG = [[-.50, .365, .012, .012, 0, 0], [-.42, .362, .07, .05, 0, 0], [-.30, .352, .128, .1, 0, 0], [-.14, .345, .172, .152, 0, 0], [.02, .352, .192, .182, .05, 0], [.15, .378, .19, .19, .25, .04], [.245, .43, .162, .165, .6, .16], [.29, .5, .122, .128, 1.05, .4], [.305, .565, .096, .1, 1.25, .65], [.312, .62, .09, .094, 1.1, .85], [.325, .668, .093, .095, .7, 1], [.35, .706, .08, .078, .35, 1], [.385, .72, .052, .05, 0, 1], [.41, .716, .014, .014, 0, 1]], K = 10;
  const at = []; RG.forEach(([z, y, rx, ry, t, w], i) => { const L = []; for (let k = 0; k <= K; k++) { const q = k / K * PI * 2, X = Math.sin(q) * rx, Y = -Math.cos(q) * ry, yy = Y * Math.cos(t), zz = -Y * Math.sin(t); L.push(V(X, y + yy, z + zz, 0, 0, 0, 0, w, i / (RG.length - 1), .5 - .5 * Math.cos(q))); } at.push(L); });
  for (let i = 0; i < at.length - 1; i++) for (let k = 0; k < K; k++) { const A = at[i][k], B = at[i][k + 1], C = at[i + 1][k], D = at[i + 1][k + 1]; ix.push(A, B, C, B, D, C); }
  // beak, cere, eyes
  const cone = (x, y, z, r, L, part, dy) => { const T = V(x, y + dy, z + L, 0, 0, 1, part, 1, 0, 0), S = []; for (let k = 0; k <= 5; k++) { const q = k / 5 * PI * 2; S.push(V(x + Math.sin(q) * r, y + Math.cos(q) * r * .8, z, Math.sin(q), Math.cos(q), .2, part, 1, 0, 0)); } for (let k = 0; k < 5; k++) ix.push(S[k], T, S[k + 1]); }; cone(0, .692, .4, .026, .085, 4, -.022); cone(0, .712, .395, .02, .035, 10, .006);
  const ball = (x, y, z, r, part, sx = 1) => { const S = []; for (let i = 0; i <= 4; i++) for (let k = 0; k <= 6; k++) { const f = i / 4 * PI, q = k / 6 * PI * 2, X = Math.sin(f) * Math.cos(q), Y = Math.cos(f), Z = Math.sin(f) * Math.sin(q); S.push(V(x + X * r * sx, y + Y * r, z + Z * r, X, Y, Z, part, 1, 0, 0)); } for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { const A = S[i * 7 + k], B = A + 1, C = A + 7, D = C + 1; ix.push(A, B, C, B, D, C); } };
  for (const s of [-1, 1]) { ball(s * .073, .695, .352, .021, 5, .6); ball(s * .082, .696, .355, .0115, 6, .6); }
  // wings: folded along the flank, open to the side
  for (const s of [-1, 1]) { const ns = 7, nc = 3, S = []; for (let i = 0; i <= ns; i++) for (let k = 0; k <= nc; k++) { const u = i / ns, c = k / nc, jag = c == 1 && u > .45 ? (i % 2 ? .035 : -.02) : 0; const fx = s * (.158 + .052 * Math.sin(Math.min(1, u * 1.25) * PI) * (1 - .3 * c) + .03 * Math.sin(c * PI) - .1 * u * u), fy = .515 - .06 * u - c * .2 * (1 - u * .72), fz = .2 - u * .76 - c * .05; const ox = s * (.1 + u * .86), oz = .17 + .1 * Math.sin(u * 2.3) - u * u * .2 - c * (.36 * (1 - u * u * .6)) - jag; S.push(V(fx, fy, fz, s, .35, 0, 2, 0, u, c, ox, .47, oz)); } for (let i = 0; i < ns; i++) for (let k = 0; k < nc; k++) { const A = S[i * (nc + 1) + k], B = A + 1, C = A + nc + 1, D = C + 1; s > 0 ? ix.push(A, B, C, B, D, C) : ix.push(A, C, B, B, C, D); } }
  { const S = [], nu = 6; for (let j = 0; j <= 2; j++) for (let k = 0; k <= nu; k++) { const c = k / nu * 2 - 1, r = j / 2; S.push(V(c * (.075 + .06 * r), .385 - .03 * r - Math.abs(c) * .015, -.36 - r * .36 + (j == 2 ? c * c * .035 : 0), 0, 1, 0, 3, 0, r, c * .5 + .5)); } for (let j = 0; j < 2; j++) for (let k = 0; k < nu; k++) { const A = S[j * (nu + 1) + k], B = A + 1, C = A + nu + 1, D = C + 1; ix.push(A, C, B, B, C, D); } }
  // legs
  const box = (x0, y0, z0, x1, y1, z1, part, w = 0) => { const F = [[[0, 1, 0], [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]]], [[1, 0, 0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]], [[-1, 0, 0], [[x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]]], [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]], [[0, 0, -1], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]]]; for (const [m, q] of F) { const b = v; q.forEach(e => V(...e, ...m, part, w, 0, 0)); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } };
  for (const s of [-1, 1]) { const P = s < 0 ? 7 : 8, x = s * .075; box(x - .012, .01, -.012, x + .012, .23, .012, P); box(x - .01, 0, -.05, x + .01, .015, .1, P); box(x - .05, 0, .04, x + .05, .013, .06, P); if (s < 0) box(x - .023, .085, -.023, x + .023, .13, .023, 9, 0); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); // smooth normals for the body only
  const t = new THREE.BufferGeometry(); t.setAttribute('position', g.attributes.position); t.setIndex(ix); t.computeVertexNormals(); const N = t.attributes.normal; for (let i = 0; i < v; i++) if (a[i * 4] == 0) { n[i * 3] = N.getX(i); n[i * 3 + 1] = N.getY(i); n[i * 3 + 2] = N.getZ(i); } for (const L of at) for (const c of [0, 1, 2]) { const m = (n[L[0] * 3 + c] + n[L[K] * 3 + c]) / 2; n[L[0] * 3 + c] = n[L[K] * 3 + c] = m; }
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(a, 4)); g.setAttribute('aO', new THREE.Float32BufferAttribute(o, 3)); return g;
}
// iPos xyz ry | iA scale open flap neck | iB pitch bank walk puff | iC kind fan headYaw ring
const RIG = `
attribute vec4 aP;attribute vec3 aO;attribute vec4 iPos;attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;
vec3 bx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
vec3 by(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
vec3 bz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
void birdRig(inout vec3 p,inout vec3 n){
 float part=aP.x,w=aP.y,open=iA.y,big=step(5.5,iC.x);
 float neck=iA.w,puff=iB.w;
 if(part<.5||(part>3.5&&part<6.5)||part>9.5){
  if(w<.5&&part<.5){vec3 c=vec3(0.,.36,0.);p=(p-c)*vec3(1.+.32*puff,1.+.2*puff,1.+.06*puff)+c;}
  vec3 N=vec3(0.,.43,.2);
  if(w>.0){float yw=iC.z*smoothstep(.35,1.,w);vec3 H=vec3(0.,.6,.31);p-=H;p=by(p,yw);n=by(n,yw);p+=H;
   p.y-=puff*.13*w;p.z-=puff*.05*w;
   float a=neck>0.?neck*1.75*w:0.;p-=N;p=bx(p,a);n=bx(n,a);p+=N;p.z+=neck<0.?-neck*.12*w:0.;}
 }else if(part<2.5){
  float s=aP.z,sg=p.x>0.?1.:-1.;vec3 q=aO;q.x*=1.+.28*big;float r=abs(q.x)-.1;float an=iA.z*(.55+.55*s);float hand=iA.z*.35*s*s;
  q.x=sg*(.1+cos(an)*r);q.y+=sin(an)*r+hand*.1;q.z-=max(0.,-iA.z)*.0;
  vec3 f=p;f.x*=1.+.3*puff;
  p=mix(f,q,open);vec3 on=vec3(-sg*sin(an),cos(an),0.);n=normalize(mix(n,on,open));
 }else if(part<3.5){p.x*=1.+iC.y*2.1*(.4+aP.z);p.y+=iC.y*.05*aP.z;}
 else{float sd=part<7.5||part>8.5?1.:-1.;vec3 H=vec3(p.x,.24,0.);float sw=iB.z>=0.?sin(iB.z+(sd>0.?0.:3.14159))*.6:0.;float tuck=open>.5?1.35:sw;p-=H;p=bx(p,tuck);n=bx(n,tuck);p+=H;}
 vec3 C=vec3(0.,.3,0.);if(!(part>6.5&&part<9.5)||open>.5){p-=C;p=bx(p,iB.x);n=bx(n,iB.x);p=bz(p,iB.y);n=bz(n,iB.y);p+=C;}
 p*=iA.x;p=by(p,iPos.w);n=by(n,iPos.w);p+=iPos.xyz;}
`;
const hx = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const PAL = [['#8d96a8', '#b3bac7', '#23262f', '#3d4660'], ['#747d8f', '#9aa2b0', '#2a2d37', '#39415a'], ['#a96b50', '#cf9d80', '#7c3f2c', '#7a3a2c'], ['#efece6', '#f7f5f0', '#d9d4cb', '#dcd8d2'], ['#34363f', '#484b57', '#1b1c22', '#23252e'], ['#e9e6e1', '#7d8698', '#23262f', '#4a526a'], ['#f6f6f4', '#a9b6c4', '#8d9bab', '#f6f6f4'], ['#8a6a48', '#6a4a30', '#3c2a1c', '#a07c54']];
export class BirdView {
  constructor(E, max = 230) {
    this.E = E; this.max = max; this.sel = null; this.halo = 0; const g = this.g = birdGeo(); this.at = ['iPos', 'iA', 'iB', 'iC'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; });
    const mat = new THREE.MeshStandardMaterial({ roughness: .62, side: THREE.DoubleSide, envMapIntensity: 1 });
    mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + RIG + 'varying vec4 vP;varying vec3 vB;flat varying vec4 vI;').replace('#include <beginnormal_vertex>', 'vec3 bp=position,objectNormal=normal;birdRig(bp,objectNormal);vP=aP;vB=position;vI=iC;').replace('#include <begin_vertex>', 'vec3 transformed=bp;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vP;varying vec3 vB;flat varying vec4 vI;uniform float uNight,uStyle;uniform vec3 uGlow;float bMet;float bR;
vec3 pal(int k,int j){${PAL.map((r, i) => `if(k==${i}){return j==0?${hx(r[0])}:j==1?${hx(r[1])}:j==2?${hx(r[2])}:${hx(r[3])};}`).join('')}return vec3(1.);}`)
        .replace('#include <color_fragment>', `int kd=int(vI.x+.5);vec3 c=pal(kd,0);bMet=0.;bR=.62;float pt=vP.x;
if(pt<.5){float nk=smoothstep(.28,.75,vP.y+.15*step(.01,vP.y));vec3 dk=pal(kd,3);c=mix(c,dk,nk);c=mix(c,c*.8,(1.-vP.w)*.35);
 if(kd<6&&kd!=3){vec3 vv=normalize(vViewPosition);float f=abs(dot(vv,normalize(vNormal)));float band=smoothstep(.12,.4,vP.y)*(1.-smoothstep(.72,.95,vP.y));vec3 ir=mix(vec3(.42,.08,.5),vec3(.02,.46,.27),smoothstep(.35,.85,f+sin(vB.y*42.)*.05));c=mix(c,ir,band*.82);bMet=band*.45;bR=mix(.62,.3,band);}
 if(kd==5)c=mix(c,vec3(.8),.2);if(kd==7){float b=step(.5,fract(vB.z*22.+vB.y*9.));c=mix(c,mix(vec3(.75,.62,.45),vec3(.3,.18,.1),b),(1.-vP.w)*step(vP.y,.5));}
 if(kd<6&&vP.y<.01&&vB.z<-.24)c=mix(c,vec3(.8,.82,.86),.55);}
else if(pt<2.5){float s=vP.z,q=vP.w;c=pal(kd,1);vec3 bar=pal(kd,2);if(kd==1){float ck=step(.5,fract(s*7.))*step(.5,fract(q*3.+.2))+step(fract(s*7.),.5)*step(fract(q*3.+.2),.5);c=mix(c,bar,ck*.8*step(s,.62));}
 float b=smoothstep(.40,.44,q)*(1.-smoothstep(.54,.58,q))+smoothstep(.72,.76,q)*(1.-smoothstep(.88,.92,q));if(kd<6)c=mix(c,bar,b*step(s,.55)*(kd==3?.6:1.));
 float tip=smoothstep(.6,.72,s);c=mix(c,kd==6?vec3(.02):bar,tip*(kd==3?.35:.85));if(kd==6)c=mix(c,vec3(.95),step(.93,q)*step(s,.7));c*=1.-.12*step(.5,fract(s*14.))*tip;}
else if(pt<3.5){c=mix(pal(kd,0),pal(kd,2),smoothstep(.62,.7,vP.z)*(1.-smoothstep(.9,.94,vP.z))*(kd==6?0.:1.));}
else if(pt<4.5){c=kd==6?vec3(.95,.55,.04):kd==7?vec3(.12,.1,.1):vec3(.16,.13,.15);bR=.4;}
else if(pt<5.5){c=kd>=6?vec3(.95,.75,.12):vec3(1.,.26,.04);bR=.2;}
else if(pt<6.5){c=vec3(.005);bR=.08;}
else if(pt<8.5){c=kd>=6?vec3(.95,.6,.05):vec3(.86,.2,.22);bR=.5;}
else if(pt<9.5){float f=vI.w;c=pow(vec3(mod(floor(f/65536.),256.),mod(floor(f/256.),256.),mod(f,256.))/255.,vec3(2.2));bR=.25;bMet=.2;if(f<1.)c=vec3(.86,.2,.22);}
else c=kd>=6?vec3(.95,.7,.1):vec3(.95,.93,.9);
diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=bR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=bMet;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*(.03+uGlow*uNight*.26);'); };
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); dm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + RIG).replace('#include <begin_vertex>', 'vec3 bn=vec3(0.,1.,0.),transformed=position;birdRig(transformed,bn);'); }; this.mesh.customDepthMaterial = dm; E.S.scene.add(this.mesh);
    // coloured rings on the floor: which bird does what, legible from the roof
    const hg = new THREE.RingGeometry(.5, .72, 20); hg.rotateX(-PI / 2); this.hm = new THREE.MeshBasicMaterial({ transparent: true, opacity: .9, depthTest: false, toneMapped: false }); this.halos = new THREE.InstancedMesh(hg, this.hm, max); this.halos.frustumCulled = false; this.halos.renderOrder = 28; this.halos.setColorAt(0, new THREE.Color()); E.S.scene.add(this.halos);
    const tg = new THREE.CylinderGeometry(.012, .016, .5, 5); tg.rotateZ(PI / 2); this.sticks = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: '#6b4a2c', roughness: .9 }), 60); this.sticks.frustumCulled = false; E.S.scene.add(this.sticks);
    this.cols = Object.fromEntries(Object.entries(POSTS).map(([k, v]) => [k, new THREE.Color(v.col)])); this.pack = Object.fromEntries(Object.entries(POSTS).map(([k, v]) => [k, parseInt(v.col.slice(1), 16)])); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.V = new THREE.Vector3(); this.S1 = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0);
  }
  scale(dist) { return .62 * cl(dist / 30, 1, 4.2); }
  put(i, b, kind, k0, dt, t, night, cold) {
    const v = b.v ||= { open: b.st == FLY ? 1 : 0, pitch: 0, neck: 0, puff: 0, yaw: 0, ph: b.seed * 9, look: 0, lt: 0, fan: 0 }, fly = b.st == FLY || b.hop > 0, e = (r) => 1 - Math.exp(-dt * r); const [P, A, B, C] = this.at.map(a => a.array), j = i * 4;
    v.open += ((fly ? 1 : 0) - v.open) * e(fly ? 14 : 8); const sp = Math.hypot(b.vx, b.vy, b.vz), gl = fly ? b.glide || 0 : 0, rate = kind == 7 ? 9 : kind == 6 ? 12 : 26 + (b.brake || 0) * 10; v.ph += dt * rate * (1 - gl * .85) * (.9 + b.seed * .2); const flap = Math.sin(v.ph) * (1.02 - gl * .92) + .16 + gl * .12;
    let pitch = 0, neck = 0, puff = 0, yaw = 0, fan = 0; const walk = b.st == GROUND && b.moving && !(b.hop > 0) ? b.walk * 11 : -1;
    if (fly) { pitch = -cl(b.vy * .09, -.45, .5) - (b.brake || 0) * .85; neck = -.3; fan = (b.brake || 0) * .9 + .12; }
    else if (b.st == GROUND) { if (b.bow) { const s = Math.sin(b.act * 6); puff = .9; neck = .28 + .22 * s; fan = .6; pitch = .12 + .1 * s; } else if (b.peck) { const q = Math.pow(.5 + .5 * Math.sin(t * 8.5 + b.seed * 40), .7); neck = .35 + .65 * q; pitch = .34 + .3 * q; } else { pitch = -.1; if (walk >= 0) neck = -(((walk / PI) % 1) < .55 ? 1 : .15); } puff = Math.max(puff, cold * .35); }
    else { const s = b.sleep || (night && b.seed < .8); puff = Math.max(s ? .75 : .12, cold * .8); pitch = -.12; if (s) { neck = .18; yaw = b.seed < .4 ? 2.5 : 0; } }
    if (!fly && !b.peck && !b.bow && !yaw) { v.lt -= dt; if (v.lt < 0) { v.lt = .5 + ((b.seed * 977 + t * 3.7) % 1) * 2.2; v.look = (((b.seed * 531 + t * 7.13) % 1) - .5) * 2.4; } yaw = v.look; }
    v.pitch += (pitch - v.pitch) * e(fly ? 7 : 16); v.neck += (neck - v.neck) * e(22); v.puff += (puff - v.puff) * e(5); v.yaw += (yaw - v.yaw) * e(16); v.fan += (fan - v.fan) * e(8);
    P[j] = b.x; P[j + 1] = b.y; P[j + 2] = b.z; P[j + 3] = b.ry; A[j] = k0 * (kind == 6 ? 1.45 : kind == 7 ? 1.75 : .93 + b.seed * .14); A[j + 1] = v.open; A[j + 2] = flap; A[j + 3] = v.neck; B[j] = v.pitch; B[j + 1] = fly ? b.bank || 0 : 0; B[j + 2] = walk >= 0 ? walk % (PI * 2) : -1; B[j + 3] = v.puff; C[j] = kind; C[j + 1] = v.fan; C[j + 2] = v.yaw; C[j + 3] = b.post ? this.pack[b.post] : 0;
  }
  update(c, dt, t) { const E = this.E, k0 = this.scale(E.rig.dist), night = E.sim.time.minute < 300, cold = cl((8 - (E.sim.time.weather?.temp ?? 10)) / 10); let i = 0, h = 0, s = 0; const M = this.M, Q = this.Q, V = this.V, S1 = this.S1, hk = cl(E.rig.dist / 48, .8, 4);
    for (const b of c.birds) { if (i >= this.max) break; this.put(i++, b, b.morph, k0, dt, t + b.seed * 5, night, cold); if (this.halo > .02 && b.st != ROOST || this.sel === b) { const q = this.sel === b ? 1.35 : 1; M.compose(V.set(b.x, b.st == GROUND ? 1.03 : b.y, b.z), Q.identity(), S1.setScalar(hk * q * (this.sel === b ? 1 : this.halo) * .8)); this.halos.setMatrixAt(h, M); this.halos.setColorAt(h++, this.cols[b.post]); } if (b.twig && b.st == FLY && s < 60) { const f = k0 * .42; M.compose(V.set(b.x + Math.sin(b.ry) * f, b.y + k0 * .62, b.z + Math.cos(b.ry) * f), Q.setFromAxisAngle(this.up, b.ry), S1.setScalar(k0)); this.sticks.setMatrixAt(s++, M); } }
    for (const g of c.gulls) if (i < this.max) this.put(i++, g, 6, k0, dt, t, false, 0); if (c.hawk && i < this.max) { c.hawk.st = FLY; this.put(i++, c.hawk, 7, k0, dt, t, false, 0); }
    this.g.instanceCount = i; for (const a of this.at) { a.clearUpdateRanges(); a.addUpdateRange(0, i * 4); a.needsUpdate = true; } this.halos.count = h; this.halos.instanceMatrix.needsUpdate = true; if (this.halos.instanceColor) this.halos.instanceColor.needsUpdate = true; this.sticks.count = s; this.sticks.instanceMatrix.needsUpdate = true; }
}
