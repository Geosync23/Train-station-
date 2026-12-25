// TRAIN MATERIALS. The exterior is ONE opaque draw call per kind+livery: paintwork, lettering, windows (true interior mapping: a ray is traced into a virtual saloon behind each pane) and lamps are all resolved in the fragment shader.
import * as THREE from 'three';
import { patch, makeGlass, U } from '../kit.js';
// paint ids (stored in pbr.w)
export const PT = { window: 20, pearl: 21, crimson: 22, yellow: 23, teal: 24, red: 25, mint: 26, nightcoach: 27, nightloco: 28, teak: 29, label: 30, dest: 31, lamp: 32, fire: 33, tail: 34, grille: 35, screenglass: 36 };
// aTag motion codes: 1 door +z slides +x, 2 +z slides -x, 3 -z slides +x, 4 -z slides -x ; 1000+ wheel: 1000+round((px+15)*100)+r/2 ; 5000s rods ; 60 roof (lifts off in cutaway) ; 61 shell/partition (clipped) ; 62 corridor wall (clipped deep in side view)
export const wheelTag = (px, r) => 1000 + Math.round((px + 15) * 100) + r / 2;
export const VDECL = `
attribute vec4 iA;attribute vec4 iB;attribute vec2 suv;varying vec3 vCam;varying vec2 vSuv;flat varying vec4 vIB;flat varying vec4 vIA;
const float CRK=.33;const float CRX=.2;
void motion(inout vec3 p){float t=aTag;
 if(t>.5&&t<4.5){float zs=t<2.5?1.:-1.;float xs=(t<1.5||(t>2.5&&t<3.5))?1.:-1.;float o=zs>0.?iA.x:iA.y;p.z+=zs*.085*smoothstep(0.,.22,o);p.x+=xs*.70*smoothstep(.12,1.,o);}
 else if(t>999.&&t<4999.){float r=fract(t)*2.;float px=(floor(t)-1000.)/100.-15.;float a=-iA.z/r;float c=cos(a),s=sin(a);vec2 q=p.xy-vec2(px,r);p.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+vec2(px,r);}
 else if(t>4999.){float a=-iA.z/.92+(p.z<0.?1.5708:0.);vec2 o=CRK*vec2(cos(a),sin(a));if(t<5000.5){p.xy+=o;} // coupling rod: rides the cranks
  else if(t<5001.5){float w=clamp((p.x-2.3)/2.75,0.,1.);p.x+=o.x;p.y+=o.y*(1.-w);} // connecting rod
  else p.x+=o.x;} // crosshead and piston rod
}`;
const VERT = `motion(transformed);vSuv=suv;vIB=iB;vIA=iA;{
#ifdef USE_INSTANCING
mat4 kM=modelMatrix*instanceMatrix;
#else
mat4 kM=modelMatrix;
#endif
vCam=transpose(mat3(kM))*(cameraPosition-kM[3].xyz);}`;
export const FDECL = `
varying vec3 vCam;varying vec2 vSuv;flat varying vec4 vIB;flat varying vec4 vIA;uniform sampler2D uAtlas;uniform sampler2D uDest;
float eaa(float d){float f=fwidth(d)+1e-5;return 1.-smoothstep(-f*.6,f*.6,d);} // 1 inside
float lin(float d,float w){return eaa(abs(d)-w);}
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float bez(float x,float x0,float y0,float x1,float y1){float t=clamp((x-x0)/(x1-x0),0.,1.);return mix(y0,y1,t*t*(3.-2.*t));}
// ---- what you see through a window. style 1 airline seats 2 cafe 3 sleeper curtains 4 machinery 5 vestibule 6 dining 7 bays 8 cab
vec3 saloon(vec3 P,vec3 cam,int st,vec3 cloth,float load,float seed,float night){
 vec3 D=normalize(P-cam);float s=sign(P.z);vec3 warm=vec3(1.,.78,.52);float Y0=1.05,Y1=3.32;float lit=mix(.95,2.1,night);
 float tb=(-s*1.36-P.z)/D.z;vec3 H=P+D*tb;vec3 c;
 float tf=(Y0-P.y)/min(D.y,-1e-4),tc=(Y1-P.y)/max(D.y,1e-4);
 float tw=tb;int hit=0;if(D.y<0.&&tf<tw){tw=tf;hit=1;}if(D.y>0.&&tc<tw){tw=tc;hit=2;}H=P+D*tw;
 if(hit==1)c=mix(cloth*.35,vec3(.16,.12,.1),.4)*(.7+.3*smoothstep(1.4,.2,abs(H.z)));
 else if(hit==2){float strip=lin(abs(H.z)-.62,.07);c=vec3(.62,.58,.52)*.8+strip*vec3(2.6,2.1,1.5);}
 else{float wx=abs(fract(H.x/1.9)-.5);float win=smoothstep(.40,.36,wx)*smoothstep(1.92,1.98,H.y)*smoothstep(2.86,2.8,H.y);c=mix(vec3(.62,.54,.44)*(.55+.2*H.y/3.),mix(vec3(.42,.48,.52),vec3(.02,.03,.06),night)*mix(1.6,1.1,night)/lit,win);}
 c*=.55+.45*smoothstep(1.0,3.2,H.y);
 if(st==3){float cu=abs(fract(P.x/2.4+.5)-.5)*2.;float fold=.75+.25*sin(P.x*46.);float open=.35+.35*hh(vec2(floor(P.x/2.4+.5),seed*9.));if(cu>open)c=mix(c,vec3(.55,.36,.16)*fold*1.1,.95);else{if(H.y<1.9)c=mix(c,vec3(.75,.7,.62),.8);}}
 else if(st==4){float g=.5+.5*sin(P.x*8.)*sin(P.y*9.);c=vec3(.05,.055,.06)*(1.+g);}
 else if(st==5){if(hit==0)c=mix(c,vec3(.55,.5,.42)*.6,lin(fract(H.x/1.9)-.02,.03));if(hit==1)c*=.6;}
 else if(st==8){float con=step(P.y+D.y*.5/max(abs(D.x),.2),1.95);c=mix(c*.6,vec3(.03,.035,.045),con);}
 else{ float pitch=st==2||st==6?2.1:st==7?1.:1.;
  for(int k=3;k>=0;k--){float z=k==0?s*1.02:k==1?s*.56:k==2?-s*.56:-s*1.02;float t=(z-P.z)/D.z;if(t<0.||t>tw)continue;vec3 q=P+D*t;float cell=floor(q.x/pitch),x=(fract(q.x/pitch)-.5)*pitch;float h=q.y-1.05;vec3 cl=cloth*(k==0?.5:k==1?.75:.95);
   float id=hh(vec2(cell,float(k)+seed*13.+(P.z>0.?0.:7.)));float dir=st==7?(mod(cell,2.)<.5?1.:-1.):1.;
   if(st==2||st==6){float tab=eaa(max(abs(h-.72)-.03,abs(x)-.36));float leg=eaa(max(abs(x)-.03,h-.7));c=mix(c,vec3(.85,.8,.72)*.8,max(tab,leg*.5));vec2 lp=vec2(x-.0,h-.95);c=mix(c,vec3(3.2,2.0,.95),eaa(length(lp*vec2(1.,1.2))-.075));x=abs(x)-.68;dir=-1.;}
   float back=rbox(vec2(x+dir*.2,h-.68),vec2(.10,.55),.08);float sq=rbox(vec2(x-dir*.03,h-.38),vec2(.25,.09),.05);float seat=min(back,sq);c=mix(c,cl*(.6+.5*h),eaa(seat));if(st==1)c=mix(c,vec3(.82,.8,.76)*.7,eaa(rbox(vec2(x+dir*.19,h-1.1),vec2(.085,.12),.05)));
   if(id<load){vec3 coat=.25+.55*fract(vec3(id*7.3,id*13.7,id*23.1)/max(load,.05));coat=mix(coat,vec3(dot(coat,vec3(.33)))*vec3(1.1,.85,.7),.62*night);vec2 b=vec2(x+dir*.04,h);float body=rbox(b-vec2(0.,.72),vec2(.13,.29),.11),leg=rbox(b-vec2(dir*.2,.52),vec2(.24,.07),.07);c=mix(c,coat*coat*.8,eaa(min(body,leg)));c=mix(c,mix(vec3(.75,.5,.36),vec3(.28,.16,.1),step(.6,fract(id*31.))),eaa(length((b-vec2(dir*.02,1.17))*vec2(1.1,.95))-.105));vec2 f=vec2((b.x-dir*.02)*dir,b.y-1.17);vec3 hair=mix(vec3(.07,.05,.04),vec3(.5,.3,.12),fract(id*57.)*fract(id*91.));float hd=max(length((f-vec2(-.018,.022))*vec2(1.,.95))-.112,f.x*.8-f.y+.03);c=mix(c,hair,eaa(hd));vec3 sk=mix(vec3(.75,.5,.36),vec3(.28,.16,.1),step(.6,fract(id*31.)));c=mix(c,sk*1.04,eaa(length(f-vec2(.107,-.012))-.017));c=mix(c,vec3(.03,.02,.02),eaa(length(f-vec2(.066,.01))-.0125));c=mix(c,sk*.5,eaa(max(abs(f.y+.052)-.005,abs(f.x-.075)-.018)));c=mix(c,sk*.8,eaa(length((f-vec2(-.02,-.008))*vec2(1.3,1.))-.02));}}
 }
 return c*warm*lit;}
// ---- visor / windscreen masks shared with the cutaway shell (negative = glass)
float screenMask(int id,vec3 P){
 if(id==21||id==22){float lo=bez(P.x,4.2,1.93,8.2,2.18);lo=mix(lo,2.02,smoothstep(8.2,10.,P.x));float rf=6.55-.9*pow(abs(P.z)/1.45,2.2);return max(max(lo-P.y,rf-P.x),P.x-9.55+.30*P.z*P.z);}
 if(id==23||id==24)return max(max(1.98-P.y,P.y-3.16+.05*P.z*P.z),8.62-P.x+.0);
 if(id==25||id==26)return max(max(1.95-P.y,P.y-3.08+.04*P.z*P.z),max(abs(P.z)-1.27,7.9-abs(P.x)));
 if(id==28)return max(max(2.32-P.y,P.y-3.16+.03*P.z*P.z),max(abs(P.z)-1.24,7.35-abs(P.x)));
 return 1.;}
void paint(int id,vec3 P,vec3 N,inout vec3 c,inout float r,inout vec3 em,float lead){
 float az=abs(P.z);
 if(id==21||id==22){bool cr=id==22;vec3 base=cr?vec3(.42,.012,.03):vec3(.80,.80,.78),st=cr?vec3(.86,.62,.30):vec3(.62,.012,.045),st2=cr?vec3(.80,.78,.74):vec3(.05,.10,.16);
  c=base;r=.24;bool nose=P.x>1.&&lead!=9.;
  float cx=nose?bez(P.x,2.,1.36,8.6,1.60)+bez(P.x,8.6,0.,11.,-.62):1.36;float th=nose?mix(.085,.235,smoothstep(1.,8.4,P.x))*mix(1.,.12,smoothstep(8.6,10.9,P.x)):.085;
  float side=smoothstep(.75,.55,abs(N.y));
  c=mix(c,st,lin(P.y-cx,th)*1.);c=mix(c,st2,lin(P.y-cx+th+.055,.018)); // sweeping stripe and pinstripe
  c=mix(c,vec3(.07,.075,.085),eaa(P.y-.74+.0)*1.);c=mix(c,st,lin(P.y-.765,.014)); // dark sill
  float roof=eaa(3.36-P.y);float rx=nose?eaa(P.x-6.4+az*.9):1.;c=mix(c,vec3(.33,.35,.38),roof*rx);if(roof*rx>.5)r=.45;
  float lo=nose?bez(P.x,4.2,1.93,8.2,2.18):1.93;float band=max(max(lo-P.y,P.y-2.93),(nose?P.x-7.2:-1.));if(nose)band=min(band,screenMask(id,P));
  float b=eaa(band);c=mix(c,vec3(.010,.012,.016),b);r=mix(r,.07,b);
  if(nose){float yl=bez(P.x,8.0,2.02,10.55,1.18);float led=max(abs(P.y-yl)-.030,max(8.55-P.x,P.x-10.25));float hz=max(abs(P.y-yl)-.075,max(8.4-P.x,P.x-10.4));c=mix(c,vec3(.012),eaa(hz));r=mix(r,.08,eaa(hz));em+=eaa(led)*(lead>0.?vec3(5.2,5.4,6.):lead<0.?vec3(1.7,.012,.01):vec3(.12));
   c*=1.-.65*lin(P.x-10.18-.10*az,.006)*step(P.y,1.5);} // coupler hatch seam
  c*=1.-.35*lin(P.y-1.02,.004);}
 else if(id==23||id==24){bool y=id==23;vec3 A=y?vec3(.93,.50,.022):vec3(.012,.26,.27),B=y?vec3(.045,.05,.06):vec3(.86,.80,.66),W=vec3(.80,.79,.75);
  c=A;r=.3;float roof=eaa(3.24-P.y);c=mix(c,W,eaa(3.08-P.y));c=mix(c,vec3(.36,.38,.4),roof);
  c=mix(c,vec3(.014,.016,.02),eaa(max(1.9-P.y,P.y-2.98)));if(P.y>1.9&&P.y<2.98)r=.09;
  c=mix(c,W,lin(P.y-1.02,.05));c=mix(c,vec3(.05,.055,.065),eaa(P.y-.86));c=mix(c,B,lin(P.y-1.80,.022));
  if(P.x>8.05){float m=rbox(vec2(P.z,P.y-2.32),vec2(1.42,1.02),.34);float q=eaa(m);c=mix(c,vec3(.012,.014,.018),q);r=mix(r,.07,q);c=mix(c,A,eaa(max(P.y-1.22,8.4-P.x))*0.);
   vec2 e=vec2(az-1.02,P.y-1.56);float bar=rbox(e,vec2(.24,.045),.04),bar2=rbox(e-vec2(.19,.10),vec2(.05,.14),.045);float L=max(eaa(bar),eaa(bar2));em+=L*(lead>0.?vec3(5.,5.1,5.4):lead<0.?vec3(1.7,.012,.01):vec3(.14));
   c=mix(c,vec3(.75),.9*lin(rbox(vec2(P.z,P.y-1.02),vec2(.5,.10),.1),.010));}
 }
 else if(id==25||id==26){bool rd=id==25;vec3 A=rd?vec3(.60,.028,.025):vec3(.20,.52,.40),W=vec3(.86,.79,.62);float ax=abs(P.x);
  float w=1.84;if(P.x>7.6)w=1.84-.42*pow(clamp(1.-az/1.45,0.,1.),1.3); // the paint line dips into a smile across the face
  c=mix(W,A,eaa(P.y-w));c=mix(c,rd?vec3(.78,.55,.2):vec3(.93,.90,.82),lin(P.y-w-.0,.022));r=.28;c=mix(c,vec3(.40,.40,.385),eaa(3.27-P.y));
  c=mix(c,vec3(.04,.042,.05),eaa(P.y-.80));
  if(P.x>7.6){float m=screenMask(id,P);c=mix(c,vec3(.015),eaa(m-.05));c=mix(c,vec3(.018,.022,.028),eaa(m));r=mix(r,.06,eaa(m));c=mix(c,vec3(.02),lin(P.z,.028)*eaa(m-.05));}
 }
 else if(id==27||id==28){vec3 A=vec3(.014,.030,.105),G=vec3(.80,.52,.18);c=A;r=.2;c=mix(c,vec3(.006,.012,.045),eaa(P.y-1.60));
  if(id==27){c=mix(c,G,lin(P.y-1.60,.011));c=mix(c,G,lin(P.y-1.655,.004));c=mix(c,G,lin(P.y-3.06,.011));c=mix(c,G,lin(P.y-1.0,.009));c=mix(c,vec3(.17,.19,.22),eaa(3.25-P.y));if(P.y>3.25)r=.5;}
  else{float sw=1.42+.30*sin(P.x*.19)+.0;c=mix(c,G,lin(P.y-sw,.03));c=mix(c,G,lin(P.y-sw-.085,.009));c=mix(c,vec3(.17,.19,.22),eaa(3.42-P.y));
   if(abs(P.x)>7.2){float m=screenMask(id,P);c=mix(c,vec3(.01),eaa(m-.06));r=mix(r,.06,eaa(m-.06));c=mix(c,vec3(.02),lin(P.z,.03)*eaa(m));c=mix(c,vec3(.66,.02,.02),eaa(max(P.y-1.02,7.9-abs(P.x))));}}
  // a drift of tiny gold stars along the lower panel
  if(P.y<1.56&&P.y>1.04&&az>1.){vec2 g=vec2(P.x*1.6+(P.z>0.?0.:3.),P.y*3.2);vec2 ci=floor(g),f=fract(g)-.5;float h=hh(ci+7.);vec2 o=(vec2(hh(ci+1.3),hh(ci+4.1))-.5)*.6;vec2 d=(f-o)*vec2(.625,.3125);float rr=length(d),an=atan(d.y,d.x);float star=rr-(.012+.018*h)*(.62+.38*cos(an*(h>.5?5.:4.)));if(h>.35)c=mix(c,G*1.1,eaa(star));}
 }
 else if(id==29){float pl=P.x/.42;float k=hh(vec2(floor(pl),3.+sign(P.z)));float gr=vn(vec2(P.x*30.,P.y*2.2+k*9.));c=mix(vec3(.30,.115,.03),vec3(.46,.20,.055),.35*k+.5*gr);r=.26;if(P.y<1.78||P.y>2.96){vec2 q=vec2((fract(pl)-.5)*.42,P.y<1.78?P.y-1.44:P.y-3.06);float bx=rbox(q,vec2(.178,P.y<1.78?.27:.05),.02);c*=1.-.45*lin(bx,.007);c=mix(c,vec3(.78,.55,.2),.8*lin(bx+.02,.0035));}c=mix(c,vec3(.78,.55,.2),lin(P.y-1.79,.005));c=mix(c,vec3(.03,.025,.02),eaa(P.y-1.10));}
 else if(id==35){float s=fract(P.y*16.);c*=.35+.85*smoothstep(.15,.6,s);}
}`;
const FRAG = `{int id=int(vPbr.w+.5);
if(id==20){int st=int(vPbr.z*8.+.5);vec3 ip=saloon(kP,vCam,st,diffuseColor.rgb,vIB.x,vIB.y,uNight);vec3 V=normalize(vCam-kP);float ndv=clamp(abs(V.z),0.,1.);float fr=pow(1.-ndv,3.);kE+=ip*vec3(.80,.9,.88)*(1.-fr)*mix(.9,1.,uNight);diffuseColor.rgb=vec3(.012,.016,.018);kR=.045;if(st==5)kE=ip*.8;}
else if(id==30){if(vPbr.x>1.5)paint(int(vPbr.x+.5),kP,vON,diffuseColor.rgb,kR,kE,9.);vec4 t=texture2D(uAtlas,vSuv);diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb/max(t.a,.01),t.a);kR=vPbr.x>1.5?kR:vPbr.x;kE+=t.rgb*t.a*vPbr.z*mix(.5,1.2,uNight);}
else if(id==31){vec2 w=vSuv;float k=vIB.z;vec2 uv=vec2((mod(k,2.)+w.x)*.5,1.-(floor(k*.5)+w.y)/16.);vec4 t=texture2D(uDest,uv);vec2 g=fract(w*vec2(110.,18.))-.5;float dt=mix(1.,smoothstep(.55,.2,length(g)),1.-smoothstep(.2,.6,fwidth(w.x)*110.));diffuseColor.rgb=vec3(.008);kE+=t.rgb*3.4*dt;kR=.2;}
else if(id==32){float L=vIA.w;vec3 on=L>.5?vec3(6.,5.7,4.9):L<-.5?vec3(.35,.3,.28):vec3(.35,.33,.3);kE+=on*diffuseColor.rgb;kR=.1;}
else if(id==34){kE+=vIA.w<-.5?vec3(1.7,.012,.01):vec3(.05,.0,.0);}
else if(id==33){float f=.75+.25*sin(uTime*11.+kP.z*7.)*sin(uTime*7.3+kP.x*9.);kE+=diffuseColor.rgb*f*3.;}
else if(id>20){paint(id,kP,vON,diffuseColor.rgb,kR,kE,vIA.w);}
if(uStyle>.5&&uStyle<1.5&&id>20&&id<30){float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.80,.76,.70),vec3(.93,.90,.85),sqrt(lm)),.55);kR=max(kR,.5);}}`;
const EMIS = `totalEmissiveRadiance+=diffuseColor.rgb*.035;if(int(vPbr.w+.5)>=20&&int(vPbr.w+.5)!=30)totalEmissiveRadiance-=diffuseColor.rgb*vPbr.z*mix(.35,1.,uNight);`;
// a train without power: iB.w runs from .5 (dark) to 1 (lit), its sign is the cut side
const DARK = `{float pw=clamp(abs(vIB.w)*2.-1.,0.,1.);if(pw<.99)totalEmissiveRadiance*=mix(mix(vec3(.16,.18,.2),vec3(.02,.03,.055),uNight),vec3(1.),pw);}`;
export const TU = { uAtlas: { value: null }, uDest: { value: null } };
export function exteriorMaterial() { return patch(new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 1.15 }), { local: true, key: 'trainExt', vdecl: VDECL, vert: VERT, fdecl: FDECL + 'uniform float uLamp;', frag: FRAG, emis: EMIS + DARK + 'if(uLamp<.99)totalEmissiveRadiance*=mix(vec3(.03,.04,.07),vec3(1.),uLamp);', uniforms: { ...TU, uLamp: CU.uLamp } }); }
// ---- cutaway. uCut: x mode (1 iso, 2 side), y opening 0..1, z near side ±1 (world→car handled per instance through iB.w sign), w 1 = somebody sits in the cab: parts tagged 64 step aside for the detailed desk
export const CU = { uCut: { value: new THREE.Vector4(1, 0, 1, 0) }, uCoral: { value: new THREE.Color('#ff5a47') }, uLamp: { value: 1 } };
const CUTV = VERT + `vCutSide=sign(iB.w)*(iB.x>.5?2.:1.); /* 2: closed, seen from outside, however far another train is open */ vRoof=0.;if(aTag>59.5&&aTag<60.5&&uCut.x<1.5&&iB.x<.5){float k=smoothstep(0.,1.,uCut.y);transformed.y+=k*2.6;vRoof=k;}`;
const CUTD = `flat varying float vCutSide;varying float vRoof;uniform vec4 uCut;`;
export const CLIP = `
bool clipped(vec3 P,float tag,float side,float roofK,vec2 fc){ if(tag>63.5&&tag<64.5)return uCut.w>.5&&abs(side)<1.5; if(tag<59.5&&!(tag>.5&&tag<4.5))return false;float k=abs(side)>1.5?0.:uCut.y,zs=P.z*sign(side);
 if(uCut.x<1.5){ if(tag>59.5&&tag<60.5){float n=fract(52.9829189*fract(dot(floor(fc),vec2(.06711056,.00583715))));return n<smoothstep(.15,.95,roofK);}
  float e=smoothstep(.1,1.,k);float yn=1.87;float yt=mix(yn,3.3,smoothstep(-1.15,1.2,-zs));if(zs>1.30)yt=yn;float y=mix(4.3,yt,e);return P.y>y;}
 float e=smoothstep(0.,1.,k);float zc=tag>61.5&&tag<62.5?.30:1.335;return zs>zc&&P.y>mix(4.3,1.0,e)&&P.y>.80;}`;
