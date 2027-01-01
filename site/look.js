// Photo lighting, real surroundings, baked shading and physically based materials.
// Surroundings are CC0 panoramas from Poly Haven (polyhaven.com), stored as WebP with brightness packed as (L/(1+L))^(1/2.2).
import * as THREE from 'three';
// u/el: where the sun or moon sits in the picture; sun, sky: light on a flat surface; h: lens height in inches
export const SCN={
 studio:{n:'Studio',u:.3,el:62,sun:[1.15,1.15,1.15],sky:[3,3,3],exp:1,h:62,turn:0,gloss:.2,rough:.3,env:1,proc:1},
 shop:{n:'Auto shop',u:.693,el:55,sun:[0,0,0],exp:1.12,h:64,R:620,turn:.08,gloss:.10,rough:.6,env:1},
 street:{n:'Street',u:.6002,el:20,sun:[14.6,13.7,12.3],sky:[4.06,6.27,9.11],exp:.56,h:62,R:1100,turn:-.43,gloss:.05,rough:.8,env:1},
 night:{n:'Moonlit road',u:.6003,el:67.6,sun:[4.74,5.6,6.93],sky:[2.03,2.78,4.08],exp:.62,h:62,turn:-.33,gloss:.05,rough:.8,env:1,pool:1}};
