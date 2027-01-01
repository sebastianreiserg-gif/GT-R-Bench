import {V,fillet,plen} from './lib.js';
import {E} from './systems.js';
import {ROUTE,WPATH} from './routes.js';
// Color codes as printed on the wire sheets: base[/stripe]
export const WC={RED:'#d42020',BLK:'#1c1c1e',WHT:'#f4f4f0',YEL:'#f2c417',GRN:'#1f8a3b',LTGRN:'#7ccf4a',BLU:'#1f55c4',LTBLU:'#63b7ea',ORG:'#ee7a1a',TAN:'#c9a36b',BRN:'#6f4524',VLT:'#7c3fa8',GRY:'#8b8f94',PNK:'#ee86ad',CAN:'#12a594'};
// routing graph: harness corridors in the car
const N={FL:[-15,16.6,-16.6],FLf:[-15.2,8,-22],FR:[15,17,-17.4],FRf:[15.2,7,-22],NOSE:[0,4.4,-32],NL:[-19,14,-28],NR:[19,14,-28],BL:[-13.6,20.6,-7],BC:[0,20.8,-7],BR:[13,20,-7],BRl:[12.6,15,-7.4],
  GF:[12,15,-5.4],FT:[14.6,21.2,4],FTL:[-14.4,21.4,4],DR:[21,21.4,20],DRc:[14,24.6,27.2],DC:[0,24.8,27.4],DL:[-21,22.4,27.6],SR1:[30.8,11,27],SR2:[30.8,11,64],RCi:[28,12,70],RC:[16,14,70.6],
  SL1:[-30.8,11,27],SL2:[-30.8,11,64],LCi:[-28,11,70],LC:[-13,10,70.6],WL:[-13,23,72.6],WR:[14.6,23,72.6],WC:[0,23.4,72.6],PL:[-15.4,25.8,75],EL1:[-20.4,24.1,76],EL2:[-18.4,24.1,98],EL3:[-16.8,24.1,119],ER1:[20.4,24.1,76],ER2:[18.4,24.1,98],ER3:[16.8,24.1,119],
  LL1:[-17.8,7,74],LL2:[-15.6,7,98],LR1:[17.8,7,74],LR2:[15.4,7,98],TL:[-20,21,129],TC:[0,19,131],TR:[20,21,129],AP:[26.4,28,27],APt:[20.6,37,46],OH:[2,37.4,49],TUN:[-3,17,36],GB:[-17.3,27.4,133.6]};
const L=`FL-FLf FL-BL FL-NL FLf-NOSE BL-BC BC-BR BR-FR FR-FRf FRf-NOSE FR-NR BR-BRl BRl-GF GF-FT FT-DR FT-DRc DR-SR1 DR-AP DR-DRc DRc-DC DC-DL DL-SL1 DL-FTL FTL-DC AP-APt APt-OH SR1-SR2 SR2-RCi RCi-RC RC-WR WR-WC WC-WL WL-PL PL-EL1 WR-ER1 EL1-EL2 EL2-EL3 ER1-ER2 ER2-ER3 EL3-TL ER3-TR TL-TC TC-TR SL1-SL2 SL2-LCi LCi-LC LC-WL LC-LL1 LL1-LL2 RC-LR1 LR1-LR2 DC-TUN ER3-GB EL3-GB BL-FTL`.split(' ').map(x=>x.split('-'));
const G={};for(const[a,b]of L){const d=V(...N[a]).distanceTo(V(...N[b]));(G[a]??={})[b]=d;(G[b]??={})[a]=d}
const near=p=>{let k=null,m=1e9;for(const n in N){const d=V(...N[n]).distanceTo(V(...p));if(d<m){m=d;k=n}}return k};
function dij(a,b){const D={[a]:0},P={},Q=new Set(Object.keys(N));while(Q.size){let u=null;for(const n of Q)if(D[n]!=null&&(u==null||D[n]<D[u]))u=n;if(u==null||u==b)break;Q.delete(u);for(const w in G[u]){const d=D[u]+G[u][w];if(D[w]==null||d<D[w]){D[w]=d;P[w]=u}}}const o=[b];while(o[0]!=a)o.unshift(P[o[0]]);return o}

