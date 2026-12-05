'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const modules=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-hp.js','cards-slayer-a.js','cards-slayer-b.js','cards-fiend-a.js','cards-fiend-b.js','cards-enabler2.js','cards-apex.js','cards-allinone.js','cards-lr.js','cards-w-blood-1.js','cards-w-blood-2.js','cards-w-blood-3.js','cards-w-bomb-1.js','cards-w-bomb-2.js','cards-w-bomb-3.js','cards-w-chain-1.js','cards-w-chain-2.js','cards-w-chain-3.js','cards-w-charge-1.js','cards-w-charge-2.js','cards-w-charge-3.js','cards-w-debt-1.js','cards-w-debt-2.js','cards-w-debt-3.js','cards-w-energy-1.js','cards-w-energy-2.js','cards-w-energy-3.js','cards-w-fiend-1.js','cards-w-fiend-2.js','cards-w-fiend-3.js','cards-w-frost-1.js','cards-w-frost-2.js','cards-w-frost-3.js','cards-w-gen-1.js','cards-w-gen-10.js','cards-w-gen-2.js','cards-w-gen-3.js','cards-w-gen-4.js','cards-w-gen-5.js','cards-w-gen-6.js','cards-w-gen-7.js','cards-w-gen-8.js','cards-w-gen-9.js','cards-w-grave-1.js','cards-w-grave-2.js','cards-w-grave-3.js','cards-w-heal-1.js','cards-w-heal-2.js','cards-w-heal-3.js','cards-w-heat-1.js','cards-w-heat-2.js','cards-w-heat-3.js','cards-w-numeric-1.js','cards-w-numeric-2.js','cards-w-numeric-3.js','cards-w-omen-1.js','cards-w-omen-2.js','cards-w-omen-3.js','cards-w-poison-1.js','cards-w-poison-2.js','cards-w-poison-3.js','cards-w-rift-1.js','cards-w-rift-2.js','cards-w-rift-3.js','cards-w-shield-1.js','cards-w-shield-2.js','cards-w-shield-3.js','cards-w-slayer-1.js','cards-w-slayer-2.js','cards-w-slayer-3.js','cards-w-summon-1.js','cards-w-summon-2.js','cards-w-summon-3.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js'].filter(name=>fs.existsSync(path.join(root,'src',name)));
const source=modules.map(name=>fs.readFileSync(path.join(root,'src',name),'utf8')).join('\n');
function runtime(initial={}){
 const data=new Map(Object.entries(initial));const localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value))};
 const ctx=vm.createContext({console,localStorage});vm.runInContext(source+'\ninitializeCatalog();profile=freshProfile();',ctx);
 return {data,run:code=>vm.runInContext(code,ctx),json:code=>JSON.parse(vm.runInContext('JSON.stringify(('+code+'))',ctx))};
}
function won(r,stage=1){r.run('createBattle(BASE_DECK,'+stage+',{},false);battle.phase="done";battle.winner="player";awardBattle(()=>0);');}

