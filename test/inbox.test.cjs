'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const source=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js','inbox.js'].map(name=>fs.readFileSync(path.join(root,'src',name),'utf8')).join('\n');
const NOW=Date.parse('2026-12-04T12:00:00Z');
function runtime({fetch:fetcher,initial={},clock=NOW}={}){
 const data=new Map(Object.entries(initial)),timers=new Map(),requests=[];let timerId=0,time=clock;
 class TestDate extends Date{static now(){return time;}}
 const storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value))};
 const ctx=vm.createContext({console,Date:TestDate,localStorage:storage,TextEncoder,TextDecoder,AbortController,location:{protocol:'https:',href:'https://example.test/arcana-duel/'},setTimeout:(callback,delay)=>{const id=++timerId;timers.set(id,{callback,delay});return id;},clearTimeout:id=>timers.delete(id),fetch:async(url,options)=>{requests.push({url,options});if(!fetcher)throw Error('offline');return fetcher(url,options);}});
 vm.runInContext(source+'\ninitializeCatalog();profile=freshProfile();',ctx);
 return {data,timers,requests,run:code=>vm.runInContext(code,ctx),json:code=>JSON.parse(vm.runInContext('JSON.stringify(('+code+'))',ctx)),advance:ms=>{time+=ms;},expire:()=>{const callbacks=[...timers.values()];timers.clear();for(const timer of callbacks)timer.callback();}};
}
function response(body,{status=200,length=null}={}){return {ok:status>=200&&status<300,status,headers:{get:key=>key==='content-length'?length:null},text:async()=>typeof body==='string'?body:JSON.stringify(body)};}
function campaign(id='gift',rewards={gems:100,dust:20,points:3},extra={}){return {id,title:'配布のお知らせ',body:'プレゼントをどうぞ。',audience:'all',rewards,...extra};}
function feed(revision=1,messages=[campaign()],economy={}){return {version:1,revision,messages,economy};}
function migrate(r,{version=3,kits=[]}={}){r.run('const old={...freshProfile(),version:'+version+',claimedKits:'+JSON.stringify(kits)+'};delete old.originVersion;delete old.inbox;delete old.kitRevisions;for(const id of old.claimedKits){const preset=starterKitPreset(id);old.owned.push(...preset.core.map(name=>cards.find(c=>c.name===name).id));}profile=validateProfile(old);saveProfile();');}
function plain(value){return JSON.parse(JSON.stringify(value));}

test('apology compensation targets pre-v4 players and never auto-awards on viewing',()=>{
 const r=runtime();assert.deepEqual(r.json('getInboxView().items'),[]);assert.equal(r.run('profile.originVersion'),5);
 r.run('profile=validateProfile({...profile,version:4,originVersion:4});');assert.equal(r.run('profile.originVersion'),4);assert.deepEqual(r.json('getInboxView().items'),[]);
 migrate(r);const before=r.json('profile'),item=r.json('getInboxView().items.find(item=>item.id===INBOX_APOLOGY_ID)');
 assert.equal(item.claimable,true);assert.deepEqual(item.rewards,{gems:20000,dust:3000,points:50,cards:[]});assert.match(item.body,/申し訳ありません/);assert.deepEqual(r.json('profile'),before);
 const result=r.json('claimInboxMessage(INBOX_APOLOGY_ID)');assert.deepEqual(result,{gems:20000,dust:3000,points:50,cards:[],claimedCount:1});assert.equal(r.run('profile.gems'),before.gems+20000);assert.equal(r.run('profile.dust'),before.dust+3000);assert.equal(r.run('profile.points'),before.points+50);
 assert.equal(r.run('getInboxView().items[0].claimed'),true);assert.equal(r.run('getInboxView().unreadCount'),0);
 const after=r.json('profile');assert.throws(()=>r.run('claimInboxMessage(INBOX_APOLOGY_ID)'),/受取済み/);assert.deepEqual(r.json('profile'),after);
});

