'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {runtime}=require('../scripts/benchmark-presets.cjs');
function setup(){const r=runtime();r.run(`profile=freshProfile();function lrId(n){return cards.find(c=>c.name===n).id;}function lrFresh(){createBattle(BASE_DECK,1,{},true,BASE_DECK,4242);p.hand=[];p.deck=[0,7,9,18,22];e.hp=e.max=10000000;}`);return r;}
test('vault enables high mana and exactly carries unused energy once across turns; ordinary cap unchanged',()=>{
 const r=setup();r.run('lrFresh();p.energy=15;mana(p,100);');assert.equal(r.json('p.energy'),20);
 r.run('p.hand=[lrId("貯魔の定期預金")];p.energy=3;use(p,e,0);');
 assert.deepEqual(r.json('[p.manaVault,p.energy,p.shield,resourceLimit(p,"energy")]'),[true,6,8,1000]);
 r.run('mana(p,300);finish(p);');assert.deepEqual(r.json('[p.energy,p.manaStored]'),[0,306]);
 r.run('battle.round++;begin(p);');assert.deepEqual(r.json('[p.energy,p.manaStored,p.cap]'),[310,0,310]);
 r.run('resetEffects(p);normalize(p);');assert.deepEqual(r.json('[p.manaVault??null,p.manaStored??null,p.energy]'),[null,null,20]);
});
test('chosen integer mana controls damage and retains unused mana; forecasts are exact and non-mutating',()=>{
 const r=setup();r.run('lrFresh();openManaVault(p);p.energy=1000;p.hand=[lrId("魔力の終焉")];var saved=JSON.stringify(battle);var forecast=predictCardOutcome(0,800);');
 assert.equal(r.json('JSON.stringify(battle)===saved'),true);
 assert.equal(r.json('forecast.enemy.delta.hp'),-4812);
 assert.equal(r.json('forecast.player.after.energy'),188);
 assert.equal(r.json('forecast.player.after.shield'),999);
 for(const x of [-1,989,1.5,Infinity,NaN,'1']){const val=typeof x==='string'?JSON.stringify(x):String(x);assert.equal(r.json('use(p,e,0,'+val+')'),false);}
 assert.equal(r.json('JSON.stringify(battle)===saved'),true);
 assert.equal(r.json('use(p,e,0,800)'),true);
 assert.deepEqual(r.json('[e.max-e.hp,p.energy,p.shield]'),[4812,188,999]);
 r.run('lrFresh();p.energy=20;p.hand=[lrId("魔力の終焉")];use(p,e,0,0);');assert.deepEqual(r.json('[e.max-e.hp,p.energy]'),[12,8]);
 r.run('lrFresh();p.energy=20;p.hand=[0];');assert.equal(r.json('use(p,e,0,1)'),false);
});
test('squared and linear power scale safely at the technical maximum',()=>{
 const r=setup();r.run('lrFresh();p.permanent.energy=Number.MAX_SAFE_INTEGER;openManaVault(p);p.energy=Number.MAX_SAFE_INTEGER;e.hp=e.max=Number.MAX_SAFE_INTEGER;p.hand=[lrId("終端の大放流")];use(p,e,0,Number.MAX_SAFE_INTEGER-3);');
 assert.deepEqual(r.json('[p.energy,e.hp,battle.phase]'),[0,0,'done']);
});
test('four distinct advanced recipes each have 24 existing cards, LR finishers and mana supply',()=>{
 const r=setup();const rows=r.json(`LR_DECK_PRESETS.map(d=>{const deck=lrDeckRecipe(d.id);return {id:d.id,n:deck.length,unique:new Set(deck).size,lr:deck.filter(i=>cards[i].rarity==='mythic').length,vault:deck.includes(lrId('貯魔の定期預金'))&&deck.includes(lrId('代償の魔導炉')),valid:validateDeck(deck,false)===''};})`);
 assert.equal(rows.length,4);for(const row of rows){assert.equal(row.n,24);assert.equal(row.unique,24);assert.ok(row.lr>=2&&row.vault&&row.valid,row.id);}
 assert.equal(r.json('starterKitPresets().length'),37);
 assert.equal(r.json('cards.filter(isLRRebalancedCard).length'),11);
 assert.equal(r.json('cards.filter(c=>c.variableMana).length'),8);
 assert.equal(r.json(`cards.filter(c=>isLRRebalancedCard(c)&&(c.theme==='numeric'||c.tags.includes('numeric')||['numeric','confluence-scar-arithmetic'].some(id=>STARTER_KIT_RECIPES[id].includes(c.name)))).length`),0);
});
test('PvP chosen mana uses the same engine, validates amount and synchronizes both seats',()=>{
 const r=setup();r.run(fs.readFileSync(path.resolve(__dirname,'../src/friend-pvp.js'),'utf8'));
 r.run(`var a=friendCreate([lrDeckRecipe('lr-arcane'),lrDeckRecipe('lr-fiend')],124),b;friendContext(a,()=>{openManaVault(p);p.energy=40;p.hand=[lrId('魔力の終焉')];e.hp=e.max=10000;});b=copy(a);var tx=friendActionPacket(a,0,{kind:'play',index:0,extraMana:20});`);
 assert.throws(()=>r.run("friendActionPacket(a,0,{kind:'play',index:0,extraMana:29})"),/実行/);
 assert.throws(()=>r.run("friendActionPacket(a,0,{kind:'play',index:0,extraMana:-1})"),/不正/);
 assert.equal(r.json('friendHash(friendReceiveAction(b,tx.packet,0))===friendHash(tx.next)'),true);
 assert.deepEqual(r.json('[tx.next.p.energy,tx.next.e.hp,tx.next.p.shield]'),[8,9868,60]);
});
test('vault snapshots accept valid fields and reject malformed values',()=>{
 const r=setup();r.run(fs.readFileSync(path.resolve(__dirname,'../src/battle-save.js'),'utf8'));
 r.run('lrFresh();openManaVault(p);p.manaStored=123;');
 assert.doesNotThrow(()=>r.run('validateSavedFighter(copy(p),"p")'));
 assert.throws(()=>r.run('validateSavedFighter({...copy(p),manaStored:1001},"p")'),/貯蔵/);
 assert.throws(()=>r.run('validateSavedFighter({...copy(p),manaVault:"yes"},"p")'),/貯蔵/);
});

test('version-3 battle snapshots retain the vault and older ordinary battle snapshots remain version 1',()=>{
 const r=setup();r.run(fs.readFileSync(path.resolve(__dirname,'../src/battle-save.js'),'utf8'));
 r.run('lrFresh();p.hand=[0];p.energy=3;use(p,e,0);');
 assert.equal(r.json('saveBattleNow(true).ok'),true);assert.equal(r.json('readBattleSave().record.version'),1);
 r.run('openManaVault(p);p.energy=312;');
 assert.equal(r.json('saveBattleNow(true).ok'),true);assert.equal(r.json('readBattleSave().record.version'),3);
 r.run('var savedBattle=readBattleSave().record;var originalEnergy=p.energy;p.energy=0;restoreBattleSave(savedBattle);');
 assert.deepEqual(r.json('[p.manaVault,p.energy,p.manaStored]'),[true,312,0]);
});