test('a fresh player has six ten-pulls and two freely selectable construction kits',()=>{
 const r=runtime();assert.equal(r.run('profile.gems'),2400);assert.equal(r.run('ECONOMY.tenCost'),400);
 assert.equal(r.run('getStarterKitStatus().available'),2);assert.equal(r.run('profile.owned.length'),112);
 r.run('for(let i=0;i<6;i++)gachaDraw(10,"all",()=>0);');assert.equal(r.run('profile.gems'),0);assert.equal(r.run('profile.totalPulls'),60);
});
test('the 400-format gift is one-time, and never refills an existing 4000 balance',()=>{
 const r=runtime();r.run('let old={...freshProfile(),format:"arcana400",version:1,gems:17,pity:49};delete old.acquisitionGift;profile=validateProfile(old);');
 assert.equal(r.run('profile.gems'),817);assert.equal(r.run('profile.pity'),19);assert.equal(r.run('profile.acquisitionGift'),true);
 r.run('saveProfile();profile=loadProfile(localStorage);');assert.equal(r.run('profile.gems'),817);
 r.run('profile.gems=4;profile=validateProfile(JSON.parse(JSON.stringify(profile)));');assert.equal(r.run('profile.gems'),4);
 r.run('profile.gems=100;');assert.equal(r.run('gachaDraw(1,"all",()=>0)[0].rarity'),'legend');
});
test('a normal win funds three ten-pulls plus fragments and one choice reward',()=>{
 const r=runtime();r.run('profile.gems=0;');won(r);
 assert.equal(r.run('profile.gems'),1220);assert.equal(r.run('profile.dust'),120);assert.equal(r.run('getPendingReward().offers.length'),3);
 r.run('for(let n=0;n<3;n++)gachaDraw(10,"all",()=>0);');assert.equal(r.run('profile.gems'),20);assert.equal(r.run('getPendingReward().offers.length'),3);
});
test('normal reward offers are unique unowned R/SR, two thematic and one different theme',()=>{
 const r=runtime();won(r,3);const pending=r.json('getPendingReward()');assert.equal(new Set(pending.offers).size,3);assert.equal(pending.boss,false);assert.equal(pending.stage,3);
 const offered=r.json('getPendingReward().offers.map(id=>({id,rarity:cards[id].rarity,theme:cards[id].theme,owned:isOwned(id)}))');
 assert.equal(offered[0].rarity,'rare');assert.equal(offered[1].rarity,'epic');assert.equal(offered[0].theme,r.run('battle.enemyTheme'));assert.equal(offered[1].theme,r.run('battle.enemyTheme'));assert.notEqual(offered[2].theme,r.run('battle.enemyTheme'));
 assert.ok(offered.every(c=>!c.owned&&['rare','epic'].includes(c.rarity)));
 r.run('getPendingReward().offers.length=0;');assert.equal(r.run('profile.pendingReward.offers.length'),3);
});
test('every fifth stage awards three UR choices and enhanced currency only on victory',()=>{
 for(const stage of [5,10,9995]){const r=runtime();won(r,stage);const reward=r.json('battle.reward');assert.equal(reward.gems,2400);assert.equal(reward.dust,300);assert.equal(reward.boss,true);assert.equal(reward.offers.length,3);assert.ok(r.json('getPendingReward().offers.map(id=>cards[id].rarity)').every(x=>x==='legend'));}
 const r=runtime();r.run('createBattle(BASE_DECK,5,{},false);battle.phase="done";battle.winner="enemy";awardBattle();');assert.equal(r.run('battle.reward.gems'),300);assert.equal(r.run('battle.reward.dust'),40);assert.equal(r.run('getPendingReward()'),null);
});
test('normal stage rewards grow to the advertised cap without becoming boss rewards',()=>{
 for(const [stage,gems]of [[1,1220],[19,1580],[41,2000],[9999,2000]]){const r=runtime();won(r,stage);assert.equal(r.run('battle.reward.gems'),gems);assert.equal(r.run('battle.reward.dust'),120);}
});
test('battle rewards cannot be applied twice',()=>{
 const r=runtime();won(r);const before=r.json('profile');assert.equal(r.run('awardBattle(()=>.99)'),null);assert.deepEqual(r.json('profile'),before);
});
test('choice claims validate before mutation and can be claimed only once',()=>{
 const r=runtime();won(r);const before=r.json('profile');assert.throws(()=>r.run('claimBattleCard(-1)'),/候補/);assert.throws(()=>r.run('claimBattleCard("112")'),/候補/);assert.deepEqual(r.json('profile'),before);
 const id=r.run('getPendingReward().offers[0]');const claim=r.json('claimBattleCard('+id+')');assert.equal(claim.id,id);assert.equal(claim.isNew,true);assert.equal(claim.dust,0);assert.equal(r.run('isOwned('+id+')'),true);assert.equal(r.run('getPendingReward()'),null);
 const after=r.json('profile');assert.throws(()=>r.run('claimBattleCard('+id+')'),/候補/);assert.deepEqual(r.json('profile'),after);
});
test('unclaimed offers survive save, reload and export-import unchanged without another roll',()=>{
 const r=runtime();won(r,5);const expected=r.json('getPendingReward()');const balance=r.run('profile.gems');
 r.run('profile=loadProfile(localStorage);');assert.deepEqual(r.json('getPendingReward()'),expected);
 r.run('profile=validateProfile(JSON.parse(JSON.stringify(profile)));');assert.deepEqual(r.json('getPendingReward()'),expected);assert.equal(r.run('profile.gems'),balance);
});
test('acquiring an offered card elsewhere converts only the later choice into duplicate fragments',()=>{
 const r=runtime();won(r);const id=r.run('getPendingReward().offers[0]');r.run('profile.owned.push('+id+');');const dust=r.run('profile.dust'),duplicate=r.json('claimBattleCard('+id+')');assert.equal(duplicate.isNew,false);assert.equal(duplicate.dust,r.run('RARITIES[cards['+id+'].rarity].dust'));assert.equal(r.run('profile.dust'),dust+duplicate.dust);assert.equal(r.run('profile.owned.filter(id=>id==='+id+').length'),1);
});
test('reward offers prioritize unowned global cards when the focus theme is already complete',()=>{
 const r=runtime();r.run('profile.owned=cards.filter(c=>c.id<112||c.theme==="poison").map(c=>c.id);');won(r,1);
 assert.ok(r.json('getPendingReward().offers.map(id=>({owned:isOwned(id),theme:cards[id].theme}))').every(c=>!c.owned&&c.theme!=='poison'));
});
test('a completed rarity collection yields valid distinct offers and duplicate fragments',()=>{
 const r=runtime();r.run('profile.owned=cards.map(c=>c.id);');won(r,5);const offers=r.json('getPendingReward().offers');assert.equal(new Set(offers).size,3);r.run('claimBattleCard('+offers[0]+');');assert.equal(r.run('profile.dust'),450);assert.equal(r.run('getPendingReward()'),null);
});
test('a pending choice is never replaced by another battle or a trial reward',()=>{
 const r=runtime();won(r,1);const expected=r.json('getPendingReward()');won(r,2);assert.deepEqual(r.json('getPendingReward()'),expected);assert.deepEqual(r.json('battle.reward.offers'),[]);
 const before=r.json('profile');r.run('createBattle(BASE_DECK,5,{},true);battle.phase="done";battle.winner="player";awardBattle();');assert.deepEqual(r.json('profile'),before);assert.equal(r.run('battle.reward.gems'),0);assert.equal(r.run('battle.reward.dust'),0);
});
test('construction kits give the whole curated recipe and a legal 24-card owned deck without overwriting saved slots',()=>{
 const r=runtime();r.run('profile.decks=Array.from({length:12},(_,i)=>({id:"deck-"+i,name:"保存"+i,cards:[...BASE_DECK]}));profile.activeDeck="deck-0";');const before=r.json('profile.decks');
 const kit=r.json('claimStarterKit("poison")');assert.equal(kit.cards.length,24);assert.ok(kit.grantedIDs.length>6);assert.deepEqual(kit.grantedIDs,kit.cards.filter(id=>id>=112));assert.equal(kit.deck.length,24);assert.equal(new Set(kit.deck).size,24);assert.equal(r.run('validateDeck('+JSON.stringify(kit.deck)+',true)'),'');assert.deepEqual(r.json('profile.decks'),before);assert.equal(r.run('profile.activeDeck'),'deck-0');assert.equal(r.run('profile.claimedKits[0]'),'poison');assert.equal(kit.remaining,1);
});
test('kit entitlement starts at two and grows every two wins without consuming duplicate claims',()=>{
 const r=runtime();r.run('claimStarterKit(0);claimStarterKit(1);profile.wins=1;');assert.equal(r.run('getStarterKitStatus().available'),0);const before=r.json('profile');assert.throws(()=>r.run('claimStarterKit(2)'),/2勝/);assert.deepEqual(r.json('profile'),before);
 r.run('profile.wins=2;');assert.equal(r.run('getStarterKitStatus().available'),1);assert.throws(()=>r.run('claimStarterKit(0)'),/受取済み/);assert.equal(r.run('getStarterKitStatus().available'),1);r.run('claimStarterKit(2);');assert.equal(r.run('getStarterKitStatus().available'),0);r.run('profile.wins=4;');assert.equal(r.run('getStarterKitStatus().available'),1);
});
test('all current kit identities are distinct, claimable and persist across saves',()=>{
 const r=runtime();r.run('profile.wins=999;');const total=r.run('starterKitPresets().length');assert.equal(r.run('getStarterKitStatus().available'),total);
 for(let i=0;i<total;i++){const kit=r.json('claimStarterKit('+i+')');assert.equal(kit.cards.length,24);assert.equal(r.run('validateDeck('+JSON.stringify(kit.deck)+',true)'),'');}
 assert.equal(r.run('new Set(profile.claimedKits).size'),total);assert.equal(r.run('getStarterKitStatus().available'),0);const expected=r.json('profile.claimedKits');r.run('profile=loadProfile(localStorage);');assert.deepEqual(r.json('profile.claimedKits'),expected);
});
test('already-owned kit cores become fragments, and an invalid kit cannot alter any data',()=>{
 const r=runtime();r.run('profile.owned=cards.map(c=>c.id);');const before=r.json('profile');assert.throws(()=>r.run('claimStarterKit("missing-kit")'),/選んで/);assert.deepEqual(r.json('profile'),before);const kit=r.json('claimStarterKit(0)');assert.deepEqual(kit.grantedIDs,[]);assert.ok(kit.dust>0);assert.equal(r.run('profile.dust'),kit.dust);
});
test('gacha and victory offer errors are atomic even when random fails partway through',()=>{
 const r=runtime();const before=r.json('profile');assert.throws(()=>r.run('gachaDraw(10,"all",(()=>{let n=0;return()=>{if(++n===6)throw Error("random failed");return 0}})())'),/random failed/);assert.deepEqual(r.json('profile'),before);
 assert.throws(()=>r.run('gachaDraw(10,"all",()=>NaN)'),/抽選/);assert.deepEqual(r.json('profile'),before);
 r.run('createBattle(BASE_DECK,1,{},false);battle.phase="done";battle.winner="player";');assert.throws(()=>r.run('awardBattle(()=>NaN)'),/抽選/);assert.deepEqual(r.json('profile'),before);assert.equal(r.run('battle.rewarded'),false);
});
test('pity prefers an unowned eligible UR even if all focused UR cards are already owned',()=>{
 const r=runtime();r.run('profile.owned.push(...cards.filter(c=>c.theme==="poison"&&c.rarity==="legend").map(c=>c.id));profile.pity=19;');const draw=r.json('gachaDraw(1,"poison",()=>0)[0]');assert.equal(draw.rarity,'legend');assert.equal(draw.isNew,true);assert.notEqual(r.run('cards['+draw.id+'].theme'),'poison');
});

