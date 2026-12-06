'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const source=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-hp.js','cards-slayer-a.js','cards-slayer-b.js','cards-fiend-a.js','cards-fiend-b.js','cards-enabler2.js','cards-apex.js','cards-allinone.js','cards-lr.js','cards-w-blood-1.js','cards-w-blood-2.js','cards-w-blood-3.js','cards-w-bomb-1.js','cards-w-bomb-2.js','cards-w-bomb-3.js','cards-w-chain-1.js','cards-w-chain-2.js','cards-w-chain-3.js','cards-w-charge-1.js','cards-w-charge-2.js','cards-w-charge-3.js','cards-w-debt-1.js','cards-w-debt-2.js','cards-w-debt-3.js','cards-w-energy-1.js','cards-w-energy-2.js','cards-w-energy-3.js','cards-w-fiend-1.js','cards-w-fiend-2.js','cards-w-fiend-3.js','cards-w-frost-1.js','cards-w-frost-2.js','cards-w-frost-3.js','cards-w-gen-1.js','cards-w-gen-10.js','cards-w-gen-2.js','cards-w-gen-3.js','cards-w-gen-4.js','cards-w-gen-5.js','cards-w-gen-6.js','cards-w-gen-7.js','cards-w-gen-8.js','cards-w-gen-9.js','cards-w-grave-1.js','cards-w-grave-2.js','cards-w-grave-3.js','cards-w-heal-1.js','cards-w-heal-2.js','cards-w-heal-3.js','cards-w-heat-1.js','cards-w-heat-2.js','cards-w-heat-3.js','cards-w-numeric-1.js','cards-w-numeric-2.js','cards-w-numeric-3.js','cards-w-omen-1.js','cards-w-omen-2.js','cards-w-omen-3.js','cards-w-poison-1.js','cards-w-poison-2.js','cards-w-poison-3.js','cards-w-rift-1.js','cards-w-rift-2.js','cards-w-rift-3.js','cards-w-shield-1.js','cards-w-shield-2.js','cards-w-shield-3.js','cards-w-slayer-1.js','cards-w-slayer-2.js','cards-w-slayer-3.js','cards-w-summon-1.js','cards-w-summon-2.js','cards-w-summon-3.js','faction-kits.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js','inbox.js'].map(name=>fs.readFileSync(path.join(root,'src',name),'utf8')).join('\n');
function runtime(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))};
 const ctx=vm.createContext({console,localStorage:storage,TextEncoder,TextDecoder,AbortController,location:{protocol:'https:',href:'https://example.test/'},setTimeout:()=>0,clearTimeout:()=>{}});
 vm.runInContext(source+'\ninitializeCatalog();profile=freshProfile();',ctx);
 return {run:c=>vm.runInContext(c,ctx),json:c=>JSON.parse(vm.runInContext('JSON.stringify(('+c+'))',ctx))};
}

test('every kit recipe is fixed data: 24 unique existing ids below 4096 (revision-4 kits may use 起点補完篇II cards) that contain the six core cards',()=>{
 const r=runtime();
 const rows=r.json(`starterKitPresets().map(p=>{const core=p.core.map(n=>cards.find(c=>c.name===n).id),fixed=starterKitRecipeIds(core,starterKitId(p));return {id:starterKitId(p),ok:!!fixed&&fixed.length===24&&new Set(fixed).size===24&&fixed.every(i=>Number.isInteger(i)&&i<(starterKitRevision(starterKitId(p))>=4?cards.length:FACTION_PRESETS.some(f=>f.id===starterKitId(p))?cards.length:4096)&&cards[i])&&core.every(i=>fixed.includes(i))}})`);
 assert.equal(rows.length,37);
 for(const row of rows)assert.ok(row.ok,row.id);
});

test('recipes are deterministic and the recipe table covers exactly the shipped kits',()=>{
 const r=runtime();
 assert.deepEqual(r.json('Object.keys(STARTER_KIT_RECIPES).sort()'),r.json('starterKitPresets().map(starterKitId).sort()'));
 const code='starterKitPresets().map(p=>buildStarterKitRecipe(p.core.map(n=>cards.find(c=>c.name===n).id),p.theme,starterKitId(p)))';
 assert.deepEqual(r.json(code),r.json(code));
});

test('a missing recipe falls back to the legacy builder instead of failing',()=>{
 const r=runtime();
 const len=r.json('(()=>{const p=starterKitPresets()[0],core=p.core.map(n=>cards.find(c=>c.name===n).id);return buildStarterKitRecipe(core,p.theme,"no-such-kit").length})()');
 assert.equal(len,24);
});

