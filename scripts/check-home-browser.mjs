import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp, readFile, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const origin='http://127.0.0.1:4173';
const profile=await mkdtemp(join(tmpdir(),'night-home-chrome-'));
const chrome=spawn('google-chrome',['--headless','--no-sandbox','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;
async function until(probe, label, ms=12000) {
  const end=Date.now()+ms;
  while(Date.now()<end){try{const result=await probe();if(result)return result}catch{} await delay(150)}
  throw Error('Timed out: '+label);
}
try {
  const port=await until(async()=> (await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0], 'Chrome startup');
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})});
  let sequence=0;
  const pending=new Map();
  ws.addEventListener('message',event=>{const message=JSON.parse(event.data),reply=pending.get(message.id);if(!reply)return;pending.delete(message.id);message.error?reply.reject(Error(message.error.message)):reply.resolve(message.result)});
  const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))});
  const evalPage=async expression=>{const e=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(e.exceptionDetails)throw Error(e.exceptionDetails.text);return e.result.value};
  const navigate=async path=>{await cdp('Page.navigate',{url:origin+path});await until(()=>evalPage('document.readyState==="complete" && location.pathname+location.hash==='+JSON.stringify(path)),'navigation to '+path);await delay(1000)};
  const screenshot=async name=>{const {data}=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile('/tmp/'+name+'.png',Buffer.from(data,'base64'))};
  const click=selector=>evalPage('document.querySelector('+JSON.stringify(selector)+').click()');
  await cdp('Page.enable');await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
  await navigate('/index.html');
  assert.equal(await evalPage('document.querySelector("h1").textContent.trim()'),'NIGHT');
  await until(()=>evalPage('document.querySelector(".hero-official-logo").naturalWidth===2048 && document.querySelector(".night-brand-logo img").naturalWidth===2048'),'original logo loaded on home and header');
  assert.equal(await evalPage('document.querySelectorAll("#night-navigation a").length'),11);
  assert.equal(await evalPage('document.documentElement.scrollWidth <= innerWidth'),true);
  await screenshot('night-home-desktop');
  await click('#night-navigation details:nth-child(3) summary');
  await until(()=>evalPage('document.querySelector("#night-navigation details:nth-child(3)").open && document.querySelector("#night-navigation a[href=\\\"discography.html\\\"]").getBoundingClientRect().height>0'),'desktop music menu');
  assert.equal(await evalPage('getComputedStyle(document.querySelector("#night-navigation details:nth-child(3) .night-nav-dropdown")).backgroundColor'),'rgb(13, 13, 18)');
  assert.equal(await evalPage('getComputedStyle(document.querySelector("#night-navigation details:nth-child(3) .night-nav-dropdown a")).color'),'rgb(215, 212, 224)');
  const menuItem=await evalPage('(()=>{const r=document.querySelector("#night-navigation details:nth-child(3) .night-nav-dropdown a").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',...menuItem});
  await until(()=>evalPage('getComputedStyle(document.querySelector("#night-navigation details:nth-child(3) .night-nav-dropdown a")).backgroundColor==="rgb(36, 35, 44)"'),'desktop dark hover');
  await delay(250);
  await screenshot('night-home-menu-desktop');
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:10,y:10});
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await until(()=>evalPage('!document.querySelector("#night-navigation details:nth-child(3)").open'),'Escape closes desktop menu');
  await click('.home-release-feature a[href="fever-2031.html#music-video"]');
  await until(()=>evalPage('document.readyState==="complete" && location.pathname==="/fever-2031.html" && location.hash==="#music-video" && !!document.getElementById("music-video")'),'Home to FEVER MV');
  await evalPage('history.back(); true');
  await until(()=>evalPage('document.readyState==="complete" && location.pathname==="/index.html" && !!document.querySelector(".home-release-feature")'),'FEVER back to Home');
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true,screenWidth:390,screenHeight:844});
  await navigate('/index.html');
  assert.equal(await evalPage('document.documentElement.scrollWidth <= innerWidth'),true);
  await until(()=>evalPage('document.querySelector(".hero-official-logo").naturalWidth===2048 && document.querySelector(".night-brand-logo img").naturalWidth===2048'),'original logo loaded on mobile');
  await screenshot('night-home-mobile');
  await click('.menu-toggle');
  await until(()=>evalPage('document.querySelector(".menu-toggle").getAttribute("aria-expanded")==="true" && document.querySelector("#night-main-content").inert'),'mobile menu opening');
  await click('#night-navigation details:nth-child(4) summary');
  await until(()=>evalPage('document.querySelector("#night-navigation details:nth-child(4)").open && document.querySelector("#night-navigation a[href=\\\"archive.html\\\"]").getBoundingClientRect().height>0'),'mobile archive menu');
  await screenshot('night-home-menu-mobile');
  await click('.menu-toggle');
  await until(()=>evalPage('document.querySelector(".menu-toggle").getAttribute("aria-expanded")==="false" && !document.querySelector("#night-main-content").inert'),'mobile menu closing');
  console.log('NIGHT Home: desktop/mobile layout, all 11 routes, disclosure controls, FEVER MV and back verified.');
}finally{
  ws?.close();
  chrome.kill();
  await delay(350);
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