const GC=new THREE.Vector3(0,0,50);
const url=f=>globalThis.ENVDATA?.[f]||'env/'+f;
const bmp=async f=>{const r=await fetch(url(f));if(!r.ok)throw r.status;return createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:'none'})};
const SHARED={uAv:{value:null},uAg:{value:null},uAon:{value:0},uOpn:{value:new THREE.Vector3()},uDirt:{value:0},uWet:{value:0},uEv:{value:null},uEon:{value:0}};
const VMN=[-46,0,-50],VSZ=[92,48,204],GMN=[-110,-110],GSZ=[220,320];
/* ---- what every material gets ---- */
const KIND={paint:1,panel:1,carbon:2,tire:3,rubber:3,leather:4,dash:4,suede:5,carpet:5,cast:6,castd:6,glass:7,glassT:7,lens:8,iron:9,alu:10,blkalu:10,steel:10,billet:10,silver:10,cust:10,zinc:11,ss:12,blkp:13,blk:14,redw:14,blueC:14,gold:15,hose:16,redhose:16,bluehose:16,sleeve:16,braid:17,nappa:18,nappaS:4};
const HEAD=`
varying vec3 vWp;varying vec3 vOp;
uniform highp sampler3D uAv,uEv;uniform float uEon;uniform float uAon;uniform vec3 uOpn;uniform float uWet;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec4 skyVis(vec3 p,vec3 n){vec3 t=(p+n*2.7-vec3(${VMN.map(v=>v.toFixed(1))}))/vec3(${VSZ.map(v=>v.toFixed(1))});vec3 e=abs(t-.5);float o=smoothstep(.5,.47,max(e.x,max(e.y,e.z)));vec4 v=texture(uAv,t);v.yzw=v.yzw-.5;return mix(vec4(1.,0.,0.,0.),v,o);}
// fine shading in the engine bay: how close the neighbouring parts are, in 1 in steps
vec2 bayVis(vec3 p,vec3 n,vec3 r){vec3 q=p+n*.85;vec3 t=(q-vec3(-24.,2.,64.))/vec3(48.,34.,68.),e=abs(t-.5);float o=smoothstep(.5,.46,max(e.x,max(e.y,e.z)))*uEon;if(o<=0.)return vec2(1.);vec4 v=texture(uEv,t);v.yzw=v.yzw-.5;float a=clamp(v.x+1.7*dot(v.yzw,n),0.,1.),b=clamp(v.x+2.*dot(v.yzw,r),0.,1.);return mix(vec2(1.),vec2(a,b),o);}
float gBay=1.;
`;
export function dress(m){
 if(m.userData.dressed)return m;m.userData.dressed=1;const k=KIND[m.name]||0,prev=m.onBeforeCompile,pk=prev.toString();
 m.onBeforeCompile=(q,r)=>{prev.call(m,q,r);Object.assign(q.uniforms,SHARED);
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec3 vOp;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvWp=(modelMatrix*w).xyz;vOp=position;}');
  let f=q.fragmentShader.replace('#include <common>','#include <common>\n'+HEAD);
  const A=(a,b)=>{if(!f.includes(a))console.warn('look: no',a,m.name);f=f.replace(a,b)};
  // occlusion: diffuse by the surface direction, reflections by the mirror direction
  A('#include <aomap_fragment>',`#include <aomap_fragment>
  if(uEon>0.){vec3 wn=inverseTransformDirection(normal,viewMatrix),wr=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);vec2 bv=bayVis(vWp,wn,wr);bv=vec2(bv.x*bv.x*(1.6-.6*bv.x),pow(bv.y,1.7));reflectedLight.indirectDiffuse*=bv.x;reflectedLight.indirectSpecular*=bv.y;reflectedLight.directDiffuse*=mix(.55,1.,bv.x);reflectedLight.directSpecular*=bv.y;}
  if(uAon>0.){vec3 wn=inverseTransformDirection(normal,viewMatrix),wr=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   vec4 av=skyVis(vWp,wn);float ad=clamp(av.x+2.*dot(av.yzw,wn),0.,1.),as=clamp((av.x+3.*dot(av.yzw,wr))/max(.5+.75*dot(wn,wr),.3),0.,1.);
   float op=max(max(uOpn.x*smoothstep(26.,10.,vWp.z),uOpn.y*smoothstep(28.,36.,vWp.z)*smoothstep(80.,72.,vWp.z)),uOpn.z*smoothstep(72.,80.,vWp.z));
   ad=mix(1.,max(pow(ad,.85),op),uAon);as=mix(1.,max(as,op),uAon);
   reflectedLight.indirectDiffuse*=ad;reflectedLight.indirectSpecular*=as;
   #ifdef USE_CLEARCOAT
   clearcoatSpecularIndirect*=as;
   #endif
  }`);
  if(k==1){
   // metallic flake under a smooth clear layer, slight orange peel in the clear layer, darker at a shallow angle
   A('#include <clearcoat_normal_fragment_begin>',`#include <clearcoat_normal_fragment_begin>
   {float px=length(fwidth(vOp)),mt=smoothstep(.25,.6,livM);
    float fk=mt*smoothstep(.06,.012,px);if(fk>0.){float cs=clamp(exp2(floor(log2(px*1.7))),.003,.022);vec3 r=h33(floor(vOp/cs))-.5;normal=normalize(normal+r*.2*fk);}
    float op=smoothstep(.22,.05,px);if(op>0.){vec3 q=vOp*5.5;vec3 w=vec3(vn(q),vn(q+17.),vn(q+41.))-.5;clearcoatNormal=normalize(clearcoatNormal+w*.011*op);}
    float nv=saturate(dot(normalize(vViewPosition),nonPerturbedNormal));diffuseColor.rgb*=mix(1.,mix(.24,1.14,pow(nv,.95)),mt);}`);
   A('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(!gl_FrontFacing)material.clearcoat=0.;material.clearcoat*=1.-.8*smoothstep(.85,.95,livM);');
  }
  if(k==2)A('#include <color_fragment>',`#include <color_fragment>
   {vec3 an=abs(normalize(cross(dFdx(vOp),dFdy(vOp))));vec2 u=an.y>.5?vOp.xz:an.x>.5?vOp.zy:vOp.xy;u*=5.;float px=max(fwidth(u.x),fwidth(u.y));vec2 c=floor(u);float tw=mod(c.x+c.y,4.)<2.?1.:0.;float st=abs(fract((tw>.5?u.x:u.y)*4.)-.5);vec3 a=vec3(.012)+.026*tw+.01*st;diffuseColor.rgb=mix(a,vec3(.024),smoothstep(.35,1.1,px));}`);
  if(k==3)A('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.16*(vn(vOp*3.)-.5),.4,1.);');
  if(k==4)A('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float px=length(fwidth(vOp)),g=smoothstep(.09,.02,px);if(g>0.){vec3 q=vOp*14.;normal=normalize(normal+(vec3(vn(q),vn(q+9.),vn(q+23.))-.5)*.24*g);}}`);
  if(k==5)A('#include <color_fragment>','#include <color_fragment>\n{float px=length(fwidth(vOp));diffuseColor.rgb*=mix(1.,.88+.24*vn(vOp*26.),smoothstep(.08,.015,px));}');
  // engine and chassis metals, plastics and hoses. Object space, so the pattern stays on the part
  const col=c=>A('#include <color_fragment>','#include <color_fragment>\n{float px=length(fwidth(vOp));'+c+'}'),nrm=c=>A('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float px=length(fwidth(vOp));'+c+'}'),rgh=c=>A('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float px=length(fwidth(vOp));'+c+'}');
  const grain=(s,a)=>`{vec3 q=vOp*${s.toFixed(1)};float g=smoothstep(${(.9/s).toFixed(4)},${(.25/s).toFixed(4)},px);if(g>0.)normal=normalize(normal+(vec3(vn(q),vn(q+9.),vn(q+23.))-.5)*${a}*g);}`;
  if(k==6){nrm(grain(9,.34)+grain(34,.42));col('float m=vn(vOp*.9)*.5+vn(vOp*3.1)*.5,w=vn(vOp*vec3(1.3,.5,1.3)+5.);diffuseColor.rgb*=mix(.86,1.06,m);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.07),.32*smoothstep(.58,.9,w));')}
  if(k==10){nrm(grain(6,.035)+'{vec3 q=vOp*vec3(3.,60.,3.);float g=smoothstep(.02,.004,px);if(g>0.)normal=normalize(normal+(vn(q)-.5)*.10*g);}');rgh('roughnessFactor=clamp(roughnessFactor+.14*(vn(vOp*1.7)*.6+vn(vOp*7.)*.4-.5),.08,1.);');col('diffuseColor.rgb*=mix(.93,1.03,vn(vOp*1.1+3.));')}
  if(k==11){col('float w=vn(vOp*6.);diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.8,.78,.74),diffuseColor.rgb*vec3(1.06,1.,.9),w);');rgh('roughnessFactor=clamp(roughnessFactor+.3*(vn(vOp*11.)-.5),.15,.9);')}
  if(k==12){col('float h=vn(vOp*.33+7.)*.65+vn(vOp*.9)*.35;vec3 a=mix(vec3(1.),vec3(1.05,.84,.56),smoothstep(.34,.52,h));a=mix(a,vec3(.72,.58,.72),smoothstep(.52,.62,h));a=mix(a,vec3(.5,.62,.86),smoothstep(.62,.74,h));diffuseColor.rgb*=mix(vec3(1.),a,.62);');rgh('roughnessFactor=clamp(roughnessFactor+.3*(vn(vOp*4.)-.5),.14,.8);')}
  if(k==13){nrm(grain(42,.30));rgh('roughnessFactor=clamp(roughnessFactor+.12*(vn(vOp*2.)-.5),.3,.9);')}
  if(k==14){nrm(grain(24,.34)+grain(7,.05));rgh('roughnessFactor=clamp(roughnessFactor+.1*(vn(vOp*2.3)-.5),.2,.9);')}
  if(k==15){nrm('{vec3 q=vOp*2.3;float g=smoothstep(.5,.1,px);vec3 a=vec3(vn(q),vn(q+9.),vn(q+23.))-.5;q=vOp*6.;vec3 b2=vec3(vn(q+3.),vn(q+13.),vn(q+31.))-.5;normal=normalize(normal+(a*.26+b2*.16)*g);}');rgh('roughnessFactor=clamp(roughnessFactor*1.05+.16*(vn(vOp*5.)-.5),.12,.6);')}
  if(k==16){nrm(grain(55,.16));col('diffuseColor.rgb*=mix(.8,1.25,vn(vOp*1.6));');rgh('roughnessFactor=clamp(roughnessFactor+.24*(vn(vOp*2.1)-.5),.35,.95);')}
  if(k==17){col('float a=sin((vOp.x+vOp.y+vOp.z)*46.)*sin((vOp.x-vOp.y+vOp.z)*46.);diffuseColor.rgb*=mix(1.,.55+.6*step(0.,a),smoothstep(.05,.012,px));')}
  if(k==18){const Q='vec2 u=vec2(vOp.x-(vOp.x<0.?-17.:18.2),(vOp.z-vOp.y*1.02)*.72);float ins=smoothstep(6.1,5.8,abs(u.x));vec2 d=vec2(u.x+u.y,u.x-u.y)/1.55,f2=abs(fract(d)-.5);float sd=min(f2.x,f2.y);';nrm(Q+'float g=smoothstep(.2,.05,px)*ins;if(g>0.){vec2 h=-cos((fract(d)-.5)*3.14159)*sign(fract(d)-.5)*0.+ (fract(d)-.5);h*=smoothstep(.0,.5,abs(h));vec3 t=vec3(h.x+h.y,-(h.x-h.y)*.7,(h.x-h.y)*.7);normal=normalize(normal+mat3(viewMatrix)*t*-1.1*g*1.);}');col(Q+'float l=smoothstep(.035,.012,sd)*ins*smoothstep(.12,.03,px),pf=smoothstep(.12,.07,length(fract(u*5.)-.5))*ins*smoothstep(.03,.01,px);diffuseColor.rgb*=1.-.5*pf;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.40,.28),l*.75*step(.5,fract((u.x+u.y*3.)*3.2)));')}
  if(k==7||k==8)A('#include <opaque_fragment>',`
   // reflections on glass stay full strength however clear the glass is
   vec3 gs=totalSpecular;float ga=clamp(max(gs.r,max(gs.g,gs.b)),0.,1.),a0=diffuseColor.a,a1=clamp(a0+(1.-a0)*ga*.92,0.,1.);outgoingLight=(totalDiffuse*a0+gs)/max(a1,.02);diffuseColor.a=a1;
   #include <opaque_fragment>`);
  q.fragmentShader=f};
 m.customProgramCacheKey=()=>pk+'|look'+k;return m}