test('compensation eligibility and receipts survive v3/v2/400/Ascension migration plus reload and export-import',()=>{
 for(const kind of ['v3','v2','400','ancient']){
  const r=runtime();
  if(kind==='ancient')r.run('localStorage.setItem(LEGACY_KEY,JSON.stringify({xp:200,stage:3,wins:2,points:1,deck:[...BASE_DECK]}));profile=loadProfile(localStorage);');
  else if(kind==='400')r.run('const old={...freshProfile(),format:"arcana400",version:1};delete old.originVersion;localStorage.setItem(ORIGINAL_SAVE_KEY,JSON.stringify(old));profile=loadProfile(localStorage);');
  else r.run('const old={...freshProfile(),version:'+(kind==='v3'?3:2)+'};delete old.originVersion;localStorage.setItem('+(kind==='v3'?'PREVIOUS_SAVE_KEY':'EARLIER_SAVE_KEY')+',JSON.stringify(old));profile=loadProfile(localStorage);');
  assert.ok(r.run('profile.originVersion<4'),kind);r.run('saveProfile();claimInboxMessage(INBOX_APOLOGY_ID);profile=loadProfile(localStorage);profile=validateProfile(JSON.parse(JSON.stringify(profile)));saveProfile();');
  const before=r.json('profile');assert.throws(()=>r.run('claimInboxMessage(INBOX_APOLOGY_ID)'),/受取済み/);assert.deepEqual(r.json('profile'),before,kind);
 }
 const fresh=runtime();fresh.run('profile=validateProfile(JSON.parse(JSON.stringify(profile)));');assert.equal(fresh.run('getInboxView().claimableCount'),0);
});

test('reading is separate from receiving; failed persistence rolls back both money and unread state',()=>{
 const r=runtime();migrate(r);r.run('markInboxRead(INBOX_APOLOGY_ID);');assert.equal(r.run('getInboxView().unreadCount'),0);assert.equal(r.run('getInboxView().claimableCount'),1);
 r.run('profile.inbox.readIds=[];saveProfile();const realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');const before=r.json('profile');
 assert.throws(()=>r.run('markInboxRead(INBOX_APOLOGY_ID)'),/保存できなかった/);assert.deepEqual(r.json('profile'),before);
 assert.throws(()=>r.run('claimInboxMessage(INBOX_APOLOGY_ID)'),/保存できなかった/);assert.deepEqual(r.json('profile'),before);
 r.run('localStorage.setItem=realSave;claimInboxMessage(INBOX_APOLOGY_ID);');assert.equal(r.run('getInboxView().claimableCount'),0);
});

test('kit replenishment grants exactly missing upgraded-recipe cards, preserves saved decks and consumes no kit entitlement',()=>{
 const r=runtime();migrate(r,{kits:['poison','summon-spirit']});
 const mail=r.json('getInboxView().items.find(item=>item.id===INBOX_KIT_ID)'),before=r.json('profile'),entitlement=r.run('getStarterKitStatus().newAvailable');
 assert.ok(mail.rewards.cards.length>0);assert.equal(new Set(mail.rewards.cards).size,mail.rewards.cards.length);assert.ok(mail.rewards.cards.every(id=>!before.owned.includes(id)));
 const result=r.json('claimInboxMessage(INBOX_KIT_ID)');assert.deepEqual(result.cards,mail.rewards.cards);assert.equal(r.run('profile.owned.length'),before.owned.length+result.cards.length);assert.deepEqual(r.json('profile.decks'),before.decks);assert.equal(r.run('getStarterKitStatus().newAvailable'),entitlement);
 assert.equal(r.run('getStarterKitStatus().upgradeAvailable'),0);assert.equal(r.run('profile.dust'),before.dust);
 r.run('profile=loadProfile(localStorage);');assert.throws(()=>r.run('claimInboxMessage(INBOX_KIT_ID)'),/受取済み/);
});

test('manual kit retrofits and inbox compensation cannot grant the same kit twice',()=>{
 const r=runtime();migrate(r,{kits:['poison','summon-spirit']});r.run('claimStarterKit("poison");');const expected=r.json('getInboxView().items.find(item=>item.id===INBOX_KIT_ID).rewards.cards');
 r.run('claimInboxMessage(INBOX_KIT_ID);');assert.ok(expected.every(id=>r.run('isOwned('+id+')')));assert.throws(()=>r.run('claimStarterKit("summon-spirit")'),/受取済み/);
 const allManual=runtime();migrate(allManual,{kits:['poison']});allManual.run('claimStarterKit("poison");');assert.equal(allManual.run('getInboxView().items.find(item=>item.id===INBOX_KIT_ID).claimed'),true);assert.throws(()=>allManual.run('claimInboxMessage(INBOX_KIT_ID)'),/受取済み/);
});

