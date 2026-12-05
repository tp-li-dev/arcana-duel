'use strict';
// Resist / sin / smite / growMax enemies: 鉄の苦行僧, 堕ちた聖職者, 巨躯の番人 and boss 神殺しの審判者.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const {runtime}=require('../scripts/benchmark-enemies.cjs');
const root=path.resolve(__dirname,'..');
const r=runtime();
const J=code=>r.json(code);

// sha256 of the lottery and boss table for stages 1-80 (player decks: starter, legacy-only, heal-heavy), recorded on main before the extension.
const BASELINE_DIGEST='7543af447841265b04083dcd8d0449c82e55a3aa89218e58e4f18e20fb72db9b';

test('existing enemy draws and boss rotation are byte-identical to main',()=>{
 const out=J(`(()=>{const rows=[];const decks=[BASE_DECK,cards.filter(c=>c.id<112).slice(0,30).map(c=>c.id),cards.filter(c=>/回復/.test(c.desc)).slice(0,30).map(c=>c.id)];
 for(let stage=1;stage<=80;stage++)for(const [di,deck] of decks.entries())for(const theme of ['poison','heat','frost','energy']){
  const rnd=seededRandom(stage*31+di*7+theme.length);
  for(let k=0;k<6;k++){const pr=chooseEnemyProfile(stage,deck,theme,rnd);rows.push([stage,di,theme,k,pr]);}
  rows.push(['w',stage,di,theme,enemyArchetypeWeights(stage,deck,theme).map(x=>x.weight)]);
 }
 for(let stage=1;stage<=80;stage++)rows.push(['b',stage,bossForStage(stage)?bossForStage(stage).id:null]);
 return rows;})()`);
 assert.equal(crypto.createHash('sha256').update(JSON.stringify(out)).digest('hex'),BASELINE_DIGEST);
 assert.equal(J('ENEMY_ARCHETYPE_IDS.length'),8);assert.equal(J('ENEMY_BOSS_IDS.length'),6);
 assert.equal(J('ENEMY_EXTENDED_FROM'),null);
});

test('new archetypes and boss are sanitised, JSON-safe and stay out of the default lottery',()=>{
 assert.deepEqual(J('sanitizeEnemyProfile({id:"cleric",boss:"judge",phase:2,traits:true,n:3})'),{id:'cleric',boss:'judge',phase:2,traits:true,n:3});
 assert.deepEqual(J('sanitizeEnemyProfile({id:"giant"})'),{id:'giant',boss:'',phase:1,traits:true,n:0});
 assert.equal(J('sanitizeEnemyProfile({id:"evil",boss:"judge"}).id'),'fortress');
 assert.equal(J('sanitizeEnemyProfile({id:"monk",boss:"evil"}).boss'),'');
 assert.deepEqual(J('JSON.parse(JSON.stringify(sanitizeEnemyProfile({id:"monk",boss:"judge"})))'),{id:'monk',boss:'judge',phase:1,traits:true,n:0});
 assert.deepEqual(J('ENEMY_ALL_ARCHETYPE_IDS'),[...J('ENEMY_ARCHETYPE_IDS'),'monk','cleric','giant']);
 assert.deepEqual(J('ENEMY_ALL_BOSS_IDS'),[...J('ENEMY_BOSS_IDS'),'judge']);
});

test('monk: 軽減60%・盾10 at start, resist halves at its own turn start',()=>{
 const start=J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"monk"}));return{resist:e.resist,shield:e.shield,max:e.max,hp:e.hp,sin:e.sin}})()`);
 assert.deepEqual(start,{resist:60,shield:10,max:90,hp:90,sin:0});
 assert.equal(J('(()=>{battle.phase="cpu";begin(e);return e.resist})()'),30);
 const off=J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"monk",traits:false}));return{resist:e.resist,shield:e.shield}})()`);
 assert.deepEqual(off,{resist:0,shield:0});
});

test('giant: 最大HP+40% (filled), 盾15, 装甲+2 at start',()=>{
 const out=J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"giant"}));return{max:e.max,hp:e.hp,shield:e.shield,armor:e.armor}})()`);
 // stage 6 base: max 90, armor floor(5/4)=1
 assert.deepEqual(out,{max:126,hp:126,shield:15,armor:3});
 assert.equal(J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"giant",traits:false}));return e.max})()`),90);
});

