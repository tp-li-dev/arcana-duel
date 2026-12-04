'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const modules=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','persistence.js','journey.js'].filter(name=>fs.existsSync(path.join(root,'src',name)));
const source=modules.map(name=>fs.readFileSync(path.join(root,'src',name),'utf8')).join('\n');
function runtime(initial={}){
 const data=new Map(Object.entries(initial));const localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value))};
 const ctx=vm.createContext({console,localStorage});vm.runInContext(source+'\ninitializeCatalog();profile=freshProfile();',ctx);
 return {data,run:code=>vm.runInContext(code,ctx),json:code=>JSON.parse(vm.runInContext('JSON.stringify(('+code+'))',ctx))};
}
function won(r,stage=1){r.run('createBattle(BASE_DECK,'+stage+',{},false);battle.phase="done";battle.winner="player";awardBattle(()=>0);');}

test('a fresh player has four ten-pulls and one freely selectable construction kit',()=>{
 const r=runtime();assert.equal(r.run('profile.gems'),2000);assert.equal(r.run('ECONOMY.tenCost'),500);
 assert.equal(r.run('getStarterKitStatus().available'),1);assert.equal(r.run('profile.owned.length'),112);
 r.run('for(let i=0;i<4;i++)gachaDraw(10,"all",()=>0);');assert.equal(r.run('profile.gems'),0);assert.equal(r.run('profile.totalPulls'),40);
});
test('the 400-format gift is one-time, and never refills an existing 4000 balance',()=>{
 const r=runtime();r.run('let old={...freshProfile(),format:"arcana400",version:1,gems:17,pity:49};delete old.acquisitionGift;profile=validateProfile(old);');
 assert.equal(r.run('profile.gems'),817);assert.equal(r.run('profile.pity'),29);assert.equal(r.run('profile.acquisitionGift'),true);
 r.run('saveProfile();profile=loadProfile(localStorage);');assert.equal(r.run('profile.gems'),817);
 r.run('profile.gems=4;profile=validateProfile(JSON.parse(JSON.stringify(profile)));');assert.equal(r.run('profile.gems'),4);
 r.run('profile.gems=100;');assert.equal(r.run('gachaDraw(1,"all",()=>0)[0].rarity'),'legend');
});
test('a normal win funds a full ten-pull plus fragments and one choice reward',()=>{
 const r=runtime();r.run('profile.gems=0;');won(r);
 assert.equal(r.run('profile.gems'),610);assert.equal(r.run('profile.dust'),60);assert.equal(r.run('getPendingReward().offers.length'),3);
 r.run('gachaDraw(10,"all",()=>0);');assert.equal(r.run('profile.gems'),110);assert.equal(r.run('getPendingReward().offers.length'),3);
});
test('normal reward offers are unique unowned R/SR, two thematic and one different theme',()=>{
 const r=runtime();won(r,3);const pending=r.json('getPendingReward()');assert.equal(new Set(pending.offers).size,3);assert.equal(pending.boss,false);assert.equal(pending.stage,3);
 const offered=r.json('getPendingReward().offers.map(id=>({id,rarity:cards[id].rarity,theme:cards[id].theme,owned:isOwned(id)}))');
 assert.equal(offered[0].rarity,'rare');assert.equal(offered[1].rarity,'epic');assert.equal(offered[0].theme,r.run('battle.enemyTheme'));assert.equal(offered[1].theme,r.run('battle.enemyTheme'));assert.notEqual(offered[2].theme,r.run('battle.enemyTheme'));
 assert.ok(offered.every(c=>!c.owned&&['rare','epic'].includes(c.rarity)));
 r.run('getPendingReward().offers.length=0;');assert.equal(r.run('profile.pendingReward.offers.length'),3);
});
test('every fifth stage awards three UR choices and enhanced currency only on victory',()=>{
 for(const stage of [5,10,9995]){const r=runtime();won(r,stage);const reward=r.json('battle.reward');assert.equal(reward.gems,1200);assert.equal(reward.dust,150);assert.equal(reward.boss,true);assert.equal(reward.offers.length,3);assert.ok(r.json('getPendingReward().offers.map(id=>cards[id].rarity)').every(x=>x==='legend'));}
 const r=runtime();r.run('createBattle(BASE_DECK,5,{},false);battle.phase="done";battle.winner="enemy";awardBattle();');assert.equal(r.run('battle.reward.gems'),150);assert.equal(r.run('battle.reward.dust'),20);assert.equal(r.run('getPendingReward()'),null);
});
test('normal stage rewards grow to the advertised cap without becoming boss rewards',()=>{
 for(const [stage,gems]of [[1,610],[19,790],[31,900],[9999,900]]){const r=runtime();won(r,stage);assert.equal(r.run('battle.reward.gems'),gems);assert.equal(r.run('battle.reward.dust'),60);}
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
 const r=runtime();r.run('profile.owned=cards.map(c=>c.id);');won(r,5);const offers=r.json('getPendingReward().offers');assert.equal(new Set(offers).size,3);r.run('claimBattleCard('+offers[0]+');');assert.equal(r.run('profile.dust'),300);assert.equal(r.run('getPendingReward()'),null);
});
test('a pending choice is never replaced by another battle or a trial reward',()=>{
 const r=runtime();won(r,1);const expected=r.json('getPendingReward()');won(r,2);assert.deepEqual(r.json('getPendingReward()'),expected);assert.deepEqual(r.json('battle.reward.offers'),[]);
 const before=r.json('profile');r.run('createBattle(BASE_DECK,5,{},true);battle.phase="done";battle.winner="player";awardBattle();');assert.deepEqual(r.json('profile'),before);assert.equal(r.run('battle.reward.gems'),0);assert.equal(r.run('battle.reward.dust'),0);
});
test('construction kits give six core cards and a legal 24-card owned deck without overwriting saved slots',()=>{
 const r=runtime();r.run('profile.decks=Array.from({length:12},(_,i)=>({id:"deck-"+i,name:"保存"+i,cards:[...BASE_DECK]}));profile.activeDeck="deck-0";');const before=r.json('profile.decks');
 const kit=r.json('claimStarterKit("poison")');assert.equal(kit.cards.length,6);assert.equal(kit.grantedIDs.length,6);assert.equal(kit.deck.length,24);assert.equal(new Set(kit.deck).size,24);assert.equal(r.run('validateDeck('+JSON.stringify(kit.deck)+',true)'),'');assert.deepEqual(r.json('profile.decks'),before);assert.equal(r.run('profile.activeDeck'),'deck-0');assert.equal(r.run('profile.claimedKits[0]'),'poison');assert.equal(kit.remaining,0);
});
test('kit entitlement grows every three wins and an already claimed kit cannot consume it twice',()=>{
 const r=runtime();r.run('claimStarterKit(0);profile.wins=2;');assert.equal(r.run('getStarterKitStatus().available'),0);const before=r.json('profile');assert.throws(()=>r.run('claimStarterKit(1)'),/3勝/);assert.deepEqual(r.json('profile'),before);
 r.run('profile.wins=3;');assert.equal(r.run('getStarterKitStatus().available'),1);assert.throws(()=>r.run('claimStarterKit(0)'),/受取済み/);assert.equal(r.run('getStarterKitStatus().available'),1);r.run('claimStarterKit(1);');assert.equal(r.run('getStarterKitStatus().available'),0);r.run('profile.wins=6;');assert.equal(r.run('getStarterKitStatus().available'),1);
});
test('all current kit identities are distinct, claimable and persist across saves',()=>{
 const r=runtime();r.run('profile.wins=999;');const total=r.run('EXPANSION_PRESETS.length');assert.equal(r.run('getStarterKitStatus().available'),total);
 for(let i=0;i<total;i++){const kit=r.json('claimStarterKit('+i+')');assert.equal(kit.cards.length,6);assert.equal(r.run('validateDeck('+JSON.stringify(kit.deck)+',true)'),'');}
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
 const r=runtime();r.run('profile.owned.push(...cards.filter(c=>c.theme==="poison"&&c.rarity==="legend").map(c=>c.id));profile.pity=29;');const draw=r.json('gachaDraw(1,"poison",()=>0)[0]');assert.equal(draw.rarity,'legend');assert.equal(draw.isNew,true);assert.notEqual(r.run('cards['+draw.id+'].theme'),'poison');
});
