// Town materials: one shared opaque material (windows that light up by the hour, shops that light up when open), leaves, light pools, water.
import * as THREE from 'three'; import { m, PAT, patch, makeGlass, Builder } from '../kit.js';
export const T = { uHour: { value: 12 }, uShop: { value: new Float32Array(32).fill(1) }, uAut: { value: 0 }, uBare: { value: 0 }, uBloom: { value: 0 } }; // clock hour, shop open 0..1, autumn, bare trees, blossom
const SNOW = `if(uSnow>.01){float sn=smoothstep(.45,.8,vON.y)*smoothstep(1.02-uSnow,1.25-uSnow,.35+vn(vWP.xz*.12)*.5+vn(vWP.xz*1.3)*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),sn);kR=mix(kR,.8,sn);}`;
// aTag: 0 plain; 0..1 a home window (its number decides when people go to bed); 10+i something inside shop i (4 and 5 are leaves, see index.js put()); 40 a street lamp or lit sign: dark by day
export const townMat = () => patch(new THREE.MeshStandardMaterial({ vertexColors: true }), { key: 'town', uniforms: T, fdecl: 'uniform float uHour;uniform float uShop[32];', frag: `
if(vTag<1.5){${SNOW}}
if(vTag>.001&&vTag<1.){float h=vTag,ev=step(15.,uHour)*step(uHour,21.3+h*3.6)+step(uHour,h*3.6-2.7)+step(5.+h*2.6,uHour)*step(uHour,9.5);float on=step(.22,fract(h*7.13))*clamp(ev,0.,1.)*uNight;vec3 w=mix(vec3(1.,.62,.28),vec3(1.,.78,.5),fract(h*3.7));vec2 lp=vWP.xz+vWP.y;kE+=w*on*(.55+.5*fract(h*13.7));kR=.1;}
else if(vTag>9.&&vTag<39.){float o=uShop[int(vTag-9.5)];kE+=diffuseColor.rgb*mix(vec3(1.),vec3(1.12,.92,.68),uNight)*mix(.05+.05*(1.-uNight),.32+.75*uNight,o);}
else if(vTag>39.)kE+=diffuseColor.rgb*vec3(1.,.8,.5)*3.2*uNight;` });
export const townGlass = () => makeGlass({ key: 'town' });
// leaves: smooth lumps whose rims are nibbled into leaves; in winter only twigs are left. aTag 0 wood, 1 broad leaves, 2 needles, 3 blossom tree, 4 clipped hedge, 5 flower bed
export const leafMat = () => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), { key: 'leaf', uniforms: T, fdecl: 'uniform float uAut,uBare,uBloom;', frag: `
if(vTag>.5){vec3 q=vWP;float n=vn(q.xy*2.3+q.z*1.7)*.5+vn(q.zy*2.6+q.x*1.3)*.5;float n2=vn(q.xy*6.1+q.zz*4.7)*.5+vn(q.zy*6.7+q.xx*5.3)*.5;float fw=length(fwidth(q));float nr=1.-smoothstep(.12,.5,fw);
 float rim=abs(dot(normalize(vNormal),normalize(vViewPosition)));bool hedge=vTag>3.5,dec=vTag<1.5||(vTag>2.5&&vTag<3.5);
 vec3 base=diffuseColor.rgb;float k=fract(vTag*.0+floor(vWP.x*.11)*.37+floor(vWP.z*.11)*.71);
 if(dec){vec3 au=mix(vec3(.62,.24,.05),vec3(.70,.45,.06),k);base=mix(base,au*(.8+.4*n),uAut*smoothstep(.1,.7,n2*.5+.5*k+uAut*.4));}
 if(vTag>2.5&&vTag<3.5)base=mix(base,vec3(.93,.62,.70),uBloom*smoothstep(.36,.5,n2+.12));
 if(vTag<4.5)base*=mix(1.,.42+.62*n+.62*n2,mix(.45,1.,nr));if(vTag<4.5)base+=vec3(.045,.05,.0)*smoothstep(.56,.72,n2)*(1.-uAut);diffuseColor.rgb=base;
 if(!hedge&&rim<.62&&n2>.24+rim*.95&&nr>.05)discard;
 if(dec&&uBare>.01){float tw=abs(n2-.5)*1.6+abs(n-.5)*.35;if(tw>mix(1.,.085,uBare))discard;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.15,.115),uBare);}
 if(vTag>4.5){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.19,.14),uBare*.85);}
}
if(uSnow>.01){float sn=smoothstep(.25,.75,vON.y)*smoothstep(1.02-uSnow,1.25-uSnow,.35+vn(vWP.xz*.12)*.5+vn(vWP.xz*1.3)*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),sn*(vTag>.5&&vTag<1.5?1.-uBare*.35:1.));}` });
// warm pools of light on the ground, additive, only at night. a: strength
export class Pools {
  constructor(max = 700) { this.a = []; this.max = max; }
  add(x, y, z, r, s = 1, sq = 1, ry = 0, shop = -1, col = '#ffc078') { this.a.push([x, y, z, r, s, sq, ry, shop, col]); }
  mesh() { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const k = this.a.length, st = new Float32Array(k * 2), im = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: { value: 0 }, uShop: T.uShop }, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'attribute vec2 st;varying vec2 v;varying vec4 c;uniform float uNight;uniform float uShop[32];void main(){v=position.xz;float o=st.y<-.5?1.:uShop[int(st.y+.5)];c=vec4(instanceColor,st.x*uNight*o);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;varying vec4 c;void main(){float d=dot(v,v);if(d>1.||c.a<.004)discard;float f=(1.-d);gl_FragColor=vec4(c.rgb*(f*f*f+.25*f*f)*c.a,1.);}' }), k), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    this.a.forEach(([x, y, z, r, s, sq, ry, shop, col], i) => { M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, ry), new THREE.Vector3(r, 1, r * sq)); im.setMatrixAt(i, M); im.setColorAt(i, c.set(col)); st[i * 2] = s * .3; st[i * 2 + 1] = shop; }); g.setAttribute('st', new THREE.InstancedBufferAttribute(st, 2)); im.frustumCulled = false; im.renderOrder = 3; return im; }
}
// pond and canal water: ripples, a hint of the bottom, lamp reflections worked out per pixel
export const waterMat = (lamps, o = {}) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 1.15 }), { key: 'water' + lamps.length + (o.key || ''), uniforms: { uLamp: { value: lamps.map(p => new THREE.Vector3(...p)) } }, fdecl: `uniform vec3 uLamp[${lamps.length}];`, frag: `
float w1=vn(vWP.xz*.5+uTime*vec2(.16,.09)),w2=vn(vWP.xz*1.7-uTime*vec2(.13,.2)),w3=vn(vWP.xz*5.+uTime*vec2(.5,.35));
diffuseColor.rgb*=.75+.35*w1+.2*w2;diffuseColor.rgb+=vec3(.16,.2,.2)*smoothstep(.78,1.,w3*.6+w2*.4)*.6*(1.-uNight)*(1.-uSnow);kR=.07+.1*w2;
{vec3 vd=normalize(vWP-cameraPosition);vec3 nn=normalize(vec3((w3-.5)*.16+(w2-.5)*.12,1.,(vn(vWP.xz*5.3-uTime*.4)-.5)*.16));vec3 rd=reflect(vd,nn);float fr=.12+.88*pow(1.-max(dot(-vd,nn),0.),3.);for(int i=0;i<${lamps.length};i++){vec3 L=uLamp[i]-vWP;float t=max(dot(L,rd),0.);float d=length(L-rd*t);kE+=vec3(1.,.66,.32)*exp(-d*d*2.2)*2.6*uNight*fr;}}
if(uSnow>.6)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.72,.78),smoothstep(.45,.6,vn(vWP.xz*.3)+uSnow*.12)*.75),kR=mix(kR,.45,.6);` });
