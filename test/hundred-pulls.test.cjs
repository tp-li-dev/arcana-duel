'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const confluencePath=path.join(root,'src/cards-confluence.js');
const confluencePresent=fs.existsSync(confluencePath);
const modules=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-enabler2.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js','inbox.js'];
function runtime({legacy=false}={}){
 const data=new Map(),writes=[];
 const localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>{data.set(key,String(value));writes.push({key,value:String(value)});}};
 const ctx=vm.createContext({console,localStorage,TextEncoder,TextDecoder});
 const source=modules.filter(name=>(!['cards-confluence.js','cards-mana.js','cards-enabler.js','cards-enabler2.js'].includes(name)||!legacy)&&fs.existsSync(path.join(root,'src',name))).map(name=>fs.readFileSync(path.join(root,'src',name),'utf8')).join('\n');
 vm.runInContext(source+'\ninitializeCatalog();profile=freshProfile();profile.gems=50000;',ctx);
 return {data,writes,run:code=>vm.runInContext(code,ctx),json:code=>JSON.parse(vm.runInContext('JSON.stringify(('+code+'))',ctx))};
}
function seed(r,number){r.run('let hundredSeed='+number+';const hundredRng=()=>((hundredSeed=(Math.imul(hundredSeed,1664525)+1013904223)>>>0)/4294967296);');}

test('100-pull price is exactly ten current ten-pulls and live prices remain authoritative',()=>{
 const r=runtime();assert.deepEqual(r.json('[gachaPrice(1),gachaPrice(10),gachaPrice(100)]'),[50,400,4000]);
 r.run('profile.inbox=normalizeInbox({feed:validateInboxFeed({version:1,revision:2,messages:[],economy:{singleCost:40,tenCost:300}})},profile);profile.gems=3000;');
 assert.deepEqual(r.json('[gachaPrice(1),gachaPrice(10),gachaPrice(100)]'),[40,300,3000]);assert.equal(r.run('gachaDraw(100,"all",()=>0).length'),100);assert.equal(r.run('profile.gems'),0);
 for(const value of ['0','-1','1.5','10001','NaN','Infinity','"100"'])assert.throws(()=>r.run('gachaPrice('+value+')'),/回数/);
});

test('100 low rolls guarantee SR-or-better in every ten-card block and a UR at least every twenty cards',()=>{
 const r=runtime();const result=r.json('gachaDraw(100,"all",()=>0)');assert.equal(result.length,100);assert.equal(r.run('profile.gems'),46000);assert.equal(r.run('profile.totalPulls'),100);
 for(let i=0;i<100;i+=10)assert.ok(result.slice(i,i+10).some(card=>['epic','legend'].includes(card.rarity)),'block '+i/10);
 assert.deepEqual(result.flatMap((card,index)=>card.rarity==='legend'?[index]:[]),[19,39,59,79,99]);assert.deepEqual(result.flatMap((card,index)=>card.rarity==='epic'?[index]:[]),[9,29,49,69,89]);assert.equal(r.run('profile.pity'),0);
 assert.equal(r.writes.length,1);
});

test('100-pull carries previous pity and a UR in one block does not cancel the next block guarantee',()=>{
 const r=runtime();r.run('profile.pity=19;');const result=r.json('gachaDraw(100,"all",()=>0)');
 assert.deepEqual(result.flatMap((card,index)=>card.rarity==='legend'?[index]:[]),[0,20,40,60,80]);assert.equal(result[9].rarity,'normal');assert.equal(result[19].rarity,'epic');assert.equal(result[39].rarity,'epic');assert.equal(r.run('profile.pity'),19);
});

test('100-pull matches ten sequential ten-pulls for the same random sequence, ownership, theme and set',()=>{
 const scenarios=[{set:'all',theme:'all',owned:'fresh',seed:42,pity:0},{set:'original',theme:'shield',owned:'partial',seed:7,pity:19},{set:'expansion',theme:'debt',owned:'full',seed:9,pity:9}];
 if(confluencePresent)scenarios.push({set:'confluence',theme:'summon',owned:'partial',seed:11,pity:17});
 for(const scenario of scenarios){const single=runtime(),separate=runtime();for(const r of [single,separate]){r.run('profile.pity='+scenario.pity+';');if(scenario.owned==='full')r.run('profile.owned=cards.map(card=>card.id);');if(scenario.owned==='partial')r.run('profile.owned=cards.filter(card=>card.id<112||card.id%3!==0).map(card=>card.id);');seed(r,scenario.seed);}
  const args=JSON.stringify(scenario.theme)+',hundredRng,'+JSON.stringify(scenario.set),one=single.json('gachaDraw(100,'+args+')'),ten=separate.json('Array.from({length:10},()=>gachaDraw(10,'+args+')).flat()');assert.deepEqual(one,ten,JSON.stringify(scenario));
  const summary='({gems:profile.gems,dust:profile.dust,pity:profile.pity,totalPulls:profile.totalPulls,owned:profile.owned,history:profile.history})';assert.deepEqual(single.json(summary),separate.json(summary),JSON.stringify(scenario));assert.equal(single.writes.length,1);assert.equal(separate.writes.length,10);
 }
});