/* ---- circuits: [id, name, color, AWG, fuse, from, to, sheet, options] ---- */
const W1='Wire Assignments v10.7',H=n=>'GT-R 050919 sheet '+n,BS='Build Summary';
const C=[];const c=(sys,name,col,awg,fuse,a,b,ref,o={})=>C.push({sys,name,col,awg,fuse,a,b,ref,...o});
// main power
c('Power','Battery + to MEGA fuse 1','RED','2',0,'BATT','F1',H(6));c('Power','Fuse 1 to fuse 3','RED','4',60,'F1','F3',H(6));c('Power','Fuse 3 to fuse 4','RED','4',60,'F3','F4',H(6));
c('Power','Main feed, battery to rear fuse block','RED','1/0',250,'BATT','F2',H(6),{via:['BC','BL','FTL','DL','SL1','SL2','LCi','LC','WL']});c('Power','Starter cable','RED','1/0',0,'F2','START',H(6),{via:['WL','LC','LL1','LL2']});
c('Power','Battery ground to tub','BLK','1/0',0,'BATN','GND1',H(6));c('Power','Engine block ground strap','BLK','1/0',0,'GND2','ALT',H(6)+' (add: engine sits on rubber)',{direct:1});c('Power','Alternator charge','RED','4',60,'ALT','F2',H(6));
c('Power','Powercell 1 feed (via cut-off solenoid)','RED','8',60,'F4','PC1P',H(6));c('Power','Powercell 2 feed (via cut-off solenoid)','RED','8',60,'F2','PC2P',H(6));c('Power','10-way fuse block constant feed','RED','8',60,'F4','FB',BS+' p. 91');c('Power','Engine power distribution feed','RED','6',60,'F2','DIST',H(6)+' / '+BS+' p. 91');
c('Power','CAN pair, Mastercell to Powercell 1','CAN','18 twisted',0,'MC','PC1',H(4));c('Power','CAN pair, Powercell 1 to Powercell 2','CAN','18 twisted',0,'PC1','PC2',H(4)+' (terminator at PC2)');
// powercell 1
c('Front lights and horn','P1-B1 Left front turn / hazard','BRN',14,5,'PC1','TSL',W1);c('Front lights and horn','P1-B2 Right front turn / hazard','VLT',14,5,'PC1','TSR',W1);c('Front lights and horn','P1-B4 Fog lights','LTBLU',14,20,'PC1','FOGL',W1);c('Front lights and horn','P1-B4 Fog lights, right branch','LTBLU',14,20,'PC1','FOGR',W1);
c('Front lights and horn','P1-B5 Low beams, left','WHT',14,20,'PC1','HLL',W1);c('Front lights and horn','P1-B5 Low beams, right branch','WHT',14,20,'PC1','HLR',W1);c('Front lights and horn','P1-A7 High beams, left','BLU',14,20,'PC1','HHL',W1);c('Front lights and horn','P1-A7 High beams, right branch','BLU',14,20,'PC1','HHR',W1);
c('Front lights and horn','P1-A6 Parking lights, left','YEL',14,10,'PC1','PKL',W1);c('Front lights and horn','P1-A6 Parking lights, right branch','YEL',14,10,'PC1','PKR',W1);c('Front lights and horn','P1-A6 Side marker, left','YEL',18,10,'PC1','MKL',H(7));c('Front lights and horn','P1-A6 Side marker, right','YEL',18,10,'PC1','MKR',H(7));c('Front lights and horn','P1-A8 Horns','GRN',14,10,'PC1','HORN',W1);
c('Cooling fans and A/C','P1-A9 Radiator fan 1','ORG',14,25,'PC1','FAN1',W1);c('Cooling fans and A/C','P1-A10 Radiator fan 2','TAN',14,25,'PC1','FAN2',W1);c('Cabin and wiper','P1-B3 Instrument and wiper power (ignition)','LTGRN',14,25,'PC1','FB',W1);
// powercell 2
c('Rear lights','P2-B1 Left rear turn / brake','BRN',14,10,'PC2','TLL',W1);c('Rear lights','P2-B2 Right rear turn / brake','VLT',14,10,'PC2','TLR',W1);c('Rear lights','P2-B3 Tail / parking, left','LTGRN',14,10,'PC2','TLL',W1);c('Rear lights','P2-B3 Tail / parking, right branch','LTGRN',14,10,'PC2','TLR',W1);c('Rear lights','P2-B3 License lamp','LTGRN',18,10,'PC2','PLATE',H(9));
c('Rear lights','P2-B4 Reversing feed to switch','LTBLU',14,10,'PC2','REVSW',W1);c('Rear lights','Reversing lamps from switch','BLU',18,10,'REVSW','TLL',H(9));c('Fuel','P2-B4 Fuel sender feed','LTBLU',18,10,'PC2','SENDER',W1);
c('Engine','P2-B5 Start signal','WHT',14,20,'PC2','DIST',W1+' / '+BS+' p. 68 (Ford C160 cavity 3)');c('Engine','P2-A6 Ignition feed','YEL',14,25,'PC2','DIST',W1+' (Ford C160 cavity 5)');c('Engine','P2-A7 Alternator exciter','BLU',14,20,'PC2','ALT',W1+' (color column says blue, its comment says tan)');c('Cooling fans and A/C','P2-A8 Oil-cooler fan','GRN',14,20,'PC2','OILFAN',W1);c('Rear lights','P2-A9 Clamshell lamps','ORG',14,5,'PC2','GB',W1,{toN:'GB'});c('Cooling fans and A/C','P2-A10 A/C compressor clutch','TAN',14,15,'PC2','CLUTCH',W1);
// mastercell inputs
const I='Mastercell inputs';c(I,'Pin 2 Horn switch','WHT/RED',22,0,'COLUMN','MC',W1);c(I,'Pin 5 Low beam switch','WHT/GRN',22,0,'COLUMN','MC',W1);c(I,'Pin 6 Parking switch','BLU/BLK',22,0,'COLUMN','MC',W1);c(I,'Pin 7 High beam switch','BLU/RED',22,0,'COLUMN','MC',W1);c(I,'Pin 11 Left turn switch','YEL/BLK',22,0,'COLUMN','MC',W1);c(I,'Pin 12 Right turn switch','YEL/RED',22,0,'COLUMN','MC',W1);
c(I,'Pin 5 Low beam, dash toggle (second switch)','WHT/GRN',22,0,'TOG','MC','My addition: ground signal in parallel with the stalk');c(I,'Wiper toggle to wiper motor','LTGRN',18,5,'TOG','WIPER','My addition, on the documented wiper feed');c(I,'Pin 13 Hazard switch','YEL/BLU',22,0,'TOG','MC',W1);c(I,'Pin 14 Brake switch','YEL/ORG',22,0,'BRKSW','MC',W1);c(I,'Pin 15 Fog switch','YEL/GRN',22,0,'DASHSW','MC',W1);c(I,'Pin 19 One-button start','TAN/YEL',22,0,'START_B','MC',W1);c(I,'Pin 9 Fan 1 bypass / trinary','BLU/YEL',22,0,'TOG','MC',W1);c(I,'Pin 10 Fan 2, from engine ECU','BLU/GRN',22,0,'PCM','MC',W1);c(I,'Pin 17 Oil-cooler fan switch','TAN/RED',22,0,'TOG','MC',W1);c(I,'Pin 18 Clamshell lamp switch','TAN/BLU',22,0,'TOG','MC',W1);c(I,'Pin 1 A/C request','WHT/BLK',22,0,'EVAP','MC',W1);
c(I,'Clutch safety ground to start button','PNK',18,0,'CLSW','START_B',H(10));c(I,'Start button lamp ring','RED',18,5,'FB','START_B',H(10));
// cabin
const K='Cabin and wiper';c(K,'Wiper motor feed','LTGRN',18,5,'FB','WIPER',H(12));c(K,'Gauge ignition feed','RED',18,5,'FB','GAUGE',H(12));c(K,'Gauge illumination (from parking)','YEL',18,10,'PC1','GAUGE',H(7));c(K,'Radio switched','BLU',18,5,'FB','RADIO',H(12));c(K,'Radio battery','YEL',14,25,'FB','RADIO',H(6));c(K,'Dome lamp','GRY',18,5,'FB','DOME',H(15));c(K,'Rear-view camera mirror','BLK/ORG',18,5,'FB','MIRR','Electrical Schematics E14');c(K,'Power mirror switch feed','LTGRN',18,5,'FB','CONS',H(16));c(K,'Mirror, left (8-core)','WHT',18,0,'CONS','JAML',H(16));c(K,'Mirror, right (8-core)','GRN',18,0,'CONS','JAMR',H(16));
c(K,'Front lift pump switch','ORG',18,30,'FB','LIFT',H(10)+'',{opt:'lift'});c(K,'USB port','RED',18,5,'FB','USB','Electrical Schematics E7');c(K,'Reversing camera video','YEL',18,0,'RADIO','CAMR',H(17));c(K,'Front camera video','YEL',18,0,'RADIO','CAMF',H(17));c(K,'Speaker, driver door','GRY/BLK',18,0,'RADIO','JAML','Electrical Schematics E11');c(K,'Speaker, passenger door','GRY/RED',18,0,'RADIO','JAMR','Electrical Schematics E11');
// ac
const A='Cooling fans and A/C';c(A,'Evaporator blower','VLT',14,25,'FB','EVAP',H(12));c(A,'Trinary switch pair','WHT',18,0,'EVAP','TRIN',H(12));c(A,'Heater control valve','YEL',18,5,'DIST','HVALVE',BS+' p. 68');
// gauges senders
const S='Gauge senders';c(S,'Water temperature sender','LTBLU',18,0,'WTEMP','GAUGE',H(11));c(S,'Oil pressure sender','YEL',18,0,'OPRESS','GAUGE',H(11));c(S,'Transaxle oil temperature sender','LTGRN',18,0,'OTEMP','GAUGE',H(11));c(S,'Fuel level sender','GRN',18,0,'SENDER','GAUGE',H(11));c(S,'Tachometer signal','WHT',18,0,'PCM','GAUGE',H(11));c(S,'Check-engine lamp','LTBLU',18,0,'DIST','GAUGE',BS+' p. 67',{eng:'coyote'});
// fuel
c('Fuel','Fuel pump relay feed, high pressure','RED',12,20,'DIST','FPH',H(14));c('Fuel','Fuel pump relay feed, low pressure','RED',12,20,'DIST','FPL',H(14));c('Fuel','Inertia cut-off loop','LTGRN',18,1,'DIST','INERT',H(14));
// engine
c('Engine','Starter solenoid lead','GRN',14,30,'DIST','START',BS+' p. 67');c('Engine','PCM / ECU power','RED',14,25,'DIST','PCM',BS+' p. 68');c('Engine','Throttle-pedal sensor (6-core)','VLT',18,0,'APPS','PCM',BS+' p. 66',{eng:'coyote'});c('Engine','OBD-II port','WHT/BLU',18,10,'OBD','PCM',BS+' p. 50',{eng:'coyote'});
const cy=12.4;
for(const s of[-1,1]){const k=s<0?'left':'right';for(let i=0;i<4;i++){const z=100.2-3.3-i*3.937;c('Engine',`Coil and injector ${k} bank, cylinder ${i+1} from flywheel`,s<0?'GRN':'BLU',18,15,'PCM',[s*10.2,24.6,z],BS+' p. 65–66 (C160x coils, C18x injectors)',{eng:'coyote',loom:s})}
  for(let i=0;i<5;i++)c('Engine',`Injector ${k} bank, cylinder ${i+1} from flywheel`,s<0?'GRN':'BLU',18,15,'PCM',[s*6.8,25.4,100.2-3.4-i*4.84],'Donor or standalone ECU diagram required',{eng:'viper',loom:s});
  c('Engine',`Wideband O2 sensor, ${k}`,'GRY',18,15,'PCM',[s*13.4,11.6,94.2],BS+' p. 67',{loom:s})}