test('ordinary rolls avoid duplicates in the chosen rarity and set, even when a focused collection is full',()=>{
 const r=runtime();r.run('profile.owned.push(...cards.filter(c=>c.theme==="poison"&&c.rarity==="normal").map(c=>c.id));');
 const result=r.json('gachaDraw(10,"poison",()=>0,"original")');
 assert.equal(new Set(result.map(c=>c.id)).size,10);assert.ok(result.every(c=>c.isNew));assert.ok(result.every(c=>c.id>=112&&c.id<400));
 assert.ok(result.slice(0,9).every(c=>c.rarity==='normal'));assert.equal(result[9].rarity,'epic');
});

test('earlier kit recipients receive the stronger whole recipe once without spending another kit or overwriting a deck',()=>{
 const r=runtime();
 r.run('const old={...freshProfile(),version:3,claimedKits:["poison"]};delete old.kitRevisions;old.owned.push(...EXPANSION_PRESETS.find(p=>p.theme==="poison").core.map(name=>cards.find(c=>c.name===name).id));localStorage.setItem(PREVIOUS_SAVE_KEY,JSON.stringify(old));profile=loadProfile(localStorage);saveProfile();');
 const before=r.json('profile'),status=r.json('getStarterKitStatus()'),oldSource=r.data.get('arcana-nexus-4000-v3');
 assert.equal(status.upgradeAvailable,1);assert.equal(status.newAvailable,1);assert.equal(status.available,2);assert.equal(r.run('canClaimStarterKit("poison")'),true);
 const kit=r.json('claimStarterKit("poison")');assert.equal(kit.upgraded,true);assert.equal(kit.cards.length,24);assert.ok(kit.grantedIDs.length>0);assert.equal(kit.dust,0);assert.equal(r.run('profile.dust'),before.dust);assert.deepEqual(r.json('profile.decks'),before.decks);
 assert.equal(r.run('getStarterKitStatus().newAvailable'),1);assert.equal(r.run('getStarterKitStatus().upgradeAvailable'),0);assert.equal(r.run('profile.kitRevisions.poison'),r.run('STARTER_KIT_REVISION'));assert.equal(r.run('canClaimStarterKit("poison")'),false);
 assert.equal(r.data.get('arcana-nexus-4000-v3'),oldSource);
 r.run('profile=loadProfile(localStorage);');const after=r.json('profile');assert.throws(()=>r.run('claimStarterKit("poison")'),/受取済み/);assert.deepEqual(r.json('profile'),after);
});