/* ---- measured or photo-matched base values ---- */
export function tuneMats(MAT,M){
 const L=(k,c,r,mt)=>{const m=MAT[k];if(!m)return;if(c)Array.isArray(c)?m.color.setRGB(...c):m.color.set(c);if(r!=null)m.roughness=r;if(mt!=null)m.metalness=mt};
 // Physically Based database (physicallybased.info, CC0), linear values
 L('chrome',[.654,.685,.701],.05,1);L('ss',[.669,.639,.598],.24,1);L('iron',[.53,.513,.494],.42,1);L('steel',[.562,.565,.578],.38,1);L('alu',[.60,.605,.61],.5,.95);L('alub',[.86,.87,.87],.3,1);L('billet',[.74,.75,.755],.3,1);L('cast',[.43,.43,.42],.62,.85);L('castd',[.20,.205,.21],.62,.8);
 L('blkp',[.016,.0165,.018],.62,0);L('blk',[.014,.0145,.0155],.42,.1);L('blkalu',[.05,.052,.056],.38,.85);L('redw',[.27,.012,.012],.55,.1);L('blueC',[.008,.055,.30],.5,.05);L('gold',[.80,.55,.20],.34,1);L('zinc',[.58,.55,.46],.4,.95);L('braid',[.36,.365,.37],.42,.8);
 L('tire',[.015,.015,.0155],.88,0);L('rubber',[.023,.023,.0235],.8,0);L('hose',[.022,.022,.023],.66,0);
 L('glassblack',[.004,.004,.005],.04,0);L('black',[.008,.008,.009],.5,0);L('trim',[.022,.023,.025],.55,0);L('mesh',[.01,.01,.011],.55,.4);
 L('leather',[.012,.012,.013],.5,0);L('suede',[.016,.016,.018],1,0);L('carpet',[.017,.017,.018],1,0);L('dash',[.014,.0145,.016],.62,0);L('carbon',null,.38,.15);
 for(const k of['glass','glassT']){L(k,[.006,.011,.0105],.02,0);MAT[k].opacity=.3}L('lens',[.9,.93,.95],.02,0);MAT.lens.opacity=.06;
 L('silver',[.79,.80,.81],.22,.95);L('whl',[.79,.80,.81],.3,.95)}