test('100-pull rejects insufficient funds and invalid requests before consuming randomness',()=>{
 const r=runtime();r.run('profile.gems=3999;let randomCalls=0;const countedRng=()=>{randomCalls++;return 0;};saveProfile();');const before=r.json('profile'),saved=r.data.get(r.run('SAVE_KEY'));
 assert.throws(()=>r.run('gachaDraw(100,"all",countedRng)'),/足りません/);assert.equal(r.run('randomCalls'),0);assert.deepEqual(r.json('profile'),before);assert.equal(r.data.get(r.run('SAVE_KEY')),saved);
 for(const call of ['gachaDraw(101,"all",countedRng)','gachaDraw(100,"bad-theme",countedRng)','gachaDraw(100,"all",countedRng,"bad-set")'])assert.throws(()=>r.run(call));assert.equal(r.run('randomCalls'),0);assert.deepEqual(r.json('profile'),before);
});

test('100-pull random failure midway leaves gems, pity, ownership, latest result and storage unchanged',()=>{
 for(const bad of ['throw Error("rng failed")','return NaN']){const r=runtime();r.run('gachaDraw(10,"all",()=>0);');const before=r.json('profile'),saved=r.data.get(r.run('SAVE_KEY')),writes=r.writes.length;
  assert.throws(()=>r.run('gachaDraw(100,"all",(()=>{let calls=0;return()=>{if(++calls===137){'+bad+';}return 0;};})())'),/rng failed|抽選/);assert.deepEqual(r.json('profile'),before);assert.equal(r.data.get(r.run('SAVE_KEY')),saved);assert.equal(r.writes.length,writes);
 }
});

test('100-pull save failure rolls back the whole batch and a stale tab cannot overwrite another save',()=>{
 const r=runtime();r.run('gachaDraw(10,"all",()=>0);const realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');const before=r.json('profile'),saved=r.data.get(r.run('SAVE_KEY'));
 assert.throws(()=>r.run('gachaDraw(100,"all",()=>0)'),/保存できなかった/);assert.deepEqual(r.json('profile'),before);assert.equal(r.data.get(r.run('SAVE_KEY')),saved);
 r.run('localStorage.setItem=realSave;');const external={...before,gems:before.gems+1};r.data.set(r.run('SAVE_KEY'),JSON.stringify(external));r.run('let randomCalls=0;');
 assert.throws(()=>r.run('gachaDraw(100,"all",()=>{randomCalls++;return 0;})'),/別の画面/);assert.equal(r.run('randomCalls'),0);assert.deepEqual(r.json('profile'),before);assert.deepEqual(JSON.parse(r.data.get(r.run('SAVE_KEY'))),external);
});

test('100 results survive reload and export-import; history retains the last two hundred results',()=>{
 const r=runtime();const first=r.json('gachaDraw(100,"all",()=>0)');r.run('profile=loadProfile(localStorage);');assert.equal(r.run('profile.latestPullCount'),100);assert.deepEqual(r.json('profile.history'),first);
 const second=r.json('gachaDraw(100,"all",()=>.6)'),third=r.json('gachaDraw(100,"all",()=>.8)');assert.equal(r.run('profile.history.length'),200);assert.deepEqual(r.json('profile.history'),[...second,...third]);
 r.run('profile=validateProfile(JSON.parse(JSON.stringify(profile)));');assert.equal(r.run('profile.latestPullCount'),100);assert.deepEqual(r.json('profile.history.slice(-profile.latestPullCount)'),third);
 r.run('gachaDraw(1,"all",()=>0);profile=loadProfile(localStorage);');assert.equal(r.run('profile.latestPullCount'),1);assert.equal(r.run('profile.history.length'),200);
});

