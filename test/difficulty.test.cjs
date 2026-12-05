'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const files=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f));
function runtime(){
 const store=new Map();
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,performance,Uint32Array,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),ctx,{filename:f});
 vm.runInContext("initializeCatalog();profile=freshProfile();",ctx);
 return {run:c=>vm.runInContext(c,ctx),store};
}
test('standard difficulty leaves the enemy untouched',()=>{
 const r=runtime();
 const a=r.run("createBattle([],7,{hp:0,power:0,shield:0,energy:0},true,[],5);[e.max,e.power,e.armor,e.shield].join()");
 const b=r.run("difficultySet(0);createBattle([],7,{hp:0,power:0,shield:0,energy:0},true,[],5);[e.max,e.power,e.armor,e.shield].join()");
 assert.equal(a,b);assert.equal(r.run("battle.difficulty"),0);
});
test('higher difficulty strictly strengthens the enemy and grows with stage',()=>{
 const r=runtime();
 const stat=(lv,stage)=>JSON.parse(r.run(`difficultySet(${lv});createBattle([],${stage},{hp:0,power:0,shield:0,energy:0},true,[],5);JSON.stringify({hp:e.max,power:e.power,armor:e.armor})`));
 for(const stage of [1,5,12,40]){const s0=stat(0,stage),s1=stat(1,stage),s2=stat(2,stage);
  assert.ok(s1.hp>s0.hp&&s2.hp>s1.hp,'hp '+stage);assert.ok(s1.power>s0.power&&s2.power>s1.power,'power '+stage);assert.ok(s2.armor>=s1.armor&&s1.armor>=s0.armor);}
 assert.ok(stat(2,40).hp/stat(0,40).hp>stat(2,1).hp/stat(0,1).hp,'ratio grows with stage');
});
test('rewards scale only on higher difficulty, never the gacha economy',()=>{
 const r=runtime();
 const eco=lv=>JSON.parse(r.run(`difficultySet(${lv});createBattle([],3,{hp:0,power:0,shield:0,energy:0},false,[],5);JSON.stringify(battle.economy)`));
 const e0=eco(0),e2=eco(2);
 assert.ok(e2.winXP>e0.winXP&&e2.winGemsCap>e0.winGemsCap);
 for(const k of ['singleCost','tenCost','urPity'])assert.equal(e2[k],e0[k]);
 assert.deepEqual(e2.rarityRates,e0.rarityRates);
 assert.equal(r.run("ECONOMY.winXP"),e0.winXP,'global ECONOMY must not be mutated');
});
test('challenge mode ignores difficulty; settings are sanitized and persisted',()=>{
 const r=runtime();
 assert.equal(r.run("difficultySanitize(9)+','+difficultySanitize('x')+','+difficultySanitize(1)"),'0,0,1');
 r.run("difficultySet(2)");assert.equal(r.store.get('arcana-difficulty-v1'),'{"level":2}');
 assert.equal(r.run("difficultyLoad()"),2);
 r.store.set('arcana-difficulty-v1','{bad');assert.equal(r.run("difficultyLoad()"),0);
 assert.equal(r.run("createBattle([],3,{hp:0,power:0,shield:0,energy:0},true,[],5,null,{level:3,vows:[],special:null});battle.difficulty"),undefined);
 assert.equal(r.run("Number.isFinite(difficultyScale(2,9999).hpPercent)"),true);
});
