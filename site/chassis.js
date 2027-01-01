import {part,V,rrect,circ,boltc,fillet} from './lib.js';
import * as THREE from 'three';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
export const K={WB:107,YW:13.05,XF:33.2,XR:32.1,CY:12.4,AX:108.5,BELL:101.2,ENG:100.2,FWb:68,FWt:70.4,ROOF:40.0};
const fwz=y=>68+(y-4)*.12;                       // firewall leans rearward

/* ============ TUB ============ */
part('tub',{n:'Aluminum semi-monocoque tub',g:'Chassis',s:2,src:'kit',conf:'est',d:'TIG-welded aluminum center section: footboxes, floor, sills, center tunnel and rear bulkhead. Overall layout follows the build-summary photos (pp. 11–16); sheet edges are placed by scaling those photos to the 107 in wheelbase.',x:[0,-6,0]},b=>{
  const a='alu',t=.125;
  // floor: footbox width, flare, full width
  b.plate(a,[[-16,-6],[16,-6],[16,8],[26.5,24],[32.5,24],[32.5,68],[-32.5,68],[-32.5,24],[-26.5,24],[-16,8]].map(p=>[p[0],-p[1]]),t,[0,4,0],X,[0,0,-1]);
  // front bulkhead with tunnel mouth, column, line and lift holes
  b.plate(a,[[-16,4.1],[-5,4.1],[-5,12.4],[-3.4,15],[3.4,15],[5,12.4],[5,4.1],[16,4.1],[16,22],[-16,22]],t,[0,0,-6.1],X,Y,[{x:-9.6,y:18,d:2.3},{x:9.5,y:17.6,d:2},{x:12,y:15,d:1.5},...[[-14,9.5],[-14,8.3],[-12.8,9.5],[-12.8,8.3],[-14,7.1]].map(p=>({x:p[0],y:p[1],d:.55}))]);
  // sides of footbox + flare + door-hinge bulkhead
  b.sym(s=>{
    b.plate(a,[[-6,4],[8,4],[8,24.2],[-6,22]].map(p=>[p[0],p[1]]),t,[s*16+(s>0?0:t),0,0],Z,Y);
    const L=Math.hypot(10.5,16);b.plate(a,[[0,4],[L,4],[L,27],[0,24.2]],t,[s*16+(s<0?16/L*t:0),0,8+(s<0?10.5/L*t:0)],[s*10.5/L,0,16/L],Y);
    b.sq(a,[s*27.5,4.2,24.2],[s*27.5,27,24.2],3,1.6,Z);                               // hinge post
    // sill box
    b.plate(a,[[24,4],[68,4],[68,14],[24,14]],t,[s*32.5+(s>0?0:t),0,0],Z,Y); b.plate(a,[[24,4],[68,4],[68,14],[24,14]],t,[s*26.2+(s>0?0:t),0,0],Z,Y);
    b.plate(a,[[26.2,-24],[32.6,-24],[32.6,-68],[26.2,-68]].map(p=>[p[0]*s,p[1]]),t,[0,14,0],X,[0,0,-1]);
    b.sq(a,[s*28.3,5.6,68.1],[s*28.3,5.6,72],2,2.8);                                       // rear outrigger / jack box
  });
  // footbox top with the four round holes and demist holes seen on p. 14
  b.plate(a,[[-16,-6],[16,-6],[16,8],[26.5,24],[-26.5,24],[-16,8]].map(p=>[p[0],-p[1]]),t,[0,22.94,0],X,[0,-.158,-1],[...[[-13,3.6],[13,3.6],[-14,-.4],[14,-.4]].map(p=>({x:p[0],y:p[1],d:2})),...[0,1,2,3,4,5].map(i=>({x:-13+i*2.6,y:-20,d:1.3}))]);
  // dash bulkhead beam
  b.sq(a,[-27.5,27,24.6],[27.5,27,24.6],1.5,2);
  // tunnel (inverted U) carries fuel tank and coolant tubes
  b.sym(s=>b.plate(a,[[-6,4],[68,4],[68,15.2],[-6,12.4]],t,[s*5+(s>0?0:t),0,0],Z,Y));
  b.plate(a,[[-5,6],[5,6],[5,-68],[-5,-68]],t,[0,12.64,0],X,[0,-.0378,-1]);
});
part('firewall',{n:'Rear bulkhead / firewall',g:'Chassis',s:2,src:'kit',eng:'coyote',conf:'est',d:'Cabin-to-engine bulkhead with the recessed center section and the shift-cable, coolant and harness pass-throughs. Standard kit panel; used unmodified with the Coyote.',x:[0,0,-4]},b=>{
  const N=V(0,1,.12).normalize();
  b.plate('alu',[[-32.5,0],[32.5,0],[32.5,10],[27,20],[23,20.4],[-23,20.4],[-27,20],[-32.5,10]],.125,[0,4,68],X,N,[{x:0,y:1.1,l:3.8,d:1.8},{x:1.5,y:8.5,l:1.6,d:1},{x:-12,y:6,d:1.7},{x:-9.4,y:6,d:1.7},{x:15,y:9.5,d:1.8},{x:15,y:7,d:.6},{x:17,y:7,d:.6},{x:19,y:7,d:.6}]);
  b.sq('alu',[-26,24.2,71],[26,24.2,71],1.5,1.5);
});
part('firewallV',{n:'Bulkhead recess box for the V10',g:'Chassis',s:2,src:'custom',cust:'V5',eng:'viper',conf:'est',d:'The V10 is about 29.5 in long against roughly 27 in for the Coyote. One owner measured 34 in to the front of the crank pulley, which would leave about 2.5 in in this box, so measure yours first. With the bell-housing face held where the Graziano needs it, the damper and belts run into the standard bulkhead, so the center is cut out and boxed 4.5 in into the cabin. A BMW V10 SL-C needed the same class of change (bulkhead, tank, mounts and roll bar).',x:[0,0,-5]},b=>{
  const N=V(0,1,.12).normalize();
  b.plate('alu',[[-32.5,0],[32.5,0],[32.5,10],[27,20],[23,20.4],[-23,20.4],[-27,20],[-32.5,10]],.125,[0,4,68],X,N,[{pts:[[-9,2.2],[-9,20],[9,20],[9,2.2]]},{x:0,y:1.05,l:3.8,d:1.8},{x:-12,y:6,d:1.7},{x:15,y:9.5,d:1.8},{x:15,y:7,d:.6},{x:17,y:7,d:.6},{x:19,y:7,d:.6}]);
  b.sq('alu',[-26,24.2,71],[26,24.2,71],1.5,1.5);
  b.flat('V5','cust',[[-9,0],[9,0],[9,17.8],[-9,17.8]],.125,[0,6.2,63.6],X,Y,[{x:-7,y:3,d:1.25},{x:7,y:3,d:1.25}]);
  b.sym(s=>b.plate('cust',[[63.6,6.2],[68.3,6.2],[70.4,24],[63.6,24]],.125,[s*9+(s>0?0:.125),0,0],Z,Y));
  b.plate('cust',[[-9,-63.6],[9,-63.6],[9,-70.4],[-9,-70.4]],.125,[0,23.9,0],X,[0,0,-1]);
  b.plate('cust',[[-9,-63.6],[9,-63.6],[9,-68.2],[-9,-68.2]],.125,[0,6.2,0],X,[0,0,-1]);
  for(const x of[-9.7,9.7])for(let i=0;i<7;i++)b.bolt([x,6.5+i*2.8,fwz(6.5+i*2.8)+.2],[0,0,-1],.25,.75,{nut:1,sp:'1/4-20 × 3/4 with sealant',tq:'8 ft-lb'});
});
part('frame',{n:'Rear engine frame, 1.5 in square tube',g:'Chassis',s:2,src:'kit',conf:'est',d:'Series of 1.5 in square aluminum tubes behind the bulkhead that carry engine, transaxle and rear suspension (tube size documented, p. 11; node positions scaled from pp. 12, 15 and 18).',x:[0,0,6]},b=>{
  b.sym(s=>{
    b.sq('alu',[s*17.5,5.75,68],[s*13.8,5.75,121]);                 // lower rail
    b.sq('alu',[s*20,22.8,70.5],[s*16.6,22.8,121]);                // upper rail
    b.sq('alu',[s*19.6,21.8,71.5],[s*15.8,6.6,97]);                // diagonal
    b.sq('alu',[s*28.2,14.6,70.2],[s*20,22,72.2]);                       // corner gusset leg
    b.sq('alu',[s*15.2,17.3,99.9],[s*15.2,17.3,116.1],1.4,1.4);      // mid rail between posts, above the half shafts
  });
  b.sq('alu',[-13.8,5.75,121],[13.8,5.75,121]);b.sq('alu',[-17,5.75,76.5],[17,5.75,76.5]);
});
part('posts',{n:'Billet rear suspension uprights (frame posts)',g:'Chassis',s:2,src:'kit',q:4,conf:'est',d:'CNC billet suspension pick-up posts, two per side, bolted and welded into the rear frame.',x:[0,0,8]},b=>{
  // stands on the lower rail, reaches under the upper rail; outer face carries the U-brackets
  const p=[[13.3,6.54],[14.1,6.54],[14.1,8.8],[15.92,17.9],[15.92,20.8],[17.6,21.4],[17.6,22.02],[14.9,22.02],[14.7,18],[13.6,10]];
  for(const z of[99,117])b.sym(s=>{b.flat('post','billet',s>0?p:p.map(q=>[-q[0],q[1]]),1.8,[0,0,z-.9],X,Y,[{x:s*14.2,y:11.4,d:.45},{x:s*14.9,y:15.6,l:1.2,d:.5,a:Math.PI/2},{x:s*15.2,y:19.4,d:.5}]);b.box('billet',[s*(z<100?14:12.9),5.9,z],[z<100?1.1:.8,1.26,1.8])});
});
part('beam',{n:'Engine-mount crossmember',g:'Chassis',s:2,src:'kit',eng:'coyote',conf:'est',d:'Bolt-in beam between the lower rails that carries the two engine mounts (listed in kit Stage 1). Order it for the Ford.',x:[0,-6,0]},b=>{
  b.sq('blk',[-15.55,6,84],[15.55,6,84],1.5,2);b.sym(s=>{b.box('blk',[s*16.2,6.64,84],[2.9,.25,4]);for(const z of[82.6,85.4])b.bolt([s*16.5,6.9,z],[0,-1,0],.375,3,{nut:1,grip:2.2,sp:'3/8-16 × 3 Gr 8, nyloc'})});
});
part('beamV',{n:'V10 engine-mount crossmember',g:'Chassis',s:12,src:'custom',cust:'V4',eng:'viper',conf:'est',d:'Replacement beam. The V10 mount bosses sit at a different station and height from the Ford, so the beam moves to station 81.6 and picks up the lower rails with the same 3/8 in through-bolts.',x:[0,-6,0]},b=>{
  b.sq('cust',[-15.7,5.72,81.6],[15.7,5.72,81.6],2,1.6);b.sym(s=>{b.flat('V4','cust',rrect(5,2.8,.3),.25,[s*16.2,6.53,81.6],Z,X,[{x:-1.8,y:0,d:.406},{x:1.8,y:0,d:.406}]);for(const z of[79.8,83.4])b.bolt([s*16.2,6.9,z],[0,-1,0],.375,3,{nut:1,grip:2.2,sp:'3/8-16 × 3 Gr 8, nyloc'})});
});
part('ext',{n:'Front chassis extension panels',g:'Chassis',s:2,src:'kit',q:2,conf:'est',d:'Aluminum side plates bolted to the front of the tub. They carry the radiator, splitter, reservoirs and front body.',x:[0,0,-8]},b=>b.sym(s=>{
  b.plate('alu',[[-6,3.9],[-30,3.9],[-32.5,7],[-32.5,9.6],[-27,14.2],[-14,20.4],[-6,21.6],[-3,21.6],[-3,14],[-6,13]].map(p=>[p[0],p[1]]).reverse(),.125,[s>0?16.325:-16.2,0,0],Z,Y,[{x:-7.9,y:16.4,d:2.4},{x:-13,y:9.5,d:.4},{x:-24,y:12,d:.4},...(s>0?[{x:-9.25,y:9.45,d:.5}]:[])]);
  for(const p of[[-4.6,20.3],[-4.6,17.6],[-4.6,15]])b.bolt([s*16.4,p[1],p[0]],[-s,0,0],.3125,1,{nut:1,sp:'5/16-18 × 1 Gr 8'});
}));
part('undertray',{n:'Engine-bay floor with NACA ducts',g:'Chassis',s:33,src:'custom',cust:'C5',conf:'doc',d:'Flat 0.063 in aluminum closing panel from the rear bulkhead to the diffuser crossmember, with two 7.75 in NACA ducts, an oil-drain hatch and an oil-filter hatch. Built by the documented car (p. 16).',x:[0,-12,0]},b=>{
  const naca=[[0,.167],[.6,.32],[1.2,.473],[1.8,.627],[2.4,.78],[3,.932],[3.6,1.228],[4.2,1.528],[4.8,1.828],[5.4,1.988],[6,2]].map(p=>[p[0]*7.75/6,p[1]*7.75/6]);
  const duct=(cx,z)=>{const p=naca.map(q=>[cx+q[1],-(z+q[0])]),r=naca.map(q=>[cx-q[1],-(z+q[0])]).reverse();return{pts:[...p,...r]}};
  b.flat('C5','cust',[[-18.4,-73.6],[18.4,-73.6],[14.4,-121.5],[-14.4,-121.5]],.063,[0,4.92,0],X,[0,0,-1],[duct(-7,106),duct(7,106),{pts:[[-9.6,-103.2],[9.6,-103.2],[9.6,-99.6],[-9.6,-99.6]]},{x:0,y:-90,d:3.2},{x:-12.4,y:-80,d:5}]);
  b.sym(s=>{for(let i=0;i<7;i++){const z=75.6+i*7.4;b.bolt([s*(17.3-(z-68)*.07),4.9,z],[0,1,0],.25,.6,{k:'btn',sp:'1/4-20 × 5/8 button head into rivnut'})}});
});