test('currency purchases, card claims, kits and upgrades all roll back if saving fails',()=>{
 for(const operation of ['gachaDraw(10,"all",()=>0)','craftCard(112)','claimStarterKit("poison")','upgradeStat("energy",10)','claimBattleCard(profile.pendingReward.offers[0])']){
  const r=runtime();r.run('profile.dust=1000;profile.points=100;');won(r);const before=r.json('profile'),saved=r.data.get(r.run('SAVE_KEY'));
  r.run('localStorage.setItem=()=>{throw Error("quota")};');assert.throws(()=>r.run(operation),/保存できなかった/);assert.deepEqual(r.json('profile'),before,operation);assert.equal(r.data.get(r.run('SAVE_KEY')),saved,operation);
 }
});

test('failed battle reward persistence can retry exactly once without duplicating mission counters',()=>{
 const r=runtime();r.run('saveProfile();createBattle(BASE_DECK,1,{},false);battle.phase="done";battle.winner="player";const realSave=localStorage.setItem;');const before=r.json('profile');
 r.run('localStorage.setItem=()=>{throw Error("quota")};');assert.throws(()=>r.run('awardBattle(()=>0)'),/保存できなかった/);assert.deepEqual(r.json('profile'),before);assert.equal(r.run('battle.rewarded'),false);assert.equal(r.run('!!battle.journeyRecorded'),false);
 r.run('localStorage.setItem=realSave;awardBattle(()=>0);');assert.equal(r.run('profile.points'),5);assert.equal(r.run('profile.wins'),1);assert.equal(r.run('profile.journey.totals.battles'),1);const after=r.json('profile');assert.equal(r.run('awardBattle(()=>0)'),null);assert.deepEqual(r.json('profile'),after);
});

