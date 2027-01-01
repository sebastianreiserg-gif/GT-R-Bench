import {build} from 'esbuild';import fs from 'fs';
// Bundles site/ into one offline page: dist/index.html, plus dist/version.json that the phone app checks.
import {createHash} from 'crypto';import {execSync} from 'child_process';import {fileURLToPath} from 'url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const S=process.cwd()+'/site/',F='node_modules/@fontsource/',APP=JSON.parse(fs.readFileSync('android/app.json','utf8'));
const r=await build({entryPoints:[S+'app.js'],bundle:true,minify:true,format:'iife',target:'es2022',write:false,supported:{'top-level-await':true},nodePaths:[process.cwd()+'/node_modules'],charset:'utf8',plugins:[{name:'sa',setup(b){b.onLoad({filter:/site\/app\.js$/},()=>{let t=fs.readFileSync(S+'app.js','utf8');const R=(a,c)=>{if(t.split(a).length!=2)throw 'miss '+a.slice(0,40);t=t.replace(a,()=>c)};
 const i=t.indexOf("const r=await fetch('body.json')"),e="BODY=JSON.parse(await new Blob(ch).text());",j=t.indexOf(e);if(i<0||j<0)throw 'fetch';t=t.slice(0,i)+"await new Promise(r=>setTimeout(r,30));bar(.4);BODY=JSON.parse(document.getElementById('bodydata').textContent);"+t.slice(j+e.length);
 R("await window.claude?.use?.('downloads')||null","window.SAVE");R('Check your connection and reload the page.','Close it and open the file again in Chrome.');return{contents:t,loader:'js',resolveDir:S}})}}]});
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--');
const font=(d,f,w)=>`@font-face{font-family:'${d}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+f+'/files/'+f+'-latin-'+w+'-normal.woff2').toString('base64')}) format('woff2')}`;
const css=[400,500,600].map(w=>font('Barlow','barlow',w)).join('')+[600,700].map(w=>font('Barlow Condensed','barlow-condensed',w)).join('')+fs.readFileSync(S+'app.css','utf8');
const save=fs.readFileSync('tools/save.js','utf8');
let h=fs.readFileSync(S+'index.html','utf8').replace(/<link[^>]*>\n?/g,'').replace(/<meta name="claude:search"[^>]*>\n?/,'').replace(/<script type="importmap">[\s\S]*?<\/script>\n?/,'').replace('</head>',()=>`<meta name="theme-color" content="#cfcdc7"><style>${css}</style></head>`).replace('<script type="module" src="app.js"></script>',()=>`<script type="application/json" id="bodydata">${fs.readFileSync(S+'body.json','utf8').replace(/</g,'\\u003c')}</script><script>${save}</script><script>${js}</script>`);
const env={};for(const f of fs.readdirSync(S+'env'))env[f]='data:image/'+f.split('.').pop()+';base64,'+fs.readFileSync(S+'env/'+f).toString('base64');
h=h.replace('<script type="application/json" id="bodydata">',()=>'<script>globalThis.ENVDATA='+JSON.stringify(env)+'</script><script type="application/json" id="bodydata">');
const br=fs.readFileSync('tools/bridge.js','utf8'),a=`<script>${save}</script>`;if(h.split(a).length!=2)throw 'bridge';h=h.replace(a,()=>a+`<script>${br}</script>`);
const git=c=>execSync('git '+c).toString().trim(),num=+git('rev-list --count HEAD')+(git('status --porcelain')?1:0);
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist');fs.writeFileSync('dist/index.html',h);
const buf=Buffer.from(h);let notes='';try{notes=git('log -1 --format=%s')}catch{}
fs.writeFileSync('dist/version.json',JSON.stringify({build:num,size:buf.length,sha256:createHash('sha256').update(buf).digest('hex'),notes,app:APP.versionCode,apk:APP.apk},null,1));
console.log("build",num,(buf.length/1e6).toFixed(2),'MB');
// npm run release: put the built page where GitHub Pages serves it
if(process.argv[2]=='release')for(const f of['index.html','version.json'])fs.copyFileSync('dist/'+f,f);
