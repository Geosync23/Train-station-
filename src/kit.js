// GEOMETRY + MATERIAL KIT. Everything solid in the world shares ONE uber-material driven by vertex attributes, so a whole building is one draw call.
import * as THREE from 'three';
export const U = { uTime: { value: 0 }, uNight: { value: 0 }, uStyle: { value: 0 }, uWet: { value: 0 }, uSnow: { value: 0 }, uGlow: { value: new THREE.Color(1, .66, .34) }, uSleepOn: { value: 0 }, uSleep: { value: new Float32Array(10) }, uHead: { value: new THREE.Vector4(0, 0, 0, 0) }, uHeadD: { value: new THREE.Vector3(1, 0, 0) }, uPeel: { value: new THREE.Vector4() }, uPeelD: { value: new THREE.Vector4(1, 0, 0, 0) }, uSeeA: { value: new THREE.Vector4() }, uSeeB: { value: new THREE.Vector4() } };
// leaves out what stands between the camera and an opened train (src/ride/peel.js). uPeel: middle of the train and half its length, uPeelD: direction to the camera's side, half width, strength
// uSeeA, uSeeB: the same for people a game must not lose from sight, seen from above. A: two points on the floor (x, z, x, z), B: from which height, how far around the line between them, height of the people, strength
const GLSL_PEEL = `uniform vec4 uPeel,uPeelD,uSeeA,uSeeB;bool peeled(vec3 w,vec2 px){if(uSeeB.w>.01&&w.y>uSeeB.x){vec3 v=w-cameraPosition;if(v.y<-.001){vec2 g=w.xz+v.xz*((uSeeB.z-w.y)/v.y),e=uSeeA.zw-uSeeA.xy;float d=distance(g,uSeeA.xy+e*clamp(dot(g-uSeeA.xy,e)/max(dot(e,e),.001),0.,1.));if(uSeeB.w*(1.-smoothstep(uSeeB.y-.8,uSeeB.y,d))>fract(52.98*fract(dot(floor(px),vec2(.0671,.00584))))+.003)return true;}}if(uPeelD.w<.01||w.y<uPeel.y+1.16)return false;vec2 a=w.xz-uPeel.xz;float d=dot(a,uPeelD.xy);if(d<uPeelD.z)return false;vec3 v=w-cameraPosition;float k=dot(v.xz,uPeelD.xy);if(k>-.0001)return false;vec3 h=w+v*((uPeelD.z-d)/k);float s=abs(dot(h.xz-uPeel.xz,vec2(-uPeelD.y,uPeelD.x)));float o=uPeelD.w*(1.-smoothstep(uPeel.w-5.,uPeel.w,s))*(1.-smoothstep(4.5,4.8,min(h.y,h.y+v.y*3.3/-k)-uPeel.y))*smoothstep(-1.6,-1.3,h.y-uPeel.y);return fract(52.98*fract(dot(floor(px),vec2(.0671,.00584))))<o*1.01;}`; // uHead: headlight of the train you ride (place, strength), uHeadD: its direction
// uNight 0 day..1 night; uStyle 0 real,1 clay,2 poster,3 blueprint; uSnow 0..1 snow on outdoor tops
export const PAT = { none: 0, tile: 1, brick: 2, wood: 3, brushed: 4, concrete: 5, terrazzo: 6, roof: 7, grass: 8, asphalt: 9, fabric: 10, windows: 11, herring: 12, leaves: 13, sleepers: 14, water: 15 };
// material descriptor: m(colorHex, {r:roughness, m:metalness, e:emissive strength (night-weighted), p:PAT, g:glass?, a:glass alpha, t:tag float})
export const m = (c, o = {}) => ({ c, r: .7, m: 0, e: 0, p: 0, g: 0, a: .25, t: 0, ...o });
const GLSL_PAT = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float gridL(vec2 p,float w){vec2 f=fwidth(p)+1e-4;vec2 g=abs(fract(p-.5)-.5);vec2 l=1.-smoothstep(vec2(w),vec2(w)+f*1.2,g);float fade=1.-smoothstep(.25,.7,max(f.x,f.y));return max(l.x,l.y)*fade;}
void pattern(int id,vec3 P,vec3 N,inout vec3 c,inout float r,inout vec3 em,float night){
 vec3 an=abs(N);vec2 q=an.y>.6?P.xz:(an.x>an.z?P.zy:P.xy);float fw=max(fwidth(q.x),fwidth(q.y));float near=1.-smoothstep(.15,.6,fw);
 if(id==1){vec2 t=q/1.2;float k=h21(floor(t));c*=.955+.07*k;float l=gridL(t,.012);c*=1.-.28*l;r=mix(r*(.85+.3*k),.9,l);}
 else if(id==2){vec2 t=q/vec2(.5,.2);t.x+=.5*mod(floor(t.y),2.);c*=mix(1.,.82+.32*h21(floor(t)),near);float l=gridL(t,.05);c=mix(c,vec3(.55,.5,.45),l*.5);}
 else if(id==3){float b=floor(q.y/.22);float n=vn(vec2(q.x*1.2+b*7.,q.y*22.));c*=.8+.32*n*near+.12*h21(vec2(b,3.));float l=1.-smoothstep(.0,.06+fw*4.,abs(fract(q.y/.22)-.5)*-1.+.5);c*=1.-.3*l*near;}
 else if(id==4){c*=.95+.1*vn(vec2(q.x*2.,q.y*90.))*near;}
 else if(id==5){c*=.9+.12*vn(q*.7)+.06*vn(q*9.)*near;}
 else if(id==6){float s=vn(q*26.);float s2=h21(floor(q*22.));c*=mix(1.,.93+.14*s2,near);c=mix(c,vec3(.72,.42,.28),step(.965,s2)*.5*near);c=mix(c,vec3(.12,.16,.2),step(.94,h21(floor(q*17.)+9.))*.4*near);vec2 t=q/3.;float l=gridL(t,.004);c=mix(c,vec3(.62,.44,.2),l*.8);r*=.8+.4*s;}
 else if(id==7){vec2 t=q/vec2(.45,.36);t.x+=.5*mod(floor(t.y),2.);float k=h21(floor(t));c*=mix(1.,.78+.34*k,near);c*=1.-.35*gridL(t,.05);}
 else if(id==8){float n=vn(q*.06)*.5+vn(q*.35)*.3+vn(q*2.3)*.2;c*=.72+.56*n;c=mix(c,c*vec3(1.1,1.03,.78),smoothstep(.45,.8,vn(q*.03+4.)));}
 else if(id==9){c*=.86+.18*vn(q*.8)+.1*h21(floor(q*14.))*near;}
 else if(id==10){c*=mix(1.,.9+.2*h21(floor(q*46.)),near*step(fw,.05));}
 else if(id==11){vec2 cell=vec2(2.4,3.1);vec2 t=q/cell;vec2 f=fract(t);vec2 aa=fwidth(t)+1e-4;float w=an.y>.6?0.:smoothstep(.2-aa.x,.2+aa.x,f.x)*(1.-smoothstep(.8-aa.x,.8+aa.x,f.x))*smoothstep(.18-aa.y,.18+aa.y,f.y)*(1.-smoothstep(.8-aa.y,.8+aa.y,f.y));float k=h21(floor(t)+floor(P.xz*.01));float ledge=an.y>.6?0.:(1.-smoothstep(.0,.05+aa.y,abs(f.y-.14)));c*=1.+.12*ledge;vec3 glass=vec3(.16,.21,.26)*(.7+.6*k);c=mix(c,glass,w);r=mix(r,.12,w);float bar=w*near*max(1.-smoothstep(.012,.012+aa.x,abs(f.x-.5)),1.-smoothstep(.01,.01+aa.y,abs(f.y-.61)));c=mix(c,vec3(.80,.77,.70),bar);float on=step(.52,h21(floor(t)*1.7+3.1+floor(P.x*.02)));float cur=smoothstep(.05,.0,abs(f.x-.5)-.24)*.45+.55;em+=w*on*(1.-.85*bar)*cur*mix(vec3(1.,.60,.26),vec3(1.,.74,.44),k)*(.45+.75*k)*night;}
 else if(id==13){float n=vn(q*2.2+P.y*2.)*.6+vn(q*7.)*.4*near+.2*(1.-near);c*=.62+.7*n;c+=vec3(.05,.045,0.)*step(.62,n);}
 else if(id==14){vec3 age=c*vec3(5.6,6.8,8.5);float a=abs(fract(vTag/.7)-.5);float f=fwidth(vTag/.7);float s=smoothstep(.2-f,.2+f,a);float n=h21(floor(P.xz*7.));c=mix(vec3(.33,.27,.22),vec3(.40,.37,.33)*(.75+.4*n),mix(s,.6,smoothstep(.3,.9,f)));c*=age*(.8+.3*vn(P.xz*.12));c*=1.-.45*smoothstep(.58,.74,vn(P.xz*vec2(.09,.6)+3.));r=.95;}
 else if(id==15){float w1=vn(P.xz*.22+uTime*vec2(.25,.12)),w2=vn(P.xz*.9-uTime*vec2(.2,.3));c*=.8+.35*w1+.18*w2*near;r=.05+.12*w2;}
 else if(id==12){vec2 t=q/.6;float s=mod(floor(t.x)+floor(t.y),2.);vec2 u=s>.5?t.xy:t.yx;c*=mix(1.,.9+.16*h21(floor(u*vec2(1.,3.))+s*9.),near);c*=1.-.18*gridL(u*vec2(1.,3.),.03);}
}`;
// Patch any MeshStandard/Physical material to read `pbr`(rough,metal,emissive,pattern) and `aTag`. opts.vert: extra GLSL run after begin_vertex (may edit `transformed`, read `aTag`); opts.vdecl / opts.fdecl: declarations; opts.frag: GLSL run after color_fragment (may edit diffuseColor or discard); opts.uniforms
export function patch(mat, opts = {}) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, opts.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 pbr;attribute float aTag;varying vec4 vPbr;varying vec3 vWP;varying vec3 vOP;varying vec3 vON;varying float vTag;uniform float uTime;uniform float uNight;${opts.vdecl || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvPbr=pbr;vTag=aTag;vON=normal;vOP=position;${opts.vert || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 kwp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nkwp=instanceMatrix*kwp;\n#endif\nvWP=(modelMatrix*kwp).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vPbr;varying vec3 vWP;varying vec3 vOP;varying vec3 vON;varying float vTag;uniform float uTime,uNight,uStyle,uSnow,uWet;uniform vec3 uGlow;uniform float uSleepOn;uniform vec4 uHead;uniform vec3 uHeadD;uniform float uSleep[10];float kR;vec3 kE;${GLSL_PAT}${GLSL_PEEL}
// games only: parts of the station that are asleep (1) or awake (0). 0..4 hall strips north to south, 5..9 platforms. Waking sweeps along x.
float asleep(vec3 p){if(p.y>34.||abs(p.z)>51.||p.x<-61.9||p.x>181.)return 0.;float s,u;if(p.x<-5.05){float a=p.x>-28.?22.5:17.,b=p.x>-35.?-30.5:-34.3;int k=p.z>a?4:p.z>7.?3:p.z>-7.?2:p.z>b?1:0;s=uSleep[k];u=(-5.-p.x)/57.;}else{int k=int(clamp(floor((p.z+45.)/18.),0.,4.));s=uSleep[5+k];u=(p.x+5.)/187.;}return s>.995?1.:s<.005?0.:smoothstep(0.,.12,u*.88+.12-(1.-s)*1.12);}
${opts.fdecl || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
if(peeled(vWP,gl_FragCoord.xy))discard;
kR=vPbr.x;kE=vec3(0.);
${opts.local ? 'vec3 kP=vOP;' : 'vec3 kP=vWP;'}
if(vPbr.w>.5)pattern(int(vPbr.w+.5),kP,vON,diffuseColor.rgb,kR,kE,uNight);
if(uStyle>.5&&uStyle<1.5){float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 clay=mix(vec3(.50,.45,.40),vec3(.80,.76,.70),sqrt(lm));float sat=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));diffuseColor.rgb=mix(clay,diffuseColor.rgb*1.1,smoothstep(.32,.5,sat));kR=max(kR,.62);}
${opts.outdoor ? 'if(uSnow>.01){float sn=smoothstep(.45,.8,vON.y)*smoothstep(1.02-uSnow,1.25-uSnow,.35+vn(vWP.xz*.12)*.5+vn(vWP.xz*1.3)*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),sn);kR=mix(kR,.8,sn);}' : ''}
float kSl=uSleepOn>.5?asleep(vWP):0.;if(kSl>0.){float g=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(g),vec3(.30,.33,.36)*(.4+g),.55)*.42,kSl);kR=mix(kR,.95,kSl);kE*=1.-kSl;}
${opts.frag || ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(kR,.03,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=(uStyle>.5&&uStyle<1.5)?0.:vPbr.y;')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=kE+diffuseColor.rgb*vPbr.z*mix(.35,1.,uNight)*(1.-.95*kSl);
{ // warm light pools that fill the station at night (no real lights needed)
 float hall=(1.-.93*kSl)*smoothstep(-66.,-60.,vWP.x)*(1.-smoothstep(172.,186.,vWP.x))*(1.-smoothstep(49.,54.,abs(vWP.z)))*(1.-smoothstep(8.,24.,vWP.y));
 vec2 lp=vec2(vWP.x/11.,vWP.z/9.);float pool=.5+.5*cos(lp.x*6.2832)*cos(lp.y*6.2832);
 totalEmissiveRadiance+=diffuseColor.rgb*uGlow*hall*uNight*pool*(.34+.2*clamp(vON.y,0.,1.));
 float pz=(1.-smoothstep(-64.,-58.,vWP.x))*smoothstep(-128.,-100.,vWP.x)*(1.-smoothstep(56.,74.,abs(vWP.z)))*(1.-smoothstep(5.,15.,vWP.y));vec2 q2=vec2((vWP.x+99.)/17.,vWP.z/20.);float pl=pow(.5+.5*cos(q2.x*6.2832),2.)*pow(.5+.5*cos(q2.y*6.2832),2.);totalEmissiveRadiance+=diffuseColor.rgb*uGlow*pz*uNight*(.08+.55*pl);}
if(uHead.w>0.){vec3 hd=vWP-uHead.xyz;float hl=length(hd),ca=dot(hd,uHeadD)/hl;vec3 hn=cross(dFdx(vWP),dFdy(vWP));hn/=max(length(hn),1e-9);totalEmissiveRadiance+=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.55)*vec3(1.,.93,.78)*uHead.w*(smoothstep(.86,.985,ca)*.35+smoothstep(.975,.999,ca))*smoothstep(2.,6.,hl)*exp(-hl*.0075)*(.25+.75*abs(dot(hn,hd/hl)))*(1.+3.*smoothstep(.02,.3,-dot(hd/hl,vec3(0.,1.,0.))));}
${opts.emis || ''}`);
  };
  mat.customProgramCacheKey = () => 'kit' + (opts.key || '') + (opts.local ? 'L' : '') + (opts.outdoor ? 'O' : '');
  return mat;
}
export const makeOpaque = (o = {}) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 1, ...(o.params || {}) }), o);
// glass: alpha is stored in aTag for glass vertices unless opts.keepTag
export const makeGlass = (o = {}) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, envMapIntensity: 1.5, side: THREE.DoubleSide, ...(o.params || {}) }), { ...o, key: 'glass' + (o.key || ''), frag: `${o.keepTag ? '' : 'diffuseColor.a=vTag*uGlassA;'}${o.frag || ''}`, fdecl: `uniform float uGlassA;${o.fdecl || ''}`, uniforms: { uGlassA: { value: 1 }, ...(o.uniforms || {}) } });
const tmpC = new THREE.Color(), V = new THREE.Vector3(), N3 = new THREE.Matrix3();
class Sink { constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.t = []; this.i = []; this.v = 0; }
  geo(tris) { if (!this.v) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.n.map(v => Math.round(Math.max(-1, Math.min(1, v)) * 127))), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(this.c.map(v => Math.min(65535, Math.round(v * 65535)))), 3, true)); g.setAttribute('pbr', new THREE.Float32BufferAttribute(this.b, 4)); g.setAttribute('aTag', new THREE.Float32BufferAttribute(this.t, 1)); g.setIndex(this.v > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; } }