test('claims reject another tab’s saved changes but allow normal unsaved local edits and rapid consecutive claims',()=>{
 const r=runtime();r.run('saveProfile();profile.points=30;upgradeStat("hp",10);upgradeStat("shield",10);');assert.equal(r.run('profile.points'),10);
 const before=r.json('profile'),disk={...before,gems:before.gems+300};r.data.set(r.run('SAVE_KEY'),JSON.stringify(disk));
 assert.throws(()=>r.run('gachaDraw(1,"all",()=>0)'),/別の画面/);assert.deepEqual(r.json('profile'),before);assert.deepEqual(JSON.parse(r.data.get(r.run('SAVE_KEY'))),disk);
 r.run('profile=loadProfile(localStorage);upgradeStat("energy",10);');assert.equal(r.run('profile.energy'),10);assert.equal(r.run('profile.points'),0);
});

test('deck crafting charges only missing cards once and returns precisely what was created',()=>{
 const r=runtime();r.run('profile.dust=10000;profile.owned.push(112);const draft=[...BASE_DECK.slice(0,17),112,113,114];');
 const cost=r.run('RARITIES[cards[113].rarity].craft+RARITIES[cards[114].rarity].craft'),before=r.run('profile.owned.length');
 assert.deepEqual(r.json('craftDeckCards(draft)'),{ids:[113,114],count:2,dustSpent:cost});assert.equal(r.run('profile.dust'),10000-cost);assert.equal(r.run('profile.owned.length'),before+2);assert.equal(r.run('validateDeck(draft,true)'),'');
 const after=r.json('profile');assert.throws(()=>r.run('craftDeckCards(draft)'),/すべて所持/);assert.deepEqual(r.json('profile'),after);
});

test('insufficient or invalid bulk crafting cannot partially spend or unlock a preset',()=>{
 const r=runtime();r.run('profile.dust=RARITIES[cards[112].rarity].craft;');const before=r.json('profile');
 assert.throws(()=>r.run('craftDeckCards([112,113,114])'),/足りません/);assert.deepEqual(r.json('profile'),before);
 for(const ids of ['[]','[112,112]','[-1,112]','["112"]','Array(41).fill(112)']){assert.throws(()=>r.run('craftDeckCards('+ids+')'),/確認/);assert.deepEqual(r.json('profile'),before);}
});
