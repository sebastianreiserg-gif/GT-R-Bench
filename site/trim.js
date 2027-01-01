// Closing panels and trim: dash top, footwells, rear corners, cabin linings and the floor under the car. Inches.
import {part,V,rrect,circ} from './lib.js';
import {LINES} from './lines.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const IN={g:'Interior',src:'custom',conf:'est'};
// skin between two matching lines of points
function loft(b,mat,A,B,n=1){const pos=[],nor=[],idx=[],m=A.length,at=(i,j)=>A[i].map((v,k)=>v+(B[i][k]-v)*j/n);
  for(let i=0;i<m;i++)for(let j=0;j<=n;j++){pos.push(...at(i,j));const a=V(...at(Math.min(m-1,i+1),j)).sub(V(...at(Math.max(0,i-1),j))),c=V(...B[i]).sub(V(...A[i])),q=c.cross(a).normalize();if(q.y<0)q.negate();nor.push(q.x,q.y,q.z)}
  for(let i=1;i<m;i++)for(let j=0;j<n;j++){const a=(i-1)*(n+1)+j,c=a+n+1,t=[[a,a+1,c],[a+1,c+1,c]];for(const f of t){const p=f.map(k=>V(pos[k*3],pos[k*3+1],pos[k*3+2])),g=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]));idx.push(...(g.dot(V(nor[f[0]*3],nor[f[0]*3+1],nor[f[0]*3+2]))<0?[f[0],f[2],f[1]]:f))}}
  b.put(mat,{pos,nor,idx})}
const lerpT=(T,x)=>{if(x<=T[0][0])return T[0].slice(1);for(let i=1;i<T.length;i++)if(x<=T[i][0]){const t=(x-T[i-1][0])/(T[i][0]-T[i-1][0]);return T[i].slice(1).map((v,k)=>T[i-1][k+1]+(v-T[i-1][k+1])*t)}return T[T.length-1].slice(1)};
// front edge follows the foot of the windshield, rear edge follows the dash
const WS=[[0,12.6],[4.8,12.8],[9.5,13.3],[14.2,14.2],[21.1,16.4],[25.6,18.6],[29.7,21.8],[30.6,22.8]];
const DE=[[-30.6,28.6,29],[-28.2,29.3,29.7],[-25.4,29.6,29.75],[-21.2,30.1,29.7],[-18.3,30.45,30.1],[-14,30.6,30.1],[-7,30.6,30.05],[-3,30.4,29.95],[0,30.1,29.8],[2.8,29.2,29.2],[5.6,28.65,28.8],[8.5,28.3,28.4],[11,28.12,27.6],[14,28.14,26.7],[19.7,28.14,26.8],[24,28.13,27],[28.2,28.1,27.8],[30.6,28.1,28.4]];
part('dashtop',{...IN,n:'Dash top pad',s:26,cust:'C29',d:'Closes the space between the dash and the foot of the windshield, so you no longer look down onto the footbox and wiring. Two defrost slots, wrapped in the same black as the dash. Trim it round the cage feet.',x:[0,7,-3]},b=>{
  const A=[],B=[],r=25.1;for(let i=0;i<=40;i++){const x=-r+2*r*i/40,[z]=lerpT(WS,Math.abs(x)),[y1,z1]=lerpT(DE,x);A.push([x,27.62,z+.3]);B.push([x,y1+(x>7?.04:0),z1+.45])}const M=A.map((a,i)=>[a[0],Math.max(28.14,a[1]+(B[i][1]-a[1])*.55),23.3]);loft(b,'dash',A,M,3);loft(b,'dash',M,B,3);
  b.sym(s=>{const q=[25.1,26.4,27.7,29,30.4],a=q.map(x=>[s*x,27.62,lerpT(WS,x)[0]+.3]);loft(b,'dash',a,q.map(x=>[s*x,27.98,23.35]),1)});
  b.tube('rubber',A.map(p=>[p[0],p[1]+.04,p[2]]),.13,{bend:.1,n:1,seg:7});
  const on=(x,t)=>{const[z]=lerpT(WS,Math.abs(x)),[y1]=lerpT(DE,x),m=Math.max(28.14,27.62+(y1-27.62)*.55);return[x,27.62+(m-27.62)*t+.03,z+.3+(23-z)*t]};
  for(const s of[-1,1]){const P=[];for(let i=0;i<=10;i++)P.push(on(s*(4+i*1.45),.24));for(let i=1;i<P.length;i++)b.sq('blkalu',P[i-1],P[i],1.15,.08,Y);for(let i=1;i<P.length;i++)b.sq('black',P[i-1],P[i],.5,.12,Y);}
});
part('vents',{...IN,n:'Dash air vents',s:26,q:3,src:'buy',pn:'Old Air Products 499194',d:'2.70 in adjustable vents, the size in the build book, each in a trim ring that fills the 3.4 in opening of this dash. The book buys two; this dash has three openings.',x:[0,2,7]},b=>{for(const[p,d]of[[[7.02,24.78,32.3],[.26,.2,1]],[[-26.35,25.95,33.12],[-.05,.14,1]],[[26.35,25.6,31.85],[-.06,.16,1]]]){const D=V(...d).normalize(),q=k=>[p[0]+D.x*k,p[1]+D.y*k,p[2]+D.z*k],U=V(0,1,0).cross(D).normalize(),W=D.clone().cross(U);b.lathe('blkp',[[1.62,-1.5],[1.72,-1.5],[1.72,-.1],[1.62,-.1],[1.62,-1.5]],q(0),d,36);b.cyl('black',q(-.75),q(-.6),1.62,1.62,32);
  b.lathe('blkalu',[[1.5,-.12],[2.14,-.12],[2.12,.04],[1.9,.2],[1.62,.22],[1.5,.1],[1.5,-.12]],q(0),d,44);b.tor('silver',q(.2),d,1.56,.055,36);
  for(const k of[-1.05,-.7,-.35,0,.35,.7,1.05]){const w=Math.sqrt(1.5*1.5-k*k),c=q(-.12).map((v,i)=>v+W.getComponent(i)*k),e=s=>c.map((v,i)=>v+U.getComponent(i)*w*s);b.sq('blkalu',e(-1),e(1),.24,.045,W)}
  b.cyl('blkalu',q(-.2),q(.02),.24,.24,18);b.cyl('silver',q(.02),q(.05),.13,.13,16)}});
