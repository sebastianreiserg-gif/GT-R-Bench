// Contact between moving parts: like a contact set in CAD. A move is walked in small steps and stops at the first touch.
import * as THREE from 'three';
import {MeshBVH} from 'three-mesh-bvh';
const bt=g=>{if(!g.boundsTree){g.boundsTree=new MeshBVH(g);if(!g.boundingBox)g.computeBoundingBox()}return g.boundsTree};
const I=new THREE.Matrix4(),A=new THREE.Box3(),Bx=new THREE.Box3();
export function makeContact({list,setPose,same}){
  let rest=new Map(),restKey='';
  const gather=()=>list().map(m=>({m,w:new THREE.Matrix4().copy(m.matrixWorld)}));
  const mt=new THREE.Matrix4(),mw=m=>{const t=m.userData.tol;if(!t)return m.matrixWorld;const g=m.geometry,u=m.userData;if(!u.shr){const b=g.boundingBox,c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),f=v=>v>1?1-2*t/v:1;u.shr=new THREE.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(new THREE.Matrix4().makeScale(f(s.x),f(s.y),f(s.z))).multiply(new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z))}return new THREE.Matrix4().multiplyMatrices(m.matrixWorld,u.shr)};
  const hit=(a,b)=>{const ga=a.geometry,gb=b.geometry;if(!ga.boundingBox)ga.computeBoundingBox();if(!gb.boundingBox)gb.computeBoundingBox();const wa=mw(a),wb=mw(b);A.copy(ga.boundingBox).applyMatrix4(wa);Bx.copy(gb.boundingBox).applyMatrix4(wb);if(!A.intersectsBox(Bx))return false;const[p,q,wp,wq]=ga.index.count>gb.index.count?[a,b,wa,wb]:[b,a,wb,wa];bt(q.geometry);return bt(p.geometry).intersectsGeometry(q.geometry,I.copy(wp).invert().multiply(wq))};
  const id=m=>m.uuid,pair=(a,b)=>id(a)<id(b)?id(a)+id(b):id(b)+id(a);
  // which pairs change position relative to each other when this control moves
  function plan(k,v0,v1){setPose(k,v0);const L=gather();const P=[];for(const t of[.35,.7,1]){setPose(k,v0+(v1-v0)*t);L.forEach((o,i)=>{const e=o.m.matrixWorld.elements,f=o.w.elements;if(!o.mv&&e.some((x,j)=>Math.abs(x-f[j])>1e-4))o.mv=1})}
    // rigid clusters: parts that ride in the same moving group never meet each other
    const M=L.filter(o=>o.mv),F=L.filter(o=>!o.mv);for(const a of M){for(const b of F)if(!same(a.m,b.m))P.push([a.m,b.m]);}for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++)if(M[i].m.userData.grp!=M[j].m.userData.grp&&!same(M[i].m,M[j].m))P.push([M[i].m,M[j].m]);
    let r=0;for(const o of M){const g=o.m.geometry;if(!g.boundingBox)g.computeBoundingBox();const c=new THREE.Vector3();for(let i=0;i<8;i++){const p=new THREE.Vector3(i&1?g.boundingBox.min.x:g.boundingBox.max.x,i&2?g.boundingBox.min.y:g.boundingBox.max.y,i&4?g.boundingBox.min.z:g.boundingBox.max.z);r=Math.max(r,p.clone().applyMatrix4(o.m.matrixWorld).distanceTo(p.applyMatrix4(o.w)))}}setPose(k,v0);return{P,r}}
  const touching=(P,ex)=>{for(const p of P)if(!ex.has(pair(...p))&&hit(...p))return p;return null};
  // (body panels are drawn a hair small here: seams on the scan are tighter than its accuracy)
  // returns {v,by}: how far the control can go from v0 toward v1, and the two meshes that meet
  return{all(k,v0,v1){const{P}=plan(k,v0,v1);setPose(k,v0);const ex=new Set(P.filter(p=>hit(...p)).map(p=>pair(...p))),o=[];for(let i=1;i<=24;i++){setPose(k,v0+(v1-v0)*i/24);for(const p of P)if(!ex.has(pair(...p))&&hit(...p)){ex.add(pair(...p));o.push([i/24,p])}}setPose(k,v0);return o},
  where(a,b){const T=bt(a.geometry),U=bt(b.geometry),M=new THREE.Matrix4().copy(a.matrixWorld).invert().multiply(b.matrixWorld),bb=new THREE.Box3(),l=new THREE.Line3();T.bvhcast(U,M,{intersectsTriangles:(p,q)=>{if(p.intersectsTriangle(q,l)){bb.expandByPoint(l.start.clone().applyMatrix4(a.matrixWorld));bb.expandByPoint(l.end.clone().applyMatrix4(a.matrixWorld))}return false}});return bb.isEmpty()?null:[bb.min,bb.max].map(v=>v.toArray().map(x=>+x.toFixed(1)))},
  limit(k,v0,v1,home=0,step=.9,cap=60){if(Math.abs(v1-v0)<1e-5)return{v:v1};const{P,r}=plan(k,v0,v1);
    // parts that touch when everything is shut, or right now, are fastened or hinged: leave those pairs out
    setPose(k,home);const ex=new Set();for(const p of P)if(hit(...p))ex.add(pair(...p));setPose(k,v0);for(const p of P)if(!ex.has(pair(...p))&&hit(...p))ex.add(pair(...p));
    const n=Math.max(4,Math.min(cap,Math.ceil(r/step)));let lo=0;for(let i=1;i<=n;i++){const t=i/n;setPose(k,v0+(v1-v0)*t);let by=touching(P,ex);if(by){let a=lo,b=t;for(let j=0;j<6;j++){const c=(a+b)/2;setPose(k,v0+(v1-v0)*c);const q=touching(P,ex);if(q){b=c;by=q}else a=c}setPose(k,v0);return{v:v0+(v1-v0)*a,by}}lo=t}setPose(k,v0);return{v:v1}}}}
