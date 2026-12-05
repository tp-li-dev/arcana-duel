'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const source=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-hp.js','cards-slayer-a.js','cards-slayer-b.js','cards-fiend-a.js','cards-fiend-b.js','cards-enabler2.js','faction-kits.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js','inbox.js'].map(name=>fs.readFileSync(path.join(root,'src',name),'utf8')).join('\n');
function runtime(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))};
 const ctx=vm.createContext({console,localStorage:storage,TextEncoder,TextDecoder,AbortController,location:{protocol:'https:',href:'https://example.test/'},setTimeout:()=>0,clearTimeout:()=>{}});
 vm.runInContext(source+'\ninitializeCatalog();profile=freshProfile();',ctx);
 return {run:c=>vm.runInContext(c,ctx),json:c=>JSON.parse(vm.runInContext('JSON.stringify(('+c+'))',ctx))};
}

test('every kit recipe is fixed data: 24 unique existing ids below 4096 (revision-4 kits may use 起点補完篇II cards) that contain the six core cards',()=>{
 const r=runtime();
 const rows=r.json(`starterKitPresets().map(p=>{const core=p.core.map(n=>cards.find(c=>c.name===n).id),fixed=starterKitRecipeIds(core,starterKitId(p));return {id:starterKitId(p),ok:!!fixed&&fixed.length===24&&new Set(fixed).size===24&&fixed.every(i=>Number.isInteger(i)&&i<(starterKitRevision(starterKitId(p))===4?cards.length:FACTION_PRESETS.some(f=>f.id===starterKitId(p))?cards.length:4096)&&cards[i])&&core.every(i=>fixed.includes(i))}})`);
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