part('footcov',{...IN,n:'Footwell and heater covers',s:26,cust:'C33',d:'Upright panels between the lower dash edge and the knee panels, a glovebox door, and a box round the heater unit. They hide the wiring, column and air hoses. Quarter-turn fasteners, so you can still reach the fuses.',x:[0,-2,6]},b=>{
  const y0=17.76,y1=21.75,z=31.55;b.flat('C33','dash',[[-25.7,y0],[-5.25,y0],[-5.25,y1],[-13.4,y1],[-13.4,y0+.6],[-18.7,y0+.6],[-18.7,y1],[-25.7,y1]],.09,[0,0,z],X,Y,[{pts:rrect(3.04,1.9,.08,-22.3,19.8)}]);
  b.plate('dash',[[-19.4,17.9],[-12.6,17.9],[-12.6,24.8],[-19.4,24.8]],.06,[0,0,28.2],X,Y,[{x:-15.95,y:21.2,d:4.4}]);
  b.plate('dash',[[6.35,y0],[25.7,y0],[25.7,y1],[6.35,y1]],.09,[0,0,z],X,Y);b.plate('dash',rrect(14.4,3.2,.4,15.6,(y0+y1)/2-.05),.12,[0,0,z+.1],X,Y,[],.03);b.rbox('blkalu',[15.6,(y0+y1)/2+.8,z+.32],[1.8,.55,.22],.1);
  // risers ahead of the knee panels, up to the underside of the footbox top
  b.plate('dash',[[-25.7,18.4],[-7.4,18.4],[-7.4,25.9],[-25.7,25.9]],.07,[0,0,25.35],X,Y,[{pts:[[-18.4,18.7],[-13.6,18.7],[-13.6,24.6],[-18.4,24.6]]}]);
  // heater box
  b.plate('dash',[[5.35,12.05],[22.4,12.05],[22.4,18.4],[5.35,18.4]],.07,[0,0,25.2],X,Y);b.plate('dash',[[5.35,-11.6],[17.9,-11.6],[22.2,-18.2],[22.4,-25.2],[5.35,-25.2]],.07,[0,12.02,0],X,[0,0,-1]);b.plate('dash',[[18.2,12.05],[25.2,12.05],[25.2,18.5],[18.2,18.5]],.07,[22.33,0,0],Z,Y);
  for(const s of[-1,1])for(const x of[7.4,24.4])b.bolt([s*x,y0+.7,z+.1],[0,0,-1],.25,.5,{k:'btn',sp:'1/4 quarter-turn fastener'});for(const x of[7,14,21])b.bolt([x,12.9,25.28],[0,0,-1],.25,.5,{k:'btn',sp:'1/4 quarter-turn fastener'})});