function migrate(r,kits){r.run(`profile.originVersion=4;profile.claimedKits=${JSON.stringify(kits)};profile.kitRevisions={};profile.inbox=normalizeInbox(undefined,profile);saveProfile();`);}

test('players who claimed a kit before revision 3 get one improved-kit message; double claim and save failure are safe',()=>{
 const r=runtime();migrate(r,['poison','summon-spirit']);
 const mail=r.json('getInboxView().items.find(i=>i.id===INBOX_KIT_V3_ID)');
 assert.ok(mail&&mail.claimable&&mail.kitIds.length===2&&mail.rewards.cards.length>0);
 assert.match(mail.body,/申し訳/);
 assert.ok(mail.rewards.cards.every(id=>id<4096));
 const before=r.json('profile');
 r.run('globalThis.realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_KIT_V3_ID)'),/保存できなかった/);
 assert.deepEqual(r.json('profile'),before);
 r.run('localStorage.setItem=globalThis.realSave;');
 const res=r.json('claimInboxMessage(INBOX_KIT_V3_ID)');
 assert.deepEqual(res.cards,mail.rewards.cards);
 assert.equal(r.run('profile.dust'),before.dust);assert.deepEqual(r.json('profile.decks'),before.decks);
 assert.equal(r.run('profile.kitRevisions.poison'),r.run('STARTER_KIT_REVISION'));
 r.run('profile=loadProfile(localStorage);');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_KIT_V3_ID)'),/受取済み/);
 assert.equal(r.run("getInboxView().items.filter(i=>i.claimable&&i.kind==='kits').length"),0);
});

test('a profile with no claimed kits, or kits already upgraded elsewhere, sees no claimable kit message',()=>{
 const r=runtime();migrate(r,[]);
 assert.equal(r.run('getInboxView().items.some(i=>i.id===INBOX_KIT_V3_ID)'),false);
 migrate(r,['poison']);r.run('profile.kitRevisions={poison:STARTER_KIT_REVISION};saveProfile();');
 assert.equal(r.run('getInboxView().items.some(i=>i.id===INBOX_KIT_V3_ID&&i.claimable)'),false);
});

test('claiming a kit grants its fixed recipe and records the current revision',()=>{
 const r=runtime();
 r.run('profile.gems=1e6;profile.dust=1e6;');
 r.run('claimStarterKit("poison");');
 const ids=r.json('profile.owned');
 const recipe=r.json('(()=>{const p=starterKitPresets().find(x=>starterKitId(x)==="poison");return buildStarterKitRecipe(p.core.map(n=>cards.find(c=>c.name===n).id),p.theme,"poison")})()');
 assert.ok(recipe.every(id=>ids.includes(id)));
 assert.equal(r.run('profile.kitRevisions.poison'),r.run('STARTER_KIT_REVISION'));
});

test('revision 5: re-tuned kits are compensated once through the inbox; unchanged kits are untouched',()=>{
 const r=runtime();migrate(r,['charge','poison','slayer-brand']);
 r.run('profileTransaction(()=>{profile.kitRevisions={charge:3,poison:3,"slayer-brand":3};});saveProfile();profile=loadProfile(localStorage);');
 assert.deepEqual(r.json('inboxOutdatedKits(5)').sort(),['charge']);
 const mail=r.json('getInboxView().items.find(i=>i.id===INBOX_KIT_V5_ID)');
 assert.ok(mail&&mail.claimable&&mail.kitIds.length===1&&mail.rewards.cards.length>0);
 assert.equal(r.json('profile.kitRevisions.poison'),3);
 const before=r.json('profile'),claimedBefore=before.claimedKits.length;
 const res=r.json('claimInboxMessage(INBOX_KIT_V5_ID)');assert.ok(res.cards.length>0);
 assert.equal(r.json('profile.kitRevisions.charge'),5);assert.equal(r.json('profile.claimedKits.length'),claimedBefore);
 assert.equal(r.json('profile.dust'),before.dust);
 assert.throws(()=>r.run('claimInboxMessage(INBOX_KIT_V5_ID)'),/受取済み/);
 assert.deepEqual(r.json('inboxOutdatedKits(5)'),[]);
});

