// Light, sky and the post chain: MSAA HDR scene -> half-res AO -> blur pyramid (bloom + tilt-shift) -> grade.
import * as THREE from 'three';
import { U } from './kit.js';
const lerp = (a, b, t) => a + (b - a) * t, sat = v => Math.max(0, Math.min(1, v)), sm = (a, b, v) => { v = sat((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const C = h => new THREE.Color(h);
const KEY = [ // by sun elevation (deg): sky top, horizon, sun colour, sun strength, ambient strength, fog
  [-14, C('#0d1730'), C('#22304f'), C('#8fa8e0'), .55, .34], [-5, C('#1d2c58'), C('#8a6a86'), C('#a5a8dc'), .5, .42], [1, C('#3f62a0'), C('#f7a77a'), C('#ff9a5c'), 1.6, .55], [9, C('#4b83c4'), C('#ffd9ab'), C('#ffbf80'), 3.6, .7], [24, C('#3f86d2'), C('#dfeaf2'), C('#ffe3bd'), 4.3, .8], [60, C('#2f78cc'), C('#d5e6f3'), C('#fff1dc'), 4.6, .85]];
const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2))); quad.frustumCulled = false;
const qcam = new THREE.Camera(), qs = new THREE.Scene(); qs.add(quad);
const FS = (frag, uniforms, o = {}) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...o });
const SKY = `
uniform vec3 top,hor,sunC,sunD;uniform float night,cloud,uTime;
float sh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return sn(p)*.5+sn(p*2.1+3.)*.27+sn(p*4.3+7.)*.14+sn(p*8.7)*.09;}
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(hor,top,pow(1.-exp(-h*3.6),.9));float s=max(dot(d,sunD),0.);c+=sunC*(pow(s,6.)*.12+pow(s,60.)*.22)*(1.-cloud*.8);
 vec2 p=d.xz/(h+.12)*1.1+uTime*.004;float f=smoothstep(.62-cloud*.35,.95-cloud*.25,fb(p));vec3 cc=mix(hor*1.05,vec3(1.)*(.25+.75*(1.-night)),.45)+sunC*pow(s,3.)*.12;c=mix(c,cc,f*smoothstep(.0,.25,h)*.75);
 float st=step(.9975,sh(floor(d.xz/(h+.3)*160.)))*smoothstep(.1,.4,h)*night*(1.-f);c+=st*.8;return d.y<0.?mix(hor,hor*.55,min(1.,-d.y*3.)):c;}`;