// rear corners: outline follows the inside of the body at the bulkhead, .4 in short of it, with a bulb edge
const OUT=[[32.35,13.6],[32.35,19],[32.25,23.2],[32.2,24.7],[33.5,25.9],[34.7,27],[34.1,28.3],[33.4,29.5],[32.6,30.7],[31.7,31.8],[30.8,32.9],[29.8,33.9],[28.7,35],[27.4,36.2],[25.8,37.6],[23.7,38.4],[21.2,38.9],[18.3,39.4],[14.6,39.75],[9.6,40.1],[4,40.3],[0,40.35]];
const PL=y=>73.1+.09*(y-25),FW=y=>68.12+.12*(y-4);
part('bcorner',{...IN,n:'Rear corner and header closeouts',g:'Interior',s:11,q:2,cust:'C32',d:'Close the openings beside and above the bulkhead, where you could see the engine past the seats. Aluminum with a rubber bulb edge against the body. They also keep heat, noise and fumes out, so seal them and rivet to the bulkhead.',x:[0,5,5],sx:1},b=>b.sym(s=>{
  const W=V(0,1,.09).normalize(),o=[0,25,73.1],k=W.y,P=p=>[s*p[0],(p[1]-25)/k];
  const inn=[[0,37.3],[16.3,37.3],[20.9,33.2],[21.5,25.1],[26.1,25.05],[27.15,23.9],[32.35,13.6]];
  b.flat('C32','dash',[...OUT,...inn].map(P),.07,o,X,W,[{x:s*9.25,y:(38.62-25)/k,d:2.1}]);b.tor('rubber',[s*9.25,38.62,PL(38.62)+.03],[0,-.09,1],1.02,.14,26);
  b.tube('rubber',OUT.map(([x,y])=>[s*x,y-(y>34?.12:0),PL(y)-.05]),.13,{bend:.6,n:3,seg:8});
  const e=[[32.38,4.3],[32.35,13.9],[29.8,18.8],[27.05,24],[26.1,24.95],[21.4,24.98],[10,24.98],[0,24.98]];loft(b,'dash',e.map(([x,y])=>[s*x,y,x>26.05?FW(y)+.03:70.3]),e.map(([x,y])=>[s*x,y,x>26.05?PL(y):72.98]),1);
  b.plate('dash',[[32,8.4],[33.6,8.4],[35.1,10.9],[35.1,13.6],[33.4,16.6],[32,16.6]].map(p=>[s*p[0],p[1]]),.06,[0,0,73.7],X,Y);
  for(const[x,y]of[[21.35,26.6],[21.1,31.2],[18.4,35.7],[13,37.5],[5,37.5]])b.bolt([s*x,y,PL(y)-.05],[0,0,1],.19,.4,{k:'btn',sp:'3/16 rivet, sealed'})}));