/* ============ CAGE ============ */
part('cage',{n:'6-point street cage (6PS)',g:'Cage and safety',s:11,src:'kit',conf:'est',d:'Bolt-in CNC-bent DOM steel cage: windshield hoop, rear hoop, two roof tubes. Six mounting feet. 1.75 in tube shown.',x:[0,14,0]},b=>{
  const r=.875,m='blk';
  b.tube(m,[[-23.5,24.9,71.6],[-22.6,33,72.3],[-17.5,38.6,72.8],[17.5,38.6,72.8],[22.6,33,72.3],[23.5,24.9,71.6]],r,{bend:5});
  b.tube(m,[[-26.8,28.2,25],[-25.5,30.8,33],[-20.4,38.2,47],[20.4,38.2,47],[25.5,30.8,33],[26.8,28.2,25]],r,{bend:4});
  b.sym(s=>{b.tube(m,[[s*8,38.3,47.2],[s*8,39.1,60],[s*8,38.6,72.6]],r,{bend:20});
    b.flat('foot',m,rrect(4,3.4,.4),.25,[s*23.5,24.95,71.4],X,[0,0,-1],[{x:-1.3,y:1.1,d:.4},{x:1.3,y:1.1,d:.4},{x:1.3,y:-1.1,d:.4},{x:-1.3,y:-1.1,d:.4}]);
    b.plate(m,rrect(3,3,.4),.25,[s*26.8,28.05,25],X,[0,0,-1]);
    for(const[dx,dz]of[[-1.3,-1.1],[1.3,-1.1],[1.3,1.1]])b.bolt([s*23.5+dx,25.25,71.4+dz],[0,-1,0],.375,1.6,{nut:1,sp:'3/8-16 × 1.5 Gr 8'});
    for(const dx of[-1,1])b.bolt([s*26.8+dx,28.35,25],[0,-1,0],.375,1.4,{nut:1,sp:'3/8-16 × 1.5 Gr 8'})});
});
part('brace',{n:'Rear cage braces and engine-bay cross brace',g:'Cage and safety',s:15,src:'kit',conf:'est',d:'Two tubes from the rear hoop to the suspension posts plus the removable V-shaped cross brace on rod ends (p. 18). Comes out for engine installation.',x:[0,10,6]},b=>{
  const m='blk';b.sym(s=>{b.tube(m,[[s*9,38.9,73.5],[s*16.4,25.6,115.6]],.75);b.tube(m,[[s*18.8,24.3,86],[s*15.6,24.3,102],[s*1.6,24.3,115]],.625,{bend:4});b.box('billet',[s*16.6,23.9,116.5],[1.7,.7,1.8]);b.sph('steel',[s*16.5,25,116.5],.8);b.bolt([s*16.5,26,116.5],[0,-1,0],.5,2.4,{nut:1,sp:'1/2-20 × 2.5 Gr 8 rod-end bolt'});b.box(m,[s*18.95,24.42,85.5],[1.7,.25,1.8]);b.box(m,[s*18.95,23.92,85.5],[1.3,.75,1.5]);b.bolt([s*18.95,24.55,85.3],[0,-1,0],.5,1.9,{sp:'1/2-20 × 2.25 Gr 8 into frame insert'})});
  b.tube(m,[[-15.8,24.9,116.5],[15.8,24.9,116.5]],.7);
});
part('harnessbar',{n:'Shoulder-harness bar',g:'Cage and safety',s:11,src:'custom',cust:'C10',conf:'doc',d:'The kit cage has no belt fixture (p. 10). The documented car used a 1 in bar (p. 34). By my numbers that bends in a hard crash, so this one is 1-3/4 × 0.120 in DOM tube, the size of the cage itself, on the same three foot bolts.',x:[0,4,-6]},b=>{
  b.cyl('cust',[-22.6,25.9,69.3],[22.6,25.9,69.3],.875);b.sym(s=>{b.flat('C10','cust',[[-1.9,-1.7],[1.9,-1.7],[1.9,3.2],[-1.9,3.2]],.25,[s*23.5,25.2,71.4],X,[0,0,-1],[{x:-1.3,y:1.1,d:.4},{x:1.3,y:1.1,d:.4},{x:1.3,y:-1.1,d:.4},{x:0,y:-.1,d:1.85}])});
});
part('belts',{n:'Harness belts, driver and passenger',g:'Cage and safety',s:28,src:'buy',q:2,conf:'est',d:'2 in lap belt and 3 in shoulder straps (Sparco 4-point on the documented car). Lap belts anchor to the floor just behind the seats, shoulders wrap the harness bar.',x:[0,6,0]},b=>b.sym(s=>{
  const c=s>0?18.2:-17,web=(w,p,out)=>b.prof('red',new THREE.CatmullRomCurve3(p.map(q=>V(...q))).getPoints(26),[[-w/2,-.05],[w/2,-.05],[w/2,.05],[-w/2,.05]],out);
  for(const o of[-3.6,3.6]){web(2.9,[[c+o,25.2,70.3],[c+o,26.95,69.3],[c+o*.95,27.5,65.5],[c+o*.8,22.2,56.6],[c+o*.4,13.9,53.6]],()=>[0,.55,-.83]);b.rbox('steel',[c+o*.7,19.5,55.18],[3.4,.3,1.3],.12,[-1.22,0,0])}
  for(const o of[-1,1])web(1.9,[[c+o*9,4.6,65],[c+o*8.7,9,58.4],[c+o*5,12.6,54.6],[c+o*1,13.75,53.4]],()=>[o*.35,.8,-.5]);b.cyl('steel',[c,13.5,53.2],[c,14.25,52.9],1.45,1.35,28);b.cyl('red',[c,14.25,52.9],[c,14.42,52.83],.95,.9,24);for(const o of[-1,1]){b.rbox('steel',[c+o*9,4.75,65.2],[2,.25,1.6],.2);b.bolt([c+o*9,4.9,65.2],[0,-1,0],.4375,1.4,{nut:1,sp:'7/16-20 Gr 8 lap-belt anchor, 3 in backing plate below'})}
}));

