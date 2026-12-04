const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function runtime(){
 const context=vm.createContext({console,Date,Math});
 const files=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js'];
 vm.runInContext(files.map(file=>fs.readFileSync(path.join(__dirname,'../src',file),'utf8')).join('\n'),context);
 return {run:s=>vm.runInContext(s,context,{timeout:1500}),json:s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',context,{timeout:1500}))};
}
test('investment beyond every old cap survives payment, effects and next-turn refill',()=>{
 const r=runtime();r.run('createBattle([7,18],8,{hp:5000,power:5000,shield:5000,energy:5000},true,[],123)');
 assert.deepEqual(r.json('[p.max,p.power,p.armor,p.shield,p.energy,p.cap]'),[15060,5000,5000,5000,5003,5003]);
 r.run("mana(p,-2);gain(p,'power',3);gain(p,'shield',7);normalize(p)");
 assert.deepEqual(r.json('[p.energy,p.power,p.shield]'),[5001,5003,5007]);
 r.run('p.hand=[7];use(p,e,0)');assert.ok(r.run('p.shield')>5007);assert.equal(r.run('p.energy'),5000);
 r.run('finish(p);battle.round++;begin(p)');
 assert.deepEqual(r.json('[p.armor,p.shield,p.energy]'),[5000,5000,5004]);
});
test('spending all invested shield consumes it all instead of stopping at999',()=>{
 const r=runtime();r.run('createBattle([],1,{shield:5000},true,[],123)');
 assert.equal(r.run("spend(p,'shield',p.shield)"),5000);assert.equal(r.run('p.shield'),0);
});
test('uninvested card reserves retain existing resource rules',()=>{
 const r=runtime();r.run("createBattle([],1,{},true,[],123);mana(p,10000);gain(p,'power',10000);gain(p,'shield',10000);normalize(p)");
 assert.deepEqual(r.json('[p.energy,p.power,p.shield]'),[20,200,999]);
});
test('high permanent power affects damage rather than collapsing to200',()=>{
 const r=runtime();r.run('createBattle([],300,{power:2000},true,[],123);p.hand=[0];use(p,e,0)');
 assert.equal(r.run('battle.winner'),'player');assert.equal(r.run('p.power'),2000);
});
test('AI simulation and retention forecasts preserve invested snapshots',()=>{
 const r=runtime();r.run('createBattle([0,7,18],8,{hp:500,power:300,shield:2000,energy:30},true,[0,7],123)');
 const before=r.run('JSON.stringify(battle)');r.run('chooseAI(p,e);chooseAIHolds(p,e)');
 assert.equal(r.run('JSON.stringify(battle)'),before);assert.equal(r.run('p.energy'),33);
});
test('damage and recovery work at HP amounts beyond the former1e9 clamp',()=>{
 const r=runtime();r.run('createBattle([],1,{hp:1000000000},true,[],123)');
 assert.equal(r.run('hurt(p,1500000000)'),1500000000);
 assert.equal(r.run('heal(p,1500000000)'),1500000000);
 assert.equal(r.run('p.hp'),3000000060);
});
test('prime HP effects are exact and bounded near the safe-integer limit',()=>{
 const r=runtime();
 // Fixed oracle values also verified with SymPy; includes strong pseudoprimes.
 for(const [n,expected]of [[2,true],[1,false],[97,true],[561,false],[3215031751,false],[341550071728321,false],[9007199254740881,true],[9007199254740991,false]])assert.equal(r.run('isPrimeInteger('+n+')'),expected,String(n));
 r.run("createBattle([],1,{},true,[],123);p.max=p.hp=9007199254740881;p.energy=20;p.hand=[cards.find(c=>c.name==='素数の貯蓄').id];use(p,e,0)");
 assert.equal(r.run('p.omen'),5);assert.equal(r.run('p.energy'),20);
 assert.equal(r.run('isPrimeInteger(Infinity)||isPrimeInteger(NaN)||isPrimeInteger(2.5)'),false);
});

test('original permanent buffs still add above high investment without changing uninvested caps',()=>{
 const r=runtime();r.run('createBattle([],1,{power:5000,shield:5000,energy:10},true,[],123);p.hand=[13,14,17];use(p,e,0);use(p,e,0);use(p,e,0)');
 assert.deepEqual(r.json('[p.power,p.armor,p.regen]'),[5003,5003,5]);
 r.run('createBattle([],1,{energy:10},true,[],123);p.power=199;p.armor=98;p.hand=[13,14,17];use(p,e,0);use(p,e,0);use(p,e,0)');
 assert.deepEqual(r.json('[p.power,p.armor,p.regen]'),[200,99,5]);
});
