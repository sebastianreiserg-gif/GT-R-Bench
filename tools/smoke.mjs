// Opens the built page in a real browser and stops the release if it does not start.
import {chromium} from 'playwright-core';import {fileURLToPath} from 'url';
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:412,height:870},hasTouch:true,isMobile:true,offline:true})).newPage(),bad=[];p.on('pageerror',e=>bad.push(e.message));
await p.addInitScript(()=>{window.NATIVE={ready(){window.OK=1}}});
await p.goto(new URL('../dist/index.html',import.meta.url).href);await p.waitForFunction('window.OK',null,{timeout:240000});
for(const t of['engine','build','wiring','custom','parts','car']){await p.evaluate(t=>document.querySelector(`#tabs [data-t=${t}]`).click(),t);await p.waitForTimeout(1500)}
await p.screenshot({path:fileURLToPath(new URL('../dist-check.png',import.meta.url))}).catch(()=>{});await b.close();if(bad.length){console.error(bad);process.exit(1)}console.log('page starts, all tabs open');