/* ============ FRONT SUSPENSION ============ */
const clevis=(b,p,dir,w=1.1,mat='billet')=>{};     // (brackets below)
function bracket(b,s,x,y,z,mat='billet'){          // U bracket + shear plate + bolt, axis along z
  b.box(mat,[s*(x-.35),y,z],[.4,2.2,2.6]);for(const d of[-1,1])b.box(mat,[s*(x+.35),y,z+d*.85],[1.3,1.5,.3]);
  b.bolt([s*(x+.55),y,z-1.05],[0,0,1],.5,2.3,{nut:1,grip:2.05,sp:'1/2-20 × 2.25 Gr 8 through rod end'});
  for(const e of[-.75,.75])b.bolt([s*(x-.1),y+e,z],[-s,0,0],.3125,1.2,{k:'shcs',sp:'5/16-18 SHCS'});
}
function rodend(b,p,to){const a=V(...p),d=V(...to).sub(a).normalize();b.sph('steel',p,.52);b.tor('zinc',p,[0,0,1],.6,.2,16);b.cyl('zinc',a.clone().addScaledVector(d,.6),a.clone().addScaledVector(d,2.4),.3,.3,10);b.cyl('zinc',a.clone().addScaledVector(d,1.5),a.clone().addScaledVector(d,1.9),.5,.5,6)}
function arm(b,id,s,i1,i2,o,wi,wo,h){             // billet A-arm: legs from inner rod ends to outer joint
  const P=[V(...i1),V(...i2)],O=V(...o),U=O.clone().sub(P[0].clone().add(P[1]).multiplyScalar(.5)).normalize(),W0=P[1].clone().sub(P[0]).normalize(),N=U.clone().cross(W0).normalize(),W=N.clone().cross(U);
  const loc=p=>{const d=p.clone().sub(O);return[d.dot(U),d.dot(W)]},[a,c]=P.map(p=>loc(p)),t=(p,k)=>[p[0]*k,p[1]*k];
  const a1=[a[0]+2,a[1]*(1+2/a[0])],c1=[c[0]+2,c[1]*(1+2/c[0])],g=wi/2;
  const out=[[a1[0]-.0,a1[1]-g*1.0],[-wo*.55,-wo*.95],[wo*.2,-wo*.95],[wo*.85,-wo*.4],[wo*.85,wo*.4],[wo*.2,wo*.95],[-wo*.55,wo*.95],[c1[0],c1[1]+g],[c1[0],c1[1]-g],[-wo*1.9,wo*.25],[-wo*1.9,-wo*.25],[a1[0],a1[1]+g]];
  const nn=N.clone(),q=s>0?1:1;b.flat(id,'billet',out,h,O.clone().addScaledVector(nn,-h/2),U,W,[{x:0,y:0,d:wo*.95}]);
  rodend(b,i1,O.toArray());rodend(b,i2,O.toArray());
}
export const FS={li:[[17.2,6.6,-5.6],[17.2,6.6,5.6]],lo:[27.9,7,-.1],ui:[[17.4,17.6,-3.6],[17.4,17.6,5]],uo:[26.9,19.4,.95]};
const mir=(p,s)=>[p[0]*s,p[1],p[2]];
// hub faces follow the documented Forgestar fitment (front backspacing 4.0 in, rear 7.5 in): front 32.0, rear 33.05 from center
const DF=-1.1,DR=1.05,off=(d,fn)=>b=>{const n=b.f.length;fn(b);for(const m in b.m)for(const g of b.m[m]){if(g.moved)continue;g.moved=1;g.pos=Array.from(g.pos);let c=0;for(let i=0;i<g.pos.length;i+=3)c+=g.pos[i];const s=c<0?-1:1;for(let i=0;i<g.pos.length;i+=3)g.pos[i]+=s*d}for(const f of b.f.slice(n))f.p.x+=(f.p.x<0?-1:1)*d};
part('farmL',{mvs:['nAL','nAR'],n:'Front lower A-arms',g:'Suspension',s:3,q:2,d:'CNC billet unequal-length lower arms on heavy-duty rod ends with a lower ball joint outboard.',x:[8,0,0],sx:1},b=>b.sym(s=>{arm(b,'fl',s,mir(FS.li[0],s),mir(FS.li[1],s),mir(FS.lo,s),1.5,1.5,1);b.cyl('steel',[s*27.9,6.2,-.1],[s*27.9,8.6,-.1],.75,.55)}));
part('farmU',{mvs:['nUL','nUR'],n:'Front upper A-arms',g:'Suspension',s:3,q:2,d:'CNC billet upper arms. Turn the inner rod ends equally for camber, differentially for caster.',x:[8,3,0],sx:1},b=>b.sym(s=>{arm(b,'fu',s,mir(FS.ui[0],s),mir(FS.ui[1],s),mir(FS.uo,s),1.2,1.25,.8);b.cyl('steel',[s*26.9,18.2,.95],[s*26.9,20.2,.95],.55,.6)}));
part('fbrk',{n:'Front U-brackets and shear plates',g:'Suspension',s:3,q:12,d:'Six U-brackets and six shear plates per car set, front.',x:[4,0,0],sx:1},b=>b.sym(s=>{for(const p of FS.li)bracket(b,s,16.7,p[1],p[2]);for(const p of FS.ui)bracket(b,s,16.9,p[1],p[2])}));
part('fupr',{mvs:['stL','stR'],n:'Front uprights, 4-piece billet',g:'Suspension',s:3,q:2,d:'Four-piece CNC upright: body, upper mount, steering arm and caliper bracket.',x:[12,0,0],sx:1},off(DF,b=>b.sym(s=>{
  b.plate('billet',[[-1.6,8.6],[1.6,8.6],[2.8,11],[2.8,15.4],[1.9,17.9],[-.2,17.9],[-2.8,15.4],[-2.8,11]],1.5,[s*28.9+.75,0,.2],Z,Y,[{x:.0,y:13.05,d:3}]);
  b.box('billet',[s*28.4,18,.95],[2.2,.7,2.6]);b.box('billet',[s*28.9,9,-.1],[1.7,.9,3]);
  b.sq('billet',[s*28.8,15.6,-2],[s*28.4,16.4,-5.6],.9,1.1);                                      // steering arm
  for(const e of[-.7,.7])b.bolt([s*(28.4+e),18.45,1.6],[0,-1,0],.375,1.6,{k:'shcs',sp:'3/8-24 SHCS'});
})));
part('hubF',{mvs:['spFL','spFR'],n:'Front hubs, five-lug',g:'Suspension',s:3,q:2,conf:'est',d:'Heavy-duty bearing hub, five studs on a 4.75 in circle (documented bolt pattern).',x:[15,0,0],sx:1},off(DF,b=>b.sym(s=>{hub(b,s,33.1,0,30)})));
function hub(b,s,xf,z,xb,axle){
  b.cyl('steel',[s*xb,K.YW,z],[s*(xf-.45),K.YW,z],1.75,1.6);b.cyl('steel',[s*(xf-.45),K.YW,z],[s*xf,K.YW,z],2.95);b.cyl('steel',[s*xf,K.YW,z],[s*(xf+.7),K.YW,z],1.38);
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;b.bolt([s*(xb-.6),K.YW+2.1*Math.cos(a),z+2.1*Math.sin(a)],[s,0,0],.4375,1.3,{sp:'7/16-14 hub-to-upright bolt'})}
  for(let i=0;i<5;i++){const a=i*2*Math.PI/5;b.cyl('zinc',[s*xf,K.YW+2.375*Math.cos(a),z+2.375*Math.sin(a)],[s*(xf+1.5),K.YW+2.375*Math.cos(a),z+2.375*Math.sin(a)],.236,.236,10)}
}
function coilover(b,lo,hi,lift){
  const a=V(...lo),c=V(...hi),d=c.clone().sub(a),L=d.length(),u=d.clone().normalize(),at=t=>a.clone().addScaledVector(u,t);
  b.sph('steel',lo,.55);b.sph('steel',hi,.55);b.cyl('alu',at(.6),at(L*.52),.92,.92,18);b.cyl('chrome',at(L*.5),at(L-.8),.31,.31,12);b.cyl('blk',at(L-1.6),at(L-1.2),1.45,1.45,20);
  const sb=lift?L*.44:L*.2;if(lift){b.cyl('blk',at(L*.2),at(L*.44),1.5,1.5,22)}else b.cyl('blkalu',at(L*.18),at(L*.2),1.5,1.5,22);
  b.coil('spring',at(sb+.15),at(L-1.7),1.18,.19,lift?4.5:7);b.cyl('red',at(.7),at(1),.35,.35,10);
}
part('fshock',{mvs:['nSL','nSR'],n:'Front QA1 double-adjustable coilovers',g:'Suspension',s:3,q:2,d:'QA1 double adjustable, 24 compression and 24 rebound settings. Documented starting point: 4 compression, 2 rebound.',x:[8,6,0],sx:1},b=>b.sym(s=>{coilover(b,[s*24.2,8.1,0],[s*18.4,21.4,.7],false);b.box('billet',[s*16.3,21.62,.7],[1.2,1.84,2.4]);for(const d of[-1,1])b.box('billet',[s*17.9,21.45,.7+d*.88],[2.4,1.5,.36]);for(const z of[-.72,.72])b.box('billet',[s*24.2,8,z],[1.1,1.25,.2]);b.bolt([s*18.4,21.4,-.36],[0,0,1],.5,2.6,{nut:1,sp:'1/2-20 × 2.5 Gr 8 shock bolt'});b.bolt([s*24.2,8.1,-1.2],[0,0,1],.5,2.4,{nut:1,sp:'1/2-20 lower shock pin'})}));
part('ramF',{n:'Front lift rams',mvs:['nSL','nSR'],q:2,g:'Suspension',s:3,src:'miss',conf:'doc',opt:'lift',pn:'RamLift Pro',d:'A hydraulic cylinder on each front coilover. It raises the nose about 3 in for driveways and speed bumps. This is Superlite’s own option kit. It is not on your order sheet yet, so ask them to add it.',x:[8,6,0],sx:1},b=>b.sym(s=>{const a=V(s*24.2,8.1,0),c=V(s*18.4,21.4,.7),u=c.clone().sub(a).normalize();b.cyl('blk',a.clone().addScaledVector(u,3.1),a.clone().addScaledVector(u,6),1.72,1.72,24)}));
part('lift',{n:'Front lift pump, reservoir and lines',g:'Suspension',s:3,src:'miss',conf:'doc',opt:'lift',pn:'RamLift Pro',d:'12 V pump on rubber feet on the splitter, just ahead of the driver footbox, with the reservoir on a bracket off the steering rack mount, as in the build book. It uses power steering fluid. The book’s service note: check the motor brushes once a year, and new seals are part PR-sk.',x:[0,-6,-8]},b=>{
  b.sym(s=>{const a=V(s*24.2,8.1,0),c=V(s*18.4,21.4,.7),u=c.clone().sub(a).normalize();b.tube('braid',s>0?[[21.5,14.6,.4],[18.4,13.6,-5.6],[17.9,9.8,-9],[15.9,9.4,-9.3],[13.5,8.6,-8],[13,5.2,-7.5],[11.5,4.6,-7.4],[-6.6,4.6,-7.4],[-7.5,6.2,-8.5],[-7.5,6.2,-11],[-7.6,6.6,-14.2]]:[[-21.5,14.6,.4],[-18.4,13.6,-6],[-18,9.5,-12.6],[-16,9.5,-13],[-12.6,8.6,-13.6],[-8.2,7.4,-14.4]],.17,{bend:.9,seg:8});b.tor('rubber',s>0?[16.26,9.45,-9.25]:[-16.26,9.5,-13],[1,0,0],.24,.08,14)});b.tube('hose',[[-10.6,11.3,-11.8],[-9.8,8.8,-13],[-8.2,7.3,-15.2]],.24,{bend:.8,seg:8});
  b.cyl('blk',[-14.3,5.7,-15.6],[-8.7,5.7,-15.6],1.5,1.5,30);b.rbox('billet',[-7.75,5.7,-15.6],[1.9,2.8,2.8],.25);for(const x of[-13.4,-9.6]){b.box('blk',[x,4.12,-15.6],[.9,.2,3.4]);for(const z of[-17,-14.2])b.cyl('rubber',[x,3.6,z],[x,4.05,z],.42,.42,16)}b.rbox('white',[-10.7,12.6,-11.65],[3,2.5,2.4],.4);b.cyl('blk',[-10.7,13.85,-11.65],[-10.7,14.6,-11.65],.8);b.sq('blkalu',[-10.6,11.25,-11.6],[-10.6,11.25,-9.6],1,.14,Y);b.sq('blkalu',[-10.6,11.2,-9.6],[-10.6,14.4,-8.9],.14,1,X);
});

