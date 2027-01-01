// V10-to-Graziano adapter plate. Origin: crankshaft center. +X passenger side, +Y up, seen from the gearbox looking forward.
// Every hole starts as a placeholder and becomes real only when a measured X/Y is typed in and ticked.
import {FLATS} from './lib.js';
export const KIND={
 E:{n:'Engine bolt, 3/8-16',d:.406,cb:.625,layer:'ENGINE_3_8',c:'#c4281a'},
 F:{n:'Engine bolt, 7/16-14',d:.469,cb:.719,layer:'ENGINE_7_16',c:'#c4281a'},
 D:{n:'Engine dowel',d:.496,layer:'ENGINE_DOWEL',c:'#8a3fb0'},
 T:{n:'Transaxle bolt, tap M10-1.5',d:.335,layer:'TRANS_M10_TAP',c:'#1c62c4'},
 S:{n:'Transaxle sleeve',d:.551,layer:'TRANS_SLEEVE',c:'#0f8f6a'},
 M:{n:'Frame mount, 5/8',d:.641,layer:'MOUNT_5_8',c:'#7a776f'}};
const H=(id,k,x,y,t)=>({id,k,x,y,t,ok:false});
export const START=[
 H('E1','E',2.6,8.4,'top right'),H('E2','E',-2.6,8.4,'top left'),H('E3','E',6.75,5.85,'upper right'),H('E4','E',-6.75,5.85,'upper left'),H('F1','F',8.55,-4.3,'lower right'),H('F2','F',-8.55,-4.3,'lower left'),
 H('D1','D',8.55,1.5,'right'),H('D2','D',-8.55,1.5,'left'),
 H('T1','T',0,8.4,'top'),H('T2','T',5.15,7.45,'top right'),H('T3','T',-5.15,7.45,'top left'),H('T4','T',7.95,3.8,'right'),H('T5','T',-7.95,3.8,'left'),H('T6','T',8.6,-.9,'mid right'),H('T7','T',-8.6,-.9,'mid left'),H('T8','T',5.9,-7.2,'bottom right'),H('T9','T',-5.9,-7.2,'bottom left'),
 H('S1','S',8.6,-2.6,'right'),H('S2','S',-8.6,-2.6,'left'),H('M1','M',9.8,-5.5,'right ear'),H('M2','M',-9.8,-5.5,'left ear')];
