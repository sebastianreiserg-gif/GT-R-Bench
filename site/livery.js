// Paint schemes. Drawn in the fragment shader from each point's rest position on the car (inches),
// so lines stay sharp at any zoom and panels keep their share of the design when they open.
import * as THREE from 'three';
import {ARC} from './arc.js';
export const LIV=[['white','White'],['heritage','Heritage'],['r40','Robertson #40'],['fenrir','Fenrir'],['badger','Coat of arms'],['photo','Blue, as in your photos']];
const N={white:0,heritage:1,r40:2,fenrir:3,badger:4,photo:5};
export const LIVT={
 photo:'The blue car from the photos you sent: deep metallic blue, twin satin gray stripes and dark bronze-gray wheels. Matched by eye, not from a paint code.',
 white:'Basic solid white, no metallic.',
 heritage:'After the 2006 Ford GT Heritage Edition: light blue, orange nose and center stripe with a thin dark edge, blank white roundels as Ford delivered it. Paint names to order by: Heritage Blue, Ford code GL (BASF WH738989), and Epic Orange (BASF WH731465). Owners’ forum numbers, so check them with the paint shop. No screen values are published for them, so the shades here are matched by eye.',
 r40:'After Robertson Racing’s number 40 Ford GT-R: silver #C0C0C0, red lower sides, black slashes, white number boards and dark wheels. Redrawn by eye from photos of a scale model. Sponsor and team logos are left off.',
 fenrir:'Your GT40 livery, moved onto this body: silver #C0C0C0, red #FF2400, black #000000, red wheels, no number circles. The silver has a glossy metallic finish. The red side line clears this car’s wheel arches and headlights, then comes down behind the rear wheel, turns the corner and runs straight across the tail under the lamps.',
 badger:'Your coat of arms as a Le Mans paint job, in the codes from your flat shield art: blue #0F47AF, red #DA121A, gold #FCDD09. The silver is your pale gray #D5D8DA with a metallic finish, because heraldry treats silver and white as the same color. Seen from above, the red stripe and the band over the roof make the Latin cross potent, with a closed bar at each end and the foot at the nose. A gold pinstripe runs inside the red. The three equal lines on each side are the Trinity. They climb with the blue and each comes to its own point at the edge of the tail. Your thunderbolt is there too, as a forked lightning streak, tone on tone in the blue ahead of the rear wheel.'};