/* ============ REAR SUSPENSION ============ */
export const RS={li:[[15.2,7.6,99],[15.2,7.6,117]],lo:[28.05,7.3,107],ui:[[17,19.4,99],[17,19.4,117]],uo:[27.65,19.2,107],ti:[14.6,8.6,120.4],to:[28.25,8.8,112.6]};
part('rarmL',{n:'Rear lower A-arms',g:'Suspension',s:4,q:2,d:'CNC billet lower arms, wide-base.',x:[8,0,0],sx:1},b=>b.sym(s=>{arm(b,'rl',s,mir(RS.li[0],s),mir(RS.li[1],s),mir(RS.lo,s),1.6,1.6,1.1);b.cyl('steel',[s*28.05,6.4,107],[s*28.05,9,107],.75,.55)}));
part('rarmU',{n:'Rear upper A-arms',g:'Suspension',s:4,q:2,d:'CNC billet upper arms; camber set at the inner rod ends.',x:[8,3,0],sx:1},b=>b.sym(s=>{arm(b,'ru',s,mir(RS.ui[0],s),mir(RS.ui[1],s),mir(RS.uo,s),1.25,1.3,.85);b.cyl('steel',[s*27.65,18,107],[s*27.65,20,107],.55,.6)}));
part('toe',{n:'Rear toe links',g:'Suspension',s:4,q:2,d:'Adjustable toe link. Set parallel to the lower arm to minimize bump steer (p. 21).',x:[8,0,3],sx:1},b=>b.sym(s=>{rodend(b,mir(RS.ti,s),mir(RS.to,s));rodend(b,mir(RS.to,s),mir(RS.ti,s));b.cyl('billet',[s*16.3,8.63,119.3],[s*26.6,8.76,113.5],.45,.45,6)}));
part('rbrk',{n:'Rear U-brackets and shear plates',g:'Suspension',s:4,q:18,d:'Twelve U-brackets and six shear plates, rear.',x:[4,0,0],sx:1},b=>b.sym(s=>{for(const p of RS.li)bracket(b,s,p[0]-.5,p[1],p[2]);for(const p of RS.ui)bracket(b,s,p[0]-.5,p[1],p[2]);bracket(b,s,14.1,8.6,120.4)}));
part('rupr',{n:'Rear uprights, 3-piece billet',g:'Suspension',s:4,q:2,d:'Three-piece CNC rear upright carrying the hub, caliper and parking-brake caliper.',x:[12,0,0],sx:1},off(DR,b=>b.sym(s=>{
  b.plate('billet',[[-2,8.9],[2,8.9],[3.2,11],[3.2,15.4],[1.6,18],[-1.6,18],[-3.2,15.4],[-3.2,11]],1.6,[s*27.5+.8,0,107],Z,Y,[{x:0,y:13.05,d:3.4}]);
  b.box('billet',[s*27.3,18.1,107],[2.3,.8,3]);b.box('billet',[s*27.5,9.3,107],[2,.9,3.4]);b.sq('billet',[s*27.8,10.2,108.8],[s*27.3,8.9,112.2],.9,1.1);
  for(const e of[-.8,.8])b.bolt([s*27.3,18.6,107+e],[0,-1,0],.375,1.6,{k:'shcs',sp:'3/8-24 SHCS'})})));
