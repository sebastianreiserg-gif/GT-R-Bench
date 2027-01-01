// Geometry kernel for the GT-R build model. Units: inches.
// Axes: +X passenger side, +Y up, +Z rearward. Origin: ground, on the front-axle centreline.
import * as THREE from 'three';
import {HOSE} from './routes.js';
import {SEAT} from './seats.js';
const RAW=globalThis.process?.env?.RAW;
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const v3=p=>Array.isArray(p)?V(...p):p.clone();

/* ---- sweeping ---- */
export function fillet(pts,rad=2,n=6){            // polyline -> smooth centreline with bend radius
  const P=pts.map(v3); if(P.length<3) return P; const out=[P[0]];
  for(let i=1;i<P.length-1;i++){
    const a=P[i-1],b=P[i],c=P[i+1],u=a.clone().sub(b),w=c.clone().sub(b),lu=u.length(),lw=w.length(); u.normalize(); w.normalize();
    const ang=u.angleTo(w); if(ang>3.1){out.push(b);continue}
    const d=Math.min(rad/Math.tan(ang/2),lu*.48,lw*.48),s=b.clone().addScaledVector(u,d),e=b.clone().addScaledVector(w,d);
    for(let k=0;k<=n;k++){const t=k/n;out.push(s.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(e,t*t))}
  }
  out.push(P[P.length-1]); return out;
}
export const plen=P=>{let L=0;for(let i=1;i<P.length;i++)L+=P[i].distanceTo(P[i-1]);return L};
export function sweep(P,r,seg=10,cap=true){       // round tube; r number or (t)=>number
  P=P.filter((p,i)=>!i||p.distanceTo(P[i-1])>1e-4);
  const pos=[],nor=[],idx=[],n=P.length,R=typeof r=='function'?r:()=>r; let N=null,pt=null;
  for(let i=0;i<n;i++){
    const t=P[Math.min(i+1,n-1)].clone().sub(P[Math.max(i-1,0)]).normalize();
    if(!N){N=Math.abs(t.y)<.9?V(0,1,0):V(1,0,0);N.sub(t.clone().multiplyScalar(N.dot(t))).normalize()}
    else{const ax=pt.clone().cross(t),s=ax.length();if(s>1e-6)N.applyAxisAngle(ax.divideScalar(s),Math.asin(Math.min(1,s)));N.sub(t.clone().multiplyScalar(N.dot(t))).normalize()}
    pt=t; const B=t.clone().cross(N),rr=R(i/(n-1));
    for(let k=0;k<seg;k++){const a=k/seg*2*Math.PI,c=Math.cos(a),s=Math.sin(a),x=N.x*c+B.x*s,y=N.y*c+B.y*s,z=N.z*c+B.z*s;
      pos.push(P[i].x+x*rr,P[i].y+y*rr,P[i].z+z*rr);nor.push(x,y,z)}
    if(i)for(let k=0;k<seg;k++){const a=(i-1)*seg+k,b=(i-1)*seg+(k+1)%seg;idx.push(a,b,a+seg,b,b+seg,a+seg)}
  }
  if(cap)for(const e of[0,n-1]){const t=(e?P[n-1].clone().sub(P[n-2]):P[0].clone().sub(P[1])).normalize(),o=pos.length/3;
    pos.push(P[e].x,P[e].y,P[e].z);nor.push(t.x,t.y,t.z);
    for(let k=0;k<seg;k++){const j=(e*seg+k)*3;pos.push(pos[j],pos[j+1],pos[j+2]);nor.push(t.x,t.y,t.z)}
    for(let k=0;k<seg;k++){const a=o+1+k,b=o+1+(k+1)%seg;e?idx.push(o,a,b):idx.push(o,b,a)}}
  return {pos,nor,idx};
}
const M4=new THREE.Matrix4();
function fromGeo(g,m){
  if(m)g.applyMatrix4(m); if(!g.attributes.normal)g.computeVertexNormals();
  const p=g.attributes.position.array,n=g.attributes.normal.array;let i=g.index?Array.from(g.index.array):[...Array(p.length/3).keys()];
  if(m&&m.determinant()<0)for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}
  return {pos:p,nor:n,idx:i};
}
export function basis(o,u,v,w){const m=new THREE.Matrix4().makeBasis(u,v,w);m.setPosition(o);return m}
export function axisM(p,dir){                       // local +Y -> dir
  const d=v3(dir).normalize(),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d);
  return new THREE.Matrix4().compose(v3(p),q,V(1,1,1));
}
export function shape2(pts,holes=[]){
  const s=new THREE.Shape(); pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1])); s.closePath();
  for(const h of holes){const q=new THREE.Path();
    if(h.pts){h.pts.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath()}
    else if(h.l){const a=(h.a||0),dx=Math.cos(a)*h.l/2,dy=Math.sin(a)*h.l/2,r=h.d/2;q.absarc(h.x+dx,h.y+dy,r,a-Math.PI/2,a+Math.PI/2,false);q.absarc(h.x-dx,h.y-dy,r,a+Math.PI/2,a+3*Math.PI/2,false);q.closePath()}
    else q.absarc(h.x,h.y,h.d/2,0,2*Math.PI,true);
    s.holes.push(q)}
  return s;
}
export function rrect(w,h,r,cx=0,cy=0,n=5){const o=[];for(const[sx,sy,a0]of[[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]])for(let i=0;i<=n;i++){const a=(a0+90*i/n)*Math.PI/180;o.push([cx+sx*(w/2-r)+r*Math.cos(a),cy+sy*(h/2-r)+r*Math.sin(a)])}return o}
export const circ=(d,n,off=0,cx=0,cy=0)=>[...Array(n)].map((_,i)=>[cx+d/2*Math.cos(off+i/n*2*Math.PI),cy+d/2*Math.sin(off+i/n*2*Math.PI)]);
export const boltc=(pcd,n,d,off=0,cx=0,cy=0)=>circ(pcd,n,off,cx,cy).map(p=>({x:p[0],y:p[1],d}));

