
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {reactRoutes} from '../src/react/routes.mjs';
const origin='http://127.0.0.1:4173';
const profile=await mkdtemp(join(tmpdir(),'night-full-audit-'));
const chrome=spawn('google-chrome',['--headless','--no-sandbox','--disable-gpu','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
const all=[];
const viewportProfiles=[{name:'desktop',width:1440,height:1050,mobile:false},{name:'mobile',width:390,height:844,mobile:true}];
const jobs=viewportProfiles.flatMap(v=>reactRoutes.map(route=>({route,v})));
async function until(fn,description,ms=20000){let end=Date.now()+ms;while(Date.now()<end){try{const result=await fn();if(result)return result;}catch{}await delay(100);}throw Error('Timeout: '+description);}
function inspect(){
  const root=document.documentElement, width=root.clientWidth, rendered=(x)=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(x).visibility!=='hidden'};
  const overflow=root.scrollWidth-width;
  const selector=(x)=>x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+(typeof x.className==='string'&&x.className.trim()?'.'+x.className.trim().split(/\s+/).slice(0,3).join('.'):'');
  const offenders=overflow>2?[...document.querySelectorAll('main *')].filter(rendered).map(x=>({el:selector(x),right:Math.round(x.getBoundingClientRect().right),left:Math.round(x.getBoundingClientRect().left)})).filter(x=>x.right>width+2||x.left<-2).sort((a,b)=>b.right-a.right).slice(0,8):[];
  const brokenImages=[...document.images].filter(x=>rendered(x)&&x.complete&&x.naturalWidth===0&&x.getAttribute('src')).map(x=>x.getAttribute('src'));
  const current=document.querySelectorAll('#night-navigation a[aria-current=page]').length;
  return {width,scrollWidth:root.scrollWidth,overflow,offenders,brokenImages,bodyBg:getComputedStyle(document.body).backgroundColor,h1:document.querySelectorAll('h1').length,heading:document.querySelector('h1')?.textContent.trim()||document.querySelector('h1 img')?.alt||'',main:document.querySelectorAll('main').length,header:!!document.querySelector('.site-header'),footer:!!document.querySelector('.site-footer'),menuCurrent:current,visibleImages:[...document.images].filter(rendered).length,links:document.querySelectorAll('a[href]').length,errorText:document.body.innerText.includes('페이지를 표시하는 중 오류')};
}
const measuring='('+inspect.toString()+')()';
let port;
try{
 port=await until(async()=>(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0],'Chrome startup');
 async function worker(id){
  const target=await (await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})});
  let seq=0, pending=new Map(), exceptions=[], failed=[];
  ws.addEventListener('message',event=>{const p=JSON.parse(event.data);if(p.id){const r=pending.get(p.id);if(r){pending.delete(p.id);p.error?r.reject(Error(p.error.message)):r.resolve(p.result);}return;}
    if(p.method==='Runtime.exceptionThrown'){let e=p.params.exceptionDetails;exceptions.push({text:e.exception?.description?.slice(0,500)||e.text,url:e.url||''});}
    if(p.method==='Network.responseReceived'&&p.params.response.url.startsWith(origin)&&p.params.response.status>=400)failed.push({url:p.params.response.url,status:p.params.response.status});
  });
  const cdp=(method,params={})=>new Promise((resolve,reject)=>{const n=++seq;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}))});
  const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
  await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Network.setBlockedURLs',{urls:['https://*']});await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  while(jobs.length){
    const {route,v}=jobs.shift();exceptions=[];failed=[];
    let result={route,viewport:v.name};
    try{
      await cdp('Emulation.setDeviceMetricsOverride',{width:v.width,height:v.height,deviceScaleFactor:1,mobile:v.mobile,screenWidth:v.width,screenHeight:v.height});
      await cdp('Page.navigate',{url:origin+'/'+route});
      await until(()=>evaluate('location.pathname==='+JSON.stringify('/'+route)+' && document.readyState==="complete" && !!document.querySelector("main")'),'load '+route);
      await delay(650);
      Object.assign(result,await evaluate(measuring));
      result.exceptions=exceptions.slice();result.failed=failed.slice();
      const issues=result.overflow>2||result.brokenImages.length||result.exceptions.length||result.failed.length||result.h1!==1||result.main!==1||result.menuCurrent!==1||!result.header||!result.footer||result.errorText;
      if(issues){const {data}=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false}); await writeFile('/tmp/night-audit-'+v.name+'-'+route.replace('.html','')+'.png',Buffer.from(data,'base64'));}
    }catch(e){result.fatal=e.message;}
    all.push(result);
    console.log('NIGHT_ROUTE '+JSON.stringify(result));
  }
  ws.close();await fetch('http://127.0.0.1:'+port+'/json/close/'+target.id).catch(()=>{});
 }
 await Promise.all(Array.from({length:4},(_,i)=>worker(i)));
 const issues=all.filter(r=>r.fatal||r.overflow>2||r.brokenImages?.length||r.exceptions?.length||r.failed?.length||r.h1!==1||r.main!==1||r.menuCurrent!==1||!r.header||!r.footer||r.errorText);
 const summary={routes:reactRoutes.length,checks:all.length,passed:all.length-issues.length,flagged:issues.length,issues};
 await writeFile('/tmp/night-full-audit.json',JSON.stringify({summary,all},null,2));
 console.log('NIGHT_FULL_AUDIT_SUMMARY '+JSON.stringify(summary));
 if(issues.length)process.exitCode=1;
}finally{chrome.kill();await delay(350);await rm(profile,{recursive:true,force:true}).catch(()=>{});}