part('hubR',{mvs:['spRL','spRR'],n:'Rear hubs, five-lug, splined',g:'Suspension',s:4,q:2,d:'Splined heavy-duty rear hubs. The documented car swapped the studs for ARP 100-7708 M12 × 1.5 for full lug-nut engagement.',x:[15,0,0],sx:1},off(DR,b=>b.sym(s=>hub(b,s,32,107,28.8))));
part('rshock',{n:'Rear QA1 double-adjustable coilovers',g:'Suspension',s:4,q:2,d:'Regular-length QA1 springs at the rear. Start at 4 compression, 2 rebound.',x:[6,8,0],sx:1},b=>b.sym(s=>{coilover(b,[s*23,8.6,110.6],[s*19.2,23.2,110]);b.box('billet',[s*18.34,23,110],[.5,2,2.8]);for(const d of[-1,1])b.box('billet',[s*19.1,23.2,110+d*.85],[1.3,1.5,.34]);b.bolt([s*19.2,23.2,108.6],[0,0,1],.5,2.8,{nut:1,sp:'1/2-20 × 2.5 Gr 8 shock bolt'});b.bolt([s*23,8.6,109.3],[0,0,1],.5,2.6,{nut:1,sp:'1/2-20 lower shock pin'})}));

/* ============ BRAKES ============ */
function rotor(b,s,xh,z,D,rear){
  const r=D/2,xo=xh-2.35;for(const d of[0,.86]){b.lathe('iron',[[3.6,0],[r,0],[r,.32],[3.6,.32]].concat([[3.6,0]]),[s*(xo-d),K.YW,z],[s,0,0],48)}
  for(let i=0;i<30;i++){const a=i/30*2*Math.PI;b.sq('iron',[s*(xo-.28),K.YW+4.2*Math.cos(a),z+4.2*Math.sin(a)],[s*(xo-.28),K.YW+(r-.2)*Math.cos(a+.12),z+(r-.2)*Math.sin(a+.12)],.55,.14,[1,0,0])}
  b.lathe('blkalu',[[1.45,2.3],[3.1,2.3],[3.3,2.1],[3.65,.2],[3.65,0],[3.45,0],[3.1,2.05],[1.45,2.05],[1.45,2.3]],[s*xo,K.YW,z],[s,0,0],40);
}
part('rotF',{mvs:['spFL','spFR'],n:'Front rotors, 355 mm vented',g:'Brakes',s:7,q:2,conf:'doc',pn:'GM 92245928',d:'Brembo / Camaro SS 355 mm (13.98 in) vented rotor.',x:[18,0,0],sx:1},off(DF,b=>b.sym(s=>rotor(b,s,33.1,0,13.98))));
part('rotR',{mvs:['spRL','spRR'],n:'Rear rotors, 365 mm vented',g:'Brakes',s:7,q:2,conf:'doc',pn:'GM 92245929',d:'Brembo / Camaro SS 365 mm (14.37 in) vented rotor. Your 20 in rear wheel gives it more radial room than an 18 would, but still test-fit the rear wheel over the caliper before finishing anything.',x:[18,0,0],sx:1},off(DR,b=>b.sym(s=>rotor(b,s,32,107,14.37))));
function caliper(b,s,x,z,r1,a0){
  b.sector('gray',[s*x,K.YW,z],1,r1-2.7,r1+.75,a0-.52,a0+.52,1.1);b.sector('gray',[s*(x-2.5),K.YW,z],1,r1-2.7,r1+.75,a0-.52,a0+.52,1.1);b.sector('gray',[s*(x-1.25),K.YW,z],1,r1+.12,r1+.75,a0-.5,a0-.3,1.6);b.sector('gray',[s*(x-1.25),K.YW,z],1,r1+.12,r1+.75,a0+.3,a0+.5,1.6);
  for(const d of[-.24,.24]){const y=K.YW+(r1-1)*Math.sin(a0+d),q=z-(r1-1)*Math.cos(a0+d);b.cyl('gray',[s*(x+.6),y,q],[s*(x+.8),y,q],.85,.7,18);b.cyl('steel',[s*(x-2.9),K.YW+(r1+.35)*Math.sin(a0+d*.7),z-(r1+.35)*Math.cos(a0+d*.7)],[s*(x+.4),K.YW+(r1+.35)*Math.sin(a0+d*.7),z-(r1+.35)*Math.cos(a0+d*.7)],.1,.1,8)}
  for(const d of[-.42,.42]){const y=K.YW+(r1-2.2)*Math.sin(a0+d),q=z-(r1-2.2)*Math.cos(a0+d);b.bolt([s*(x-3.5),y,q],[s,0,0],.5,1.6,{sp:'M14 caliper-to-knuckle bolt'})}
  b.cyl('steel',[s*(x-3),K.YW+r1*Math.sin(a0+.4)+.4,z-r1*Math.cos(a0+.4)],[s*(x-3),K.YW+r1*Math.sin(a0+.4)+1,z-r1*Math.cos(a0+.4)],.14,.14,8);
}
part('calF',{mvs:['stL','stR'],n:'Front Brembo 4-piston calipers, gray',g:'Brakes',s:7,q:2,conf:'doc',pn:'GM 92244287 / 92244288',d:'Four-piston fixed caliper. Gray per your order.',x:[18,4,0],sx:1},off(DF,b=>b.sym(s=>caliper(b,s,31.7,0,6.99,Math.PI-.12))));
part('calR',{n:'Rear Brembo 4-piston calipers, gray',g:'Brakes',s:7,q:2,conf:'doc',pn:'GM 92233176 / 92233177',d:'Four-piston fixed caliper. Gray per your order.',x:[18,4,0],sx:1},off(DR,b=>b.sym(s=>caliper(b,s,30.6,107,7.185,.12))));
part('pbrake',{n:'Parking brake: lever, cables, mechanical calipers',g:'Brakes',s:8,src:'ord',conf:'est',d:'Your order includes the complete kit. The documented car puts the lever on the sill, left of the driver, where you have to climb over it. I moved it to the right of the seat, against the center tunnel, so the sill is clear. Lokar EC-80FU cables run back along the tunnel to a small mechanical caliper on each rear rotor. Measure the new cable length before you cut.',x:[-4,6,0]},b=>{
  b.rbox('blk',[-6.45,13.6,53],[1.3,2.6,6],.3);b.plate('blkalu',[[49.4,11.6],[56.6,11.6],[56.6,15],[49.4,15]],.19,[-5.42,0,0],Z,Y);for(const z of[50.2,55.8])for(const y of[12.2,14.4])b.bolt([-5.45,y,z],[1,0,0],.3125,1,{k:'btn',sp:'5/16-18 lever bracket to tunnel, backing plate inside'});
  b.sym(s=>{b.hose('braid',[[-6.45,13.2,55.6],[-6.3,10,60],[-6.2,7,66],[s*8,6.6,71.5],[s*17,7.4,78],[s*18.5,8,98],[s*24.5,10.8,101.4],[s*28.4,9,102]],.17,{n:60});b.rbox('blk',[s*28.95,8.2,102.2],[1.5,2.2,2.2],.3);b.rbox('blk',[s*31.7,8.2,102.2],[1.1,2.2,2.2],.3)});
});
part('bflexF',{mvs:['nBL','nBR'],n:'Front brake flex hoses',g:'Brakes',s:6,q:2,conf:'est',d:'Braided Teflon hoses from the hard lines to the calipers. Leave enough slack for full droop, full lock and the 3 in of nose lift together.',x:[6,0,0],sx:1},b=>b.sym(s=>{b.hose('braid',[[s*16.8,12.4,-5.4],[s*21,14.4,-5.4],[s*24,14.2,-3],[s*27.3,14.6,4.6]],.17)}));
part('lines',{n:'Hard brake and clutch lines, braided flexes',g:'Brakes',s:6,conf:'est',d:'CNC-bent stainless lines from the masters to each corner, braided Teflon flexes at the calipers. Front and rear circuits are separate. The clutch line runs down the tunnel to the transaxle; the last flex (M12 × 1.5 to -3 AN) is yours to supply.',x:[0,-3,0]},b=>{
  const h=(c,p)=>b.tube(c,p,.095,{bend:1,seg:6});
  h('steel',[[-13,7.3,-1.8],[-13,6.2,-4.6],[-15.4,6.2,-4.8],[-15.4,12,-5.2],[-16.8,12.4,-5.4]]);h('steel',[[-13,6.2,-4.6],[-4,5.2,-5],[4,5.2,-5],[15.4,6.2,-5],[15.4,12,-5.2],[16.8,12.4,-5.4]]);
  h('steel',[[-10.6,7.3,-1.8],[-10.6,5,-3],[-5.6,5,2],[-5.6,5,66],[-7,5.6,69.5],[-14,7,74],[-15,7,103],[-16.6,9,104]]);h('steel',[[-14,7,100],[14,7,100.4],[15,8,103],[16.6,9,104]]);
  h('steel',[[-8.2,7.3,-1.8],[-8.2,5.4,-3],[-6.2,5.4,2],[-6.2,5.4,66],[-9,6,70],[-11,7,86],[-7,7.4,100],[-4,7,106]]);
  b.sym(s=>{b.hose('braid',[[s*16.6,9,104],[s*21,11.6,103],[s*25,12,101.4],[s*28.4,14.6,101]],.17)});
  b.hose('braid',[[-4,7,106],[-2.4,6.4,108],[-1.5,6.8,109.4]],.17);
});