test('100-pull preserves rarity/set new-card priority and only duplicates completed rarity collections',()=>{
 const r=runtime();r.run('profile.owned=cards.filter(card=>card.id<112||card.id%5!==0).map(card=>card.id);');const owned=new Set(r.json('profile.owned'));seed(r,8831);const eligible=r.json('cards.filter(card=>gachaSetIncludes(card,"original")).map(card=>({id:card.id,rarity:card.rarity}))'),result=r.json('gachaDraw(100,"poison",hundredRng,"original")');let dust=0;
 for(const card of result){assert.ok(card.id>=112&&card.id<400);if(card.isNew){assert.equal(owned.has(card.id),false);assert.equal(card.dust,0);owned.add(card.id);}else{assert.equal(owned.has(card.id),true);assert.ok(eligible.filter(candidate=>candidate.rarity===card.rarity).every(candidate=>owned.has(candidate.id)),'duplicate before rarity collection completed');dust+=card.dust;}}
 assert.equal(r.run('profile.dust'),dust);assert.deepEqual(new Set(r.json('profile.owned')),owned);
});

test('100-pull builds candidate pools once instead of reading the entire catalog for each result',()=>{
 const r=runtime();r.run('profile.owned=cards.map(card=>card.id);let cardIdReads=0;for(const card of cards){const id=card.id;Object.defineProperty(card,"id",{enumerable:true,configurable:true,get(){cardIdReads++;return id;}});}');
 assert.equal(r.run('gachaDraw(100,"shield",()=>0).length'),100);assert.ok(r.run('cardIdReads')<r.run('cards.length')*10,'full catalog was scanned repeatedly');
});

test('legacy 4000-card fixtures still load, preserving original and expansion set boundaries',()=>{
 const r=runtime({legacy:true});assert.equal(r.run('CATALOG_SIZE'),4000);assert.equal(r.run('cards.length'),4000);assert.equal(r.run('starterKitPresets().length'),21);
 assert.deepEqual(r.json('gachaSetOptions().map(({id,count,available})=>({id,count,available}))'),[{id:'all',count:3888,available:true},{id:'original',count:288,available:true},{id:'expansion',count:3600,available:true},{id:'confluence',count:0,available:false},{id:'mana',count:0,available:false}]);
 const before=r.json('profile');assert.throws(()=>r.run('gachaDraw(100,"all",()=>0,"confluence")'),/候補/);assert.deepEqual(r.json('profile'),before);
});

test('the catalog exposes all 4163 cards, 48 confluence and 48 mana selectable cards without moving old ids',()=>{
 assert.equal(confluencePresent,true,'cards-confluence.js must be present in the completed update');const r=runtime();assert.equal(r.run('CATALOG_SIZE'),4163);assert.equal(r.run('cards.length'),4163);assert.equal(r.run('new Set(cards.map(card=>card.name)).size'),4163);
 assert.deepEqual(r.json('gachaSetOptions().map(({id,count})=>({id,count}))'),[{id:'all',count: 4051},{id:'original',count:288},{id:'expansion',count:3600},{id:'confluence',count:48},{id:'mana',count:48}]);
 assert.equal(r.run('gachaSetIncludes(cards[3999],"expansion")'),true);assert.equal(r.run('gachaSetIncludes(cards[4000],"expansion")'),false);assert.equal(r.run('gachaSetIncludes(cards[4000],"confluence")'),true);assert.equal(r.run('gachaSetIncludes(cards[4047],"confluence")'),true);assert.equal(r.run('gachaSetIncludes(cards[0],"all")'),false);assert.equal(r.run('gachaSetIncludes(cards[4047],"mana")'),false);assert.equal(r.run('gachaSetIncludes(cards[4048],"confluence")'),false);assert.equal(r.run('gachaSetIncludes(cards[4048],"mana")'),true);assert.equal(r.run('gachaSetIncludes(cards[4095],"mana")'),true);assert.equal(r.run('gachaSetIncludes(cards[4096],"mana")'),false);assert.equal(r.run('gachaSetIncludes(cards[4096],"all")'),true);assert.equal(r.run('gachaSetIncludes({id:4163},"all")'),false);
});