export class Stage {
  constructor(canvas, quality) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false; r.shadowMap.autoUpdate = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(24, 1, 2, 5000);
    this.q = { dpr: 2, ao: true, shadow: 2048, msaa: 4, ...quality };
    this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(this.q.shadow, this.q.shadow); this.sun.shadow.bias = -.0004; this.sun.shadow.radius = 2.2; this.scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight('#cfe2ff', '#8a7a62', .5); this.scene.add(this.hemi); this.scene.fog = new THREE.Fog('#dfeaf2', 900, 3600);
    this.skyU = { top: { value: C('#38c') }, hor: { value: C('#def') }, sunC: { value: C('#fff') }, sunD: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 }, cloud: { value: .2 }, uTime: U.uTime };
    const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: this.skyU, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.);gl_Position.z=gl_Position.w*.99999;}', fragmentShader: 'varying vec3 vD;' + SKY + 'void main(){gl_FragColor=vec4(sky(normalize(vD)),1.);}' });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), skyM); dome.frustumCulled = false; dome.renderOrder = -10; this.scene.add(dome);
    const eM = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: this.skyU, toneMapped: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vD;' + SKY + 'void main(){vec3 d=normalize(vD);vec3 c=sky(d);if(d.y<0.)c=hor*.4+vec3(.14,.11,.08)*(1.-night*.8);c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.55)*vec3(1.05,1.,.95);gl_FragColor=vec4(c,1.);}' });
    this.envS = new THREE.Scene(); this.envS.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), eM)); this.pm = new THREE.PMREMGenerator(r); this.envKey = '';
    this.styleGrade = 0; this.dof = 1; this.focus = { near: 0, dist: 100, side: 0 };
    const hf = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(4, 4, { ...hf, depthBuffer: true, samples: this.q.msaa }); this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.aoA = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.aoB = this.aoA.clone(); this.pyr = Array.from({ length: 6 }, () => new THREE.WebGLRenderTarget(4, 4, hf)); this.up = Array.from({ length: 5 }, () => new THREE.WebGLRenderTarget(4, 4, hf));
    const px = { value: new THREE.Vector2() };
    this.mAO = FS(`uniform sampler2D tD;uniform mat4 iP;uniform mat4 P;uniform vec2 px;uniform float rad;
vec3 vp(vec2 u){float d=texture2D(tD,u).r;vec4 p=iP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float dr=texture2D(tD,vUv).r;if(dr>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(vUv);vec3 r1=vp(vUv+vec2(px.x,0.)),l1=vp(vUv-vec2(px.x,0.)),u1=vp(vUv+vec2(0.,px.y)),d1=vp(vUv-vec2(0.,px.y));
vec3 dx=abs(r1.z-p.z)<abs(l1.z-p.z)?r1-p:p-l1;vec3 dy=abs(u1.z-p.z)<abs(d1.z-p.z)?u1-p:p-d1;vec3 n=normalize(cross(dx,dy));
float R=max(rad,-p.z*.006);float rs=R*P[1][1]*.5/-p.z;float a=ign(gl_FragCoord.xy)*6.2832,o=0.;const int N=11;
for(int i=0;i<N;i++){float f=(float(i)+.5)/float(N);float an=a+f*6.2832*3.;vec2 s=vec2(cos(an)*P[0][0]/P[1][1],sin(an))*rs*f;vec3 v=vp(vUv+s)-p;float dd=dot(v,v);float w=max(0.,1.-dd/(R*R));o+=max(0.,dot(v,n)-.004*-p.z*.12)*w*w/(sqrt(dd)+.0001);}
gl_FragColor=vec4(clamp(1.-o*2.6/float(N),0.,1.),-p.z/2000.,0.,1.);}`, { tD: { value: null }, iP: { value: new THREE.Matrix4() }, P: { value: new THREE.Matrix4() }, px, rad: { value: 1.6 } });
    this.mBl = FS(`uniform sampler2D t;uniform vec2 px;void main(){float o=0.,w=0.;vec2 c=texture2D(t,vUv).rg;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 s=texture2D(t,vUv+(vec2(x,y)+.5)*px).rg;float k=exp(-abs(s.g-c.g)*6000./(1.+c.g*400.));o+=s.r*k;w+=k;}gl_FragColor=vec4(o/max(w,.001),c.g,0.,1.);}`, { t: { value: null }, px });
    this.mDn = FS(`uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 a=texture2D(t,vUv+px*vec2(-1,-1)).rgb,b=texture2D(t,vUv+px*vec2(1,-1)).rgb,c=texture2D(t,vUv+px*vec2(-1,1)).rgb,d=texture2D(t,vUv+px).rgb,e=texture2D(t,vUv).rgb;if(first>.5){a=min(a,vec3(14.));b=min(b,vec3(14.));c=min(c,vec3(14.));d=min(d,vec3(14.));e=min(e,vec3(14.));}gl_FragColor=vec4((a+b+c+d)*.19+e*.24,1.);}`, { t: { value: null }, px, first: { value: 0 } });
    this.mUp = FS(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture2D(t,vUv+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(mix(texture2D(b,vUv).rgb,s/16.,.62),1.);}`, { t: { value: null }, b: { value: null }, px });
    this.mOut = FS(`uniform sampler2D tC,tA,tB,t1,t2,tD;uniform mat4 iP;uniform float expo,dof,fd,fr,night,style,uTime,aoOn,sideDim;uniform vec2 px;uniform vec4 clipB;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
vec3 agx(vec3 c){c=mat3(.842479,.0784336,.0792237,.0423282,.878469,.0791661,.0423757,.0784336,.879142)*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;return c;}
vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float vz(vec2 u){float d=texture2D(tD,u).r;vec4 p=iP*vec4(vec3(u,d)*2.-1.,1.);return -p.z/p.w;}
void main(){vec2 u=vUv;vec3 c=texture2D(tC,u).rgb;float z=vz(u);float ao=texture2D(tA,u).r;ao=mix(1.,ao,aoOn*(1.-smoothstep(900.,2200.,z)));
c*=mix(vec3(1.),mix(vec3(.36,.31,.36),vec3(1.),ao),1.);
float coc=dof*smoothstep(fr*.75,fr*4.,abs(z-fd))*1.;coc=max(coc,dof*.42*smoothstep(.34,.56,abs(u.y-.5)));if(dof>0.){vec3 b1=texture2D(t1,u).rgb,b2=texture2D(t2,u).rgb;c=mix(c,mix(b1,b2,smoothstep(.4,1.,coc)),smoothstep(0.,.45,coc));}
vec3 bl=texture2D(tB,u).rgb;c+=max(bl-.75,0.)*.22+bl*(.035+.05*night);
c*=expo;c=aces(c);
c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));
if(style<.5){c=mix(vec3(l),c,1.14);c=mix(c,c*c*(3.-2.*c),.28);c+=vec3(.012,.004,-.012)*(1.-l)*(1.-night)*-1.;c=mix(c,c*vec3(1.04,1.,.95),smoothstep(.4,1.,l));}
else if(style<1.5){c=mix(vec3(l),c,1.02);c=pow(c,vec3(.94))*vec3(1.02,1.,.965);}
else if(style<2.5){ // travel poster
 float e=0.;float z0=1./z;for(int i=0;i<4;i++){vec2 o=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);e+=1./vz(u+o*px*1.3)-z0;}e=smoothstep(.012,.05,abs(e)*z);
 float q=6.;vec3 hs=c/max(l,.02);float lq=(floor(l*q+.5*0.+.35)+smoothstep(.42,.58,fract(l*q+.35)))/q;c=clamp(hs*lq,0.,1.);float l2=dot(c,vec3(.3,.59,.11));c=mix(vec3(l2),c,1.45);c=mix(vec3(.10,.13,.27),vec3(1.,.95,.83),c);c=mix(c,vec3(.10,.12,.25),e*.8);c*=.97+.05*h(floor(u/px/1.5));}