export function cutMaterial() { const m = patch(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 1 }), { local: true, key: 'trainCut', vdecl: VDECL + CUTD, vert: CUTV, fdecl: FDECL + CUTD + 'uniform vec3 uCoral;uniform float uLamp;float gCap;' + CLIP,
  frag: `if(clipped(kP,vTag,vCutSide,vRoof,gl_FragCoord.xy))discard;gCap=0.;{int sid=int(vPbr.w+.5);if(sid>20&&sid<29&&screenMask(sid,kP)<-.03&&vIA.w<8.&&!(sid<23&&kP.x<6.0))discard;if(!gl_FrontFacing&&(sid==30||sid==31))discard;}` + FRAG + `if(!gl_FrontFacing&&vTag>.5&&vTag<99.){diffuseColor.rgb=vec3(0.);kR=1.;kE=vec3(0.);gCap=vTag<62.5?1.:0.;if(gCap<.5)diffuseColor.rgb=vec3(.012);}`,
  emis: EMIS + `if(gCap>.5)totalEmissiveRadiance=uCoral*mix(.8,.42,uNight);else if(kP.y>1.0&&abs(kP.z)<1.4){float seen=vIB.x>.5&&vIB.y>-.5?1.:0.;float ao=smoothstep(1.0,1.55,kP.y)*.45+.55;ao*=1.-.25*smoothstep(1.0,1.38,abs(kP.z));diffuseColor.rgb*=ao;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.82,.6)*mix(.30+.28*seen,.62-.1*seen,uNight);}${DARK}if(uLamp<.99){totalEmissiveRadiance*=mix(vec3(.05,.07,.12),vec3(1.),uLamp);}`, uniforms: { ...TU, ...CU } });
  return m; }
