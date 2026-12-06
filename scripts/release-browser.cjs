'use strict';
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
// Real migration regression: run node scripts/release-browser.cjs /path/to/old-checkout
// Run from the new repository root after building both versions. Requires Node 22+ and Chrome.
const oldRoot=process.argv[2]&&path.resolve(process.argv[2]),newRoot=process.cwd();
if(!oldRoot||!fs.existsSync(path.join(oldRoot,'index.html'))||!fs.existsSync(path.join(newRoot,'index.html')))throw Error('Pass the old repository checkout; run from the new checkout.');
const site=fs.mkdtempSync(path.join(os.tmpdir(),'arcana-release-site-'));
fs.symlinkSync(oldRoot,path.join(site,'old'),'dir');fs.symlinkSync(newRoot,path.join(site,'new'),'dir');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'arcana-release-chrome-'));
const chrome=spawn(process.env.CHROME_BIN||'/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--no-first-run','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const server=spawn('python3',['-m','http.server','8768','--bind','127.0.0.1'],{cwd:site,stdio:'ignore'});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,timeout=20000){let error;for(const end=Date.now()+timeout;Date.now()<end;){try{const v=await fn();if(v)return v;}catch(e){error=e;}await delay(150);}throw Error('timeout '+(error?.message||''));}
async function connect(url){const ws=new WebSocket(url);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let id=0;const pending=new Map();ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){const [resolve,reject]=pending.get(m.id);pending.delete(m.id);if(m.error)reject(Error(m.error.message));else resolve(m.result);}};return {send(method,params={},sessionId){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,[resolve,reject]);ws.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));});},close:()=>ws.close()};}
(async()=>{
 const port=await until(()=>fs.existsSync(path.join(dir,'DevToolsActivePort'))&&fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]);
 const info=await (await fetch('http://127.0.0.1:'+port+'/json/version')).json(),cdp=await connect(info.webSocketDebuggerUrl);

 const {browserContextId}=await cdp.send('Target.createBrowserContext');
 const {targetId}=await cdp.send('Target.createTarget',{url:'about:blank',browserContextId});
 const {sessionId}=await cdp.send('Target.attachToTarget',{targetId,flatten:true});
 const send=(m,p)=>cdp.send(m,p,sessionId);
 async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
 await send('Page.navigate',{url:'http://127.0.0.1:8768/old/'});
 await until(()=>evaluate('typeof profile!=="undefined" && !!profile && typeof PVP_BUILD_ID==="undefined"'));
 await until(()=>evaluate('typeof inboxSyncPromise!=="undefined" && !inboxSyncPromise'));
 await evaluate('profile.wins=7;profile.stage=4;profile.gems=731;profile.dust=83;profile.points=12;profile.pity=8;profile.lrPity=22;profile.owned.push(cards.find(c=>c.name==="魔力の終焉").id);profile.decks[0].name="旧版からのデッキ";saveProfile()');
 const before=await evaluate('({gems:profile.gems,dust:profile.dust,points:profile.points,wins:profile.wins,stage:profile.stage,pity:profile.pity,lrPity:profile.lrPity,decks:profile.decks,owned:profile.owned})');
 await send('Page.navigate',{url:'http://127.0.0.1:8768/new/'});
 await until(()=>evaluate('typeof PVP_BUILD_ID==="string" && typeof profile!=="undefined" && !!profile && profile.grandUpdateEligible===true'));
 await until(()=>evaluate('!inboxSyncPromise'));
 assert.deepEqual(await evaluate('({gems:profile.gems,dust:profile.dust,points:profile.points,wins:profile.wins,stage:profile.stage,pity:profile.pity,lrPity:profile.lrPity,decks:profile.decks,owned:profile.owned})'),before);
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
 await evaluate('showInbox();showInboxMessage(INBOX_GRAND_UPDATE_ID)');
 assert.equal(await evaluate('document.getElementById("modal").open'),true);
 const text=await evaluate('document.getElementById("modal-body").innerText');
 assert.ok(text.includes('100,000')&&text.includes('30,000')&&text.includes('LR8'));
 await evaluate('[...document.getElementById("modal-actions").querySelectorAll("button")].find(b=>b.textContent==="プレゼントを受け取る").click()');
 const after=await evaluate('({gems:profile.gems,dust:profile.dust,points:profile.points,allLR:LR_DECK_PRESETS.every(d=>!validateDeck(lrDeckRecipe(d.id),true)),decks:profile.decks,receipt:profile.inbox.receipts[INBOX_GRAND_UPDATE_ID].cards.length})');
 assert.equal(after.gems,before.gems+100000);assert.equal(after.dust,before.dust+30000);assert.equal(after.points,before.points+200);assert.equal(after.allLR,true);assert.deepEqual(after.decks,before.decks);
 await evaluate('globalThis.__releaseBeforeReload=true');
 await send('Page.reload',{ignoreCache:true});
 await until(()=>evaluate('typeof __releaseBeforeReload==="undefined" && document.readyState==="complete" && typeof getInboxView==="function" && typeof PVP_BUILD_ID==="string" && !!profile && !!profile.inbox?.receipts?.[INBOX_GRAND_UPDATE_ID]'));
 assert.equal(await evaluate('getInboxView().items.find(i=>i.id===INBOX_GRAND_UPDATE_ID).claimable'),false);
 assert.equal(await evaluate('profile.gems'),after.gems);
 assert.equal(await evaluate('document.querySelectorAll(".boot-error").length'),0);
 console.log('real old-main to new-build browser migration, mobile inbox claim, reload and LR builds',JSON.stringify(after));
 cdp.close();
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{chrome.kill();server.kill();setTimeout(()=>process.exit(process.exitCode||0),300);});