test('100 confluence pulls honor the set, block guarantees and theme fallback',()=>{
 assert.equal(confluencePresent,true);const r=runtime();r.run('profile.pity=19;');seed(r,24680);const result=r.json('gachaDraw(100,"shield",hundredRng,"confluence")');assert.ok(result.every(card=>card.id>=4000&&card.id<4048));assert.equal(result[0].rarity,'legend');
 for(let i=0;i<100;i+=10)assert.ok(result.slice(i,i+10).some(card=>['epic','legend'].includes(card.rarity)));
 assert.ok(result.some(card=>card.isNew));assert.ok(result.some(card=>!card.isNew));r.run('profile=loadProfile(localStorage);');assert.equal(r.run('profile.latestPullCount'),100);assert.ok(r.json('profile.history').every(card=>card.id>=4000&&card.id<4048));
});

test('100 mana pulls honor the set, block guarantees and the UR ceiling',()=>{
 const r=runtime();r.run('profile.pity=19;');seed(r,13579);const result=r.json('gachaDraw(100,"energy",hundredRng,"mana")');assert.equal(result.length,100);assert.ok(result.every(card=>card.id>=4048&&card.id<4096));assert.equal(result[0].rarity,'legend');
 for(let i=0;i<100;i+=10)assert.ok(result.slice(i,i+10).some(card=>['epic','legend'].includes(card.rarity)));
 assert.ok(r.json('profile.history').every(card=>card.id>=4048&&card.id<4096));assert.ok(r.run('profile.pity')<20);
});

test('new construction kits normalize and claim through the common atomic full-recipe pathway',()=>{
 assert.equal(confluencePresent,true);const r=runtime();r.run('profile.wins=100;');assert.equal(r.run('starterKitPresets().length'),33);assert.equal(r.run('getStarterKitStatus().total'),33);const originals=r.json('profile.decks');
 for(const id of r.json('[...CONFLUENCE_PRESETS,...MANA_PRESETS].map(preset=>preset.id)')){const kit=r.json('claimStarterKit('+JSON.stringify(id)+')');assert.equal(kit.deck.length,24);assert.equal(r.run('validateDeck('+JSON.stringify(kit.deck)+',true)'),'');assert.ok(kit.grantedIDs.some(card=>card>=4000));assert.equal(r.run('canClaimStarterKit('+JSON.stringify(id)+')'),false);}
 const claimed=r.json('profile.claimedKits');r.run('profile=loadProfile(localStorage);profile=validateProfile(JSON.parse(JSON.stringify(profile)));');assert.deepEqual(r.json('profile.claimedKits'),claimed);assert.deepEqual(r.json('profile.decks'),originals);assert.equal(r.run('getStarterKitStatus().upgradeAvailable'),0);
});

test('favorites and mobile layout preferences survive v5 save/import and sanitize malformed inputs',()=>{
 const r=runtime();const last=r.run('cards.length-1');r.run('profile.favorites=[0,112,'+last+'];profile.settings={speed:180,theme:"light",handLayout:"grid",confirmEndTurn:false,collectionLayout:"compact"};saveProfile();profile=loadProfile(localStorage);profile=validateProfile(JSON.parse(JSON.stringify(profile)));');
 assert.deepEqual(r.json('profile.favorites'),[0,112,last]);assert.deepEqual(r.json('profile.settings'),{speed:180,theme:'light',handLayout:'grid',confirmEndTurn:false,collectionLayout:'compact'});
 r.run('profile=validateProfile({...profile,favorites:[0,0,-1,"112",1.5,cards.length-1,cards.length],settings:{handLayout:"rail",confirmEndTurn:"false",collectionLayout:"huge"}});');assert.deepEqual(r.json('profile.favorites'),[0,last]);assert.deepEqual(r.json('profile.settings'),{speed:450,theme:'auto',handLayout:'fan',confirmEndTurn:true,collectionLayout:'cards'});
 r.run('const old={...profile};delete old.favorites;delete old.latestPullCount;old.settings={speed:750,theme:"dark"};profile=validateProfile(old);');assert.deepEqual(r.json('profile.favorites'),[]);assert.equal(r.run('profile.latestPullCount'),0);assert.equal(r.run('profile.settings.handLayout'),'fan');assert.equal(r.run('profile.settings.confirmEndTurn'),true);assert.equal(r.run('profile.settings.collectionLayout'),'cards');
});