export function cutGlass() { return makeGlass({ local: true, key: 'trainCut', vdecl: VDECL + CUTD, vert: CUTV, fdecl: FDECL + CUTD + CLIP, frag: `if(clipped(kP,61.,vCutSide,vRoof,gl_FragCoord.xy))discard;{int sid=int(vPbr.w+.5);if(sid>20&&sid<29){if(screenMask(sid,kP)>-.03||(sid<23&&kP.x<6.0)||vIA.w>8.)discard;kR=.05;diffuseColor.rgb=vec3(.05,.08,.10);}
// from outside: clear when you stand in front of it, a mirror towards the edge of the view
if(vIB.x>.5&&abs(kP.z)>1.2&&abs(vCam.z)>abs(kP.z)){float fr=1.-clamp(abs(normalize(vCam-kP).z),0.,1.);diffuseColor.rgb=mix(vec3(.10,.14,.17),vec3(.5,.58,.64),fr*(1.-uNight));diffuseColor.a=.06+.75*pow(fr,2.6);kR=.05;}}`, uniforms: { ...TU, ...CU } }); }
export function cutDepth() { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = sh => { Object.assign(sh.uniforms, CU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTag;attribute vec4 iB;varying vec3 vOP;varying float vTag;' + CUTD).replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;vTag=aTag;vCutSide=sign(iB.w)*(iB.x>.5?2.:1.);vRoof=iB.x>.5?0.:smoothstep(0.,1.,uCut.y);'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;varying float vTag;' + CUTD + CLIP).replace('void main() {', 'void main() {\nif(clipped(vOP,vTag,vCutSide,vRoof,gl_FragCoord.xy))discard;if(uCut.x<1.5&&vTag>59.5&&vTag<60.5&&uCut.y>.3&&abs(vCutSide)<1.5)discard;'); }; d.customProgramCacheKey = () => 'trainCutDepth'; return d; }