export function paintMat(o){const m=new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,clearcoat:1,clearcoatRoughness:.03,...o});return m}
/* ---- surroundings ---- */
const EQ=`const float PI2=6.28318530718;uniform sampler2D tEq;uniform float uTurn;
vec3 dec(vec4 t){vec3 e=pow(t.rgb,vec3(2.2));return e/max(1.-e,vec3(.004));}
uniform float uFlat,uPh,uBl;uniform vec2 uGr;float bK=1.;vec3 grade(vec3 c,float k){float l=dot(c,vec3(.2126,.7152,.0722));return mix(vec3(l),c,mix(1.,uGr.y,k))*mix(1.,uGr.x,k);}
uniform sampler2D tPh;uniform mat3 uPm;uniform vec2 uPt;
// studio: a long softbox over the car, strips at the sides, a pale floor and a curved gray backdrop
float box(vec2 p,vec2 h,float s){vec2 q=abs(p)-h;return smoothstep(s,-s,max(q.x,q.y));}
vec3 studio(vec3 d){float y=d.y;vec3 c=mix(vec3(.16,.163,.17),vec3(.06,.062,.066),smoothstep(0.,.55,y));
 if(y<0.)c=mix(vec3(.17),vec3(.40,.40,.395),smoothstep(0.,.35,-y));
 if(y>.02){vec2 p=d.xz/y;c+=vec3(1.6,1.61,1.64)*box(p,vec2(.62,1.6),.3)*(.82+.18*smoothstep(1.5,0.,abs(p.y)));c+=vec3(.5)*box(p,vec2(1.1,2.4),.5);}
 {vec2 p=vec2(d.z,d.y)/max(abs(d.x),.02);float s=d.x<0.?1.:.62;c+=s*vec3(3.6,3.6,3.66)*box(p-vec2(-.15,.62),vec2(1.15,.16),.16);}
 {vec2 p=vec2(d.x,d.y)/max(abs(d.z),.02);c+=vec3(2.4)*box(p-vec2(d.z<0.?-.62:.62,.42),vec2(.12,.34),.14);c+=vec3(1.1)*box(p-vec2(0.,.95),vec2(.8,.1),.05);}
 return c;}
vec3 eq(vec3 d){if(uFlat>.5){float y=d.y;vec3 w=mix(vec3(.50,.50,.495),vec3(.20,.203,.21),smoothstep(-.12,.5,y));return w*(1.-.28*smoothstep(-.55,-.02,y)*smoothstep(.16,-.02,y)*0.);}
if(uPh>.5){vec3 k=uPm*d;if(k.z>.05){vec2 p=k.xy/k.z/uPt;float e=max(abs(p.x),abs(p.y));if(e<1.){vec3 a=pow(texture2D(tPh,p*.5+.5,log2(mix(1.,uBl,bK))).rgb,vec3(2.2));float b=smoothstep(1.,.9,e);if(b>.99)return a;vec3 z=pow(textureLod(tEq,vec2(atan(d.z,d.x)/PI2+.5-uTurn,asin(clamp(d.y,-1.,1.))/3.14159265+.5),3.).rgb,vec3(2.2));return mix(z,a,b);}}return pow(textureLod(tEq,vec2(atan(d.z,d.x)/PI2+.5-uTurn,asin(clamp(d.y,-1.,1.))/3.14159265+.5),3.).rgb,vec3(2.2));}
float u=atan(d.z,d.x)/PI2+.5-uTurn,v=asin(clamp(d.y,-1.,1.))/3.14159265+.5;vec2 a=vec2(u,v),x=dFdx(a),y=dFdy(a);x.x=fract(x.x+.5)-.5;y.x=fract(y.x+.5)-.5;return dec(textureGrad(tEq,a,x*mix(1.,uBl,bK),y*mix(1.,uBl,bK)));}`;
export function makeLook({rnd,scene,cam,S,sun,MAT,draw,stage}){
 const pm=new THREE.PMREMGenerator(rnd),cache={};let aon=0,tl=false,cur=null,req=0,ready=false,low=false,nightMul=1,photo=null;
 rnd.toneMapping=THREE.NeutralToneMapping;rnd.shadowMap.enabled=true;rnd.shadowMap.type=THREE.PCFSoftShadowMap;rnd.shadowMap.autoUpdate=false;
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;sun.shadow.radius=3;Object.assign(sun.shadow.camera,{left:-120,right:120,top:120,bottom:-120,near:10,far:900});scene.add(sun.target);sun.target.position.copy(GC);
 const U={tEq:{value:null},uTurn:{value:0},uC:{value:new THREE.Vector3()},uB:{value:1},tR:{value:null},uRm:{value:new THREE.Matrix4()},uGl:{value:0},uRo:{value:.5},uWet:SHARED.uWet,uPool:{value:0},uCam:{value:new THREE.Vector3()},uFlat:{value:0},uRs:{value:new THREE.Vector2(1,1)},uPh:{value:0},tPh:{value:null},uPm:{value:new THREE.Matrix3()},uPt:{value:new THREE.Vector2(1,1)},uHl:{value:0},uBl:{value:1},uGr:{value:new THREE.Vector2(1,1)}};
 const R=1500,dome=new THREE.Mesh(new THREE.SphereGeometry(R,64,33,0,Math.PI*2,0,Math.PI/2+.02),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 vW;uniform vec3 uC;uniform float uB;${EQ}void main(){vec3 d=normalize(vW-uC);if(uFlat>.5)d.y=max(d.y,0.);gl_FragColor=vec4(grade(eq(d)*uB,1.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));dome.position.copy(GC);dome.renderOrder=-5;dome.frustumCulled=false;
 const ground=new THREE.Mesh(new THREE.CircleGeometry(R,96),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 vW;uniform vec3 uC,uCam;uniform float uB,uGl,uRo,uWet,uPool,uHl;uniform sampler2D tR;uniform mat4 uRm;uniform vec2 uRs;${EQ}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(vW-uC),c;float q=length((vW.xz-vec2(0.,50.))*vec2(1.,.8));bK=smoothstep(110.,600.,q);if(uFlat>.5){vec3 far=eq(vec3(1.,0.,0.));c=mix(vec3(.62,.62,.612),far,smoothstep(60.,900.,q));}else c=eq(d);float px=length(fwidth(vW.xz));
 float n=(vn2(vW.xz*3.1)-.5)*smoothstep(.4,.08,px)+(vn2(vW.xz*9.)-.5)*.8*smoothstep(.14,.03,px)+(vn2(vW.xz*.09)-.5)*.25;c*=1.+uPool*vec3(3.3,2.75,2.1)*exp(-q*q/24000.);c*=1.+n*(.34+.3*uRo)*(1.-.75*step(uRo,.4));
 if(uHl>0.){float h=0.;for(int i=0;i<2;i++){vec2 o=vW.xz-vec2(i==0?-27.:27.,-32.);float l=max(-o.y,.1),s=o.x/(l*.42+5.);h+=step(0.,-o.y)*exp(-s*s*1.6)*smoothstep(22.,80.,l)*min(1.,pow(110./max(l,1.),1.4));}c+=c*vec3(1.,.97,.9)*h*uHl/uB;c+=vec3(1.,.97,.9)*h*uHl*.02/uB;}
 vec3 v=normalize(uCam-vW);float nv=max(v.y,0.),fr=.02+.98*pow(1.-nv,5.);
 float pud=smoothstep(.42,.62,vn2(vW.xz*.018)*.7+vn2(vW.xz*.05)*.3);float wet=uWet*mix(.55,1.,pud);
 c*=mix(1.,.45,wet);float k=max(uGl*fr*2.2*smoothstep(700.,160.,q),(wet*mix(.35,1.,pud)*fr*1.5+wet*.02)*smoothstep(620.,200.,q));
 if(k>.002){vec4 s=uRm*vec4(vW,1.);vec2 u=s.xy/s.w;float ro=mix(uRo,mix(.35,.02,pud),wet);u+=(vec2(vn2(vW.xz*2.),vn2(vW.xz*2.+7.))-.5)*.006*wet;
  vec4 r=textureLod(tR,u,ro*6.5);vec3 rd=reflect(-v,vec3(0.,1.,0.));vec3 sk=(uFlat>.5?vec3(.30):dec(textureLod(tEq,vec2(atan(rd.z,rd.x)/PI2+.5-uTurn,asin(rd.y)/3.14159265+.5),ro*6.5)))*uB;
  c=c*uB*(1.-k)+mix(sk,r.rgb/max(r.a,.001),clamp(r.a,0.,1.))*k;}else c*=uB;
 c=grade(c,mix(.45,1.,smoothstep(70.,420.,q)));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));ground.rotation.x=-Math.PI/2;ground.position.set(GC.x,-.16,GC.z);ground.renderOrder=-4;ground.material.depthWrite=false;ground.frustumCulled=false;
 const shMat=new THREE.ShadowMaterial({opacity:.5,depthWrite:false}),shp=new THREE.Mesh(new THREE.PlaneGeometry(700,700),shMat);shp.rotation.x=-Math.PI/2;shp.position.set(0,-.14,50);shp.receiveShadow=true;shp.renderOrder=-3;
 const world=new THREE.Group();world.add(dome,ground,shp);world.visible=false;scene.add(world);
 const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{uBl:{value:1},uGr:{value:new THREE.Vector2(1,1)},tEq:U.tEq,uTurn:{value:0},uFlat:{value:0},uPh:{value:0},tPh:{value:null},uPm:{value:new THREE.Matrix3()},uPt:{value:new THREE.Vector2(1,1)},uPr:{value:0},uTn:{value:0}},depthTest:false,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vU;uniform float uPr,uTn;${EQ}void main(){if(uPr>.5){float a=(vU.x-.5)*PI2,e=(vU.y-.5)*3.14159265;gl_FragColor=vec4(studio(vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e))),1.);}else{vec3 c=dec(texture2D(tEq,vU));if(uPr<-.5){float a=(vU.x-.5+uTn)*PI2,e=(vU.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));if(d.y>.02){vec2 p=d.xz/d.y-vec2(-.35,-.2);c+=vec3(8.,7.8,7.4)*box(p,vec2(.5,1.5),.22);}vec2 p=vec2(d.z,d.y)/max(-d.x,.02);if(d.x<0.)c+=vec3(3.2,3.1,2.9)*box(p-vec2(-.1,.55),vec2(1.2,.09),.07);if(d.y<0.)c*=1.+2.2*smoothstep(0.,.5,-d.y);}gl_FragColor=vec4(c,1.);}}`})),fs=new THREE.Scene(),fc=new THREE.Camera();fs.add(fsq);
 /* baked shading */
 (async()=>{try{const[a,g]=await Promise.all([bmp('ao.png'),bmp('gao.png')]),c=document.createElement('canvas');c.width=a.width;c.height=a.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(a,0,0);const d=x.getImageData(0,0,a.width,a.height).data,nx=46,ny=24,nz=102,cl=17,hh=a.height/2,o=new Uint8Array(nx*ny*nz*4);
   for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const X=k%cl*nx+i,Y=(k/cl|0)*ny+j,p=(Y*a.width+X)*4,q=((Y+hh)*a.width+X)*4,w=(k*nx*ny+j*nx+i)*4;o[w]=d[p];o[w+1]=d[p+1];o[w+2]=d[p+2];o[w+3]=d[q]}
   const t=new THREE.Data3DTexture(o,nx,ny,nz);t.format=THREE.RGBAFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;SHARED.uAv.value=t;
   const gc=document.createElement('canvas');gc.width=g.width;gc.height=g.height;const gx=gc.getContext('2d');gx.drawImage(g,0,0);const gd=gx.getImageData(0,0,g.width,g.height);for(let i=0;i<gd.data.length;i+=4){const v=gd.data[i]/255;gd.data[i+3]=255*(1-Math.pow(Math.min(1,v*1.01+.012),.5));gd.data[i]=gd.data[i+1]=gd.data[i+2]=0}gx.putImageData(gd,0,0);
   const gt=new THREE.CanvasTexture(gc);S.shadow.material.map.dispose();S.shadow.material.map=gt;S.shadow.material.needsUpdate=true;S.shadow.geometry.dispose();S.shadow.geometry=new THREE.PlaneGeometry(GSZ[0],GSZ[1]);S.shadow.renderOrder=-2;S.shadow.userData.baked=1;ready=true;api.sync();draw()}catch(e){console.warn('shading',e)}})();
 {const t=new THREE.Data3DTexture(new Uint8Array([255,128,128,128]),1,1,1);t.needsUpdate=true;SHARED.uAv.value=t}
 {const t=new THREE.Data3DTexture(new Uint8Array([255,128,128,128]),1,1,1);t.needsUpdate=true;SHARED.uEv.value=t}
 const eC={};let eK='';async function bay(k){if(eK==k)return;eK=k;try{const t=eC[k]??=await(async()=>{const a=await bmp('eao_'+k+'.webp'),c=document.createElement('canvas');c.width=a.width;c.height=a.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(a,0,0);const d=x.getImageData(0,0,a.width,a.height).data,nx=48,ny=34,nz=68,h=a.height/4,o=new Uint8Array(nx*ny*nz*4);for(let m=0;m<4;m++)for(let z=0;z<nz;z++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)o[(z*nx*ny+j*nx+i)*4+m]=d[((m*h+(z/10|0)*ny+j)*a.width+z%10*nx+i)*4];const t=new THREE.Data3DTexture(o,nx,ny,nz);t.format=THREE.RGBAFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t})();if(eK==k){SHARED.uEv.value=t;draw()}}catch(e){eK='';console.warn('bay',e)}}
 /* planar reflection for polished or wet ground */
 let rt=null;const vc=new THREE.PerspectiveCamera(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 function mirror(){const need=world.visible&&!low&&(SHARED.uWet.value>0||U.uGl.value>.08)&&cam.position.y>1&&!tl;if(!need){U.uRm.value.identity();if(!rt){rt=new THREE.WebGLRenderTarget(4,4);rnd.setRenderTarget(rt);rnd.setClearColor(0,0);rnd.clear();rnd.setRenderTarget(null)}U.tR.value=rt.texture;return}
  const s=rnd.getDrawingBufferSize(new THREE.Vector2()),w=Math.min(1024,s.x>>1),h=Math.max(4,Math.round(w*s.y/s.x));if(!rt||rt.width!=w||rt.height!=h){rt?.dispose();rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:0});U.tR.value=rt.texture}
  const py=-.16,p=cam.position.clone();p.y=2*py-p.y;const rot=new THREE.Matrix4().extractRotation(cam.matrixWorld),look=new THREE.Vector3(0,0,-1).applyMatrix4(rot).add(cam.position);look.y=2*py-look.y;const up=new THREE.Vector3(0,1,0).applyMatrix4(rot);up.reflect(new THREE.Vector3(0,1,0));vc.position.copy(p);vc.up.copy(up);vc.lookAt(look);vc.near=cam.near;vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
  U.uRm.value.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  const rp=new THREE.Plane(new THREE.Vector3(0,1,0),-py).applyMatrix4(vc.matrixWorldInverse),cp=new THREE.Vector4(rp.normal.x,rp.normal.y,rp.normal.z,rp.constant),pr=vc.projectionMatrix,q=new THREE.Vector4((Math.sign(cp.x)+pr.elements[8])/pr.elements[0],(Math.sign(cp.y)+pr.elements[9])/pr.elements[5],-1,(1+pr.elements[10])/pr.elements[14]);cp.multiplyScalar(2/cp.dot(q));pr.elements[2]=cp.x;pr.elements[6]=cp.y;pr.elements[10]=cp.z+1;pr.elements[14]=cp.w;
  const sv=S.shadow.visible;world.visible=false;S.shadow.visible=false;rnd.setRenderTarget(rt);rnd.setClearColor(0,0);rnd.clear();rnd.render(scene,vc);rnd.setRenderTarget(null);world.visible=true;S.shadow.visible=sv}
 async function load(k){if(cache[k])return cache[k];if(SCN[k]?.proc){const t=new THREE.DataTexture(new Uint8Array([90,90,90,255]),1,1);t.needsUpdate=true;return cache[k]={t,env:bakeEnv(t,2048,1)}}const b=await bmp(SCN[k]?k+'.webp':k),max=low?2048:4096;let im=b;if(b.width>Math.min(max,rnd.capabilities.maxTextureSize)){const c=document.createElement('canvas');c.width=2048;c.height=1024;c.getContext('2d').drawImage(b,0,0,2048,1024);im=c}
  return cache[k]=fromImage(im,SCN[k]?.pool?-1:0,SCN[k]?.turn||0)}
 function fromImage(im,pr=0,turn=0){const t=new THREE.Texture(im);t.flipY=false;t.colorSpace=THREE.NoColorSpace;t.wrapS=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,rnd.capabilities.getMaxAnisotropy());
  const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.translate(0,im.height);x.scale(1,-1);x.drawImage(im,0,0);t.image=c;t.needsUpdate=true;
  return{t,env:bakeEnv(t,Math.min(im.width,low?1024:2048),pr,turn)}}
 function bakeEnv(t,w,pr,turn=0){const e=new THREE.WebGLRenderTarget(w,w/2,{type:THREE.HalfFloatType,colorSpace:THREE.LinearSRGBColorSpace});const pv=U.tEq.value;U.tEq.value=t;fsq.material.uniforms.uPr.value=pr;fsq.material.uniforms.uTn.value=turn;rnd.setRenderTarget(e);rnd.render(fs,fc);rnd.setRenderTarget(null);U.tEq.value=pv;e.texture.mapping=THREE.EquirectangularReflectionMapping;const env=pm.fromEquirectangular(e.texture);e.dispose();return env.texture}
 const api={
  get name(){return cur},get photo(){return photo},U,SHARED,world,get low(){return low},
  async set(k){const my=++req;if(k=='photo'&&!photo)k='studio';let c=photo;if(k!='photo')try{c=await load(k)}catch(e){console.warn('light',e);S.scn=k='studio';c=await load(k)}if(my!=req)return;cur=k;const q=k=='photo'?photo.q:SCN[k];U.tEq.value=c.t;U.uTurn.value=q.turn;U.uC.value.set(GC.x,(q.h||62)-.16,GC.z);if(q.C)U.uC.value.copy(q.C);U.uPh.value=k=='photo'?1:0;if(k=='photo')U.tPh.value=photo.p;U.uGl.value=q.gloss;U.uRo.value=q.rough;U.uFlat.value=q.proc?1:0;U.uPool.value=q.pool?1:0;{const k=(q.R||R)/R;dome.scale.setScalar(k);ground.scale.setScalar(k)}scene.environment=c.env;scene.environmentRotation.set(0,-q.turn*Math.PI*2,0);
   const f=(q.u+q.turn-.5)*Math.PI*2,e=q.el*Math.PI/180;sun.position.set(Math.cos(f)*Math.cos(e),Math.sin(e),Math.sin(f)*Math.cos(e)).multiplyScalar(420).add(GC);api.sync();api.touch();draw()},
  sync(){bay(S.ev=='whip'?'whip':S.ev=='g4'?'g4':S.eng=='viper'?'v':'c');SHARED.uEon.value=!S.iso&&!S.shot&&!S.slice&&!S.cmp&&S.explode<.03?1:0;const q=cur=='photo'?photo.q:SCN[cur];if(!q)return;const n=nightMul,on=S.tab=='car'&&!S.iso&&!S.cmp&&!S.shot&&!S.focus&&!S.slice&&S.explode<.02&&S.scn!='plain'&&!S.orb;world.visible=on;
   const m=Math.max(...q.sun);sun.intensity=m*n;if(m)sun.color.setRGB(q.sun[0]/m,q.sun[1]/m,q.sun[2]/m);scene.environmentIntensity=q.env*n;rnd.toneMappingExposure=(on?q.exp:q.exp*1.05);U.uB.value=n;
   if(m){const s=Math.sin(q.el*Math.PI/180),a=q.sun[1]*s,b=a/(a+q.sky[1]);shMat.opacity=1-Math.pow(1-b*.94,.47)}shp.visible=m>0&&!low;sun.castShadow=m>0&&!low;
   const o=S.open,am=ready&&S.explode<.02&&!S.iso&&S.tab!='engine'&&S.tab!='build'&&S.tab!='wiring'&&S.body=='solid'&&!S.cmp;aon=am?1:0;SHARED.uAon.value=aon;SHARED.uOpn.value.set(Math.max(o.fclam,o.lid*.7)*.75,Math.max(o.doorL,o.doorR,o.topC||0)*.55,o.rclam*.7);
   S.shadow.material.opacity=S.shadow.userData.baked?1:.9},
  night(v){nightMul=v?.1:1;api.sync()},
  backdrop(b){U.uGr.value.set(b.br,b.co);U.uBl.value=1+b.bl*b.bl*40;draw()},
  lamps(v){U.uHl.value=v;draw()},
  tilt(a,m){world.rotation.x=.00374-m;world.position.y=a+50*m-50*Math.sin(m-.00374)*1+0;tl=Math.abs(a)+Math.abs(m)>.001},wet(v){SHARED.uWet.value=v;draw()},
  touch(){if(!low)rnd.shadowMap.needsUpdate=true},
  quality(v){if(low==v)return;low=v;api.sync();rnd.shadowMap.needsUpdate=!v;draw()},
  pre(){{const q=cur=='photo'?photo.q:SCN[cur];if(q){const p=cam.position,t=!!S.seat||S.tab=='car'&&!S.iso&&S.body=='solid'&&Math.abs(p.x)<29&&p.y>10&&p.y<40.5&&p.z>14&&p.z<73;   // your eyes adjust to the darker cabin
   rnd.toneMappingExposure=(world.visible?q.exp:q.exp*1.05)*(t?2.6:1);U.uB.value=nightMul/(t?1.9:1);SHARED.uAon.value=aon*(t?.5:1)}}if(world.visible){U.uCam.value.copy(cam.position);mirror()}},
  // a flat photo of the person's own: shown in perspective from where it was taken, and blurred out into a full surround for light
  setPhoto(im){const k=Math.min(1,4096/Math.max(im.width,im.height)),pc=document.createElement('canvas');pc.width=im.width*k;pc.height=im.height*k;pc.getContext('2d').drawImage(im,0,0,pc.width,pc.height);
   const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.filter='blur(6px)';for(let i=0;i<4;i++){x.save();x.translate(i*256+(i%2?256:0),0);if(i%2)x.scale(-1,1);x.drawImage(pc,-4,-4,264,520);x.restore()}
   if(photo){photo.t.dispose();photo.env.dispose();photo.p.dispose()}const p=new THREE.CanvasTexture(pc);p.colorSpace=THREE.NoColorSpace;p.anisotropy=8;photo={...fromImage(c),p,as:pc.width/pc.height,q:{n:'My photo',u:.5,el:50,sun:[2.2,2.1,2],sky:[3,3.1,3.3],exp:1,turn:0,gloss:.03,rough:.85,env:1.1}}},
  aim(o){photo.o=o;const q=photo.q,f=Math.tan(o.fov*Math.PI/360),tx=photo.as>=1?f:f*photo.as,ty=tx/photo.as,C=api.eye();q.C=C;const fw=new THREE.Vector3(GC.x,0,GC.z).sub(new THREE.Vector3(C.x,0,C.z)).normalize(),rt2=new THREE.Vector3(-fw.z,0,fw.x),pitch=Math.atan((o.hor-.5)*2*ty);
   const F=fw.clone().multiplyScalar(Math.cos(pitch)).add(new THREE.Vector3(0,Math.sin(pitch),0)),Up=new THREE.Vector3().crossVectors(rt2,F);U.uPm.value.set(rt2.x,rt2.y,rt2.z,Up.x,Up.y,Up.z,F.x,F.y,F.z);U.uPt.value.set(tx,ty);photo.F=F;photo.ty=ty;
   const w=Math.atan2(fw.z,fw.x)+(o.sun-180)*Math.PI/180;q.u=w/Math.PI/2+.5;if(cur=='photo')api.set('photo')},
  eye(){const o=photo.o,a=o.side*Math.PI/180;return new THREE.Vector3(GC.x+Math.sin(a)*o.dist*12,o.h,GC.z-Math.cos(a)*o.dist*12)}};
 return api}