const cache = {}; const cached = (k, f) => cache[k] || (cache[k] = f());
function chamfer(w, h, d, b) { // box with 45° chamfers, 44 tris
  const P = [], N = [], I = [], hx = w / 2, hy = h / 2, hz = d / 2; b = Math.min(b, hx * .98, hy * .98, hz * .98);
  const face = (pts, n) => { const s = P.length / 3; for (const q of pts) { P.push(...q); N.push(...n); } const [a, b1, c] = pts, u = [b1[0] - a[0], b1[1] - a[1], b1[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], f = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0; for (let i = 1; i < pts.length - 1; i++) f ? I.push(s, s + i, s + i + 1) : I.push(s, s + i + 1, s + i); };
  const H = [hx, hy, hz], q = Math.SQRT1_2, t = 1 / Math.sqrt(3);
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const u = (a + 1) % 3, v = (a + 2) % 3, mk = (su, sv) => { const r = [0, 0, 0]; r[a] = s * H[a]; r[u] = su * (H[u] - b); r[v] = sv * (H[v] - b); return r; }, n = [0, 0, 0]; n[a] = s; face([mk(-1, -1), mk(1, -1), mk(1, 1), mk(-1, 1)], n); }
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3; for (const su of [-1, 1]) for (const sv of [-1, 1]) { const mk = (sa, k) => { const r = [0, 0, 0]; r[a] = sa * (H[a] - b); r[u] = su * (H[u] - (k ? b : 0)); r[v] = sv * (H[v] - (k ? 0 : b)); return r; }, n = [0, 0, 0]; n[u] = su * q; n[v] = sv * q; face([mk(-1, 0), mk(1, 0), mk(1, 1), mk(-1, 1)], n); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) face([[x * hx, y * (hy - b), z * (hz - b)], [x * (hx - b), y * hy, z * (hz - b)], [x * (hx - b), y * (hy - b), z * hz]], [x * t, y * t, z * t]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
const E1 = new THREE.Euler(), Q1 = new THREE.Quaternion(), S1 = new THREE.Vector3(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4();
export class Builder {
  constructor() { this.o = new Sink(); this.g = new Sink(); this.stack = [new THREE.Matrix4()]; }
  get top() { return this.stack[this.stack.length - 1]; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { E1.set(rx, ry, rz, 'YXZ'); this.stack.push(new THREE.Matrix4().multiplyMatrices(this.top, M1.compose(V.set(x, y, z), Q1.setFromEuler(E1), typeof s == 'number' ? S1.set(s, s, s) : S1.set(...s)))); return this; }
  pop() { this.stack.pop(); return this; }
  // add any BufferGeometry with an optional local Matrix4
  geo(mt, geom, mat4) { const M = mat4 ? M2.multiplyMatrices(this.top, mat4) : this.top, k = mt.g ? this.g : this.o, p = geom.attributes.position, n = geom.attributes.normal, base = k.v; N3.getNormalMatrix(M); tmpC.set(mt.c); const vc = geom.attributes.color;
    for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(M); k.p.push(V.x, V.y, V.z); V.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); k.n.push(V.x, V.y, V.z); vc ? k.c.push(tmpC.r * vc.getX(i), tmpC.g * vc.getY(i), tmpC.b * vc.getZ(i)) : k.c.push(tmpC.r, tmpC.g, tmpC.b); k.b.push(mt.r, mt.m, mt.e, mt.p); k.t.push(mt.g ? mt.a : mt.t); }
    k.v += p.count; const flip = M.determinant() < 0; const ix = geom.index; const cnt = ix ? ix.count : p.count; for (let i = 0; i < cnt; i += 3) { const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, c = ix ? ix.getX(i + 2) : i + 2; flip ? k.i.push(base + a, base + c, base + b) : k.i.push(base + a, base + b, base + c); } return this; }
  _at(x, y, z, o) { E1.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); return new THREE.Matrix4().compose(V.set(x, y, z), Q1.setFromEuler(E1), S1.set(1, 1, 1)); }
  // centre-based box; o.b = chamfer size (use it on hero objects for toy-like highlights); o.rx/ry/rz rotation
  box(mt, x, y, z, w, h, d, o = {}) { return this.geo(mt, o.b ? cached(`c${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${o.b}`, () => chamfer(w, h, d, o.b)) : cached(`b${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`, () => new THREE.BoxGeometry(w, h, d)), this._at(x, y, z, o)); }
  // box standing on y (base at y)
  slab(mt, x, y, z, w, h, d, o) { return this.box(mt, x, y + h / 2, z, w, h, d, o); }
  cyl(mt, x, y, z, rt, rb, h, seg = 12, o = {}) { return this.geo(mt, cached(`y${rt},${rb},${h.toFixed(3)},${seg},${!!o.open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!o.open)), this._at(x, y, z, o)); }
  sphere(mt, x, y, z, r, seg = 12, o = {}) { return this.geo(mt, cached(`s${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.max(6, seg * .6 | 0))), this._at(x, y, z, o)); }
  torus(mt, x, y, z, R, r, o = {}) { return this.geo(mt, cached(`t${R},${r},${o.seg || 24},${o.arc || 0}`, () => new THREE.TorusGeometry(R, r, 6, o.seg || 24, o.arc || Math.PI * 2)), this._at(x, y, z, o)); }
  // extrude 2D shape [[x,y],...] along +z by depth, centred; o.b bevel
  extrude(mt, pts, depth, x = 0, y = 0, z = 0, o = {}) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); (o.holes || []).forEach(h => s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!o.b, bevelSize: o.b || 0, bevelThickness: o.b || 0, bevelSegments: 1, curveSegments: 8 }); g.translate(0, 0, -depth / 2); return this.geo(mt, g, this._at(x, y, z, o)); }
  tube(mt, pts, r, seg, rad = 6, o = {}) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), !!o.closed); return this.geo(mt, new THREE.TubeGeometry(c, seg || pts.length * 4, r, rad, !!o.closed)); }
  // straight bar of square section between two points
  bar(mt, a, b, w, h = w) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(A, B, Math.abs(B.y - A.y) > L * .99 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0))); return this.geo(mt, cached('b1,1,1', () => new THREE.BoxGeometry(1, 1, 1)), new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new THREE.Vector3(w, h, L))); }
  // grid surface f(u,v)->[x,y,z], smooth normals
  surf(mt, f, nu, nv) { const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position; let i = 0; for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++, i++) p.setXYZ(i, ...f(u / nu, v / nv)); g.computeVertexNormals(); return this.geo(mt, g); }
  build() { return { opaque: this.o.geo(), glass: this.g.geo(), tris: (this.o.i.length + this.g.i.length) / 3 }; }
}
// TEXT: one canvas atlas per Signs instance. place() adds a lettered quad (local +z is the readable face)
export class Signs {
  constructor(size = 2048) { this.S = size; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = size; this.x = this.cv.getContext('2d'); this.cx = 0; this.cy = 0; this.rowH = 0; this.map = {}; this.p = []; this.u = []; this.n = []; this.i = []; this.e = []; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; }
  region(w, h) { if (this.cx + w > this.S) { this.cx = 0; this.cy += this.rowH + 2; this.rowH = 0; } const r = { x: this.cx, y: this.cy, w, h }; this.cx += w + 2; this.rowH = Math.max(this.rowH, h); if (this.cy + h > this.S) console.warn('sign atlas full'); return r; }
  // st: {bg:'#..'|null, fg, font:'600 1em Inter', px: pixel height, align, draw(ctx,w,h)}
  art(key, w, h, st) { if (this.map[key]) return this.map[key]; const H = st.px || 48, W = Math.round(H * w / h), r = this.region(W, H), x = this.x; x.save(); x.beginPath(); x.rect(r.x, r.y, W, H); x.clip(); x.translate(r.x, r.y); if (st.bg) { x.fillStyle = st.bg; x.fillRect(0, 0, W, H); } if (st.draw) st.draw(x, W, H); else { x.fillStyle = st.fg || '#fff'; x.textBaseline = 'middle'; x.textAlign = st.align || 'center'; let fs = H * (st.k || .62); x.font = `${st.weight || 700} ${fs}px ${st.face || '"Overpass","Helvetica Neue",Arial,sans-serif'}`; const mw = x.measureText(st.text).width; if (mw > W * .92) { fs *= W * .92 / mw; x.font = `${st.weight || 700} ${fs}px ${st.face || '"Overpass","Helvetica Neue",Arial,sans-serif'}`; } x.fillText(st.text, st.align == 'left' ? H * .2 : W / 2, H * .53); } x.restore(); this.tex.needsUpdate = true; return this.map[key] = r; }
  place(text, x, y, z, ry, w, h, st = {}, two = false) { const r = this.art(st.key || `${text}|${st.bg}|${st.fg}|${(w / h).toFixed(2)}`, w, h, { text, ...st }), c = Math.cos(ry), s = Math.sin(ry), S = this.S; const quad = (sg) => { const b = this.p.length / 3; for (const [a, d, u, v] of [[-.5, -.5, 0, 1], [.5, -.5, 1, 1], [.5, .5, 1, 0], [-.5, .5, 0, 0]]) { const lx = a * w * sg, lz = sg > 0 ? .012 : -.012; this.p.push(x + lx * c + lz * s, y + d * h, z - lx * s + lz * c); this.n.push(s * sg, 0, c * sg); this.u.push((r.x + .5 + u * (r.w - 1)) / S, 1 - (r.y + .5 + v * (r.h - 1)) / S); this.e.push(st.e ?? .4); } this.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }; quad(1); if (two) quad(-1); return this; }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('glow', new THREE.Float32BufferAttribute(this.e, 1)); g.setIndex(this.i); return g; }
  material(params = {}) { const mt = new THREE.MeshStandardMaterial({ map: this.tex, roughness: .5, transparent: true, alphaTest: .03, polygonOffset: true, polygonOffsetFactor: -1, ...params }); mt.onBeforeCompile = sh => { sh.uniforms.uNight = U.uNight; sh.uniforms.uPeel = U.uPeel; sh.uniforms.uPeelD = U.uPeelD; sh.uniforms.uSeeA = U.uSeeA; sh.uniforms.uSeeB = U.uSeeB; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;varying float vGlow;varying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;uniform float uNight;varying vec3 vWP;' + GLSL_PEEL).replace('#include <map_fragment>', 'if(peeled(vWP,gl_FragCoord.xy))discard;\n#include <map_fragment>').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vGlow*mix(.45,1.1,uNight);'); }; return mt; }
  mesh(params) { return new THREE.Mesh(this.geometry(), this.material(params)); }
}
// lets a plain material be left out too (boards, clocks, flaps)
export function peelable(mt) { if (mt.userData.peel) return; mt.userData.peel = 1; mt.onBeforeCompile = sh => { sh.uniforms.uPeel = U.uPeel; sh.uniforms.uPeelD = U.uPeelD; sh.uniforms.uSeeA = U.uSeeA; sh.uniforms.uSeeB = U.uSeeB; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 kwp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nkwp=instanceMatrix*kwp;\n#endif\nvWP=(modelMatrix*kwp).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;' + GLSL_PEEL).replace('#include <map_fragment>', 'if(peeled(vWP,gl_FragCoord.xy))discard;\n#include <map_fragment>'); }; mt.customProgramCacheKey = () => 'peel'; mt.needsUpdate = true; }