part('linings',{...IN,n:'Cabin carpet and sill linings',s:28,d:'Automotive carpet on the bulkhead, footwell sides and sill walls, over the heat and sound mat. Covers the bare aluminum you see from the seats.',x:[0,-1,0],eng:'coyote',src:'buy'},b=>lining(b,0));
part('liningsV',{...IN,n:'Cabin carpet and sill linings',s:28,d:'Automotive carpet on the bulkhead, footwell sides and sill walls, over the heat and sound mat. Covers the bare aluminum you see from the seats.',x:[0,-1,0],eng:'viper',src:'buy'},b=>lining(b,1));
function lining(b,v){const W=V(0,1,.12).normalize(),t=.05;
  const o=[0,4.2,68.02-.12];const H=[{x:0,y:.92,l:3.8,d:1.78},{x:-17.4,y:1.75,d:2.3},{x:17.4,y:1.75,d:2.3}];b.plate('carpet',[[-26,0],[26,0],[26,9.9],[32.2,9.9],[27,19.5],[23.2,20],[-23.2,20],[-27,19.5],[-32.2,9.9],[-26,9.9]],t,o,X,W,v?[...H,{pts:[[-9.2,1.95],[-9.2,19.9],[9.2,19.9],[9.2,1.95]]}]:H);
  if(v)b.plate('carpet',[[-8.95,.1],[8.95,.1],[8.95,17.7],[-8.95,17.7]],t,[0,6.2,63.52],X,Y);
  b.plate('carpet',[[-25.9,23.5],[25.9,23.5],[25.9,24.92],[-25.9,24.92]],t,[0,0,70.17],X,Y);b.plate('carpet',[[-5.8,4.2],[67.6,4.2],[67.6,14.9],[27.6,13.6],[-5.8,12.2]],t,[-5.18,0,0],Z,Y);b.plate('carpet',[[-5.8,4.2],[27.4,4.2],[27.4,13.6],[-5.8,12.2]],t,[5.13,0,0],Z,Y);
  b.sym(s=>b.plate('carpet',[[5.25,-5.8],[15.75,-5.8],[15.75,8],[26.2,23.8],[26.2,25.9],[5.25,25.9]].map(p=>[s*p[0],-p[1]]),.2,[0,4.14,0],X,[0,0,-1]));b.plate('dash',[[22.35,4.25],[26.1,4.25],[26.1,18.4],[22.35,18.4]],.06,[0,0,25.2],X,Y);
  b.sym(s=>{b.plate('carpet',[[24.4,4.2],[67.7,4.2],[68.6,13.9],[24.4,13.9]],t,[s*26.08+(s>0?0:t),0,0],Z,Y);
    b.plate('dash',[[26.1,-25.4],[32.45,-25.4],[32.45,-68],[26.1,-68]].map(p=>[s*p[0],p[1]]),.03,[0,14.13,0],X,[0,0,-1]);
    b.plate('carpet',[[-5.8,4.2],[7.9,4.2],[7.9,24],[-5.8,21.8]],t,[s*15.86+(s>0?0:t),0,0],Z,Y);
    const L=Math.hypot(10.5,16),q=s<0?.14:.09,n=[-s*16/L*q,10.5/L*q];b.plate('carpet',[[.1,4.2],[L-.4,4.2],[L-.4,26.5],[.1,24]],t,[s*16+n[0]-(s<0?0:0),0,8+n[1]],[s*10.5/L,0,16/L],Y)})}