c('Engine','Crank position sensor','GRY',18,0,'PCM',[-6.6,8.6,96],BS+' p. 65');c('Engine','Cam position and VCT group','BRN',18,0,'PCM',[-12.6,21.6,80.4],BS+' p. 65',{eng:'coyote'});c('Engine','Throttle body and MAF','ORG',18,0,'PCM',[2.6,29,101.6],BS+' p. 65',{ev:'-'});c('Engine','Ignition coil packs','ORG',14,20,'PCM',[0,32.6,90],'Donor or standalone ECU diagram required',{eng:'viper',ev:'!g4'});
const DW='Doors and windows',NP='Proposed: not on your wire sheets';
c(DW,'Window module feed, driver door','RED',12,25,'FB','WINL',NP+'. Size the fuse to the motor you buy.');c(DW,'Window module feed, passenger door','RED',12,25,'FB','WINR',NP+'. Size the fuse to the motor you buy.');c(DW,'CAN pair to driver door module','CAN','18 twisted',0,'MC','WINL',NP);c(DW,'CAN pair, driver door to passenger door','CAN','18 twisted',0,'WINL','WINR',NP);c(DW,'Console window switches, driver','WHT',18,0,'WSW','WINL',NP);c(DW,'Console window switches, passenger','GRY',18,0,'WSW','WINR',NP);
const RS='Remote start and climate';
c(RS,'Remote start module power','RED',12,30,'FB','RST',NP+'. Follow the module’s own fuse chart.');c(RS,'Phone link (LTE) box','BLK',18,5,'RST','LTE',NP);c(RS,'Ignition and start request to Mastercell','WHT',18,0,'RST','MC',NP+'. The module asks, Infinitybox switches the load.');c(RS,'Clutch bypass, live only during a remote start','PNK',18,0,'RST','CLSW',NP);c(RS,'Engine-running (tach) signal','WHT',18,0,'PCM','RST',NP);c(RS,'Safety: foot brake cancels','YEL',18,0,'BRKSW','RST',NP);c(RS,'Safety: parking brake on','GRN',18,0,'PBSW','RST',NP);c(RS,'Safety: gearbox in neutral','ORG',18,0,'NEUT','RST',NP);c(RS,'Safety: hood closed','GRY',18,0,'HPIN','RST',NP);c(RS,'Safety: driver door','BRN',18,0,'JAML','RST',NP);c(RS,'Safety: passenger door','BRN',18,0,'JAMR','RST',NP);c(RS,'Climate wake-up to the A/C and heater','LTBLU',18,0,'RST','EVAP',NP+'. The heater unit has to come back on at its last setting: ask Vintage Air which control panel does.');c(RS,'Radiator fan request while idling','BLU',18,0,'RST','MC',NP);
c(K,'Volume rocker to stereo','GRN',22,0,'VOL','RADIO','My addition: uses the stereo’s steering-wheel-button input, with the resistors its manual gives');
const MA='My addition';
c('Rear lights','Third brake light','RED',18,5,'PC2','CHMSL',MA+'. Your rear lamps share brake and turn, so this one needs a three-lamp isolator between the Powercell and the bar. Otherwise it blinks with the signals');
c(K,'Washer pump','LTBLU',16,10,'FB','WPUMP',MA+'. The dash washer button in the owner’s manual switches it');
c('Power','Battery maintainer lead','RED/BLK','14 pair',10,'F4','MAINT','Owner’s Manual p. 36 shows the plug; the route and fuse are mine');
c(K,'Tire sensor receiver, USB','BLK','USB',0,'RADIO','TPR',MA+': plugs into the stereo');
c(K,'GPS tracker, constant power','YEL',18,2,'FB','GPS',MA);
c(K,'Front compartment light','ORG',18,5,'FB','LAMPF',MA+', through a switch the lid presses');
const IW='Supercharger';c(IW,'Intercooler pump','BLU',14,15,'DIST',[22.9,22.7,79.6],MA+', on a relay that runs whenever the engine does',{eng:'coyote',ev:'whip'});c(IW,'Intercooler fan','LTBLU',14,15,'DIST',[27,20.2,78.6],MA+', switched with the oil-cooler fan',{eng:'coyote',ev:'whip'});c(IW,'Blower throttle body','ORG',18,0,'PCM',[-1.4,29.6,80.7],'Whipple plug-in harness; check it against your control pack',{eng:'coyote',ev:'whip'});c(IW,'Airflow sensor in the inlet tube','ORG',18,0,'PCM',[-12.4,31.4,86],BS+' p. 65, longer run',{eng:'coyote',ev:'whip'});c(IW,'Boost and charge-temperature sensor','WHT',18,0,'PCM',[6.8,30.1,97.3],'Part of the Whipple kit',{eng:'coyote',ev:'whip'});
for(const s of[-1,1])c('Engine',`Coil rail, ${s<0?'left':'right'} bank`,'ORG',14,20,'PCM',[s*10.2,25.7,89],'Donor or standalone ECU diagram required',{eng:'viper',ev:'g4',loom:s});
c('Engine','Twin throttle bodies','ORG',18,0,'PCM',[0,30.6,99],'Donor or standalone ECU diagram required',{eng:'viper',ev:'g4'});
export const evOK=(c,ev)=>!c.ev||(c.ev=='-'?!ev:c.ev[0]=='!'?c.ev.slice(1)!=ev:c.ev==ev);
export const CIRCUITS=C;