test('v4 migration preserves claimed rewards and old data, and old v4 writers cannot erase v5 cards or preferences',()=>{
 const r=runtime();r.run('profile.originVersion=3;profile.inbox=normalizeInbox({feed:validateInboxFeed({version:1,revision:7,messages:[{id:"already-received",title:"配布済み",body:"旧版で受取済みの報酬",audience:"all",rewards:{gems:700,dust:30,points:2}}]})},profile);claimInboxMessage(INBOX_APOLOGY_ID);claimInboxMessage("campaign:already-received");claimStarterKit("poison");claimDailyLogin();claimMission("daily","daily-login");');
 const old=r.json('profile');old.version=4;delete old.favorites;delete old.latestPullCount;old.settings={speed:450,theme:'light'};
 const original=JSON.stringify(old),oldKey=r.run('V4_SAVE_KEY'),newKey=r.run('SAVE_KEY');assert.equal(oldKey,'arcana-nexus-4000-v4');assert.equal(newKey,'arcana-nexus-4000-v5');
 r.data.clear();r.data.set(oldKey,original);r.data.set(r.run('PREVIOUS_SAVE_KEY'),JSON.stringify({...old,version:3,gems:1}));r.run('profile=loadProfile(localStorage);');
 assert.equal(r.run('profile.version'),5);assert.equal(r.run('profile.originVersion'),3);assert.equal(r.run('profile.gems'),old.gems);assert.equal(r.run('profile.dust'),old.dust);assert.equal(r.run('profile.points'),old.points);assert.deepEqual(r.json('profile.owned'),old.owned);assert.deepEqual(r.json('profile.decks'),old.decks);assert.deepEqual(r.json('profile.journey'),old.journey);assert.deepEqual(r.json('profile.inbox'),old.inbox);assert.deepEqual(r.json('profile.claimedKits'),old.claimedKits);assert.deepEqual(r.json('profile.kitRevisions'),old.kitRevisions);assert.equal(r.run('getStarterKitStatus().upgradeAvailable'),0);assert.deepEqual(r.json('getInboxView().items.filter(item=>item.claimable).map(item=>item.id)'),['builtin:enabler-pack','builtin:enabler-pack-2']);
 r.run('saveProfile();');assert.equal(r.data.get(oldKey),original);const migrated=r.json('profile');assert.throws(()=>r.run('claimInboxMessage(INBOX_APOLOGY_ID)'),/受取済み/);assert.throws(()=>r.run('claimInboxMessage("campaign:already-received")'),/受取済み/);assert.throws(()=>r.run('claimStarterKit("poison")'),/受取済み/);assert.throws(()=>r.run('claimMission("daily","daily-login")'),/受取済み/);assert.deepEqual(r.json('profile'),migrated);
 r.run('gachaDraw(100,"all",()=>0,"confluence");profileTransaction(()=>{if(!isOwned(4047))profile.owned.push(4047);profile.favorites=[4047];profile.decks[0].cards[0]=4047;profile.settings={speed:180,theme:"light",handLayout:"grid",confirmEndTurn:false,collectionLayout:"compact"};});');const next=r.json('profile'),currentText=r.data.get(newKey);
 r.data.set(oldKey,JSON.stringify({...old,gems:1,owned:Array.from({length:112},(_,id)=>id),settings:{theme:'dark'}}));assert.equal(r.data.get(newKey),currentText);r.run('profile=loadProfile(localStorage);');assert.deepEqual(r.json('profile'),next);assert.equal(r.run('isOwned(4047)'),true);assert.equal(r.run('profile.latestPullCount'),100);assert.ok(r.json('profile.history').every(card=>card.id>=4000));assert.deepEqual(r.json('getInboxView().items.filter(item=>item.claimable).map(item=>item.id)'),['builtin:enabler-pack','builtin:enabler-pack-2']);
});

test('v4 and v5 imports keep the actual first-play version without issuing a second migration gift',()=>{
 const r=runtime();assert.deepEqual(r.json('[profile.version,profile.originVersion]'),[5,5]);assert.equal(r.run('getInboxView().items.some(item=>item.id===INBOX_APOLOGY_ID)'),false);
 for(const version of [4,5])for(let origin=1;origin<=version;origin++){
  r.run('profile=validateProfile({...freshProfile(),version:'+version+',originVersion:'+origin+',gems:17,dust:9,points:3});');assert.equal(r.run('profile.version'),5);assert.equal(r.run('profile.originVersion'),origin);assert.equal(r.run('profile.gems'),17);assert.equal(r.run('profile.dust'),9);assert.equal(r.run('profile.points'),3);assert.equal(r.run('getInboxView().items.some(item=>item.id===INBOX_APOLOGY_ID)'),origin<4);
  r.run('profile=validateProfile(JSON.parse(JSON.stringify(profile)));');assert.equal(r.run('profile.originVersion'),origin);assert.equal(r.run('profile.gems'),17);
 }
 for(const version of [4,5]){r.run('const missingOrigin'+version+'={...freshProfile(),version:'+version+'};delete missingOrigin'+version+'.originVersion;profile=validateProfile(missingOrigin'+version+');');assert.equal(r.run('profile.originVersion'),version);assert.equal(r.run('getInboxView().items.some(item=>item.id===INBOX_APOLOGY_ID)'),false);}
});