/* ============ HEAT AND SOUND ============ */
const SD_={g:'Heat and sound',src:'buy'},FL=[[5.2,-26],[26,-26],[26,-67.4],[5.2,-67.4]];
part('sndmat',{...SD_,n:'Vibration mat',s:28,conf:'doc',pn:'DEI Boom Mat 050200',d:'Foil-faced butyl stuck straight to the aluminum: cabin floor and cabin side of the bulkhead, as in the build book (p. 32). It stops the panels ringing. I added a patch inside each door. Roll it down hard, with no bubbles.',x:[0,-1,0]},b=>{b.sym(s=>b.plate('silver',FL.map(p=>[s*p[0],p[1]]),.07,[0,4.135,0],X,[0,0,-1]));b.plate('silver',[[-25.8,.3],[25.8,.3],[25.8,15.8],[23,19.7],[-23,19.7],[-25.8,15.8]],.03,[0,4.2,67.965],X,V(0,1,.12).normalize(),[{x:0,y:.92,l:3.8,d:1.78},{x:-17.4,y:1.75,d:2.3},{x:17.4,y:1.75,d:2.3},{pts:[[-9.3,1.95],[-9.3,19.6],[9.3,19.6],[9.3,1.95]]}])});
for(const[k,s]of[['L',-1],['R',1]])part('sndd'+k,{...SD_,n:'Door vibration patch, '+(s<0?'driver':'passenger'),s:31,conf:'est',mv:'door'+k,pn:'DEI Boom Mat 050200',d:'Mat on the hidden face of the inner door panel. The door closes with a thud instead of a rattle, and the speaker works better. Not in the build book: my addition.',x:[s*34,0,0]},b=>b.plate('silver',rrect(30,4.6,.8,50,18.4),.05,[s>0?31.68:-31.63,0,0],Z,Y));
part('sndfoam',{...SD_,n:'Sound foam under the carpet',s:28,conf:'doc',pn:'DEI Under Carpet Lite 050110',d:'Closed-cell foam and heavy layer between the mat and the carpet. This is what keeps gearbox and road noise down.',x:[0,-.5,0]},b=>b.sym(s=>b.plate('gray',FL.map(p=>[s*p[0],p[1]]),.24,[0,4.21,0],X,[0,0,-1])));
for(const[k,e]of[['sndfwC','coyote'],['sndfwV','viper']])part(k,{...SD_,n:'Bulkhead heat shield, engine side',s:11,eng:e,conf:'doc',pn:'DEI Floor and Tunnel Shield 050503, Reflect-A-Gold 010393',d:'Three layers on the engine side of the bulkhead: ceramic insulation coat, glass-fiber heat shield, gold film (p. 32). Cut round every pipe and seal the edges with gold tape.',x:[0,0,3]},b=>b.plate('gold',[[-29,2.4],[29,2.4],[29,10],[26,18.4],[23,19],[-23,19],[-26,18.4],[-29,10]],.05,[0,4,68.16],X,V(0,1,.12).normalize(),e=='viper'?[{pts:[[-9.6,2.5],[-9.6,18.9],[9.6,18.9],[9.6,2.5]]}]:[{x:1.5,y:8.5,l:1.9,d:1.5}]));
part('lidbump',{...SD_,n:'Front lid rubber stops',s:29,conf:'est',q:4,d:'Screw-in rubber bumpers at the corners of the lid. Turn them until the lid sits level with the clam and cannot rattle.',x:[0,26,-18],mv:'fclam'},b=>{for(const s of[-1,1])for(const z of[-20,7]){const p=LINES.lidG.filter(q=>q[0]*s>17).reduce((a,q)=>Math.abs(q[2]-z)<Math.abs(a[2]-z)?q:a),x=p[0]-s*.2;b.cyl('rubber',[x,p[1]+.02,p[2]],[x,p[1]+.4,p[2]],.28,.22,16);b.cyl('zinc',[x,p[1]-.45,p[2]],[x,p[1]+.03,p[2]],.13)}});
part('spk',{...IN,n:'Console speakers',s:28,q:2,src:'buy',conf:'est',pn:'JL Audio C1-400X, 4 in',d:'The documented car has two 4 in speakers in the console and a 5.25 in one in each door. Where they sit in the console is my guess: low on each side, ahead of the seats.',x:[0,-1,0]},b=>{for(const[x,s]of[[-5.22,-1],[6.22,1]]){b.cyl('blkp',[x,9.6,34],[x+s*.18,9.6,34],2.2,2.15,32);b.tor('blkalu',[x+s*.2,9.6,34],X,2.05,.12,32);b.cyl('black',[x+s*.18,9.6,34],[x+s*.24,9.6,34],1.8,1.8,30)}});
part('washer',{...IN,g:'Body hardware',n:'Washer bottle and pump',s:29,src:'buy',conf:'est',d:'The dash has a washer button (owner’s manual, controls), so the car needs a bottle, a 12 V pump and a jet. It stands over the lift pump in the front compartment, with the cap up where you can reach it through the front lid. The book does not show its bracket, so that part is mine.',x:[0,6,-6]},b=>{b.rbox('white',[-8.2,11.9,-15.2],[4.1,4.9,3.5],.7);b.cyl('blue',[-8.2,14.3,-15.2],[-8.2,14.9,-15.2],.85);b.cyl('blk',[-8.2,8.5,-13.4],[-8.2,9.75,-13.4],.42);b.cyl('blk',[-8.2,9.7,-13.4],[-8.2,9.95,-13.9],.2);b.box('alu',[-8.6,9.39,-15.6],[3,.12,3.8]);b.box('alu',[-8.9,6.4,-17.45],[1.6,6.1,.12]);b.box('alu',[-8.9,3.42,-17.95],[1.6,.12,1.1]);});

/* ============ UNDER THE CAR ============ */
const UN={g:'Chassis',src:'custom',conf:'est',s:33};
const louv=(b,x,z,n,w)=>{for(let i=0;i<n;i++)b.sq('blkalu',[x-w/2,NY(z+i*1.1)-.12,z+i*1.1],[x+w/2,NY(z+i*1.1)-.12,z+i*1.1],.62,.16,[0,.96,.28])},NY=z=>z<-10?3.32:3.98;
part('nosepan',{...UN,n:'Nose floor panel',cust:'C30',d:'Closes the floor between the splitter and the footbox, under the radiator, battery and brake lines. Hot radiator air still leaves through the hood vents. Quarter-turn fasteners so it drops for service.',x:[0,-10,-4]},b=>{
  b.flat('C30','blkalu',[[-17,-32.2],[17,-32.2],[17,-8],[-17,-8]].map(p=>[p[0],-p[1]]),.063,[0,3.3,0],X,[0,0,-1]);loft(b,'dash',[-17,17].map(x=>[x,3.33,-8]),[-17,17].map(x=>[x,3.96,-5.9]),1);
  louv(b,-9,-14,4,8);louv(b,9,-14,4,8);for(const x of[-16.3,0,16.3])for(const z of[-30.6,-20,-9])if(x||z!=-20)b.bolt([x,3.28,z],[0,1,0],.25,.5,{k:'btn',sp:'1/4 quarter-turn fastener'})});