export const PLATE={th:1,holes:START.map(h=>({...h}))};
const round=(P,R)=>P.flatMap((b,i)=>{const a=P[(i+P.length-1)%P.length],c=P[(i+1)%P.length],l=q=>Math.hypot(q[0]-b[0],q[1]-b[1]);if(Math.abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))<1e-6)return[];const k=Math.min(R,l(a)*.45,l(c)*.45),s=[0,1].map(j=>b[j]+(a[j]-b[j])*k/l(a)),e=[0,1].map(j=>b[j]+(c[j]-b[j])*k/l(c));return[0,.2,.4,.6,.8,1].map(t=>[0,1].map(j=>(1-t)**2*s[j]+2*t*(1-t)*b[j]+t*t*e[j]))});
export const OUT=round((r=>[...r,...r.slice().reverse().map(p=>[-p[0],p[1]])])([[0,9.1],[4.6,9.1],[8.7,4.9],[9.3,-1],[9.2,-3.4],[10.6,-4.4],[10.6,-6.4],[7.6,-7.6],[5.8,-8.2],[0,-8.2]]).filter((p,i,A)=>p[0]!==A[(i+1)%A.length][0]||p[1]!==A[(i+1)%A.length][1]),.9);
export const IN=round((r=>[...r,...r.slice().reverse().map(p=>[-p[0],p[1]])])([[0,7.7],[4,7.7],[7.4,4.3],[7.9,-1],[7.5,-4.6],[5,-6.8],[0,-6.8]]).filter((p,i,A)=>p[0]!==A[(i+1)%A.length][0]||p[1]!==A[(i+1)%A.length][1]),.9);
const seg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
const dist=(p,P)=>Math.min(...P.map((a,i)=>seg(p,a,P[(i+1)%P.length])));
const inside=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!=(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
export const big=h=>KIND[h.k].cb||KIND[h.k].d;
export function check(pl=PLATE){                          // returns plain-language problems
  const o=[],L=pl.holes;
  for(const h of L){const p=[h.x,h.y],r=big(h)/2;
    if(!inside(p,OUT)||inside(p,IN)){o.push(`${h.id} falls outside the metal. The outline must grow there.`);continue}
    const w=Math.min(dist(p,OUT),dist(p,IN))-r;if(w<.12)o.push(`${h.id} leaves only ${Math.max(0,w).toFixed(2)} in of metal at the edge. Aim for 0.12 in or more.`)}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const g=Math.hypot(L[i].x-L[j].x,L[i].y-L[j].y)-big(L[i])/2-big(L[j])/2;if(g<.1)o.push(`${L[i].id} and ${L[j].id} ${g<0?'overlap':'are only '+g.toFixed(2)+' in apart'}. Move the plate split or use a stepped stud.`)}
  if(!(pl.th>=.75&&pl.th<=2))o.push('Thickness is outside 0.75 to 2.00 in.');
  return o;
}
export const clear=()=>Math.min(...IN.map((a,i)=>seg([0,0],a,IN[(i+1)%IN.length])))-6.45;   // opening to 12.9 in ring gear
export const left=()=>PLATE.holes.filter(h=>!h.ok).length;
const holes=f=>PLATE.holes.map(h=>({x:h.x,y:h.y,d:f(h)}));
export function buildPlate(b,mat,o,X,Y){
  const cb=.45,t=PLATE.th;b.plate(mat,OUT,t-cb,o,X,Y,[{pts:IN},...holes(h=>KIND[h.k].d)]);b.plate(mat,OUT,cb,[o[0],o[1],o[2]+t-cb],X,Y,[{pts:IN},...holes(big)]);
  FLATS.V1={pts:OUT,th:t,holes:[{pts:IN},...holes(h=>KIND[h.k].d)]};
}
export function plateSVG(){
  const s=v=>v.toFixed(3),pl=a=>a.map((q,i)=>(i?'L':'M')+s(q[0])+' '+s(-q[1])).join('')+'Z';
  return`<svg viewBox="-12 -10.6 24 21.2" role="img" aria-label="Adapter plate seen from the gearbox, hole names marked"><path d="${pl(OUT)+pl(IN)}" fill="var(--chip)" fill-rule="evenodd" stroke="currentColor" stroke-width="1.5"/><g stroke="var(--mute)" stroke-width="1" stroke-dasharray="4 3" fill="none"><path d="M-9.6 0H9.6M0 -9.6V8.8"/><circle r="6.45"/></g>${PLATE.holes.map(h=>{const k=KIND[h.k],r=k.d/2,a=Math.atan2(h.y,h.x),L=h.k=='M'?0:1.2,ex=h.x+Math.cos(a)*L,ey=h.y+Math.sin(a)*L-(h.k=='M'?1.55:0);return`<g stroke="${k.c}" stroke-width="1.8" fill="${h.ok?k.c:'var(--bg)'}">${k.cb?`<circle cx="${s(h.x)}" cy="${s(-h.y)}" r="${k.cb/2}" fill="none" stroke-width="1"/>`:''}<circle cx="${s(h.x)}" cy="${s(-h.y)}" r="${r}"/></g><text x="${s(ex)}" y="${s(-ey+.22)}" font-size=".72" font-weight="600" text-anchor="middle" fill="${k.c}" style="font-family:Barlow,sans-serif">${h.id}</text>`}).join('')}<text x="0" y="-.3" font-size=".62" text-anchor="middle" fill="currentColor">crank center</text><text x="0" y="1" font-size=".62" text-anchor="middle" fill="currentColor">ring gear 12.9</text></svg>`}
export function plateDXF(){                               // unmeasured holes are never written
  let s='0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n1\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n';const poly=(p,l)=>{s+=`0\nPOLYLINE\n8\n${l}\n66\n1\n70\n1\n`;for(const q of p)s+=`0\nVERTEX\n8\n${l}\n10\n${q[0].toFixed(4)}\n20\n${q[1].toFixed(4)}\n30\n0\n`;s+='0\nSEQEND\n'},txt=(t,y)=>{s+=`0\nTEXT\n8\nNOTES\n10\n-10.0\n20\n${y}\n30\n0\n40\n0.3\n1\n${t}\n`};
  poly(OUT,'OUTLINE');poly(IN,'OPENING');for(const h of PLATE.holes)if(h.ok){const k=KIND[h.k],c=(r,l)=>s+=`0\nCIRCLE\n8\n${l}\n10\n${h.x.toFixed(4)}\n20\n${h.y.toFixed(4)}\n30\n0\n40\n${(r/2).toFixed(4)}\n`;c(k.d,k.layer);if(k.cb)c(k.cb,k.layer+'_CBORE_FROM_TRANS_SIDE')}
  s+='0\nPOINT\n8\nCRANK_CENTER\n10\n0\n20\n0\n30\n0\n';txt(`THICKNESS ${PLATE.th.toFixed(3)} IN. VIEW FROM GEARBOX SIDE. INCHES.`,-9.4);
  const m=PLATE.holes.filter(h=>!h.ok).map(h=>h.id);txt(m.length?'NOT FOR MACHINING. HOLES NOT YET MEASURED AND LEFT OUT: '+m.join(' '):'ALL HOLES ENTERED FROM MEASUREMENT. VERIFY AGAINST PARTS BEFORE CUTTING.',-10);const c=check();if(c.length)txt('OPEN PROBLEMS, DO NOT CUT: '+c.join(' '),-10.6);
  return s+'0\nENDSEC\n0\nEOF\n';
}
