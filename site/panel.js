// Gives the scanned body panels a real thickness. The scan is the painted outside face only, so this adds
// an inside face TH behind it and closes every open edge. It also works out smoother surface directions than the scan stored.
export const TH=.125;
// soft(x,y,z): places where the scan left dents that should shade smooth
export function thicken(d,th=()=>TH,soft){
  const {pos,nor,idx}=d,n=pos.length/3,g=.004,H=new Map(),W=new Int32Array(n),wp=[];
  // join points that sit in the same place
  for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],a=Math.floor(x/g),b=Math.floor(y/g),c=Math.floor(z/g);let w=-1;
    for(let u=-1;u<2&&w<0;u++)for(let v=-1;v<2&&w<0;v++)for(let q=-1;q<2&&w<0;q++){const l=H.get((a+u)*7.3e9+(b+v)*9.1e4+(c+q));if(l)for(const k of l)if(Math.abs(wp[k*3]-x)<g&&Math.abs(wp[k*3+1]-y)<g&&Math.abs(wp[k*3+2]-z)<g){w=k;break}}
    if(w<0){w=wp.length/3;wp.push(x,y,z);const k=a*7.3e9+b*9.1e4+c,l=H.get(k);l?l.push(w):H.set(k,[w])}W[i]=w}
  const m=wp.length/3,T=[];for(let t=0;t<idx.length;t+=3){const a=W[idx[t]],b=W[idx[t+1]],c=W[idx[t+2]];if(a!=b&&b!=c&&c!=a)T.push(t)}
  const fn=new Float32Array(T.length*3),inc=Array.from({length:m},()=>[]);
  T.forEach((t,f)=>{const A=W[idx[t]]*3,B=W[idx[t+1]]*3,C=W[idx[t+2]]*3,ux=wp[B]-wp[A],uy=wp[B+1]-wp[A+1],uz=wp[B+2]-wp[A+2],vx=wp[C]-wp[A],vy=wp[C+1]-wp[A+1],vz=wp[C+2]-wp[A+2];fn[f*3]=uy*vz-uz*vy;fn[f*3+1]=uz*vx-ux*vz;fn[f*3+2]=ux*vy-uy*vx;for(const q of[A,B,C])inc[q/3].push(f)});
  const unit=(a,i)=>{const l=Math.hypot(a[i],a[i+1],a[i+2])||1;a[i]/=l;a[i+1]/=l;a[i+2]/=l;return l};
  // smooth directions: each corner blends with its neighbors on the same side of any crease
  let N=Float32Array.from(nor);for(let i=0;i<n;i++)unit(N,i*3);
  const on=Array.from({length:m},()=>[]);for(let i=0;i<n;i++)on[W[i]].push(i);
  const nb=Array.from({length:m},()=>new Set);for(const t of T){const a=W[idx[t]],b=W[idx[t+1]],c=W[idx[t+2]];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
  const sf=Uint8Array.from({length:n},(_,i)=>soft&&soft(pos[i*3],pos[i*3+1],pos[i*3+2])?1:0);
  for(let it=0;it<(soft?50:12);it++){const M=new Float32Array(n*3);for(let i=0;i<n;i++){const o=i*3;if((it>11||d.fine)&&!sf[i]){M[o]=N[o];M[o+1]=N[o+1];M[o+2]=N[o+2];continue}let x=N[o]*2,y=N[o+1]*2,z=N[o+2]*2;
      const add=(j,w)=>{const k=j*3,c=N[k]*N[o]+N[k+1]*N[o+1]+N[k+2]*N[o+2];if(sf[i]||c>.94){if(!sf[i])w*=(c-.94)/.06;x+=N[k]*w;y+=N[k+1]*w;z+=N[k+2]*w}};
      for(const j of on[W[i]])if(j!=i)add(j,2);const w=i=>{let s=0,b=-1,q=-2;for(const j of on[i]){const k=j*3,c=N[k]*N[o]+N[k+1]*N[o+1]+N[k+2]*N[o+2];if(c>q){q=c;b=j}}return b};for(const v of nb[W[i]])add(w(v),1);
      M[o]=x;M[o+1]=y;M[o+2]=z;unit(M,o)}N=M}
  // inside face
  const wn=new Float32Array(m*3),ip=new Float32Array(m*3);for(let w=0;w<m;w++){for(const f of inc[w]){const k=f*3,l=Math.hypot(fn[k],fn[k+1],fn[k+2])||1;wn[w*3]+=fn[k]/l;wn[w*3+1]+=fn[k+1]/l;wn[w*3+2]+=fn[k+2]/l}const l=unit(wn,w*3),e=Math.min(1.5,Math.max(1,inc[w].length/Math.max(l,1e-3)));for(let a=0;a<3;a++)ip[w*3+a]=wp[w*3+a]-wn[w*3+a]*th(wp[w*3],wp[w*3+1],wp[w*3+2])*e}
  const ii=[],ed=new Map();for(const t of T){const v=[W[idx[t]],W[idx[t+1]],W[idx[t+2]]];ii.push(v[0],v[2],v[1]);for(let j=0;j<3;j++){const a=v[j],b=v[(j+1)%3],k=Math.min(a,b)*1e6+Math.max(a,b);const q=ed.get(k);q?q.n++:ed.set(k,{a,b,n:1})}}
  // finished edge, softened at both corners
  const tg=new Float32Array(m*3),B=[];for(const e of ed.values())if(e.n==1){B.push(e);const A=e.a*3,C=e.b*3,x=wp[C]-wp[A],y=wp[C+1]-wp[A+1],z=wp[C+2]-wp[A+2];for(const q of[A,C]){tg[q]+=y*wn[q+2]-z*wn[q+1];tg[q+1]+=z*wn[q]-x*wn[q+2];tg[q+2]+=x*wn[q+1]-y*wn[q]}}
  const rp=[],rn=[],ri=[],at=new Map,put=w=>{if(at.has(w))return at.get(w);const k=rp.length/3,o=w*3;unit(tg,o);for(const[s,f]of[[.55,0],[0,.5],[-.55,1]]){const v=[0,1,2].map(a=>tg[o+a]+wn[o+a]*s),l=Math.hypot(...v)||1;for(let a=0;a<3;a++){rp.push(wp[o+a]+(ip[o+a]-wp[o+a])*f);rn.push(v[a]/l)}}at.set(w,k);return k};
  for(const e of B){const a=put(e.a),b=put(e.b);for(let k=0;k<2;k++)ri.push(a+k,a+k+1,b+k,b+k,a+k+1,b+k+1)}
  const inn=new Float32Array(m*3);for(let i=0;i<m*3;i++)inn[i]=-wn[i];
  return{face:{pos,nor:N,idx},back:{pos:ip,nor:inn,idx:Uint32Array.from(ii)},edge:{pos:Float32Array.from(rp),nor:Float32Array.from(rn),idx:Uint32Array.from(ri)}}}
