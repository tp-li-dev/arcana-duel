'use strict';
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
// Optional real-transport smoke test; needs Chrome and a network that allows ICE/UDP.
// Run at repository root after python3 build.py. Do not treat a timeout as a passing test.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'arcana-pvp-chrome-'));
const chrome=spawn(process.env.CHROME_BIN||'/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--no-first-run','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1'],{cwd:process.cwd(),stdio:'ignore'});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,timeout=20000){let error;for(const end=Date.now()+timeout;Date.now()<end;){try{const v=await fn();if(v)return v;}catch(e){error=e;}await delay(150);}throw Error('timeout '+(error?.message||''));}
async function connect(url){const ws=new WebSocket(url);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let id=0;const pending=new Map();ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){const [resolve,reject]=pending.get(m.id);pending.delete(m.id);if(m.error)reject(Error(m.error.message));else resolve(m.result);}};return {send(method,params={},sessionId){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,[resolve,reject]);ws.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));});},close:()=>ws.close()};}
(async()=>{
 const port=await until(()=>fs.existsSync(path.join(dir,'DevToolsActivePort'))&&fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]);
 const info=await (await fetch('http://127.0.0.1:'+port+'/json/version')).json(),cdp=await connect(info.webSocketDebuggerUrl);
 async function page(){const {browserContextId}=await cdp.send('Target.createBrowserContext');const {targetId}=await cdp.send('Target.createTarget',{url:'about:blank',browserContextId});const {sessionId}=await cdp.send('Target.attachToTarget',{targetId,flatten:true});const send=(m,p)=>cdp.send(m,p,sessionId);const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};await send('Page.navigate',{url:'http://127.0.0.1:8766/'});await until(()=>evaluate('typeof friendSession!=="undefined" && !!document.getElementById("friend-create") && !!profile'));await evaluate('showView("friend");');return {evaluate};}
 const a=await page(),b=await page();
 const aSolo=await a.evaluate('JSON.stringify(profile)'),bSolo=await b.evaluate('JSON.stringify(profile)');
 await a.evaluate('document.getElementById("friend-create").click()');
 const offer=await until(()=>a.evaluate('document.getElementById("friend-outgoing").value'),25000).catch(async e=>{console.log(await a.evaluate('({status:document.getElementById("friend-status").textContent,session:friendSession?.status,ice:friendSession?.pc.iceGatheringState,busy:friendBusy,deck:activeDeck().cards.length})'));throw e});
 console.log('offer length',offer.length);
 await b.evaluate('document.getElementById("friend-incoming").value='+JSON.stringify(offer)+';document.getElementById("friend-join").click()');
 const answer=await until(()=>b.evaluate('document.getElementById("friend-outgoing").value'),30000);
 console.log('answer length',answer.length);
 await a.evaluate('document.getElementById("friend-incoming").value='+JSON.stringify(answer)+';document.getElementById("friend-accept").click()');
 await until(async()=>await a.evaluate('friendSession?.active&&friendSession.pc.connectionState==="connected"')&&await b.evaluate('friendSession?.active&&friendSession.pc.connectionState==="connected"'),30000);
 const state=()=>a.evaluate('({seq:friendSession.state.seq,turn:friendTurn(friendSession.state),phase:friendSession.state.phase,hash:friendHash(friendSession.state)})');
 let prev=await state();console.log('connected',prev);
 for(let i=0;i<12;i++){
  const turn=prev.turn,who=turn===0?a:b;
  const action=await who.evaluate('(()=>{const s=friendSession.state,f=friendSession.seat?s.e:s.p;const index=f.hand.findIndex(id=>canUse(f,id));return index>=0?{kind:"play",index}:{kind:"end"}})()');
  if(action.kind==='play')await who.evaluate('document.querySelector("[data-friend-hand=\\"'+action.index+'\\"]").click();document.getElementById("friend-play").click()');
  else await who.evaluate('document.getElementById("friend-end").click()');
  await until(async()=>await a.evaluate('friendSession.state.seq')===prev.seq+1&&await b.evaluate('friendSession.state.seq')===prev.seq+1);
  prev=await state();assert.equal(prev.hash,await b.evaluate('friendHash(friendSession.state)'));if(prev.phase==='done')break;
 }
 assert.equal(await a.evaluate('JSON.stringify(profile)'),aSolo);assert.equal(await b.evaluate('JSON.stringify(profile)'),bSolo);
 assert.equal(await a.evaluate('document.getElementById("friend-board").hidden'),false);
 console.log('synchronized',prev,'profile untouched on both peers');
 await a.evaluate('friendSession.close()');await until(()=>b.evaluate('friendSession.closed'));
 console.log('disconnect propagated');
 cdp.close();
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{chrome.kill();server.kill();setTimeout(()=>process.exit(process.exitCode||0),300);});