test('cleric: 罪4 at start, and its sin becomes poison and debt on you at its turn start',()=>{
 assert.equal(J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"cleric"}));return e.sin})()`),4);
 assert.equal(J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"cleric",traits:false}));return e.sin})()`),0);
 assert.deepEqual(J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"cleric"}));p.poison=0;p.debt=0;battle.phase="cpu";begin(e);return{poison:p.poison,debt:p.debt,sin:e.sin}})()`),{poison:4,debt:2,sin:4});
 assert.deepEqual(J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"cleric"}));p.poison=0;p.debt=0;e.sin=1;battle.phase="cpu";begin(e);return{poison:p.poison,debt:p.debt}})()`),{poison:1,debt:0});
 assert.deepEqual(J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"cleric"}));p.poison=0;p.debt=0;e.sin=0;battle.phase="cpu";begin(e);return{poison:p.poison,debt:p.debt}})()`),{poison:0,debt:0});
 assert.deepEqual(J(`(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"cleric",traits:false}));p.poison=0;p.debt=0;battle.phase="cpu";begin(e);return{poison:p.poison,debt:p.debt}})()`),{poison:0,debt:0});
});

test('judge: 軽減50%, player gets 罪3 at start; phase 2 re-grants 軽減',()=>{
 const start=J(`(()=>{createBattle(BASE_DECK,5,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"fortress",boss:"judge"}));return{resist:e.resist,psin:p.sin,max:e.max,hp:e.hp}})()`);
 // stage 5 base 84, boss x1.15 (same rule as the other bosses)
 assert.deepEqual(start,{resist:50,psin:3,max:Math.floor(84*1.15),hp:Math.floor(84*1.15)});
 assert.equal(J('(()=>{e.resist=0;setHP(e,Math.floor(e.max/2)-1);return[battle.enemyProfile.phase,e.resist]})()')[1],50);
 assert.equal(J('(()=>{e.resist=60;bossPhase2Effects("judge");return e.resist})()'),90,'resist is capped at 90');
 assert.match(J('enemyInfoHTML()'),/神殺しの審判者/);
 assert.match(J('enemyInfoHTML()'),/固有ルール/);
});

test('new enemies finish automatic duels without invalid numbers',()=>{
 for(const id of ['monk','cleric','giant']){const m=J(`measure(${JSON.stringify(id)},6,{id:${JSON.stringify(id)}},4,{})`);assert.equal(m.invalid,0,id);}
 const j=J('measure("judge",10,{id:"fortress",boss:"judge"},4,{})');assert.equal(j.invalid,0);assert.ok(j.phase2>=0);
 const high=J('measure("hi-judge",35,{id:"cleric",boss:"judge"},2,{hp:100000,power:5000,shield:50000,energy:200})');assert.equal(high.invalid,0);
});

// Extended roster: load enemies.js with ENEMY_EXTENDED_FROM replaced, so the default build stays untouched.
const FILES=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','starter-kit-recipes.js','deck-building.js','persistence.js','battle-save.js','draw-assist-data.js','draw-assist.js','enemies.js'];
function load(extendedFrom){
 const memory=new Map();
 const localStorage={getItem:k=>memory.has(k)?memory.get(k):null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
 const ctx=vm.createContext({console,localStorage,crypto:require('node:crypto').webcrypto,performance,Date,Math,JSON,Uint32Array,toast:()=>{}});
 for(const name of FILES){
  let src=fs.readFileSync(path.join(root,'src',name),'utf8');
  if(name==='enemies.js'&&extendedFrom!=null){const before=src;src=src.replace('const ENEMY_EXTENDED_FROM=null;',`const ENEMY_EXTENDED_FROM=${Number(extendedFrom)};`);if(src===before)throw Error('patch missed');}
  vm.runInContext(src,ctx,{filename:name,timeout:20000});
 }
 vm.runInContext(`initializeCatalog();profile=freshProfile();
 function seededRandom(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}`,ctx);
 return{run:code=>vm.runInContext(code,ctx),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx)),memory};
}

test('extended roster is off by default and appears only from the configured stage',()=>{
 const off=load(null);
 assert.equal(off.run('bossForStage(35).id'),'warden');assert.equal(off.run('bossForStage(70).id'),'debtking');
 assert.equal(off.run('enemyArchetypeWeights(90,BASE_DECK,"poison").length'),8);
 const t=load(36);
 assert.equal(t.run('bossForStage(35).id'),'warden','stage 35 is before the extension');
 assert.equal(t.run('bossForStage(70).id'),'judge');
 assert.equal(t.run('enemyArchetypeWeights(35,BASE_DECK,"poison").length'),8);
 assert.equal(t.run('enemyArchetypeWeights(36,BASE_DECK,"poison").length'),11);
 const counts=t.json('(()=>{const rnd=seededRandom(9),c={};for(let i=0;i<3000;i++){const id=pickEnemyArchetype(40,BASE_DECK,"poison",rnd);c[id]=(c[id]||0)+1;}return c})()');
 for(const id of ['monk','cleric','giant'])assert.ok(counts[id]>0,id+' never drawn');
 const before=t.json('(()=>{const rnd=seededRandom(9),c={};for(let i=0;i<3000;i++){const id=pickEnemyArchetype(35,BASE_DECK,"poison",rnd);c[id]=(c[id]||0)+1;}return c})()');
 for(const id of ['monk','cleric','giant'])assert.equal(before[id]||0,0,id+' drawn before the extension');
});

test('new profiles survive a battle save and restore, and bad saved data is sanitised',()=>{
 const t=load(null);
 t.run('createBattle(BASE_DECK,5,{},true,BASE_DECK,77,sanitizeEnemyProfile({id:"cleric",boss:"judge"}))');
 const saved=t.run('saveBattleNow(true)');assert.equal(saved.ok,true);
 const before=t.run('JSON.stringify(battle)');
 const found=t.run('readBattleSave()');assert.ok(found.record,found.error);
 t.run('restoreBattleSave(readBattleSave().record)');
 assert.equal(t.run('JSON.stringify(battle)'),before,'restore changed the snapshot');
 assert.deepEqual(t.json('battle.enemyProfile'),{id:'cleric',boss:'judge',phase:1,traits:true,n:0});
 assert.equal(t.run('e.sin'),4);assert.equal(t.run('e.resist'),50);assert.equal(t.run('p.sin'),3);
 // A tampered save with an unknown boss keeps the valid archetype and drops the boss.
 const record=JSON.parse(t.memory.get('arcana-battle-v1'));record.battle.enemyProfile={id:'giant',boss:'evil',phase:2,traits:true,n:1};
 t.memory.set('arcana-battle-v1',JSON.stringify(record));
 assert.ok(t.run('readBattleSave().record'),'tampered save should still load');
 assert.deepEqual(t.json('readBattleSave().record.battle.enemyProfile'),{id:'giant',boss:'',phase:1,traits:true,n:1});
});