test('claim-all is atomic across apology, kits and campaign rewards',async()=>{
 const r=runtime({fetch:async()=>response(feed())});migrate(r,{kits:['poison']});await r.run('syncInbox({force:true})');assert.equal(r.run('getInboxView().claimableCount'),3);
 const before=r.json('profile');r.run('const realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');assert.throws(()=>r.run('claimAllInbox()'),/保存できなかった/);assert.deepEqual(r.json('profile'),before);
 r.run('localStorage.setItem=realSave;');const result=r.json('claimAllInbox()');assert.equal(result.claimedCount,3);assert.equal(result.gems,20100);assert.equal(result.dust,3020);assert.equal(result.points,53);assert.ok(result.cards.length>0);assert.equal(r.run('getInboxView().claimableCount'),0);assert.equal(r.run('getInboxView().unreadCount'),0);
});

test('feed is fetched only from the relative same-origin path and cached without auto-claiming',async()=>{
 const r=runtime({fetch:async()=>response(feed())}),before=r.json('[profile.gems,profile.dust,profile.points]');const view=plain(await r.run('syncInbox({force:true})'));
 assert.equal(r.requests.length,1);assert.equal(r.requests[0].url,'./live/updates.json');assert.equal(r.requests[0].options.cache,'no-store');assert.equal(r.requests[0].options.redirect,'error');assert.equal(r.requests[0].options.credentials,'same-origin');assert.ok(r.requests[0].options.signal instanceof AbortSignal);
 assert.equal(view.lastCheckedAt,NOW);assert.equal(view.revision,1);assert.equal(view.claimableCount,1);assert.deepEqual(r.json('[profile.gems,profile.dust,profile.points]'),before);assert.equal(r.json('profile.inbox.feed').messages[0].id,'gift');
 r.run('profile=loadProfile(localStorage);');assert.equal(r.run('getInboxView().claimableCount'),1);
});

test('remote message ids remain claimed across later revisions and receipts retain the actual amount received',async()=>{
 let next=feed(1);const r=runtime({fetch:async()=>response(next)});await r.run('syncInbox({force:true})');r.run('claimInboxMessage("campaign:gift");');
 next=feed(2,[campaign('gift',{gems:9999,dust:999,points:99})]);await r.run('syncInbox({force:true})');const before=r.json('profile'),item=r.json('getInboxView().items[0]');assert.equal(item.claimed,true);assert.equal(item.rewards.gems,100);assert.throws(()=>r.run('claimInboxMessage("campaign:gift")'),/受取済み/);assert.deepEqual(r.json('profile'),before);
 next=feed(3,[]);await r.run('syncInbox({force:true})');next=feed(4,[campaign('gift')]);await r.run('syncInbox({force:true})');assert.equal(r.run('getInboxView().items[0].claimed'),true);
 r.run('profile=validateProfile(JSON.parse(JSON.stringify(profile)));');assert.equal(r.run('getInboxView().items[0].claimable'),false);
});

test('older and equal-revision responses never erase a newer cached feed, read state or claim ledger',async()=>{
 let next=feed(5,[campaign('current')]);const r=runtime({fetch:async()=>response(next)});await r.run('syncInbox({force:true})');r.run('claimInboxMessage("campaign:current");');
 for(const revision of [4,5]){next=feed(revision,[campaign('outdated')],{tenCost:300});await r.run('syncInbox({force:true})');assert.equal(r.run('profile.inbox.feed.revision'),5);assert.equal(r.run('getInboxView().items[0].id'),'campaign:current');assert.equal(r.run('getInboxView().items[0].claimed'),true);assert.equal(r.run('getInboxView().items[0].read'),true);assert.equal(r.run('ECONOMY.tenCost'),400);}
});