/* ---- part builder ---- */
export const PARTS=[],BY={},FLATS={};
export class B{
  constructor(){this.m={};this.f=[];this.s=[];this.d=[]}
  // n copies of one shape, placed every frame by fn(i,angle,matrix)
  dyn(mat,n,geo,fn,col){this.d.push({mat,n,geo,fn,col});return this}
  // sweep a closed 2D outline along a path; out(p) gives the direction the outline's +Y faces
  prof(mat,pts,pr,out){const P=pts.map(v3),n=P.length,k=pr.length,pos=[],nor=[],idx=[];const pn=pr.map((p,i)=>{const a=pr[(i+k-1)%k],c=pr[(i+1)%k],x=c[1]-a[1],y=a[0]-c[0],l=Math.hypot(x,y)||1;return[x/l,y/l]});
    P.forEach((p,i)=>{const T=P[Math.min(n-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize(),O=v3(out(p,i));O.addScaledVector(T,-O.dot(T)).normalize();const S=O.clone().cross(T);pr.forEach((q,j)=>{const v=p.clone().addScaledVector(S,q[0]).addScaledVector(O,q[1]),m=S.clone().multiplyScalar(pn[j][0]).addScaledVector(O,pn[j][1]);pos.push(v.x,v.y,v.z);nor.push(m.x,m.y,m.z)});if(i)for(let j=0;j<k;j++){const a=(i-1)*k+j,b=(i-1)*k+(j+1)%k;idx.push(a,a+k,b,b,a+k,b+k)}});
    const f=[idx[0],idx[1],idx[2]].map(i=>V(pos[i*3],pos[i*3+1],pos[i*3+2])),g=f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0]));if(g.dot(V(nor[idx[0]*3],nor[idx[0]*3+1],nor[idx[0]*3+2]))<0)for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}return this.put(mat,{pos,nor,idx})}
  // telescoping strut between two points, each fixed to the car (null) or to a moving group
  strut(a,ma,b,mb,r,Lb,Lr){this.s.push({a:v3(a),ma,b:v3(b),mb,r,Lb,Lr});return this}
  put(mat,g){(this.m[mat]??=[]).push(g);return this}
  geo(mat,g,m){return this.put(mat,fromGeo(g,m))}
  box(mat,c,s,rot){const m=new THREE.Matrix4();if(rot)m.makeRotationFromEuler(new THREE.Euler(...rot));m.setPosition(v3(c));return this.geo(mat,new THREE.BoxGeometry(...s),m)}
  rbox(mat,c,s,r=.3,rot){                           // box with rounded vertical edges and bevelled faces
    const m=new THREE.Matrix4();if(rot)m.makeRotationFromEuler(new THREE.Euler(...rot));m.setPosition(v3(c));
    const b=Math.min(r*.5,s[1]*.3),g=new THREE.ExtrudeGeometry(shape2(rrect(s[0]-2*b,s[2]-2*b,Math.max(.02,r-b*.5),0,0,3)),{depth:s[1]-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:4});
    g.translate(0,0,b-s[1]/2);g.rotateX(-Math.PI/2);return this.geo(mat,g,m)}
  cyl(mat,a,b,r,r2=r,seg=20,open=false){a=v3(a);b=v3(b);const d=b.clone().sub(a),L=d.length(),m=axisM(a.clone().add(b).multiplyScalar(.5),d);return this.geo(mat,new THREE.CylinderGeometry(r2,r,L,seg,1,open),m)}
  sph(mat,c,r,s=[1,1,1]){const g=new THREE.SphereGeometry(r,14,10);g.scale(...s);return this.geo(mat,g,M4.clone().setPosition(v3(c)))}
  tor(mat,c,dir,R,r,seg=28){const g=new THREE.TorusGeometry(R,r,8,seg);g.rotateX(Math.PI/2);return this.geo(mat,g,axisM(c,dir))}
  tube(mat,pts,r,o={}){const R=HOSE[this.pid+':'+(this.nt=(this.nt??-1)+1)];if(R&&!this.raw)return this.put(mat,sweep(fillet(R,.8,3),r,o.seg||10));return this.put(mat,sweep(o.spline?new THREE.CatmullRomCurve3(pts.map(v3)).getPoints(o.n||pts.length*7):fillet(pts,o.bend??2,o.n||6),r,o.seg||10))}
  hose(mat,pts,r,o={}){return this.tube(mat,pts,r,{spline:1,...o})}
  coil(mat,a,b,R,r,turns){a=v3(a);b=v3(b);const d=b.clone().sub(a),L=d.length(),m=axisM(a,d),P=[];for(let i=0;i<=turns*14;i++){const t=i/(turns*14),w=t*turns*2*Math.PI;P.push(V(R*Math.cos(w),t*L,R*Math.sin(w)).applyMatrix4(m))}return this.put(mat,sweep(P,r,7))}
  sq(mat,a,b,w=1.5,h=w,up){                         // square / rectangular tube between points
    a=v3(a);b=v3(b);const d=b.clone().sub(a),L=d.length();d.normalize();let u=up?v3(up):(Math.abs(d.y)<.9?V(0,1,0):V(0,0,1));const s=u.clone().cross(d).normalize();u=d.clone().cross(s);
    return this.geo(mat,new THREE.BoxGeometry(w,h,L),basis(a.clone().add(b).multiplyScalar(.5),s,u,d))}
  lathe(mat,prof,o,dir,seg=36){const g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),seg);return this.geo(mat,g,axisM(o,dir))}
  plate(mat,pts,th,o,U,W,holes=[],bev=0){           // polygon in the (U,W) plane, extruded th along U x W
    U=v3(U).normalize();W=v3(W).normalize();const N=U.clone().cross(W).normalize(),g=new THREE.ExtrudeGeometry(shape2(pts,holes),{depth:th-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelOffset:-bev,bevelThickness:bev,bevelSegments:1,curveSegments:10});
    if(bev)g.translate(0,0,bev);return this.geo(mat,g,basis(v3(o),U,W,N))}
  // plate that is also a workshop drawing: outline + holes are recorded once and used for both
  flat(id,mat,pts,th,o,U,W,holes=[]){FLATS[id]??={pts,th,holes};return this.plate(mat,pts,th,o,U,W,holes)}
  sector(mat,c,dir,r0,r1,a0,a1,th,n=14,rot=0){      // annular sector, axis = dir
    const p=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;p.push([r1*Math.cos(a),r1*Math.sin(a)])}for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;p.push([r0*Math.cos(a),r0*Math.sin(a)])}
    const g=new THREE.ExtrudeGeometry(shape2(p),{depth:th,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:1});g.translate(0,0,-th/2);g.rotateY(Math.PI/2);if(dir<0)g.scale(1,1,1);g.translate(...(Array.isArray(c)?c:[c.x,c.y,c.z]));return this.geo(mat,g)}
  // fasteners: p = under-head point, dir = direction the shank travels
  bolt(p,dir,d,L,o={}){const f={p:v3(p),dir:v3(dir).normalize(),d,L,...o},q=!RAW&&!o.fix&&SEAT[this.pid+':'+this.f.length];if(q){if(q.s)f.p.addScaledVector(f.dir,q.s);if(q.g)f.grip=q.g;if(q.l)f.L=q.l;if(q.b)this.cyl(q.m,f.p,f.p.clone().addScaledVector(f.dir,q.b),1.2*d)}this.f.push(f);return this}
  sym(fn){fn(1);fn(-1);return this}
}
// dark hex sockets in cap and button heads
export function sockGeo(f){const d=f.d,k=f.k;if(k!='shcs'&&k!='btn')return null;const b=new B(),y=k=='shcs'?-1.012*d:-.545*d,r=(k=='shcs'?.42:.34)*d;b.geo('x',new THREE.CylinderGeometry(r,r,.03*d,6).translate(0,y,0));return merge(b.m.x,axisM(f.p,f.dir))}
export function fastGeo(f){
  const {d,L}=f,b=new B(),k=f.k||'hex',S='s';const cyl=(y0,y1,r,seg,r2=r)=>b.geo(S,new THREE.CylinderGeometry(r2,r,Math.abs(y1-y0),seg).translate(0,(y0+y1)/2,0));
  if(k=='hex'){cyl(-.56*d,0,.85*d,6);cyl(-.65*d,-.56*d,.74*d,18,.85*d*.97);cyl(0,.05*d,.95*d,18);cyl(.05*d,.16*d,1.18*d,20)}
  if(k=='shcs'){cyl(-.94*d,0,.76*d,18);cyl(-d,-.94*d,.68*d,18,.76*d);cyl(0,.1*d,1.05*d,18)}
  if(k=='btn')b.geo(S,new THREE.SphereGeometry(.9*d,12,6,0,2*Math.PI,0,Math.PI/2).scale(1,.6,1).rotateX(Math.PI));
  if(k=='lug'){cyl(-1.5*d,0,.92*d,6);cyl(-1.72*d,-1.5*d,.62*d,16,.9*d);b.geo(S,new THREE.SphereGeometry(.62*d,14,6,0,2*Math.PI,0,Math.PI/2).scale(1,.4,1).rotateX(Math.PI).translate(0,-1.72*d,0));cyl(0,.25*d,1.02*d,18)}
  if(k!='stud')cyl(0,L,.48*d,8);else cyl(-.2,L,.48*d,8);
  if(f.nut){const g=f.grip??Math.max(.1,L-d*1.05);cyl(g,g+.09*d,1.05*d,14);cyl(g+.09*d,g+.9*d,.85*d,6);cyl(g+.9*d,g+.98*d,.85*d,18,.72*d);for(let y=g+1.08*d;y<L;y+=.16*d)cyl(y-.05*d,y+.03*d,.5*d,10)}
  return merge(b.m[S],axisM(f.p,f.dir));
}
export function merge(list,m){
  let nv=0,ni=0;for(const g of list){nv+=g.pos.length;ni+=g.idx.length}
  const pos=new Float32Array(nv),nor=new Float32Array(nv),idx=new Uint32Array(ni);let o=0,k=0;
  for(const g of list){pos.set(g.pos,o);nor.set(g.nor,o);const b=o/3;for(let i=0;i<g.idx.length;i++)idx[k++]=g.idx[i]+b;o+=g.pos.length}
  if(m){const t=V(0,0,0),nm=new THREE.Matrix3().getNormalMatrix(m);for(let i=0;i<nv;i+=3){t.fromArray(pos,i).applyMatrix4(m).toArray(pos,i);t.fromArray(nor,i).applyMatrix3(nm).normalize().toArray(nor,i)}}
  return {pos,nor,idx};
}
// def: {n name, g system, s step, src, q qty, pn, d description, conf, eng, ex, wing, mv moving group, x explode vector}
export function part(id,def,fn){const p={id,q:1,conf:'est',src:'kit',...def,fn:b=>{b.pid=id;fn(b)}};PARTS.push(p);BY[id]=p;return p}
