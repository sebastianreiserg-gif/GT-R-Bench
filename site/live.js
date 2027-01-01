// Everything that switches on: lights, signals, horn, wipers, fans, gauges, engine and a simple road-speed model.
import * as THREE from 'three';
const V=(...a)=>new THREE.Vector3(...a);
import {GD,TG,TGY,TGZ} from './systems.js';
export const GA=['temp','tach','oil','volt','gear','fuel','mph'].map((k,i)=>[...GD[i],k]);
// overall ratios of the V10-set Graziano (gear x transfer x final), from the maker's sheet; 26.6 in rear tire
const RATIO=[0,13.456,8.339,5.922,4.622,3.814,3.184],RREV=11.425,MPH=26.6/336.1;
export const SW={park:'Parking lights',low:'Low beams',high:'High beams',left:'Left signal',haz:'Hazards',right:'Right signal',brake:'Brake pedal',rev:'Reverse',dome:'Dome light',wiper:'Wipers',horn:'Horn',fans:'Radiator fans',run:'Start engine',night:'Night',snd:'Sound'};
export function makeLive({scene,root,MV,BY,S,MAT,mem,animate,gear,draw,stage,sun,LOOK,changed}){
  const L=S.sw={park:0,low:0,high:0,left:0,haz:0,right:0,dome:0,wiper:0,horn:0,fans:0,run:0,night:0,snd:mem.get('snd',1)};
  const R={rpm:0,mph:0,temp:70,crank:0,th:0,blink:0,on:0,wip:0,wdir:1,fan:0,gas:0,oil:0};S.rt=R;
  /* ---- lamps ---- */
  const cvs=document.createElement('canvas');cvs.width=cvs.height=128;{const g=cvs.getContext('2d'),r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.75)');r.addColorStop(.45,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}
  const glowT=new THREE.CanvasTexture(cvs);
  const front=new THREE.Group(),rear=new THREE.Group(),cab=new THREE.Group();MV.fclam.g.add(front);front.position.copy(MV.fclam.p).negate();root.add(rear,cab);
  const items=[],add=(g,o,lv,k=1)=>{o.visible=false;o.renderOrder=4;g.add(o);items.push({o,lv,k,op:o.material.opacity});return o};
  const flat=(c,op=1)=>new THREE.MeshBasicMaterial({color:c,toneMapped:false,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide});
  const face=(o,d)=>{o.quaternion.setFromUnitVectors(V(0,0,1),V(...d).normalize());return o};
  const at=(o,p)=>{o.position.set(...p);return o};
  const glow=(g,p,s,c,lv,op=.95)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:c,toneMapped:false,transparent:true,opacity:op,depthWrite:false}));m.scale.set(s,s,1);return add(g,at(m,p),lv)};
  const disc=(g,p,d,r0,r1,c,lv,op=1)=>add(g,at(face(new THREE.Mesh(r0?new THREE.RingGeometry(r0,r1,40):new THREE.CircleGeometry(r1,36),flat(c,op)),d),p),lv);
  const W='#fff6de',AM='#ff9a12',RD='#ff1c10',HW='#eaf3ff';
  const tL=()=>(L.left||L.haz)&&R.on,tR=()=>(L.right||L.haz)&&R.on,pk=()=>L.park||L.low||L.high,br=()=>S.open.pb>.12,rv=()=>S.gear==7;
  for(const s of[-1,1]){const tn=s<0?tL:tR,tk=()=>(s<0?L.left||L.haz:L.right||L.haz);
    disc(front,[s*27.08,21.43,-26.05],[0,0,-1],0,1.62,W,()=>L.low||L.high);glow(front,[s*27.08,21.6,-28.2],15,W,()=>L.low||L.high);
    disc(front,[s*23.46,21.51,-27.35],[-s*.16,0,-.99],0,1.62,HW,()=>L.high);glow(front,[s*23.46,21.7,-29.6],19,HW,()=>L.high);
    // switchback strips: white for parking, amber when signaling
    for(const[x,z]of[[27.08,-26.1],[23.46,-27.4]]){disc(front,[s*x,21.46,z],[0,0,-1],1.68,1.95,'#ffffff',()=>pk()&&!tk()?.95:0);disc(front,[s*x,21.46,z-.02],[0,0,-1],1.68,2.02,AM,tn)}
    glow(front,[s*25.4,21.6,-29],17,AM,tn);
    glow(front,[s*34.75,16.35,-19.9],4.6,AM,()=>pk()?.8:0);
    const N=[0,-.15,.99];disc(rear,[s*23.65,22.75,138.55],N,1.55,3.35,RD,()=>{const t=s<0?L.left||L.haz:L.right||L.haz;return t?(R.on?1:pk()?.38:0):br()?1:pk()?.38:0});
    glow(rear,[s*23.65,22.6,140.2],15,RD,()=>{const t=s<0?L.left||L.haz:L.right||L.haz;return t?(R.on?.95:0):br()?.95:pk()?.3:0});
    disc(rear,[s*23.65,22.55,138.5],N,0,1.42,'#ffffff',rv);glow(rear,[s*23.65,22.5,140],11,'#ffffff',rv,.9);
    glow(rear,[s*34.7,18.3,129.9],4.6,RD,()=>pk()?.8:0)}
  glow(rear,[0,25.4,140],8,'#ffffff',()=>pk()?.75:0);
  // third brake light on the clam, and the work lights that follow the lids
  const rcl=new THREE.Group(),ldl=new THREE.Group();MV.rclam.g.add(rcl);rcl.position.copy(MV.rclam.p).negate();root.add(ldl);
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(9.8,.46),flat(RD));add(rcl,at(m,[0,33.12,108.24]),br);for(const x of[-3.4,0,3.4])glow(rcl,[x,33.2,109.2],5.5,RD,br,.8);for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(.34,11.4),flat(W));q.rotation.x=Math.PI/2+.2360;add(rcl,at(q,[s*21.4,36.08-.03,89]),()=>S.open.rclam>.15?1:0)}{const q=new THREE.Mesh(new THREE.PlaneGeometry(10.2,.3),flat(W));q.rotation.y=Math.PI;add(ldl,at(q,[0,21.9,-6.45]),()=>S.open.lid>.15||S.open.fclam>.15?1:0)}for(const s of[-1,1])for(const z of[85,89,93])glow(rcl,[s*21.2,37.87-.2405*(z-83)-.75,z],7,W,()=>S.open.rclam>.15?.9:0);for(const x of[-4,0,4])glow(ldl,[x,21.8,-6.7],6,W,()=>S.open.lid>.15||S.open.fclam>.15?.9:0)}
  const door=()=>S.open.doorL>.05||S.open.doorR>.05;
  for(const x of[-1.9,1.9])glow(cab,[x,37,49.45],5,W,()=>L.dome||door()?.9:0);
  // beams on the ground and in the air
  const beam=(w0,w1,len,a)=>{const g=new THREE.PlaneGeometry(1,1,16,20),p=g.attributes.position,c=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const u=p.getX(i)*2,t=p.getY(i)+.5;p.setXYZ(i,u*(w0+(w1-w0)*t)/2,.12,-44-len*t);const f=Math.max(0,1-u*u)**1.4*Math.min(1,t*7)*(1-t)**1.25*a;c.set([1,.96,.86,f],i*4)}g.setAttribute('color',new THREE.BufferAttribute(c,4));return new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,toneMapped:false,depthWrite:false,side:THREE.DoubleSide}))};
  const shut=()=>S.open.fclam<.05;
  add(root,beam(66,150,190,.62),()=>L.low&&!L.high&&shut()&&!(S.open.jack>.05)&&!(S.open.nose>.05)?1:0);add(root,beam(60,130,340,.8),()=>L.high&&shut()&&!(S.open.jack>.05)&&!(S.open.nose>.05)?1:0);
  const cone=(x,z,len,r,a)=>{const g=new THREE.CylinderGeometry(r,1.5,len,28,10,true),p=g.attributes.position,c=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const t=(p.getY(i)+len/2)/len;c.set([1,.97,.88,(1-t)**1.7*a],i*4)}g.setAttribute('color',new THREE.BufferAttribute(c,4));g.translate(0,len/2,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,toneMapped:false,depthWrite:false,side:THREE.DoubleSide}));m.quaternion.setFromUnitVectors(V(0,1,0),V(0,-.075,-1).normalize());m.position.set(x,21.5,z);return m};
  for(const s of[-1,1])for(let i=1;i<6;i++){add(front,cone(s*27.08,-28,70,2+i*1.9,.045),()=>L.night&&(L.low||L.high)?1:0);add(front,cone(s*23.46,-29,110,2+i*2.4,.045),()=>L.night&&L.high?1:0)}
  const dome=new THREE.PointLight('#ffe7bf',0,70,1.4);dome.position.set(0,35.2,50.5);scene.add(dome);
  /* ---- gauges ---- */
  const ndl=GA.map(([x,y,r])=>{const g=new THREE.Group();g.position.set(x,y+.05,33.79);const m=new THREE.Mesh(new THREE.BoxGeometry(r*.98,r*.055,.03),new THREE.MeshBasicMaterial({color:'#ff4a22',toneMapped:false}));m.position.x=r*.34;const h=new THREE.Mesh(new THREE.CylinderGeometry(r*.13,r*.13,.06,16),new THREE.MeshBasicMaterial({color:'#0c0c0d'}));h.rotation.x=Math.PI/2;g.add(m,h);const b=new THREE.Mesh(new THREE.RingGeometry(r*.7,r*.93,40),flat('#7db8ff',.32));b.position.z=-.012;b.visible=false;g.userData.b=b;const o=new THREE.Group();b.position.set(x,y+.05,33.765);o.add(g,b);return{o,g,b}});
  // warning strip: left, high beam, charge, oil, check engine, brake, right
  const WL=[['#2fe05a',tL],['#3f8cff',()=>L.high],['#ff2a1a',()=>R.key&&R.rpm<400],['#ff2a1a',()=>R.key&&R.oil<12],['#ffae1a',()=>R.key&&R.rpm<400],['#ff2a1a',()=>S.open.hb>.1||br()&&0],['#2fe05a',tR]].map(([c,f],i)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.13,16),new THREE.MeshBasicMaterial({color:c,toneMapped:false}));m.position.set(-9.74+i*.38,29.35,33.17);return{m,f}});
  const cl=new THREE.Group();for(const q of ndl)cl.add(q.o);
  // printed dials and the toggle levers, which move with their switches
  const DIAL={temp:['100','260',4,'°F','WATER'],tach:[0,8,8,'× 1000 RPM',''],oil:['0','100',4,'PSI','OIL'],volt:['8','18',5,'VOLTS',''],gear:['100','320',4,'°F','GEARBOX'],fuel:['E','F',4,'FUEL',''],mph:[0,200,10,'MPH','']};
  GA.forEach(([x,y,r,k])=>{const c=document.createElement('canvas'),n=c.width=c.height=r>1.5?384:256,g=c.getContext('2d'),[a,z,d,u,t]=DIAL[k],big=r>1.5,F=(s,w=600)=>g.font=`${w} ${s*n|0}px Barlow, system-ui, sans-serif`;g.fillStyle='#0b0c0d';g.fillRect(0,0,n,n);g.translate(n/2,n/2);g.strokeStyle=g.fillStyle='#f1f1ec';g.textAlign='center';g.textBaseline='middle';const sub=big?(k=='tach'?5:2):2;
    if(k=='tach'){g.strokeStyle='#d8301f';g.lineWidth=n*.03;g.beginPath();g.arc(0,0,n*.455,-3.74+4.34*.875,.6);g.stroke();g.strokeStyle='#f1f1ec'}
    for(let i=0;i<=d*sub;i++){const q=-3.74+4.34*i/(d*sub),m=i%sub==0;g.lineWidth=n*(m?.016:.007);g.beginPath();g.moveTo(Math.cos(q)*n*.475,Math.sin(q)*n*.475);g.lineTo(Math.cos(q)*n*(m?.405:.435),Math.sin(q)*n*(m?.405:.435));g.stroke();if(m){const j=i/sub,s=big?String(a+(z-a)*j/d):j==0?a:j==d?z:'';F(big?(k=='mph'?.068:.095):.115);g.fillText(s,Math.cos(q)*n*(big?.33:.3),Math.sin(q)*n*(big?.33:.3))}}
    F(big?.055:.085,500);g.fillText(u,0,n*(big?.2:.27));F(.09,600);g.fillText(t,0,-n*.14);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const m=new THREE.Mesh(new THREE.CircleGeometry(r*.985,48),new THREE.MeshStandardMaterial({map:tx,roughness:.5,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:.18}));m.position.set(x,y+.05,33.745);cl.add(m);ndl.dials=(ndl.dials||[]).concat(m)});
  const batM=MAT.chrome,bats=TG.map(x=>{const g=new THREE.Group(),q=new THREE.Mesh(new THREE.CylinderGeometry(.17,.1,.95,18),batM),e=new THREE.Mesh(new THREE.SphereGeometry(.17,18,12),batM);q.position.y=.5;e.position.y=.97;e.scale.y=.75;g.add(q,e);g.position.set(x,TGY,TGZ+.32);g.rotation.x=Math.PI/2+.42;cl.add(g);return g}),batOn=[()=>L.low||L.park,()=>L.wiper,()=>L.haz,()=>L.fans,()=>S.cl?.oil];for(const q of WL)cl.add(q.m);root.add(cl);
  /* ---- sound ---- */
  let A=null;const au=()=>{if(A||!L.snd)return A;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{const c=new C(),m=c.createGain();m.gain.value=.5;m.connect(c.destination);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;const eg=c.createGain();eg.gain.value=0;lp.connect(eg);eg.connect(m);
      const os=[[.5,'sawtooth',.34],[1,'sawtooth',.4],[1.5,'triangle',.3],[2,'square',.09]].map(([k,t,g])=>{const o=c.createOscillator(),q=c.createGain();o.type=t;q.gain.value=g;o.connect(q);q.connect(lp);o.start();return{o,k}});
      const hg=c.createGain();hg.gain.value=0;hg.connect(m);const hf=c.createBiquadFilter();hf.type='lowpass';hf.frequency.value=2200;hf.connect(hg);for(const f of[415,522]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(hf);o.start()}const wg=c.createGain();wg.gain.value=0;wg.connect(m);const wo=[1,2.01].map(k=>{const o=c.createOscillator(),q=c.createGain();o.type='sine';q.gain.value=k==1?.7:.25;o.connect(q);q.connect(wg);o.start();return{o,k}});A={c,m,lp,eg,os,hg,wg,wo}}catch{A=null}return A};
  const tick=f=>{if(!L.snd||!A)return;const t=A.c.currentTime,o=A.c.createOscillator(),g=A.c.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0005,t+.035);o.connect(g);g.connect(A.m);o.start(t);o.stop(t+.04)};
  const hush=()=>{if(!A)return;const t=A.c.currentTime;const on=L.snd&&(R.rpm>60);A.eg.gain.setTargetAtTime(on?.09+.17*R.gas+(R.crank>0?.05:0):0,t,.05);A.lp.frequency.setTargetAtTime(180+R.rpm*.13+R.gas*900,t,.05);const f=Math.max(8,R.rpm/60*(S.eng=='viper'?5:4));for(const q of A.os)q.o.frequency.setTargetAtTime(f*q.k,t,.03);for(const q of A.wo)q.o.frequency.setTargetAtTime(Math.max(60,R.rpm*.24)*q.k,t,.03);A.wg.gain.setTargetAtTime(on&&S.ev=='whip'?.006+.05*R.gas*Math.min(1,R.rpm/4000):0,t,.05);A.hg.gain.setTargetAtTime(L.snd&&L.horn?.16:0,t,.012)};
  addEventListener('visibilitychange',()=>{if(A)document.hidden?A.c.suspend():A.c.resume()});
  /* ---- switches ---- */
  const isOn=k=>k=='brake'?br():k=='rev'?rv():!!L[k];
  const say=()=>{document.querySelectorAll('[data-sw]').forEach(b=>{const k=b.dataset.sw;b.setAttribute('aria-pressed',isOn(k));if(k=='run')b.textContent=L.run?'Stop engine':'Start engine'});document.querySelectorAll('[data-wp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wp==L.wiper));document.querySelectorAll('[data-lg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lg==(S.gear||0)))};
  const night=()=>{stage.classList.toggle('night',!!L.night);LOOK?.night(L.night)};
  function press(k,v){if(k!='snd')au();if(A&&A.c.state=='suspended')A.c.resume();
    if(k=='brake')animate('pb',v??(br()?0:1));
    else if(k=='rev')gear(rv()?0:7);
    else if(k=='run'){if(L.run){L.run=0;R.key=0}else{L.run=1;R.key=1;R.crank=.9;animate('pc',1)}}
    else if(k=='wiper')L.wiper=v??(L.wiper+1)%3;
    else{L[k]=v??(L[k]?0:1);if(k=='left'&&L.left)L.right=0;if(k=='right'&&L.right)L.left=0;if((k=='left'||k=='right'||k=='haz')&&L[k]){R.blink=0;R.on=1;tick(1500)}if(k=='low'&&!L.low)L.high=0;if(k=='high'&&L.high)L.low=1;if(k=='night')night();if(k=='snd'){mem.set('snd',L.snd);if(L.snd)au()}}
    apply();say();hush();draw();if(k!='snd'&&k!='night')setTimeout(changed,k=='brake'?420:0)}
  // which circuits carry current right now
  const HOTS=[[/fuse 1|fuse 3|Main feed|Powercell \d feed|constant feed|power distribution feed|CAN pair/,()=>1],[/Left (front|rear) turn|Left turn switch/,()=>L.left||L.haz||(br()&&'rear')],[/Right (front|rear) turn|Right turn switch/,()=>L.right||L.haz||(br()&&'rear')],[/Hazard switch/,()=>L.haz],[/Low beam/,()=>L.low||L.high],[/High beam/,()=>L.high],[/Parking (lights|switch)|Side marker|Tail \/ parking|License|Gauge illumination/,pk],[/Horn/,()=>L.horn],[/Brake switch|Third brake/,br],[/maintainer|GPS/,()=>1],[/Tire sensor/,()=>R.key],[/Front compartment light/,()=>S.open.lid>.15||S.open.fclam>.15],[/Clamshell lamps/,()=>S.open.rclam>.15],[/Radiator fan \d|Fan 1 bypass|Fan 2,/,()=>fanOn()],[/Revers/,rv],[/Dome/,()=>L.dome||door()],[/Wiper/,()=>L.wiper],[/Start signal|Starter|One-button start|Clutch safety/,()=>R.crank>0],[/Ignition|ignition|Alternator|Coil|Injector|coil|O2|Crank position|Cam position|Throttle|PCM|pump relay|Inertia|sender|Tachometer|Gauge ignition/,()=>L.run]];
  const hot=c=>{for(const[r,f]of HOTS)if(r.test(c.name)){const v=f();if(v==='rear')return /rear/.test(c.name);return !!v}return false};
  const fanOn=()=>L.fans||R.fanA;
  function apply(){const see=id=>BY[id].obj?.visible&&!S.cmp&&S.tab!='engine'&&S.explode<.02,f=see('b_headL')||see('b_fclam'),r=see('b_tailL'),b=S.body=='off';front.visible=f&&!S.shot;rear.visible=r&&!S.shot;rcl.visible=!S.shot&&!!BY.chmsl.obj?.visible&&S.explode<.02&&S.tab!='engine';ldl.visible=!S.shot&&!!BY.slampF.obj?.visible&&S.explode<.02&&S.tab!='engine';cab.visible=!!BY.overhead.obj?.visible&&S.explode<.02;cl.visible=!!BY.gauges.obj?.visible&&S.tab!='engine'&&S.explode<.02&&(!S.iso||S.iso.has('gauges'));
    for(const i of items){const v=+i.lv()||0;i.o.visible=v>0&&(i.o.parent!=root||f&&!S.shot);if(v>0)i.o.material.opacity=i.op*(v>1?1:v)}
    dome.intensity=(L.dome||door())&&cab.visible?(L.night?260:60):0;LOOK?.lamps(front.visible?(L.high?1.7:L.low?1:0)*(L.night||S.scn=='night'?1:.12):0);for(const q of ndl)q.b.visible=!!pk();bats.forEach((q,i)=>q.rotation.x=Math.PI/2+(batOn[i]()?-.42:.42));for(const m of ndl.dials)m.material.emissiveIntensity=pk()?.75:L.night?.05:.18;for(const q of WL)q.m.visible=!!q.f();
    const g={tach:R.rpm/8000,mph:R.mph/200,volt:R.key?(R.rpm>400?.72:.55):.02,oil:R.oil/100,temp:(R.temp-100)/160,fuel:R.key?.68:.02,gear:(R.temp*.9-80)/220};GA.forEach((q,i)=>{ndl[i].g.rotation.z=3.74-4.34*Math.max(0,Math.min(1.02,g[q[3]]))})}
  /* ---- time ---- */
  const wipMin=0,PARK=0;
  function step(dt){let busy=false,geo=false;const bl=L.left||L.right||L.haz;
    if(bl){busy=true;R.blink+=dt;const on=R.blink%.7<.36?1:0;if(on!=R.on){R.on=on;tick(on?1500:1100)}}else R.on=0;
    if(L.wiper||R.wip>0){busy=geo=true;const sp=L.wiper==2?1.9:1.05;R.wt=(R.wt||0)+dt*sp;const u=(1-Math.cos(R.wt*Math.PI))/2;R.wip=u;if(!L.wiper&&u<.02){R.wip=0;R.wt=0}if(L.wiper==0&&R.wt%2<.03){R.wip=0;R.wt=0}}
    R.gas=S.open.pt||0;const red=S.eng=='viper'?6000:7000,idle=S.eng=='viper'?750:820,G=S.gear||0;
    if(R.crank>0){R.crank-=dt;R.rpm=210+40*Math.sin(R.crank*40);busy=true;if(R.crank<=0){R.rpm=1350;animate('pc',0)}}
    else if(L.run){let to;const cl_=S.open.pc>.4;if(G&&!cl_){const top=red*MPH/(G==7?RREV:RATIO[G]),lim=red;const force=R.gas*[0,17,12,8.6,6.4,4.8,3.6,14][G],hold=R.rpm<idle+60?2.4:0;if(R.rpm<lim)R.mph+=(force+hold)*dt;R.mph-=(.35+R.mph*R.mph*.00009+(R.gas<.03?R.mph/top*3.2:0))*dt;to=Math.max(idle,Math.min(red+150,Math.abs(R.mph)/top*red+(R.mph<14?R.gas*1500:0)))}else to=idle+R.gas*(red-idle);R.rpm+=(to-R.rpm)*Math.min(1,dt*(to>R.rpm?5:3.2));busy=true}
    else if(R.rpm>1){R.rpm*=Math.exp(-dt*2.6);if(R.rpm<20)R.rpm=0;busy=true}
    if(!L.run||!G||S.open.pc>.4)R.mph-=(.5+R.mph*.02)*dt;R.mph-=(S.open.pb||0)*22*dt;R.mph-=(S.open.hb||0)*12*dt;R.mph=Math.max(0,R.mph);
    if(R.mph>.2){busy=geo=true;S.open.roll=((S.open.roll+(G==7?-1:1)*Math.min(R.mph*.22,2.6)*dt)%1+1)%1}
    if(R.rpm>30){geo=true;S.th=(S.th+dt*Math.min(R.rpm/60*.32,3.2)*2*Math.PI)%(4*Math.PI)}
    R.oil+=((R.rpm>300?28+R.rpm*.007:0)-R.oil)*Math.min(1,dt*3);R.temp+=L.run?((R.fanA?186:206)-R.temp)*dt*.035:(70-R.temp)*dt*.01;if(L.run&&R.temp>198)R.fanA=1;if(!L.run||R.temp<190)R.fanA=0;
    if(R.oil>1||R.temp>75)busy=busy||L.run||R.oil>1;
    const fw=fanOn()?1:0;R.fs=(R.fs||0)+(fw-(R.fs||0))*Math.min(1,dt*2);if(R.fs>.01){R.fan+=dt*R.fs*17;busy=geo=true}
    if(L.horn)busy=true;hush();if(busy)apply();return{busy,geo}}
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-sw]');if(b&&b.dataset.sw!='horn')press(b.dataset.sw);const w=e.target.closest?.('[data-wp]');if(w)press('wiper',+w.dataset.wp);const g=e.target.closest?.('[data-lg]');if(g){gear(+g.dataset.lg);setTimeout(say)}});
  document.addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-sw=horn]')){press('horn',1);const up=()=>{press('horn',0);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)}});
  document.addEventListener('keydown',e=>{if(e.target.closest?.('[data-sw=horn]')&&(e.key==' '||e.key=='Enter')&&!e.repeat){press('horn',1);setTimeout(()=>press('horn',0),450)}});
  const off=()=>{for(const k in L)if(k!='snd')L[k]=0;R.key=R.crank=R.rpm=R.mph=R.wip=R.wt=R.on=0;night();apply();say();hush()};
  const quiet=()=>{if(A)A.eg.gain.setTargetAtTime(0,A.c.currentTime,.05)};
  const btn=(k,t)=>`<button data-sw="${k}" aria-pressed="${isOn(k)}">${k=='run'?(L.run?'Stop engine':'Start engine'):t||SW[k]}</button>`;
  const html=()=>`<div class="row"><button data-sw="run" class="go" aria-pressed="${!!L.run}">${L.run?'Stop engine':'Start engine'}</button>${btn('night')}${btn('snd')}</div>
  <p class="m" id="rdt" role="status">${read()}</p>
  <label class="lab" for="gas" style="margin-top:4px">Throttle</label><input type="range" id="gas" min="0" max="100" value="${(S.open.pt||0)*100}">
  <span class="lab">Gear</span><div class="seg">${['N',1,2,3,4,5,6,'R'].map((t,i)=>`<button data-lg="${i}" aria-pressed="${(S.gear||0)==i}">${t}</button>`).join('')}</div>
  <div class="sw3">${btn('brake','Brake')}${btn('horn','Horn')}${btn('fans','Fans')}</div>
  <span class="lab">Lights</span><div class="sw3">${btn('park','Parking')}${btn('low','Low beam')}${btn('high','High beam')}${btn('left','Left')}${btn('haz','Hazard')}${btn('right','Right')}${btn('dome','Dome')}</div>
  <span class="lab">Wipers</span><div class="seg">${['Off','Slow','Fast'].map((t,i)=>`<button data-wp="${i}" aria-pressed="${L.wiper==i}">${t}</button>`).join('')}</div>
  <button id="cHot" style="width:100%;margin-top:4px">See which wires are live</button>
  <p class="m" style="margin-top:8px">The wheels turn in place, as if the car were on a lift. Speeds use the maker’s ratios for the Graziano with the V10 gear set: about 149 mph in sixth at 6,000 rpm for the Viper engine and 174 at 7,000 for the Coyote. That is gearing, not proof the car can reach it. The V8 gear set differs. You can also tap a lamp, the stalks, the wiper, the dash toggles or the start button.</p>`;
  const read=()=>L.run||R.rpm>50?`${R.crank>0?'Starting':Math.round(R.rpm/10)*10+' rpm'}, ${Math.round(R.mph)} mph, coolant ${Math.round(R.temp)}°F${fanOn()?', fans on':''}`:'Engine off';
  const PM={chmsl:['brake'],b_headL:['low','high','park','left'],b_headR:['low','high','park','right'],b_tailL:['park','brake','left','rev'],b_tailR:['park','brake','right','rev'],markF:['park'],markR:['park'],lplate:['park'],column:['left','right','low','high','horn'],colshroud:['left','right'],b_swheel:['horn'],hubqr:['horn'],overhead:['dome'],startbtn:['run'],dashtog:['low','wiper','haz','fans'],b_wiper:['wiper'],fans:['fans'],fanL:['fans'],fanR:['fans'],mc:['haz','low'],shlever:['rev'],scrL:['run'],senders:['horn']};
  return{off,quiet,step,press,apply,say,html,read,hot,isOn,btn,L,R,for:id=>PM[id]||(/^[cv](Block|Intake|Acc|Heads|Plenum)$/.test(id)?['run']:null),night}}
