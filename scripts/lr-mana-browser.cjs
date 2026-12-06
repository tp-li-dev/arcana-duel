'use strict';
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
// Optional local Chrome UI test, no external network or real PvP connection required.
// Run at repository root after python3 build.py. Requires Node 22+ and Chrome.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'arcana-lr-chrome-'));
const chrome=spawn(process.env.CHROME_BIN||'/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--no-first-run','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const server=spawn('python3',['-m','http.server','8767','--bind','127.0.0.1'],{cwd:process.cwd(),stdio:'ignore'});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,timeout=20000){let error;for(const end=Date.now()+timeout;Date.now()<end;){try{const v=await fn();if(v)return v;}catch(e){error=e;}await delay(150);}throw Error('timeout '+(error?.message||''));}
async function connect(url){const ws=new WebSocket(url);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let id=0;const pending=new Map();ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){const [resolve,reject]=pending.get(m.id);pending.delete(m.id);if(m.error)reject(Error(m.error.message));else resolve(m.result);}};return {send(method,params={},sessionId){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,[resolve,reject]);ws.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));});},close:()=>ws.close()};}
(async()=>{
 const port=await until(()=>fs.existsSync(path.join(dir,'DevToolsActivePort'))&&fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]);
 const info=await (await fetch('http://127.0.0.1:'+port+'/json/version')).json(),cdp=await connect(info.webSocketDebuggerUrl);
 async function page(){const {browserContextId}=await cdp.send('Target.createBrowserContext');const {targetId}=await cdp.send('Target.createTarget',{url:'about:blank',browserContextId});const {sessionId}=await cdp.send('Target.attachToTarget',{targetId,flatten:true});const send=(m,p)=>cdp.send(m,p,sessionId);const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};await send('Page.navigate',{url:'http://127.0.0.1:8767/'});await until(()=>evaluate('typeof friendSession!=="undefined" && !!document.getElementById("friend-create") && !!profile'));await evaluate('showView("friend");');return {evaluate};}

 const a=await page();await a.evaluate('showView("decks");newDeck();document.getElementById("preset-select").value=String(PRESETS.findIndex(d=>d.id==="lr-arcane"));applyPreset();');
 assert.equal(await a.evaluate('draft.length'),24);
 assert.equal(await a.evaluate('draft.filter(id=>cards[id].rarity==="mythic").length'),2);
 await a.evaluate('document.getElementById("deck-owned").value="all";document.getElementById("deck-rarity").value="mythic";renderDecks();');
 assert.equal(await a.evaluate('filteredCatalog("deck").every(c=>c.rarity==="mythic")'),true);
 await a.evaluate('startGame([...draft],true);openManaVault(p);p.energy=40;p.hand=[cards.find(c=>c.name==="魔力の終焉").id];e.hp=e.max=10000;selectedHand=0;renderBattle();document.getElementById("play-card").click();');
 assert.equal(await a.evaluate('document.getElementById("modal").open'),true);
 assert.equal(await a.evaluate('document.getElementById("mana-spend-value").max'),"28");
 await a.evaluate('document.getElementById("mana-spend-value").value="20";document.getElementById("mana-spend-value").dispatchEvent(new Event("input"));');
 const preview=await a.evaluate('document.getElementById("mana-spend-preview").innerText');
 assert.ok(preview.includes('32')&&preview.includes('132'),preview);
 await a.evaluate('[...document.getElementById("modal-actions").querySelectorAll("button")].find(b=>b.textContent==="この量で使用").click()');
 const result=await a.evaluate('({energy:p.energy,damage:e.max-e.hp,shield:p.shield,modal:document.getElementById("modal").open})');
 assert.deepEqual(result,{energy:8,damage:132,shield:60,modal:false});console.log('browser UI: LR recipe, rarity filter, mana amount selection, preview and committed effect',result);
 console.log('browser boot errors',await a.evaluate('document.querySelectorAll(".boot-error").length'));
 cdp.close();
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{chrome.kill();server.kill();setTimeout(()=>process.exit(process.exitCode||0),300);});
