import * as THREE from 'three';
import { U } from '../kit.js';
import { HEAD_Y } from './geo.js';
// iPos xyz,ry | iMisc height scale, girth, suitcase tilt 0..1, suitcase z | J0 hipL hipR kneeL kneeR | J1 shL shR elL elR | J2 lean twist headPitch headYaw | J3 rollL rollR rootPitch drop  (angles /PI)
// iC1 packed skin,hair,top,bottom | iC2 packed accent, packed under-shirt, accessory bits, style (0..4095)+ .5 if eyes closed; style<0 = lens mode, flat colour taken from iC1.x
const DECL = `
attribute vec4 aP;attribute vec4 iPos;attribute vec4 iMisc;attribute vec4 iJ0;attribute vec4 iJ1;attribute vec4 iJ2;attribute vec4 iJ3;attribute vec4 iC1;attribute vec4 iC2;
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c+p.z*s,-p.y*s+p.z*c);}
vec3 ry_(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
bool pHidden(){if(aP.z==0.)return false;int k=int(abs(aP.z)-.5);bool on=((int(iC2.z+.5)>>k)&1)==1;return aP.z>0.?!on:on;}
void rig(inout vec3 p,inout vec3 n){
 vec4 j0=iJ0*PI,j1=iJ1*PI,j2=iJ2*PI,j3=iJ3*PI;int part=int(aP.x+.5);float g=iMisc.y>15.?iMisc.y-20.:iMisc.y>5.?iMisc.y-10.:iMisc.y;
 float kid=smoothstep(.86,.7,iMisc.x);
 if(part==12){vec3 q=p;q=rx(q,-.6*iMisc.z);n=rx(n,-.6*iMisc.z);p=q+vec3(-.34*iMisc.x+.04*iMisc.z,0.,mix(iMisc.w,-.62*iMisc.x,iMisc.z));p=ry_(p,iPos.w);n=ry_(n,iPos.w);p+=iPos.xyz;return;}
 if(part==0||part==1||part==11||part==13){float k=part==13?mix(1.,g,.5):g;p.x*=k;p.z*=mix(1.,k*k,.6);}
 float sg=(part==3||part==4||part==7||part==8)?1.:-1.;
 if(part==7||part==8||part==9||part==10){float hip=sg>0.?j0.x:j0.y,kn=sg>0.?j0.z:j0.w;vec3 K=vec3(0.,.47,.002),H=vec3(0.,.89,0.);p.x+=sg*.05*(g-1.);
  if(part==8||part==10){p-=K;p=rx(p,-kn);p+=K;n=rx(n,-kn);}
  float sp=.07*smoothstep(.6,1.4,hip);p-=H;p=rx(p,hip);p=ry_(p,sg*sp);p+=H;n=ry_(rx(n,hip),sg*sp);}
 else if(part==11){float w=smoothstep(-.09,.09,p.x),d=smoothstep(1.,.8,p.y);float a=mix(j0.y,j0.x,w)*d*.95;vec3 H=vec3(0.,.93,0.);p-=H;p=rx(p,a);n=rx(n,a);p+=H;}
 else if(part>=1&&part<=6){
  if(part==2){vec3 N=vec3(0.,1.44,0.);p-=N;p*=1.07+.22*kid;p=rx(p,-j2.z);n=rx(n,-j2.z);p=ry_(p,j2.w);n=ry_(n,j2.w);p+=N;}
  if(part>=3&&part<=6){float sh=sg>0.?j1.x:j1.y,el=sg>0.?j1.z:j1.w,ro=sg>0.?j3.x:j3.y;vec3 E=vec3(.2*sg,1.09,0.),S=vec3(.185*sg,1.345,0.);
   if(part==4||part==6){p-=E;float in_=-sg*(min(el,1.6)*.34+max(0.,-ro)*4.);ro=max(ro,0.);p=ry_(rx(p,el),in_);n=ry_(rx(n,el),in_);p+=E;}
   p-=S;p=rz(rx(p,sh),sg*ro);n=rz(rx(n,sh),sg*ro);p+=S;p.x+=sg*.17*(g-1.);}
  vec3 H=vec3(0.,.93,0.);p-=H;p=ry_(p,j2.y);n=ry_(n,j2.y);p=rx(p,-j2.x);n=rx(n,-j2.x);p+=H;}
 p*=iMisc.x;p.y-=j3.w;
 if(abs(j3.z)>.001){p.y-=.86*iMisc.x;p=rx(p,-j3.z);n=rx(n,-j3.z);}
 p=ry_(p,iPos.w);n=ry_(n,iPos.w);p+=iPos.xyz;}
`;
const COL = `
vec3 up3(float f){vec3 c=vec3(mod(floor(f/65536.),256.),mod(floor(f/256.),256.),mod(f,256.))/255.;return pow(c,vec3(2.2));}
varying vec3 vR;varying vec3 vC;varying vec3 vC2;varying vec3 vW;flat varying float vSl;flat varying float vStyle;flat varying float vBits;varying float vShade;flat varying float vIn;
void dress(){vIn=step(5.,iMisc.y)+step(15.,iMisc.y);vR=position;float s=aP.y;vSl=s;vShade=aP.w;vStyle=iC2.w;vBits=iC2.z;vec3 skin=up3(iC1.x),hair=up3(iC1.y),top=up3(iC1.z),bot=up3(iC1.w),acc=up3(iC2.x),und=up3(iC2.y);
 vC2=und;float st=floor(iC2.w);
 if(s<.5){vC=skin;}else if(s<1.5)vC=hair;else if(s<2.5)vC=top;else if(s<3.5){vC=bot;vC2=skin;}else if(s<4.5){vC=mod(st,3.)<1.?vec3(.025,.022,.022):mod(st,3.)<2.?vec3(.62,.6,.57):vec3(.13,.06,.03);}else if(s<5.5)vC=acc*aP.w;else if(s<6.5)vC=vec3(.018,.02,.024);else if(s<7.5)vC=vec3(.82,.8,.76);else if(s<8.5)vC=vec3(.6,.55,.42);else if(s<9.5)vC=vec3(.8,.9,.05);else if(s<10.5)vC=vec3(.85,.82,.76);else if(s<11.5){vC=skin;vC2=hair;}
 else if(s<12.5){float h=aP.w>=1.?.09:fract(aP.w*2.3+st*.13);vC=aP.w>=1.?vec3(.55,.27,.08):.12+.85*pow(clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.),vec3(1.4));}else if(s<13.5)vC=top;else if(s<14.5){vC=mod(st,8.)<.5?skin:top;}else vC=vec3(.05,.03,.02);
 if(iC2.w<0.)vC=skin;
}`;
const vtx = sh => sh.vertexShader.replace('#include <common>', '#include <common>\n' + DECL);
export function personMaterials() {
  const mat = new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, envMapIntensity: 1 });
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = vtx(sh).replace('#include <common>', '#include <common>\n').replace('void main() {', COL + '\nvoid main() {')
      .replace('#include <beginnormal_vertex>', 'vec3 rp=position,rn=normal;bool hid=pHidden();if(!hid)rig(rp,rn);vec3 objectNormal=normalize(rn);dress();')
      .replace('#include <begin_vertex>', 'vec3 transformed=hid?vec3(0.,-999.,0.):rp;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvW=transformed;if(hid)gl_Position=vec4(2.,2.,2.,1.);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vR;varying vec3 vC;varying vec3 vC2;varying vec3 vW;flat varying float vSl;flat varying float vStyle;flat varying float vBits;varying float vShade;flat varying float vIn;uniform float uTime,uNight,uStyle;uniform vec3 uGlow;
bool bit(float b){return mod(floor(vBits/b),2.)>.5;}
float el(vec2 p,vec2 r){float k=length(p/r);float f=fwidth(k)+1e-4;return 1.-smoothstep(1.-f,1.+f,k);}
float ln(float d,float w){float f=fwidth(d)+1e-5;return 1.-smoothstep(w,w+f,abs(d));}
float lt(float d){float f=fwidth(d)+1e-5;return 1.-smoothstep(-f*.5,f*.5,d);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 c=vC;float pr=.82;vec3 R=vR;float st=floor(vStyle+.01),ts=mod(st,8.),seed=fract(st*.37123);bool shut=fract(vStyle)>.25;
if(vSl<.5||(vSl>10.5&&vSl<11.5))pr=.55;
if(vSl>10.5&&vSl<11.5){ // the face
 vec3 q=R-vec3(0.,${HEAD_Y.toFixed(3)},0.);float ax=abs(q.x);
 if(q.z>0.){
  c=mix(c,c*vec3(1.12,.72,.66),.55*(1.-smoothstep(.2,1.,length(vec2(ax-.06,q.y+.032)/vec2(.028,.022))))); // cheeks
  if(bit(8192.))c=mix(c,vC2*1.05,(1.-smoothstep(-.044,-.034,q.y-.35*max(0.,ax-.045)))*(1.-el(vec2(q.x,q.y+.066),vec2(.026,.0085))));
  float blink=shut?1.:step(.975,fract(uTime*.23+seed*7.))*1.;vec2 e=vec2(ax-.04,q.y-.006);
  if(blink<.5){c=mix(c,vec3(.8,.78,.75),el(e,vec2(.0185,.0158)));c=mix(c,vec3(.022,.016,.014)+.10*fract(seed*vec3(5.,3.,2.))*step(.6,seed),el(e+vec2(.0015,0.),vec2(.0112,.0142)));c=mix(c,vec3(1.),el(vec2(q.x-sign(q.x)*.04-.004,e.y-.005),vec2(.0036)));c=mix(c,vC*.45,ln(length(e/vec2(.0185,.0158))-1.,.07)*step(0.,e.y));}
  else c=mix(c,vC*.3,ln(e.y+.0+e.x*e.x*22.,.0018)*step(abs(e.x),.0165));
  c=mix(c,mix(vC2*.75,vC*.35,.25),ln(e.y-.0305+(ax-.04)*(ax-.036)*14.,.0036)*step(abs(e.x),.0205));
  float smile=2.2+2.*seed;c=mix(c,mix(vC*vec3(.62,.3,.28),vec3(.5,.07,.08),step(16.,mod(st,32.))*.6),ln(q.y+.069-q.x*q.x*smile*4.,.0032)*step(ax,.0265));
  if(mod(st,64.)>31.5){float gl=ln(length(e/vec2(.026,.022))-1.,.07);gl=max(gl,ln(e.y-.004,.0018)*step(ax,.015));c=mix(c,vec3(.03,.025,.03),gl);}
 }
}
else if(vSl>1.5&&vSl<2.5){ // tops
 float ax=abs(R.x);bool front=R.z>0.;
 if(bit(4194304.)){if(R.y<1.0&&R.z<-.02)discard;c=mix(c,c*.72,ln(R.y-1.405,.012));if(front){float bib=lt(ax-(R.y>1.02?.105:1.))*step(R.y,1.3);bib=max(bib,ln(ax-.085-(R.y-1.3)*.1,.012)*step(1.3,R.y));c=mix(c,vC2,bib);c=mix(c,vC2*.7,ln(R.y-1.01,.007)+ln(R.y-.86,.004)*step(ax,.1));}else c=mix(c,vC2,ln(R.y-1.01,.016));} // apron: bib, strings, pocket; behind it nothing hangs down
 else if(bit(512.)){c=vec3(.95,.38,.02);float b=max(ln(R.y-1.06,.022),ln(R.y-1.19,.022));b=max(b,ln(ax-.095,.018)*step(1.1,R.y));c=mix(c,vec3(.85,.87,.8),b);if(R.y<.94)c=vC;}
 else if(bit(256.)){float v=front?lt(ax*2.1+(R.y-1.42)*-1.*-.0-(R.y-1.22)*.32):0.;v*=step(1.22,R.y);c=mix(c,vec3(.86,.86,.84),v);c=mix(c,vC2,v*lt(ax-.016));if(front){c=mix(c,vec3(.75,.55,.18),max(el(vec2(ax-.045,mod(R.y,.085)-.042),vec2(.0095))*step(1.0,R.y)*step(R.y,1.2),0.));}c=mix(c,vec3(.75,.55,.18),ln(R.y-1.372,.006)*step(.11,ax));}
 else if(ts<.5){c=mix(c,c*.72,ln(R.y-1.405,.012));if(mod(st,3.)<1.&&front)c=mix(c,vC2,el(vec2(R.x,R.y-1.22),vec2(.05,.045)));}
 else if(ts<2.5){float w=.03+.2*max(0.,R.y-1.05)*.55;float v=front?lt(ax-w):0.;c=mix(c,vC2,v);c=mix(c,vC*.55,front?ln(ax-w-.004,.004):0.);c=mix(c,vC*.7,ln(R.y-.965,.004));} // open jacket
 else if(ts<3.5){float v=front?lt(ax-max(0.,(R.y-1.13)*.42)):0.;c=mix(c,vec3(.84,.84,.83),v);c=mix(c,vC2,v*lt(ax-(.014+.012*step(R.y,1.34)*smoothstep(1.36,1.15,R.y))));c=mix(c,vC*.5,front?ln(ax-max(0.,(R.y-1.13)*.42)-.028*smoothstep(1.13,1.25,R.y),.0025):0.);c=mix(c,vC*.4,front?el(vec2(R.x,mod(R.y,.08)-.04),vec2(.008))*step(R.y,1.13):0.);} // suit
 else if(ts<4.5){float s=step(.5,fract(R.y*13.));c=mix(vC,vC2,s*step(.99,R.y));} // breton stripes
 else if(ts<5.5){c=mix(c,c*.6,front?ln(R.x,.004):0.);c=mix(c,c*.78,front?ln(ax-.085-(1.1-R.y)*.25,.003)*step(R.y,1.12)*step(1.0,R.y):0.);c=mix(c,vC2,ln(ax-.028,.003)*(front?1.:0.)*step(1.26,R.y));} // hoodie
 else if(ts<6.5){float k=ln(R.y-1.23,.028);c=mix(c,vC2,k*(.4+.6*step(.5,fract(R.x*18.+floor(R.y*36.)*.5))));} // fair-isle jumper
 else {c=mix(c,vC2,front?lt(ax-(R.y-1.27)*.5)*step(1.27,R.y):0.);c=mix(c,c*.75,ln(R.y-.99,.006));}
}
else if(vSl>2.5&&vSl<3.5){if(bit(32.)&&bit(131072.))c=mix(vC2,vC*.6,.35);else{c=mix(c,vec3(.03,.02,.015),ln(R.y-.995,.013));c*=1.-.18*ln(abs(R.x)-.082,.004)*step(R.y,.75);}}
else if(vSl>3.5&&vSl<4.5){c=mix(c,vec3(.55,.53,.5),step(R.y,.018)*step(.05,c.r));pr=.5;}
else if(vSl>.5&&vSl<1.5){c*=.86+.28*sin(R.x*210.+R.y*40.)*sin(R.z*150.)*(1.-smoothstep(.002,.008,fwidth(R.x)));pr=.58;}
else if(vSl>4.5&&vSl<5.5)pr=.5;else if(vSl>5.5&&vSl<8.5)pr=.35;else if(vSl>9.5&&vSl<10.5){c=mix(c,vC*vec3(.35,.18,.1),ln(R.z-.066,.02));}
else if(vSl>12.5&&vSl<13.5)c=mix(c,vec3(.75,.55,.18),ln(R.y-${(HEAD_Y + .098).toFixed(3)},.006));
// soft self-occlusion: under the chin, armpits, between the legs
c*=mix(1.,.72,smoothstep(1.47,1.43,R.y)*step(1.37,R.y)*step(vSl,.5));c*=mix(1.,.8,smoothstep(.16,.13,abs(R.x))*0.);
if(vStyle<0.){c=vC;pr=.92;}
diffuseColor.rgb=c;
if(uStyle>.5&&uStyle<1.5){float lm=dot(c,vec3(.3,.6,.1));diffuseColor.rgb=mix(vec3(.80,.76,.70),vec3(.93,.90,.85),sqrt(lm));}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pr;')
      .replace('#include <emissivemap_fragment>', `{float hall=smoothstep(-66.,-60.,vW.x)*(1.-smoothstep(172.,186.,vW.x))*(1.-smoothstep(49.,54.,abs(vW.z)))*(1.-smoothstep(8.,24.,vW.y));totalEmissiveRadiance+=diffuseColor.rgb*(uGlow*hall*uNight*.55+vec3(1.,.8,.6)*(.05+(vIn>1.5?mix(.42,.55,uNight):vIn*mix(.16,.5,uNight))));if(vSl<.5||(vSl>10.5&&vSl<11.5))totalEmissiveRadiance+=diffuseColor.rgb*(.2-.08*uNight);/* light thrown back by the floor: every face can be read in the shade */if(vSl>5.5&&vSl<6.5&&bit(262144.)&&R.y<.9&&R.z<.056)totalEmissiveRadiance+=vec3(.25,.4,.6);}`); };
  mat.customProgramCacheKey = () => 'person';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = sh => { sh.vertexShader = vtx(sh).replace('#include <begin_vertex>', 'vec3 rp=position,rn=vec3(0.,1.,0.);bool hid=pHidden();if(!hid)rig(rp,rn);vec3 transformed=hid?vec3(0.,-999.,0.):rp;').replace('#include <project_vertex>', '#include <project_vertex>\nif(hid)gl_Position=vec4(2.,2.,2.,1.);'); };
  depth.customProgramCacheKey = () => 'personDepth';
  return { mat, depth };
}
