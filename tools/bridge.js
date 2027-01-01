(()=>{const N=window.NATIVE;if(!N)return;
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]||'');f.onerror=()=>j(f.error);f.readAsDataURL(b)});
const put=async(name,data,share,text)=>{const b=data instanceof Blob?data:new Blob([data]),id=N.begin(name),s=await b64(b),n=262144;for(let i=0;i<s.length;i+=n)N.chunk(id,s.slice(i,i+n));const e=N.finish(id,!!share,text||'');if(e)throw Object.assign(Error(e),{code:'save'})};
window.SAVE={save:({filename,data})=>put(filename,data)};
const def=(k,v)=>{try{Object.defineProperty(navigator,k,{value:v,configurable:true})}catch{}};
def('canShare',d=>!!d?.files?.length);def('share',async d=>{await put(d.files[0].name,d.files[0],true,d.text)});
def('clipboard',{writeText:async t=>{N.copy(String(t))}});
// tell the app this version started properly, so it keeps it
const ok=setInterval(()=>{if(window.APP?.BY&&window.APP.S&&document.querySelector('#body')?.childElementCount){clearInterval(ok);try{N.ready()}catch{}}},500);
// phone back button: close whatever is on top, one layer at a time; false means leave the app
window.APPBACK=()=>{try{const $=q=>document.querySelector(q),up=e=>e&&!e.hidden&&e.offsetParent!==null,S=window.APP?.S;if(!S)return false;
 if(up($('#demo'))){$('#demo [data-d=x]').click();return true}
 if(S.seat){$('[data-out]').click();return true}
 if(up($('#spin'))){$('#spin [data-ox]').click();return true}
 if(S.cmp||S.sel){$('#tHome').click();return true}
 if(S.measure){$('#tMeasure').click();return true}if(S.slice){$('#tSlice').click();return true}
 const p=$('#panel');if(p.classList.contains('max')){p.classList.remove('max');return true}
 if(S.tab!='car'){$('#tabs [data-t=car]').click();return true}}catch(e){console.error(e)}return false};
})();