test('audience and time windows gate claims while zero-reward announcements remain readable',async()=>{
 const messages=[campaign('old',{gems:5},{audience:'pre-v4'}),campaign('future',{gems:10},{startsAt:'2026-12-05T00:00:00Z'}),campaign('expired',{gems:10},{endsAt:'2026-12-04T00:00:00Z'}),campaign('news',{gems:0,dust:0,points:0}),campaign('open',{gems:20},{startsAt:'2026-12-04T00:00:00Z',endsAt:'2026-12-05T00:00:00Z'})];
 const r=runtime({fetch:async()=>response(feed(1,messages))});await r.run('syncInbox({force:true})');const view=r.json('getInboxView()');assert.equal(view.items.length,4);assert.equal(view.claimableCount,1);assert.equal(view.items[0].id,'campaign:open');
 assert.throws(()=>r.run('claimInboxMessage("campaign:old")'),/見つかりません/);assert.throws(()=>r.run('claimInboxMessage("campaign:future")'),/まだ/);assert.throws(()=>r.run('claimInboxMessage("campaign:expired")'),/終了/);assert.throws(()=>r.run('claimInboxMessage("campaign:news")'),/報酬はありません/);
 r.run('markInboxRead("campaign:news");');assert.equal(r.run('getInboxView().items.find(item=>item.id==="campaign:news").read'),true);
 const old=runtime({fetch:async()=>response(feed(1,messages))});migrate(old);await old.run('syncInbox({force:true})');assert.equal(old.run('getInboxView().items.some(item=>item.id==="campaign:old")'),true);
});

test('strict feed validation rejects executable fields, invalid amounts, ids, dates, unsupported settings and excess campaigns',async()=>{
 const invalid=[{...feed(),script:'alert(1)'},{...feed(),version:2},{...feed(),revision:0},feed(1,[campaign('bad',{gems:-1})]),feed(1,[campaign('bad',{gems:1.5})]),feed(1,[campaign('bad',{gems:1000001})]),feed(1,[campaign('bad',{cards:[112]})]),feed(1,[campaign('x'),campaign('x')]),feed(1,[campaign('builtin:apology')]),feed(1,[campaign('x',{}, {startsAt:'2026-02-31T00:00:00Z'})]),feed(1,[campaign('x',{}, {startsAt:'2026-12-05T00:00:00Z',endsAt:'2026-12-04T00:00:00Z'})]),feed(1,[campaign('x',{}, {audience:'admins'})]),feed(1,[],{urPity:1}),feed(1,[],{singleCost:0}),feed(1,[],{singleCost:1,tenCost:400}),feed(1,Array.from({length:51},(_,i)=>campaign('m'+i)))];
 const r=runtime();for(const value of invalid){const before=r.json('profile');assert.throws(()=>r.run('validateInboxFeed('+JSON.stringify(value)+')'));assert.deepEqual(r.json('profile'),before);}
});

test('invalid newer feed leaves cached offline messages and economy intact',async()=>{
 let next=feed(3,[campaign()],{tenCost:300});const r=runtime({fetch:async()=>response(next)});await r.run('syncInbox({force:true})');const saved=r.data.get(r.run('SAVE_KEY'));
 next=feed(4,[campaign('bad',{gems:-1})]);const view=plain(await r.run('syncInbox({force:true})'));assert.equal(view.statusCode,'invalid');assert.equal(r.run('ECONOMY.tenCost'),300);assert.equal(r.data.get(r.run('SAVE_KEY')),saved);assert.equal(view.items[0].id,'campaign:gift');
});

test('timeout aborts the request at five seconds and offline failures retain cached feed',async()=>{
 let block=false;const r=runtime({fetch:async()=>{if(block)return new Promise(()=>{});return response(feed());}});await r.run('syncInbox({force:true})');const before=r.json('profile');block=true;
 const pending=r.run('syncInbox({force:true})');assert.equal([...r.timers.values()][0].delay,5000);r.expire();const view=plain(await pending);assert.equal(view.statusCode,'offline');assert.equal(r.requests.at(-1).options.signal.aborted,true);assert.deepEqual(r.json('profile'),before);assert.equal(view.claimableCount,1);
});

