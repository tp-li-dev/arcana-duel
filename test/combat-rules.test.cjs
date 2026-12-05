'use strict';
// Percent damage reduction (resist), sin (罪) and divine punishment (smite).
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const files=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f));
function runtime(){
 const store=new Map();
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,performance,Uint32Array,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),ctx,{filename:f});
 vm.runInContext("initializeCatalog();profile=freshProfile();function fresh(){createBattle([],1,{hp:0,power:0,shield:0,energy:0},true,[],777);p.hand=[];e.hand=[];p.deck=[];e.deck=[];return {p,e}}",ctx);
 return {run:code=>vm.runInContext(code,ctx)};
}
test('resist cuts normal damage by a percentage and never below 1',()=>{
 const r=runtime();
 assert.equal(r.run("fresh();e.resist=50;hurt(e,20);60-e.hp"),10);
 assert.equal(r.run("fresh();e.resist=90;hurt(e,5);60-e.hp"),1,'a hit always does at least 1');
 assert.equal(r.run("fresh();e.resist=50;hurt(e,1);60-e.hp"),1);
 assert.equal(r.run("fresh();hurt(e,20);60-e.hp"),20,'no resist means no change');
});
test('resist applies after shield and to attacks, but not to force damage',()=>{
 const r=runtime();
 assert.equal(r.run("fresh();e.resist=50;e.shield=10;hit(p,e,30,false);60-e.hp"),10,'30 - shield 10 = 20, halved');
 assert.equal(r.run("fresh();e.resist=90;force(e,20);60-e.hp"),20,'force ignores resist');
});
test('resist is capped at 90 and halves at the owner\'s turn start',()=>{
 const r=runtime();
 assert.equal(r.run("fresh();gain(p,'resist',500);p.resist"),90);
 assert.equal(r.run("fresh();gain(p,'resist',80);p.resist=80;begin(p);p.resist"),40);
 assert.equal(r.run("fresh();p.resist=1;begin(p);p.resist"),0);
});
test('smite consumes the target\'s sin and ignores shield and resist',()=>{
 const r=runtime();
 assert.equal(r.run("fresh();e.sin=5;e.shield=99;e.resist=90;smite(p,e,4,2);60-e.hp"),14,'4 + 5×2');
 assert.equal(r.run("fresh();e.sin=5;smite(p,e,4,2);e.sin"),0,'sin is spent');
 assert.equal(r.run("fresh();e.sin=5;smite(p,e,4,2,true);e.sin"),5,'keep leaves sin');
 assert.equal(r.run("fresh();smite(p,e,4,2);60-e.hp"),4,'no sin: base only');
});
test('huge values stay finite integers',()=>{
 const r=runtime();
 const out=r.run("fresh();e.sin=1e15;e.max=e.hp=Number.MAX_SAFE_INTEGER;smite(p,e,Number.MAX_SAFE_INTEGER,999);normalize(e);[Number.isFinite(e.hp),Number.isInteger(e.hp),e.hp>=0,Number.isInteger(e.sin)].join()");
 assert.equal(out,'true,true,true,true');
});
test('rules and snapshots carry resist and sin',()=>{
 const r=runtime();
 assert.equal(r.run("fresh();rule(p,'start','resist',30);rule(p,'start','sin',2);begin(p);p.resist+':'+p.sin"),'30:2','start rules apply after the halving');
});
test('resetEffects clears them and the AI sees them',()=>{
 const r=runtime();
 assert.equal(r.run("fresh();p.resist=40;p.sin=3;resetEffects(p);p.resist+p.sin"),0);
 assert.ok(r.run("fresh();(()=>{const b0=valueState(p,e);p.resist=50;return valueState(p,e)>b0})()"));
 assert.ok(r.run("fresh();(()=>{const b0=valueState(p,e);e.sin=5;return valueState(p,e)>b0})()"));
});
test('growMax raises max HP (and fills), shrinkMax and payLife stay sane',()=>{
 const r=runtime();
 assert.equal(r.run("fresh();p.hp=30;growMax(p,10);p.max+':'+p.hp"),'70:40');
 assert.equal(r.run("fresh();p.hp=30;growMax(p,10,false);p.max+':'+p.hp"),'70:30');
 assert.equal(r.run("fresh();shrinkMax(p,200);p.max+':'+p.hp"),'1:1');
 assert.equal(r.run("fresh();p.hp=5;payLife(p,99);p.hp"),1,'payLife never kills');
 assert.equal(r.run("fresh();growMax(p,Number.MAX_SAFE_INTEGER);Number.isSafeInteger(p.max)&&p.hp<=p.max"),true);
});