test('revision 6 compensation for an existing claimed kit does not replace saved decks',()=>{
 const r=runtime();migrate(r,['slayer-brand','numeric']);
 r.run('profile.kitRevisions={"slayer-brand":5,numeric:3};saveProfile();profile=loadProfile(localStorage);');
 const mail=r.json('getInboxView().items.find(i=>i.id===INBOX_KIT_V6_ID)');
 assert.ok(mail.claimable);assert.deepEqual(mail.kitIds,['slayer-brand']);
 const decks=r.json('profile.decks'),before=r.json('profile.claimedKits');
 r.run('claimInboxMessage(INBOX_KIT_V6_ID);profile=loadProfile(localStorage);');
 assert.deepEqual(r.json('profile.decks'),decks);assert.deepEqual(r.json('profile.claimedKits'),before);
 assert.equal(r.run('profile.kitRevisions["slayer-brand"]'),6);
 assert.equal(r.run('profile.kitRevisions.numeric'),3);
 assert.throws(()=>r.run('claimInboxMessage(INBOX_KIT_V6_ID)'),/受取済み/);
});
test('rebalance compensates only cards already owned at migration, once, with atomic save rollback',()=>{
 const r=runtime();r.run(`const old=copy(profile);delete old.rebalanceEligible;old.owned.push(...cards.filter(isRebalancedCard).slice(0,3).map(c=>c.id));profile=validateProfile(old);saveProfile();`);
 const eligible=r.json('profile.rebalanceEligible');assert.equal(eligible.length,3);
 const before=r.json('profile');const dust=r.run('rebalanceCompensation(profile).dust');
 assert.ok(dust>0);assert.equal(r.run('getInboxView().items.find(i=>i.id===INBOX_REBALANCE_ID).rewards.dust'),dust);
 r.run('globalThis.realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_REBALANCE_ID)'),/保存できなかった/);assert.deepEqual(r.json('profile'),before);
 r.run('localStorage.setItem=globalThis.realSave;profile.owned.push(cards.filter(isRebalancedCard)[4].id);saveProfile();profile=loadProfile(localStorage);');
 assert.deepEqual(r.json('profile.rebalanceEligible'),eligible);
 r.run('claimInboxMessage(INBOX_REBALANCE_ID);profile=loadProfile(localStorage);');
 assert.equal(r.run('profile.dust'),before.dust+dust);assert.deepEqual(r.json('profile.decks'),before.decks);
 assert.throws(()=>r.run('claimInboxMessage(INBOX_REBALANCE_ID)'),/受取済み/);
 const fresh=runtime();assert.equal(fresh.run('getInboxView().items.some(i=>i.id===INBOX_REBALANCE_ID)'),false);
});

test('LR revision compensation uses a distinct migration snapshot and one-time receipt',()=>{
 const r=runtime();r.run(`const old=copy(profile);delete old.lrRebalanceEligible;old.owned.push(...cards.filter(isLRRebalancedCard).slice(0,3).map(c=>c.id));profile=validateProfile(old);saveProfile();`);
 const before=r.json('profile'),eligible=r.json('profile.lrRebalanceEligible');
 assert.equal(eligible.length,3);
 const compensation=r.run('lrRebalanceCompensation(profile).dust');
 assert.equal(r.run('getInboxView().items.find(i=>i.id===INBOX_LR_REBALANCE_ID).rewards.dust'),compensation);
 r.run('globalThis.realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_LR_REBALANCE_ID)'),/保存できなかった/);
 assert.deepEqual(r.json('profile'),before);
 r.run('localStorage.setItem=globalThis.realSave;claimInboxMessage(INBOX_LR_REBALANCE_ID);profile=loadProfile(localStorage);');
 assert.equal(r.run('profile.dust'),before.dust+compensation);
 assert.deepEqual(r.json('profile.decks'),before.decks);
 assert.throws(()=>r.run('claimInboxMessage(INBOX_LR_REBALANCE_ID)'),/受取済み/);
});

test('revision 7: strengthened 邪神 kits are compensated once through the inbox, separately from earlier revisions',()=>{
 const r=runtime();migrate(r,['fiend-sin','poison','fiend-curse']);
 r.run('profileTransaction(()=>{profile.kitRevisions={"fiend-sin":5,poison:3,"fiend-curse":5};});saveProfile();profile=loadProfile(localStorage);');
 assert.deepEqual(r.json('inboxOutdatedKits(7)').sort(),['fiend-curse','fiend-sin']);
 const mail=r.json('getInboxView().items.find(i=>i.id===INBOX_KIT_V7_ID)');
 assert.ok(mail&&mail.claimable&&mail.kitIds.length===2&&mail.rewards.cards.length>0);
 const before=r.json('profile'),count=before.claimedKits.length;
 assert.ok(r.json('claimInboxMessage(INBOX_KIT_V7_ID)').cards.length>0);
 assert.equal(r.json('profile.kitRevisions["fiend-sin"]'),7);assert.equal(r.json('profile.claimedKits.length'),count);assert.equal(r.json('profile.dust'),before.dust);
 assert.throws(()=>r.run('claimInboxMessage(INBOX_KIT_V7_ID)'),/受取済み/);
});