export const LIVW={photo:[0x6a645d,.42,.9],white:[0xd9dbdd,.24,.9],heritage:[0xd9dbdd,.24,.9],r40:[0x3a3d42,.35,.75],fenrir:[0xff2400,.32,.1],badger:[0x2b3038,.28,.85]};
export const HASNUM=k=>k=='heritage'||k=='r40';
// smooth curve through points, baked to a table
function table(P,a,b,n){const r=[],m=P.map((p,i)=>{const q=P[Math.max(0,i-1)],s=P[Math.min(P.length-1,i+1)];return(s[1]-q[1])/(s[0]-q[0])});for(let k=0;k<n;k++){const x=a+(b-a)*k/(n-1);let i=0;while(i<P.length-2&&x>P[i+1][0])i++;const[p,q]=[P[i],P[i+1]],h=q[0]-p[0],t=Math.min(1,Math.max(0,(x-p[0])/h)),t2=t*t,t3=t2*t;r.push((2*t3-3*t2+1)*p[1]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*q[1]+(t3-t2)*h*m[i+1])}return r}
const SIDE=table([[-46,16.6],[-32,16.7],[-26,17.6],[-19,21.2],[-13,25],[-6,27.8],[-1,28.5],[6,27.9],[14,25.3],[22,21.8],[30,18.4],[42,14.6],[55,12.6],[62,12],[69,12.4],[76,14],[83,17.2],[90,22.4],[96,27],[104,30.4],[111,31.2],[117,30.2],[122,27.4],[126,24.1],[129,21.5],[131,19.7],[133,17.9],[134.5,17.1],[137,16.9],[146,16.9]],-46,146,193);
const NOSE_F=table([[0,42],[6.3,30],[6.9,24.6],[7.9,23.1],[10,21.6],[13,19.9],[17,18.1],[22,17],[27,16.6],[31,16.6],[40,16.6]],0,40,81);
const NOSE_H=table([[0,40],[6.4,30],[7,25],[8,22.6],[10,20],[13,18],[17,16.6],[21,15.7],[26,15.1],[40,15]],0,40,81);
// coat of arms: the edge of the blue climbs along the side, front wheel to tail (height by z)
const MY=table([[-46,15.2],[-8,15.2],[4,9.3],[14,9.35],[21.3,9.55],[29,10.35],[36,11.5],[52,14.5],[66,17.9],[78,21.6],[88,25.2],[95,27.7],[103,30],[111,30.9],[118,30.1],[125,28.9],[132,28.05],[138,28],[146,28]],-46,146,193);
// all curve data sits in one small texture: phones may allow only 224 shader constants
const DATA=(()=>{const a=new Float32Array(256*2*4);for(let i=0;i<193;i++){a[i*4]=SIDE[i];a[(256+i)*4]=MY[i]}for(let i=0;i<81;i++){a[i*4+1]=NOSE_F[i];a[i*4+2]=NOSE_H[i]}const t=new THREE.DataTexture(a,256,2,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t})();
const ARCT=(()=>{const t=new THREE.DataTexture(Uint16Array.from(ARC.v,v=>THREE.DataUtils.toHalfFloat(v/16)),ARC.nu,ARC.nz+ARC.nb,THREE.RGFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const U={uDat:{value:DATA},uArc:{value:ARCT},uLiv:{value:0},uNum:{value:1},
 cBlue:{value:new THREE.Color(0x62bfdd)},cOra:{value:new THREE.Color(0xf0501a)},cNavy:{value:new THREE.Color(0x10202c)},
 cSil:{value:new THREE.Color(0xc0c0c0)},cRed:{value:new THREE.Color(0xff2400)},cR40:{value:new THREE.Color(0xc4161f)},cAz:{value:new THREE.Color(0x0f47af)},cMan:{value:new THREE.Color(0xd5d8da)},cInk:{value:new THREE.Color(0x0c1f3f)},cGold:{value:new THREE.Color(0xfcdd09)},cGul:{value:new THREE.Color(0xda121a)},cBlk:{value:new THREE.Color(0x000000)},cPh:{value:new THREE.Color(.006,.022,.42)},cWht:{value:new THREE.Color(0xf4f4f1)}};
// lightning: a zigzag with sharp mitred corners, and two forks that grow out of its lower points. [z, height, half width]
const LM=[[25,4.9,0],[44,8.8,.5],[41.5,6.25,.55],[60.5,12.3,.66],[57.8,9.3,.68],[75.5,16.4,.68],[72.7,12.5,.64],[87.3,21.2,.5],[85,17.8,.4],[95.3,25.9,0]];
const edge=(C,g)=>C.map((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(C.length-1,i+1)],u=(x,y)=>{const l=Math.hypot(y[0]-x[0],y[1]-x[1])||1;return[(y[0]-x[0])/l,(y[1]-x[1])/l]},e=i?u(a,p):u(p,b),f=i<C.length-1?u(p,b):e,n=[-e[1]-f[1],e[0]+f[0]],l=Math.hypot(...n)||1,k=g*p[2]/Math.max(.3,(n[0]*-e[1]+n[1]*e[0])/l);return[p[0]+n[0]/l*k,p[1]+n[1]/l*k]});
const UP=edge(LM,1),LO=edge(LM,-1),BM=[...UP,...LO.slice(1,-1).reverse()];
const along=(a,b,t)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]};
// a fork starts on the lower corner itself: one edge leaves from the very point, the other from the main bolt's edge just behind it
const fork=(i,ez,ey)=>{const c=LO[i],r=along(c,LO[i+1],2.6),x=c[0],y=c[1],a=(ez-x)/18.6,h=(y-ey)/4.75,q=(u,v)=>[x+u*a,y-v*h];return[r,q(11.4,1.15),q(8.9,2.75),[ez,ey],q(6.9,3.05),q(9.1,1.6),c,[(c[0]+r[0])/2+.1,(c[1]+r[1])/2+.55]]},BF=fork(4,79.5,4.7),BG=fork(6,88.6,6.6);   // tips stay about 4 in from the wheel opening and 2 in above the bottom edge
const gl=(n,A)=>`const vec2 ${n}[${A.length}]=vec2[${A.length}](${A.map(p=>`vec2(${p.map(v=>v.toFixed(3)).join(',')})`).join(',')});`;
const DEF=`
varying vec3 vCar;varying vec3 vCn;varying float vLow;
uniform int uLiv;uniform float uNum;uniform highp sampler2D uDat;uniform highp sampler2D uArc;
#define DAT(I,R) texelFetch(uDat,ivec2(I,R),0)

float livM=0.;
uniform vec3 cPh;
uniform vec3 cBlue,cOra,cAz,cMan,cInk,cGold,cGul,cNavy,cSil,cRed,cR40,cBlk,cWht;
float cv(float d){return clamp(.5-d/clamp(fwidth(d),1e-4,1.2),0.,1.);}
vec2 tabS(float z){float t=clamp(z+46.,0.,191.99);int i=int(t);float a=DAT(i,0).r,b=DAT(i+1,0).r;return vec2(mix(a,b,t-float(i)),b-a);}
vec2 tabF(float x){float t=clamp(x*2.,0.,79.99);int i=int(t);float a=DAT(i,0).g,b=DAT(i+1,0).g;return vec2(mix(a,b,t-float(i)),(b-a)*2.);}
vec2 tabH(float x){float t=clamp(x*2.,0.,79.99);int i=int(t);float a=DAT(i,0).b,b=DAT(i+1,0).b;return vec2(mix(a,b,t-float(i)),(b-a)*2.);}
// true width on the surface: divide by the gradient left after removing the part along the normal
float onS(float f,vec3 g,vec3 n){float k=dot(g,n);return f/sqrt(max(dot(g,g)-k*k,.04));}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
float rbox(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
#define POLY(NAME,CNT) float NAME(vec2 p,vec2 v[CNT]){float d=dot(p-v[0],p-v[0]),s=1.;for(int i=0,j=CNT-1;i<CNT;j=i,i++){vec2 e=v[j]-v[i],w=p-v[i];vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
POLY(poly5,5)
POLY(poly12,12)
POLY(boltM,${BM.length})
POLY(boltF,${BF.length})
${gl('BM',BM)}
${gl('BF',BF)}
${gl('BG',BG)}
vec2 tabM(float z){float t=clamp(z+46.,0.,191.99);int i=int(t);float a=DAT(i,1).r,b=DAT(i+1,1).r;return vec2(mix(a,b,t-float(i)),b-a);}
float forty(vec2 p){float a=min(seg(p,vec2(-1.2,-4.),vec2(-1.2,4.)),min(seg(p,vec2(-1.2,4.),vec2(-5.,-1.6)),seg(p,vec2(-5.,-1.6),vec2(-.1,-1.6))))-.72;float b=abs(rbox(p-vec2(3.2,0.),vec2(2.05,4.),2.05))-.72;return min(a,b);}
vec2 arc(vec3 p){vec2 s=vec2(104.,164.);vec2 a=texture(uArc,vec2((p.y+32.-abs(p.x))*2.+.5,clamp(p.z-78.,0.,63.)+.5)/s).rg,b=texture(uArc,vec2((p.y-4.)*2.+.5,64.+clamp(p.z-2.,0.,99.)+.5)/s).rg;return mix(b,a,smoothstep(82.,92.,p.z));}
vec4 livery(vec3 p,vec3 n,vec3 base){           // rgb, metalness
  float ax=abs(p.x),sg=p.x<0.?-1.:1.;vec3 c=base;float m=.02;
  bool rear=p.z>126.&&(n.z>.55||(p.z>131.&&ax<31.2&&p.y<18.2)),side=ax>30.&&!rear;
  vec2 q=vec2(p.x<0.?p.z:-p.z,p.y);             // reads left to right on both sides
  if(uLiv==1){
    c=cBlue;m=.02;float d=ax-7.;
    if(p.z<-25.){vec2 h=tabH(ax);d=onS(p.y-h.x,vec3(-h.y*sg,1.,0.),n);if(ax<6.4)d=-1.;}
    else if(p.z<-2.&&ax>30.)d=onS(p.y-15.,vec3(0.,1.,0.),n);
    else if(p.z<-2.&&p.y<15.)d=-1.;
    c=mix(c,cNavy,cv(d-.22));float o=cv(d);c=mix(c,cOra,o);m*=1.-o;
    if(uNum>.5){float r=99.;
      if(side&&p.y<30.)r=length(vec2(p.z-57.,p.y-19.8))-7.4;
      else if(n.y>.3&&p.z<8.&&p.z>-20.)r=length(vec2(p.x,p.z+6.5))-7.2;
      else if(n.y>.3&&p.z>100.)r=length(vec2(p.x+24.,p.z-116.))-7.;
      float w=cv(r);c=mix(c,cWht,w);m*=1.-w;}
  }else if(uLiv==2){
    c=cSil;m=.45;float w=0.;
    if(side&&p.z>8.&&p.z<100.){vec2 s=p.zy;
      float r=min(poly5(s,vec2[5](vec2(8.,16.6),vec2(43.,19.2),vec2(63.,20.4),vec2(47.5,7.),vec2(8.,5.))),p.y-(10.+.055*(p.z-50.)));
      float b=poly12(s,vec2[12](vec2(8.,18.6),vec2(43.,21.4),vec2(73.5,26.4),vec2(65.5,17.6),vec2(74.,18.),vec2(64.,14.5),vec2(100.,16.4),vec2(100.,13.),vec2(51.3,10.3),vec2(64.6,21.2),vec2(43.,19.6),vec2(8.,17.)));
      float k=cv(b);c=mix(c,cBlk,k);m*=1.-k;w=cv(r-.5);c=mix(c,cWht,w);m*=1.-w;k=cv(r);c=mix(c,cR40,k);
    }else if(p.z>=100.&&(side||(n.z<.7&&ax>30.1&&p.z<131.6+max(0.,p.y-13.)*.62))){float l=16.+.42*(p.z-118.),f=onS(p.y-l,vec3(0.,1.,-.42),n);
      float k=cv(f-1.7);c=mix(c,cBlk,k);m*=1.-k;w=cv(f-.5);c=mix(c,cWht,w);m*=1.-w;c=mix(c,cR40,cv(f));
    }else if(p.z<-8.){float f=onS(p.y-9.4,vec3(0.,1.,0.),n);
      float k=cv(f-1.7);c=mix(c,cBlk,k);m*=1.-k;w=cv(f-.5);c=mix(c,cWht,w);m*=1.-w;c=mix(c,cR40,cv(f));}
    if(uNum>.5){vec2 t=vec2(99.);
      if(side)t=q-vec2(p.x<0.?32.5:-32.5,17.4);
      else if(n.y>.3&&p.z<14.&&p.x>10.)t=vec2(26.4-p.x,p.z-4.);
      float r=rbox(t,vec2(7.1,6.6),.8);w=cv(r);c=mix(c,cBlk,cv(r-.25));m*=1.-cv(r-.25);c=mix(c,cWht,w);c=mix(c,cR40,cv(max(forty(t),r+.4)));}
  }else if(uLiv==3){
    c=cSil;m=.74;float d=99.,e=99.;               // d: signed distance into black, e: red lines
    vec2 hs=tabS(p.z);float dS=onS(p.y-hs.x,vec3(0.,1.,-hs.y),n);
    if(p.z>6.&&(p.z<90.||p.y>12.))dS=mix(dS,arc(p).y,smoothstep(6.,20.,p.z));
    if(p.z<-25.){vec2 h=tabF(ax);d=onS(p.y-h.x,vec3(-h.y*sg,1.,0.),n);
      if(ax<15.){vec2 g=vec2(ax,p.y*2.1);float v=99.;   // the curve is steep here: measure to the drawn path itself
        for(int i=12;i<32;i++)v=min(v,seg(g,vec2(float(i)*.5,DAT(i,0).g*2.1),vec2(float(i+1)*.5,DAT(i+1,0).g*2.1)));
        d=mix(p.y>h.x?v:-v,d,smoothstep(11.,15.,ax));}
      d=mix(d,dS,smoothstep(24.,31.,ax));
      e=abs(d)-.62;
      // inner lines: one bent path, measured on the sloping nose, kept inside the black
      vec2 g=vec2(ax,p.y*2.1);float v=min(seg(g,vec2(13.,41.8),vec2(6.9,35.6)),seg(g,vec2(6.9,35.6),vec2(6.9,-20.)))-.62;
      if(ax<16.)e=min(e,max(v,d));
    }else if(side)d=dS,e=abs(d)-.62;
    else{d=ax-6.9;e=abs(d)-.62;if(p.z<0.&&p.y<13.)d=-9.;}
    if(p.z<20.&&p.z>-27.&&ax<18.&&abs(n.x)>.75)e=9.;   // no edge line smeared down the hood duct walls
    if(rear&&p.y<27.&&ax>7.5){d=p.y-16.9;e=(ax<29.&&p.z<136.2)||abs(n.y)>.85?99.:abs(d)-.62*sqrt(max(1.-n.y*n.y,.3));}
    else if(rear&&p.y<16.9&&ax<=7.5)d=-9.;   // straight across under the lamps
    e=min(e,ax-.68);
    float k=cv(d);c=mix(c,cBlk,k);m*=1.-k;k=cv(e);c=mix(c,cRed,k);m*=1.-k;
  }
  else if(uLiv==5){
    c=cPh;m=.8;float w=cv(max(ax-8.6,.75-ax));if(p.z<20.&&p.z>-27.&&abs(n.x)>.75)w*=step(ax,8.4);c=mix(c,vec3(.30,.302,.31),w);m=mix(m,.97,w);
  }
  else if(uLiv==4){
    c=cMan;m=.62;float k,d=9.;vec2 M=tabM(p.z);
    bool tl=p.z>126.&&((rear&&(p.z>135.||p.y<27.4))||(p.y<27.3&&ax<31.));   // the whole tail face is blue, up to the crease along its top
    if(tl)d=-9.;
    else if(p.z<-6.)d=9.;
    else if(ax>28.||(p.z>97.&&ax>21.&&p.y>24.))d=mix((p.y-M.x)/sqrt(1.+M.y*M.y),onS(p.y-M.x,vec3(0.,1.,-M.y),n),smoothstep(74.,102.,p.z));
    else if(p.y<14.)d=-9.;
    if(!tl&&(p.z>90.?ax>16.&&p.y>19.:p.z>12.&&ax>28.))d=mix(p.y-M.x,arc(p).x,smoothstep(20.,36.,p.z));
    if(vLow>.5)d=-9.;else if(p.z<20.&&p.z>8.)d=max(d,.9);   // nose and side skirts are blue right up to their seams   // over the fender, measured along the skin
    if(ax>38.&&p.y>27.5&&p.z>17.&&p.z<45.)d=9.;   // mirrors
    k=cv(d);c=mix(c,cAz,k);m=mix(m,.35,k);
    if(side&&p.z>18.&&p.z<100.){                 // lightning, flat and tone on tone in the blue, every corner mitred to a point
      float b=max(min(boltM(p.zy,BM),min(boltF(p.zy,BF),boltF(p.zy,BG))),d+.5);
      k=cv(b-.2);c=mix(c,cInk,k*.4);k=cv(b);c=mix(c,mix(cAz,vec3(.5,.7,1.),.46),k);}
    if(!tl&&p.z>4.&&ax>mix(32.5,16.,smoothstep(62.,80.,p.z))){float g=smoothstep(86.,138.,p.z),w=mix(1.,.62,g),o=mix(4.8,3.6,g),e=4.8+(d-o)/w,h=pow(clamp((140.2-p.z)/18.,0.,1.),.75);
      float t=min(abs(e-2.2),min(abs(e-4.8),abs(e-7.4)))*w-.95*w*h;k=cv(t);c=mix(c,cGul,k);m=mix(m,.1,k);c=mix(c,cGold,cv(t+.76*w*h)*smoothstep(.12,.4,h));}   // three equal lines, evenly spaced, each narrowing to its own point at the edge of the tail
    // the car as a Latin cross potent, foot at the nose: stem, arms over the roof, a bar across each end
    const float hw=5.;float x=ax-hw;   // one width for every arm of the cross; just wide enough to take in the hood vent
    if(p.z<-25.){float h=p.y*2.1;x=max(ax-hw,33.8-h);x=min(x,max(ax-14.,max(33.8-h,h-39.)));}   // foot: closed bar, clear of the bumper
    else if(p.z>44.&&p.z<78.&&p.y>36.){float z=p.z-60.;x=min(x,min(max(abs(z)-hw,ax-22.),max(abs(z)-9.8,abs(ax-20.)-2.6)));}
    else if(p.z>120.)x=rear||p.y<26.5?9.:min(max(ax-hw,p.z-138.3),max(ax-14.,abs(p.z-135.7)-2.6));
    if(p.z<20.&&p.z>-27.&&ax<18.&&abs(n.x)>.7&&!(p.z>-8.&&ax<hw))x=9.;   // hood duct walls stay silver
    k=cv(x-.75);c=mix(c,cMan,k);m=mix(m,.62,k);k=cv(x);c=mix(c,cGul,k);m=mix(m,.1,k);if(!(p.z>-12.&&p.z<20.&&abs(n.x)>.5))c=mix(c,cGold,cv(abs(x+1.72)-.29));   // gold pinstripe just inside the red
  }
  return vec4(c,m);
}
`;
// sets the shader for the paint material; copies of it (highlight, cutaway) get the same hook
export const paintHook=q=>{Object.assign(q.uniforms,U);
 q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 carp;varying vec3 vCar;varying vec3 vCn;varying float vLow;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCar=carp.xyz;vLow=carp.w;vCn=normal;');
 q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\n'+DEF)
  .replace('#include <color_fragment>','#include <color_fragment>\nlivM=metalness;if(uLiv>0){vec4 lv=livery(vCar,normalize(vCn),diffuseColor.rgb);livM=lv.a;diffuseColor.rgb=lv.rgb*mix(.74,1.,smoothstep(.1,.5,livM));}\nif(!gl_FrontFacing)diffuseColor.rgb=vec3(.022,.023,.025);')
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(!gl_FrontFacing)roughnessFactor=.9;else if(uLiv>0)roughnessFactor=mix(mix(.5,.36,smoothstep(.3,.6,livM)),.44,smoothstep(.85,.95,livM));')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=gl_FrontFacing?livM:0.;')};
// the deck louvers sit in the path of the center stripe: with the coat of arms the stripe is painted across their slats
export const ventHook=q=>{q.uniforms.uLiv=U.uLiv;q.uniforms.cGul=U.cGul;q.uniforms.cGold=U.cGold;
 q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 carp;varying vec3 vCar;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCar=carp.xyz;');
 q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCar;uniform int uLiv;uniform vec3 cGul,cGold;')
  .replace('#include <color_fragment>','#include <color_fragment>\nif(uLiv==4){float x=abs(vCar.x)-5.,f=max(fwidth(x),1e-4);diffuseColor.rgb=mix(diffuseColor.rgb,cGul*.74,clamp(.5-x/f,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,cGold*.74,clamp(.5-(abs(x+1.72)-.29)/f,0.,1.));}')};
export function setLivery(k,num,whl){U.uLiv.value=N[k]??0;U.uNum.value=num?1:0;const w=LIVW[k]||LIVW.white;whl.color.set(w[0]);if(w[2]<.5)whl.color.multiplyScalar(.74);whl.roughness=w[1];whl.metalness=w[2]}