test('appearance bootstrap prefers the v5 theme and falls back to the preserved v4 theme before migration',()=>{
 const data=new Map([['arcana-nexus-4000-v5',JSON.stringify({settings:{theme:'light'}})],['arcana-nexus-4000-v4',JSON.stringify({settings:{theme:'dark'}})]]),document={documentElement:{dataset:{}},querySelector:()=>null},ctx=vm.createContext({document,window:{matchMedia:()=>({matches:false})},localStorage:{getItem:key=>data.get(key)??null}}),source=fs.readFileSync(path.join(root,'src/theme-init.js'),'utf8');
 vm.runInContext(source,ctx);assert.equal(document.documentElement.dataset.theme,'light');data.delete('arcana-nexus-4000-v5');vm.runInContext(source,ctx);assert.equal(document.documentElement.dataset.theme,'dark');
});

test('any count 1–10,000: price = ten-pull price per full ten + single price per remainder; 1/10/100 keep their old prices',()=>{
 const r=runtime();
 assert.deepEqual(r.json('[1,2,9,10,11,25,100,101,1000].map(gachaPrice)'),[50,100,450,400,450,1050,4000,4050,40000]);
 assert.equal(r.run('gachaPrice(GACHA_MAX_COUNT)'),400000);
 assert.equal(r.run('gachaMaxAffordable(0)'),0);assert.equal(r.run('gachaMaxAffordable(49)'),0);assert.equal(r.run('gachaMaxAffordable(50)'),1);
 assert.equal(r.run('gachaMaxAffordable(400)'),10);assert.equal(r.run('gachaMaxAffordable(449)'),10);assert.equal(r.run('gachaMaxAffordable(450)'),11);
 assert.equal(r.run('gachaMaxAffordable(1e12)'),r.run('GACHA_MAX_COUNT'),'capped per action');
 for(const gems of [0,49,50,399,400,401,999,4000,123456]){const n=r.run(`gachaMaxAffordable(${gems})`);assert.ok(n===0||r.run(`gachaPrice(${n})`)<=gems,gems+' affordable');if(n<r.run('GACHA_MAX_COUNT'))assert.ok(r.run(`gachaPrice(${n+1})`)>gems,gems+' is the maximum');}
});
test('1000 and 25-card draws: exact count, gems spent once, SR-or-better per full ten, UR at least every 20, LR pity, history bounded, reload-safe',()=>{
 const r=runtime();r.run('profile.gems=1e7;');
 const t0=Date.now();const pulls=r.json('gachaDraw(1000,"all",()=>0.9).map(c=>c.rarity)');
 assert.equal(pulls.length,1000);assert.ok(Date.now()-t0<20000,'1000 pulls stay fast');
 for(let b=0;b<100;b++)assert.ok(pulls.slice(b*10,b*10+10).some(x=>['epic','legend','mythic'].includes(x)),'block '+b);
 for(let i=0;i+20<=pulls.length;i+=1)if(i%20===0)assert.ok(pulls.slice(i,i+20).some(x=>x==='legend'||x==='mythic'),'UR pity '+i);
 assert.equal(r.run('profile.gems'),1e7-40000);assert.equal(r.run('profile.totalPulls'),1000);
 assert.ok(r.run('profile.history.length')<=200);assert.equal(r.run('profile.latestPullCount'),200);
 r.run('profile=loadProfile(localStorage);');assert.equal(r.run('profile.latestPullCount'),200,'survives save and reload');
 const odd=r.json('gachaDraw(25,"all",()=>0.9).map(c=>c.rarity)');assert.equal(odd.length,25);
 assert.ok(odd.slice(0,10).some(x=>['epic','legend','mythic'].includes(x))&&odd.slice(10,20).some(x=>['epic','legend','mythic'].includes(x)));
 assert.equal(r.run('profile.gems'),1e7-40000-1050);
 assert.throws(()=>r.run('profile.gems=10;gachaDraw(1000)'),/星石/);assert.equal(r.run('profile.gems'),10,'a failed draw spends nothing');
 assert.throws(()=>r.run('gachaDraw(10001)'),/回数/);
});