part('sidepans',{...UN,n:'Side and rear floor panels',q:2,cust:'C31',d:'Join the cabin floor to the engine-bay floor and fill the space out to the sills and rear liners. Louvers let engine heat out. My layout: keep them clear of the jack points and suspension arms at full droop.',x:[4,-10,0],sx:1},b=>b.sym(s=>{const m=a=>a.map(p=>[s*p[0],-p[1]]);
  b.flat('C31','blkalu',m([[0,68.2],[31.4,68.2],[31.4,92.2],[30,93.3],[21.2,93.3],[21.2,92.4],[17.3,92.4],[18.5,73.7],[0,73.7]]),.063,[0,4.0,0],X,[0,0,-1]);
  b.plate('blkalu',[[73.7,4.02],[92.4,4.02],[92.4,4.93],[73.7,4.93]],.05,[s*23.23,0,0],[-s*.0642,0,1],Y);b.plate('blkalu',[[0,4.02],[18.5,4.02],[18.5,4.93],[0,4.93]].map(p=>[s*p[0],p[1]]),.05,[0,0,73.6],X,Y);
  b.plate('blkalu',m([[17.2,92.4],[20.8,92.4],[20.8,121.3],[14.5,121.3]]),.063,[0,4.86,0],X,[0,0,-1]);b.plate('blkalu',[[17.2,4.02],[21.2,4.02],[21.2,4.93],[17.2,4.93]].map(p=>[s*p[0],p[1]]),.05,[0,0,92.35],X,Y);
  b.plate('blkalu',m([[16.1,-13],[20.3,-13],[20.3,15.6],[31.2,16.6],[31.2,24.1],[26.7,24.1],[16.1,8]]),.063,[0,3.98,0],X,[0,0,-1]);
  b.plate('blkalu',m([[21,122.9],[30.6,122.9],[30.2,125.9],[21,125.9]]),.063,[0,8.15,0],X,[0,0,-1]);b.plate('blkalu',[[20.4,4],[31.2,4],[31.2,8.6],[20.4,8.6]].map(p=>[s*p[0],p[1]]),.063,[0,0,15.7],X,Y);
  for(let i=0;i<8;i++)b.sq('blkalu',[s*20.4,3.93,75+i*1.9],[s*28.6,3.93,75+i*1.9],1,.14,[0,.95,.3]);
  for(const[x,z]of[[30.6,70],[30.6,80],[30.6,90],[24,90],[23,69],[8,69],[19.6,-11.6],[19.6,14.6],[30,18]])b.bolt([s*x,3.98,z],[0,1,0],.25,.5,{k:'btn',sp:'1/4-20 button head into rivnut'})}));
part('traylids',{...UN,n:'Engine-floor lids and duct screens',cust:'C5',d:'Shallow lids over the oil-drain, filter and adapter openings, and fine screens over the two NACA ducts. The lids come off with quarter-turn fasteners for an oil change.',x:[0,-15,0]},b=>{
  b.plate('blkalu',rrect(20.8,5,.6,0,-101.4),.05,[0,3.7,0],X,[0,0,-1]);for(const s of[-1,1]){b.plate('blkalu',[[98.9,3.7],[103.9,3.7],[103.9,4.92],[98.9,4.92]],.05,[s*10.38-.02,0,0],Z,Y);b.plate('blkalu',[[-10.4,3.7],[10.4,3.7],[10.4,4.92],[-10.4,4.92]],.05,[0,0,101.4+s*2.48],X,Y)}
  b.plate('blkalu',rrect(4.4,4.4,2.19,0,-90),.06,[0,4.85,0],X,[0,0,-1]);b.plate('blkalu',rrect(6.4,6.4,3.19,-12.4,-80),.06,[0,4.85,0],X,[0,0,-1]);
  for(const s of[-1,1])b.plate('mesh',rrect(5.6,8.2,.4,s*7,-110),.03,[0,5,0],X,[0,0,-1]);
  for(const[x,z]of[[1.8,90],[-1.8,90],[-9.7,80],[-15.1,80]])b.bolt([x,4.84,z],[0,1,0],.25,.4,{k:'btn',sp:'1/4 quarter-turn fastener'});for(const x of[-9.6,9.6])for(const z of[99.6,103.2])b.bolt([x,3.68,z],[0,1,0],.25,.4,{k:'btn',sp:'1/4 quarter-turn fastener'})});