/* ============ PEDALS / STEERING ============ */
part('pedals',{n:'Tilton 600-series floor-mount pedal box',g:'Pedals and steering',s:6,conf:'est',pn:'Tilton 600',d:'Forged three-pedal assembly with balance bar (72-260, 2.50 in clevis spacing). With a drive-by-wire engine the throttle pedal is removed and an electronic pedal is used.',x:[0,8,0]},b=>{
  b.rbox('blkalu',[-10.6,4.6,3],[9,.8,8],.3);
  for(const x of[-13.4,-10.4])b.sym(q=>b.box('blkalu',[x+q*.85,5.4,1.2],[.3,1.6,1.4]));
  b.cyl('steel',[-12.4,8,2.4],[-8.8,8,2.4],.22);for(const x of[-14.2,-7])for(const z of[.2,5.8])b.bolt([x,5,z],[0,-1,0],.3125,1.2,{k:'shcs',nut:1,sp:'5/16-18 Gr 8 through floor'});
});
part('apps',{n:'Electronic throttle pedal and bracket',g:'Pedals and steering',s:6,src:'custom',cust:'C4',eng:'coyote',conf:'doc',pn:'Ford CR3Z-9F836-C',d:'Ford pedal-position sensor pedal from the controls pack, on a fabricated bracket bolted between the steering column and tunnel (p. 66).',x:[0,8,2]},b=>{
  b.flat('C4','cust',[[0,0],[5.5,0],[5.5,1.6],[1.4,8.6],[0,8.6]],.125,[-6,4.4,0],Z,Y,[{x:.8,y:4,d:.266},{x:.8,y:7.4,d:.266},{x:2.6,y:.7,d:.266},{x:4.8,y:.7,d:.266}]);b.rbox('blk',[-6.9,11.4,1.4],[1.6,2.6,1.8],.3);
});
part('cablePedal',{n:'Throttle cable',g:'Pedals and steering',s:6,eng:'viper',conf:'est',src:'kit',d:'Keep the Tilton throttle pedal and run a cable down the tunnel if you use the Viper’s mechanical throttle bodies. Confirm which throttle your donor engine carries before ordering.',x:[0,8,2]},b=>{b.hose('hose',[[-7.3,11.4,2],[-5.9,14.6,8],[-4.9,16.2,30],[-3.6,17,55],[-3,25.3,62.4],[-3,25.6,71],[-4.4,28.2,76.4]],.13)});
part('masters',{n:'Master cylinders and remote reservoirs',g:'Pedals and steering',s:6,conf:'doc',pn:'Wilwood 260-10372 ×2, 260-13621',d:'3/4 in front brake, 7/8 in rear brake, 3/4 in clutch. Reservoirs mount on the driver-side extension panel. Fit a Wilwood 260-13783 residual valve on each, because the masters sit below the calipers.',x:[0,5,-5]},b=>{
  for(const[x,i]of[[-13,0],[-10.6,1],[-8.2,2]]){b.cyl('blkalu',[x,7.3,-1.8],[x,7.5,.6],.6);b.cyl('blkalu',[x,7.5,-.1],[x,7.5,.7],1,1,6);b.cyl('steel',[x,7.5,.7],[x,7.6,1.9],.16);b.cyl('blue',[x,7.3,-2.6],[x,7.3,-1.8],.32);
    const z=-10-i*2.9;b.rbox('white',[-13.9,14.7,z],[2.8,2.8,2.5],.4);b.cyl('blk',[-13.9,16.1,z],[-13.9,16.7,z],.85);b.hose('redhose',[[-13.9,13.3,z],[-13.6,12.2,z+1],[-13.4,10,-7.4],[x,9,-5],[x,8.3,-.6]],.24)}
});
part('rack',{n:'Manual steering rack',g:'Pedals and steering',s:5,conf:'est',d:'Lightweight sports rack, about 2.5 turns lock to lock. Your order is Street/Track manual. Tie rods are set parallel to the lower arms.',x:[0,4,-6]},b=>{
  b.cyl('gold2',[-13.5,16.4,-7.9],[13.5,16.4,-7.9],.75);b.cyl('blkalu',[-10.4,16.4,-7.9],[-7.4,16.4,-7.9],1.25);b.cyl('blkalu',[-9.6,16.6,-8.6],[-9.6,18.4,-5.6],.8);
  b.sym(s=>{b.cyl('rubber',[s*13.5,16.4,-7.9],[s*18,16.4,-7.7],1.05,.75,14);b.box('billet',[s*10.6,16.4,-7.5],[1.3,3.5,2.6]);for(const e of[-1,1])b.bolt([s*10.6,16.4+e*1.28,-8.81],[0,0,1],.375,3,{sp:'3/8-16 Gr 8 rack clamp'})});
});
part('tierods',{n:'Tie rods',g:'Pedals and steering',s:5,q:2,conf:'est',d:'They follow the rack when you turn the wheel. Set toe here, with both jam nuts tight.',x:[8,0,0],sx:1},b=>b.sym(s=>b.strut([s*17.4,16.4,-7.8],'rk',[s*27.3,16.5,-5.6],s<0?'stL':'stR',.42,8.6,8.6)));
part('column',{n:'Tilt steering column and stalks',g:'Pedals and steering',s:26,conf:'doc',pn:'GM 26074674 (1999 Intrigue)',d:'Collapsible OEM tilt column with turn, headlamp, high-beam and horn switching feeding the Mastercell. The quick-release hub has to be welded on by a certified welder.',x:[0,5,8]},b=>{
  b.cyl('blk',[-15.2,20.2,25],[-16.6,23.6,38],1.5);b.rbox('blk',[-16.6,23.7,37.6],[4.6,3.8,5],.8,[-.25,0,0]);b.cyl('steel',[-16.6,23.8,38.6],[-17,24.5,42.6],.42);b.cyl('billet',[-16.85,24.3,40.8],[-16.95,24.5,42],1.3);
  b.cyl('steel',[-15.2,20.2,25],[-11.6,18.6,-4],.4);b.cyl('steel',[-11.6,18.6,-4],[-9.6,18.4,-5.6],.4);for(const p of[[-15.2,20.2,25],[-11.6,18.6,-4]])b.sph('zinc',p,.85);
  b.tube('blk',[[-18.6,24,38.6],[-21.6,24.8,39.4],[-23.4,25.2,39.8]],.22);b.tube('blk',[[-14.6,24,38.6],[-11.8,24.4,39.2],[-10,24.6,39.6]],.22);b.box('blk',[-16,22.4,30.6],[5.8,.3,2.6]);b.sym(s=>b.bolt([-16+s*2.4,22.25,30.6],[0,1,0],.3125,2.6,{sp:'5/16-18 column bracket'}));
});