test('oversized response headers and streams are rejected before caching',async()=>{
 let read=false;const header=runtime({fetch:async()=>({...response('{}',{length:String(128*1024+1)}),text:async()=>{read=true;return'{}';}})});const view=plain(await header.run('syncInbox({force:true})'));assert.equal(view.statusCode,'invalid');assert.equal(read,false);assert.equal(header.run('profile.inbox'),null);
 let canceled=false,released=false;const stream=runtime({fetch:async()=>({ok:true,headers:{get:()=>null},body:{getReader:()=>({read:async()=>({done:false,value:new Uint8Array(128*1024+1)}),cancel:async()=>{canceled=true;},releaseLock:()=>{released=true;}})}})});const streamed=plain(await stream.run('syncInbox({force:true})'));assert.equal(streamed.statusCode,'invalid');assert.equal(canceled,true);assert.equal(released,true);assert.equal(stream.run('profile.inbox'),null);
});

test('synchronization is deduplicated and throttled, with an explicit manual refresh',async()=>{
 let resolve;const r=runtime({fetch:()=>new Promise(done=>{resolve=done;})});const first=r.run('syncInbox({force:true})'),second=r.run('syncInbox({force:true})');assert.equal(r.requests.length,1);resolve(response(feed()));await Promise.all([first,second]);
 await r.run('syncInbox()');assert.equal(r.requests.length,1);const manual=r.run('syncInbox({force:true})');assert.equal(r.requests.length,2);resolve(response(feed(2)));await manual;assert.equal(r.run('profile.inbox.feed.revision'),2);
});

test('live prices apply to the next purchase and battle reward tuning applies only to the next battle',async()=>{
 let next=feed(1,[],{singleCost:40,tenCost:300,winBaseGems:1800,winGemsCap:3000,winPoints:9});const r=runtime({fetch:async()=>response(next)});
 r.run('createBattle(BASE_DECK,1,{},false,BASE_DECK,123);');await r.run('syncInbox({force:true})');assert.equal(r.run('ECONOMY.singleCost'),40);assert.equal(r.run('ECONOMY.tenCost'),300);assert.equal(r.run('ECONOMY.urPity'),20);
 const gems=r.run('profile.gems');r.run('gachaDraw(10,"all",()=>0);');assert.equal(r.run('profile.gems'),gems-300);
 r.run('battle.phase="done";battle.winner="player";awardBattle(()=>0);');assert.equal(r.run('battle.reward.gems'),1220);assert.equal(r.run('battle.reward.points'),5);
 r.run('createBattle(BASE_DECK,1,{},false,BASE_DECK,123);battle.phase="done";battle.winner="player";awardBattle(()=>0);');assert.equal(r.run('battle.reward.gems'),1820);assert.equal(r.run('battle.reward.points'),9);
 next=feed(2,[],{});await r.run('syncInbox({force:true})');assert.equal(r.run('ECONOMY.tenCost'),400);
});

test('claiming or refreshing cannot overwrite another tab’s saved progress',async()=>{
 const r=runtime({fetch:async()=>response(feed())});migrate(r);const before=r.json('profile'),external={...before,gems:before.gems+123};r.data.set(r.run('SAVE_KEY'),JSON.stringify(external));
 assert.throws(()=>r.run('claimInboxMessage(INBOX_APOLOGY_ID)'),/別の画面/);assert.deepEqual(r.json('profile'),before);const view=plain(await r.run('syncInbox({force:true})'));assert.match(view.status,/別の画面/);assert.deepEqual(r.json('profile'),before);assert.deepEqual(JSON.parse(r.data.get(r.run('SAVE_KEY'))),external);
});

test('repository feed follows the schema without fixing a campaign revision or reward amount',()=>{
 const r=runtime(),file=JSON.parse(fs.readFileSync(path.join(root,'live','updates.json'),'utf8'));const actual=r.json('validateInboxFeed('+JSON.stringify(file)+')');assert.equal(actual.version,1);assert.ok(Number.isSafeInteger(actual.revision)&&actual.revision>=1&&actual.revision<=1e9);assert.ok(Array.isArray(actual.messages)&&actual.messages.length<=50);
});