const res=(k,e)=>{if(Array.isArray(k))return k;if(k=='ALT')k=e=='viper'?'ALTV':'ALTC';if(k=='CLUTCH')k=e=='viper'?'CLUTCH_V':'CLUTCH_C';return E[k]||N[k]};
const R={'1/0':.24,'2':.19,'4':.16,'6':.14,'8':.12,12:.085,14:.075,18:.06,'18 twisted':.08,22:.05};
// which harness corridors a wire follows, and the two device ends
export function plan(q,eng){const a=res(q.a,eng),b=res(q.b,eng),k=(n,p)=>Array.isArray(n)?p.map(v=>+v.toFixed(1)).join():n;if(q.direct)return{a,b,ns:[],ka:k(q.a,a),kb:k(q.b,b)};
  const na=near(a),nb=near(b);let ns=q.via?q.via:q.loom&&q.a=='PCM'?(q.loom<0?['EL1','EL2']:['EL1','WL','WC','WR','ER1','ER2']):dij(na,nb);return{a,b,ns,ka:k(q.a,a),kb:k(q.b,b)}}
export const NODES=N;
export function route(q,i,eng){
  const B=WPATH[eng+i];if(B){const P=fillet(B,.5,3);return{P,r:R[q.awg]||.06,len:plen(P)}}
  const p=plan(q,eng),T=ROUTE[eng];
  // offset inside the bundle so parallel wires sit side by side; it closes up toward each plug
  const g=(i*2.39996)%(2*Math.PI),r=.075*Math.sqrt(i%26+.6),O=[Math.cos(g)*r,Math.sin(g)*r,Math.cos(g)*r*.6],off=(P,f)=>P.map((v,j)=>{const k=f(j/(P.length-1||1));return[v[0]+O[0]*k,v[1]+O[1]*k,v[2]+O[2]*k]});
  const leg=(x,y)=>{const A=T[x+'>'+y];if(A)return A;const B=T[y+'>'+x];return B?B.slice().reverse():null};let path;
  if(!p.ns.length)path=off(leg(p.ka,p.kb)||[p.a,p.b],()=>0);else{const n=p.ns;path=[...off(leg(p.ka,n[0])||[p.a,N[n[0]]],t=>Math.min(1,t*1.6)*(t>.97?1:.45+.55*t))];for(let j=1;j<n.length;j++)path.push(...off(leg(n[j-1],n[j])||[N[n[j-1]],N[n[j]]],()=>1));path.push(...off(leg(n[n.length-1],p.kb)||[N[n[n.length-1]],p.b],t=>t<.03?1:Math.min(1,(1-t)*1.6)*(1-.55*t)))}
  const P=fillet(path.filter((v,j)=>!j||Math.hypot(v[0]-path[j-1][0],v[1]-path[j-1][1],v[2]-path[j-1][2])>.02),.7,3);return{P,r:R[q.awg]||.06,len:plen(P)};
}