/* ============ WHEELS ============ */
function wheel(b,s,xh,xc,z,D,w){                      // Forgestar CF5V: one piece, five V-spokes, concave. xh hub face, xc rim center plane
  const R=D/2,h=w/2+.5,o=[s*xc,K.YW,z],ax=[s,0,0],m='whl';
  b.lathe(m,[[R+.5,-h],[R+.5,-h+.35],[R,-h+.5],[R-.25,-h+1.2],[R-.9,-h+2.4],[R-1,h-3.2],[R-.3,h-1],[R,h-.5],[R+.5,h-.35],[R+.5,h],[R+.2,h],[R-.35,h-.45],[R-1.25,h-3],[R-1.2,-h+2.2],[R-.4,-h+.6],[R+.2,-h],[R+.5,-h]],o,ax,64);
  const f=xh-xc+.02,lip=xc+h-1.35,x0=xh+1.05;b.lathe(m,[[1.4,f],[3.25,f],[3.25,f+.85],[2.1,f+1.25],[1.4,f+1.25],[1.4,f]],o,ax,44);
  b.lathe('blkalu',[[1.12,f+.32],[1.34,f+.32],[1.34,f+1],[1.3,f+1.2],[1.05,f+1.36],[.5,f+1.42],[0,f+1.42]],o,ax,44);b.lathe('silver',[[.98,f+1.375],[1.12,f+1.34],[1.12,f+1.41],[.98,f+1.44],[.98,f+1.375]],o,ax,44);b.lathe('silver',[[.4,f+1.41],[.52,f+1.41],[.52,f+1.47],[.4,f+1.47],[.4,f+1.41]],o,ax,30);      // plain center cap
  {const va=0,vr=R-1.05,vx=xc+h-2.1,c=[s*vx,K.YW+vr*Math.cos(va),z+vr*Math.sin(va)],u=V(s*.86,-.5*Math.cos(va),-.5*Math.sin(va)).normalize(),e=k=>[c[0]+u.x*k,c[1]+u.y*k,c[2]+u.z*k];b.cyl('rubber',e(-.1),e(.25),.3,.24,14);b.cyl('steel',e(.25),e(.95),.15,.15,12);b.cyl('blk',e(.95),e(1.3),.2,.2,12)}    // valve stem and cap
  for(let i=0;i<5;i++){const a=i*2*Math.PI/5,p=x=>[s*x,K.YW+2.375*Math.cos(a),z+2.375*Math.sin(a)];b.cyl('blkalu',p(xh+.6),p(xh+.885),.62,.62,24)}
  for(let i=0;i<5;i++)for(const d of[-1,1]){const a=i/5*2*Math.PI+Math.PI/5,P=T0=>{const t=Math.max(0,T0),r=2.35+(R-.45-2.35)*T0,g=a+d*(.16+.15*t),x=x0+(lip-x0)*(1.333*Math.pow(t,1.8)-.333*t**6);return V(s*x,K.YW+r*Math.cos(g),z+r*Math.sin(g))},n=18;
    const pos=[],nor=[],idx=[],q=14,ax=V(s,0,0);for(let k=0;k<=n;k++){const t=k/n,c=P(t),T=P(t+.01).sub(P(t-.01)).normalize(),S=T.clone().cross(ax).normalize(),U=S.clone().cross(T).normalize();if(U.dot(ax)<0)U.negate();const w=.86-.5*t+.14*t*t,hh=.56-.12*t;
      for(let j=0;j<q;j++){const g=j/q*2*Math.PI,cg=Math.cos(g),sg=Math.sin(g),e=.34,X=Math.sign(cg)*Math.abs(cg)**e*w,Y=Math.sign(sg)*Math.abs(sg)**e*hh,N=S.clone().multiplyScalar(Math.sign(cg)*Math.abs(cg)**(2-e)/w).addScaledVector(U,Math.sign(sg)*Math.abs(sg)**(2-e)/hh).normalize(),v=c.clone().addScaledVector(S,X).addScaledVector(U,Y);pos.push(v.x,v.y,v.z);nor.push(N.x,N.y,N.z)}}
    const o0=V(pos[0],pos[1],pos[2]),o1=V(pos[3],pos[4],pos[5]),o2=V(pos[q*3],pos[q*3+1],pos[q*3+2]),fl=o1.sub(o0).cross(o2.sub(o0)).dot(V(nor[0],nor[1],nor[2]))<0;
    for(let k=0;k<n;k++)for(let j=0;j<q;j++){const A=k*q+j,B=k*q+(j+1)%q,C=A+q,D=B+q;fl?idx.push(A,C,B,B,C,D):idx.push(A,B,C,B,D,C)}b.put(m,{pos,nor,idx})}
  for(let i=0;i<5;i++){const a=i*2*Math.PI/5;b.bolt([s*(xh+.88),K.YW+2.375*Math.cos(a),z+2.375*Math.sin(a)],[-s,0,0],.472,.2,{k:'lug',sp:'M12 × 1.5 lug nut',tq:'80–100 ft-lb'})}
}
function tire(b,s,xc,z,sw,D,rim){const r=D/2,h=sw/2,q=rim/2+.3,o=[s*xc,K.YW,z],sd=r-q;
  const p=[[q,-h+1],[q+.35,-h+.5],[q+sd*.4,-h],[q+sd*.62,-h+.08],[r-.75,-h+.4],[r-.26,-h+1]];const n=5,W=2*(h-1);for(let i=0;i<n;i++){const a=-h+1+i*W/n,c=a+W/n;p.push([r-(i?0:.08),a+.16],[r-(i==n-1?.08:0),c-.16]);if(i<n-1)p.push([r-.26,c-.15],[r-.26,c+.15])}
  p.push([r-.26,h-1],[r-.75,h-.4],[q+sd*.62,h-.08],[q+sd*.4,h],[q+.35,h-.5],[q,h-1],[q,-h+1]);b.lathe('tire',p,o,[s,0,0],64)}