else{ // night blueprint
 float e=0.;float z0=1./z;for(int i=0;i<4;i++){vec2 o=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);e+=1./vz(u+o*px*1.2)-z0;}e=smoothstep(.006,.04,abs(e)*z);
 float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));vec3 bp=mix(vec3(.03,.10,.24),vec3(.13,.30,.55),l*.8+.1*ao);bp=mix(bp,c*1.25,smoothstep(.34,.6,sa)*.85);c=bp+vec3(.55,.8,1.)*e*.55;}
float vg=length((u-.5)*vec2(.9,1.));c*=1.-.32*smoothstep(.42,.85,vg);c+=(h(u+fract(uTime))-.5)*.014;gl_FragColor=vec4(c,1.);}`, { tC: { value: null }, tA: { value: null }, tB: { value: null }, t1: { value: null }, t2: { value: null }, tD: { value: null }, iP: { value: new THREE.Matrix4() }, expo: { value: 1 }, dof: { value: 1 }, fd: { value: 100 }, fr: { value: 30 }, night: U.uNight, style: U.uStyle, uTime: U.uTime, aoOn: { value: 1 }, sideDim: { value: 0 }, px: { value: new THREE.Vector2() }, clipB: { value: new THREE.Vector4() } });
    this.resize();
  }
  resize() { const el = this.r.domElement, w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight, d = Math.min(devicePixelRatio || 1, this.q.dpr); if (this.w == w && this.h == h && this.d == d) return; this.w = w; this.h = h; this.d = d; this.r.setPixelRatio(d); this.r.setSize(w, h, false); const W = Math.round(w * d), H = Math.round(h * d); this.rt.setSize(W, H); this.aoA.setSize(W >> 1, H >> 1); this.aoB.setSize(W >> 1, H >> 1); this.pyr.forEach((t, i) => t.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); this.up.forEach((t, i) => t.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  // day light. minute 0..1440, week 0..51, weather
  setTime(minute, week, weather = { kind: 'clear', amount: 0 }) {
    const yr = Math.cos((week + 1.5) / 52 * 2 * Math.PI), noon = 13 * 60 - 10, half = (6 - yr * 1.9) * 60, x = (minute - noon) / half; // yr=1 midwinter
    const maxE = 38 - yr * 16; const el = x > -1 && x < 1 ? maxE * Math.pow(Math.cos(x * Math.PI / 2), .8) : -Math.min(14, (Math.abs(x) - 1) * half / 60 * 9); this.elev = el;
    const az = Math.max(-1.25, Math.min(1.25, x)) * 1.75; // -: morning (east, +x) ; +: evening (west, -x)
    let i = 0; while (i < KEY.length - 2 && el > KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], t = sat((el - a[0]) / (b[0] - a[0])); const u = this.skyU; u.top.value.lerpColors(a[1], b[1], t); u.hor.value.lerpColors(a[2], b[2], t); const sc = new THREE.Color().lerpColors(a[3], b[3], t); let si = lerp(a[4], b[4], t), am = lerp(a[5], b[5], t);
    const over = weather.kind == 'clear' ? 0 : weather.kind == 'cloud' ? .55 * (weather.amount || 1) : weather.kind == 'fog' ? .8 : .85 * (weather.amount * .4 + .6); const gray = C('#aab4c0').multiplyScalar(lerp(.12, 1, sm(-6, 12, el))); u.top.value.lerp(gray, over * .75); u.hor.value.lerp(gray.clone().multiplyScalar(1.12), over * .7); si *= 1 - over * .72; u.cloud.value = .25 + over * .7;
    const night = 1 - sm(-4, 9, el); U.uNight.value = Math.max(night, over * .3 * (1 - night)); u.night.value = night;
    const moon = el < -3, e2 = moon ? 46 : Math.max(7, el), A = moon ? .9 : az, ce = Math.cos(e2 * Math.PI / 180); this.sunDir = new THREE.Vector3(-Math.sin(A) * ce, Math.sin(e2 * Math.PI / 180), Math.cos(A) * ce).normalize(); u.sunD.value.copy(moon ? this.sunDir : this.sunDir); u.sunC.value.copy(sc).multiplyScalar(moon ? .2 : 1);
    this.sun.color.copy(sc); this.sun.intensity = si * (moon ? .85 : 1); this.hemi.intensity = am * 1.15; this.hemi.color.copy(u.top.value).lerp(C('#fff1e0'), .7); this.hemi.groundColor.set('#8a7358').multiplyScalar(lerp(1, .25, night)); this.scene.environmentIntensity = am * .72; const f = this.scene.fog; f.color.copy(u.hor.value); f.far = weather.kind == 'fog' ? 1300 : weather.kind == 'clear' ? 3900 : 2900; f.near = weather.kind == 'fog' ? 120 : 700; this.expo = lerp(1.0, 1.55, night) * (1 + over * .3) * (1 + .5 * sm(-3, 3, el) * (1 - sm(12, 26, el)));
    const k = `${Math.round(el / 2.5)}|${Math.round(over * 10)}|${x > 0}`; if (k != this.envKey) { this.envKey = k; const old = this.env; this.env = this.pm.fromScene(this.envS, .02, .1, 200); this.scene.environment = this.env.texture; old?.dispose(); }
  }
  fitShadow(target, dist) { const s = Math.min(470, Math.max(16, dist * .46)), c = this.sun.shadow.camera, t = 2 * s / this.q.shadow, d = this.sunDir, r = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d).normalize(), up = new THREE.Vector3().crossVectors(d, r); const T = target; const a = Math.round(T.dot(r) / t) * t, b = Math.round(T.dot(up) / t) * t, e = T.dot(d); const P = r.multiplyScalar(a).add(up.multiplyScalar(b)).addScaledVector(d, e); const D = 260 + s; this.sun.target.position.copy(P); this.sun.position.copy(P).addScaledVector(d, D); if (c.right != s) { c.left = c.bottom = -s; c.right = c.top = s; c.near = 5; c.far = D * 2 + 120; c.updateProjectionMatrix(); } this.sun.shadow.normalBias = t * 1.6; }
  pass(m, rt) { quad.material = m; this.r.setRenderTarget(rt); this.r.render(qs, qcam); }
  render(shadow = true) {
    const { r, rt, pyr, up, mAO, mBl, mDn, mUp, mOut } = this, W = rt.width, H = rt.height; r.info.reset(); r.shadowMap.needsUpdate = shadow; r.setRenderTarget(rt); r.autoClear = true; r.render(this.scene, this.cam);
    const P = this.cam.projectionMatrix, iP = this.cam.projectionMatrixInverse;
    if (this.q.ao) { mAO.uniforms.tD.value = rt.depthTexture; mAO.uniforms.P.value.copy(P); mAO.uniforms.iP.value.copy(iP); mAO.uniforms.px.value.set(2 / W, 2 / H); this.pass(mAO, this.aoA); mBl.uniforms.t.value = this.aoA.texture; this.pass(mBl, this.aoB); }
    let src = rt, w = W, h = H; pyr.forEach((t, i) => { mDn.uniforms.t.value = src.texture; mDn.uniforms.px.value.set(1 / w, 1 / h); mDn.uniforms.first.value = i ? 0 : 1; this.pass(mDn, t); src = t; w = t.width; h = t.height; });
    for (let i = 4; i >= 0; i--) { mUp.uniforms.t.value = (i == 4 ? pyr[5] : up[i + 1]).texture; mUp.uniforms.b.value = pyr[i].texture; mUp.uniforms.px.value.set(1 / (i == 4 ? pyr[5] : up[i + 1]).width, 1 / (i == 4 ? pyr[5] : up[i + 1]).height); this.pass(mUp, up[i]); }
    const o = mOut.uniforms; o.tC.value = rt.texture; o.tA.value = this.aoB.texture; o.tB.value = up[0].texture; o.t1.value = up[1].texture; o.t2.value = up[2].texture; o.tD.value = rt.depthTexture; o.iP.value.copy(iP); o.expo.value = this.expo; o.dof.value = this.dof; o.fd.value = this.focus.dist; o.fr.value = this.focus.range || this.focus.dist * .4; o.aoOn.value = this.q.ao ? 1 : 0; o.px.value.set(1 / W, 1 / H); this.pass(mOut, null);
  }
}