export const WH={fc:32.98,rc:31.63};
part('whF',{mvs:['wlFL','wlFR'],n:'Front wheels, Forgestar CF5V 19 × 9.5',g:'Wheels',s:34,src:'pick',q:2,conf:'est',pn:'Forgestar CF5V, 5 × 4.75 in',d:'Your choice, shown in silver unless a paint scheme colors them. Superlite sells this position as “19 × 9.5/10”: 9.5 is drawn, the width the documented car runs. Shown at −25 mm offset, the deep end of Forgestar’s 19 × 9.5 range and close to the 4.0 in figure in your build summary. Important: with a 285 tire this offset leaves only about 0.3 in of bump before the tire meets the fender. See the order check before you buy.',x:[24,0,0],sx:1},b=>b.sym(s=>wheel(b,s,32.02,WH.fc,0,19,9.5)));
part('whR',{mvs:['wlRL','wlRR'],n:'Rear wheels, Forgestar CF5V 20 × 12',g:'Wheels',s:34,src:'pick',q:2,conf:'est',pn:'Forgestar CF5V, 5 × 4.75 in',d:'Your choice, shown at +36 mm, in silver unless a paint scheme colors them. Forgestar’s chart lists 20 × 12 only from +36 to +83 mm, about 7.9 in of backspacing or more. The documented car’s 19 × 12 is listed at 7.5 in, so a 20 sits roughly 0.4 in further inboard. Ask Superlite whether that clears the rear arms or needs a spacer.',x:[24,0,0],sx:1},b=>b.sym(s=>wheel(b,s,33.07,WH.rc,107,20,12)));
part('tiF',{mvs:['wlFL','wlFR'],n:'Front tires, 285/30R19',g:'Wheels',s:34,src:'miss',q:2,conf:'doc',d:'Superlite’s size for this wheel. 25.8 in diameter, 11.4 in section. Not included in the kit.',x:[24,0,0],sx:1},b=>b.sym(s=>tire(b,s,WH.fc,0,11.4,25.8,19)));
part('tiR',{mvs:['wlRL','wlRR'],n:'Rear tires, 335/25R20',g:'Wheels',s:34,src:'miss',q:2,conf:'doc',d:'Superlite lists 325/30R20 or 335/25R20 for this wheel. The 335/25 is drawn: about 26.6 in tall, inside their advice to stay under 27 in. The 325/30 is about 27.7 in, which makes the wheel hard to get out of the arch. Not included in the kit.',x:[24,0,0],sx:1},b=>b.sym(s=>tire(b,s,WH.rc,107,13.2,26.6,20)));
part('pblever',{n:'Parking brake lever',g:'Brakes',s:8,src:'ord',conf:'est',mv:'hbr',d:'Pull up to set the mechanical rear calipers. It now sits between the driver’s seat and the console, by your right hand. It must hold the car on a hill, because the hydraulic brakes do not count as a parking brake.',x:[-1,6,0]},b=>{b.tube('alu',[[-6.45,15.2,53],[-6.45,16.6,47.6],[-6.45,18.3,41.4]],.36);b.cyl('rubber',[-6.45,17.35,44.8],[-6.45,18.45,40.8],.55);for(const e of[-1,1])b.box('blk',[-6.45+e*.48,15.1,53],[.16,1.2,1.4]);b.cyl('steel',[-7.05,15.2,53],[-5.85,15.2,53],.26);b.cyl('red',[-6.45,18.45,40.8],[-6.45,18.57,40.35],.24)});
part('pedB',{n:'Brake pedal',g:'Pedals and steering',s:6,conf:'est',pn:'Tilton 600',mv:'pdB',d:'Works both brake master cylinders through a balance bar.',x:[0,8,0]},b=>pedal(b,-10.4,2.4));
part('pedC',{n:'Clutch pedal',g:'Pedals and steering',s:6,conf:'est',pn:'Tilton 600',mv:'pdC',d:'Pushes the clutch master, which feeds the slave cylinder inside the bellhousing.',x:[0,8,0]},b=>pedal(b,-13.4,2.2));
part('pedT',{n:'Throttle pedal, V10',g:'Pedals and steering',s:6,conf:'est',src:'donor',eng:'viper',mv:'pdT',d:'The Tilton pedal pulls a cable to the Viper’s mechanical throttle bodies. Confirm which throttle your donor engine has before ordering.',x:[0,8,2]},b=>{b.tube('blkalu',[[-7.3,5.4,1.2],[-7.3,8.6,3],[-7.3,12.4,3.8]],t=>.5-.1*t,{seg:12});b.rbox('blkalu',[-7.3,12.4,4],[1.7,.45,3.4],.3,[1.2,0,0]);b.cyl('steel',[-8.2,5.4,1.2],[-6.4,5.4,1.2],.3)});
function pedal(b,x,w){b.tube('blkalu',[[x,5.4,1.2],[x,9,3.2],[x,14,3.8]],t=>.55-.12*t,{seg:12});b.rbox('blkalu',[x,14.4,4],[w,.45,2.4],.3,[1.2,0,0]);for(let i=0;i<4;i++)b.cyl('rubber',[x-w*.4,13.75+i*.42,4.02+.02*i],[x+w*.4,13.75+i*.42,4.02+.02*i],.1,.1,8);b.cyl('steel',[x-1,5.4,1.2],[x+1,5.4,1.2],.3)}
part('pedE',{n:'Throttle pedal arm',g:'Pedals and steering',s:6,src:'miss',eng:'coyote',conf:'doc',pn:'Ford CR3Z-9F836-C',mv:'pdT',d:'Electronic: two sensors inside the housing tell the engine computer how far you press.',x:[0,8,2]},b=>{b.tube('blk',[[-7,10.6,2],[-7,8,4],[-7,6.4,5.2]],.3);b.rbox('blk',[-7,6.9,5.4],[1.9,.5,3.2],.3,[1.1,0,0])});
