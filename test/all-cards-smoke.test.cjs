'use strict';
// Smoke: every card is executed from BOTH seats, at low and at very high permanent investment,
// and must neither throw nor leave NaN/Infinity/fractional/negative numbers. Complements
// engine-cards.test.cjs (which covers scenarios and specific combos).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),memory=new Map();
const ctx=vm.createContext({console,assert,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},crypto:require('node:crypto').webcrypto,performance,Date,Math,JSON,Uint32Array});
for(const name of ['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js'])vm.runInContext(fs.readFileSync(path.join(root,'src',name),'utf8'),ctx,{filename:name});
const report=vm.runInContext(`
initializeCatalog();profile=freshProfile();
const SMOKE={cards:cards.length,executions:0,unplayable:0,failures:[]};
function check(a,label){for(const [k,v] of Object.entries(a)){if(typeof v==='number'){if(!Number.isFinite(v))throw Error(label+' nonfinite '+k);if(!Number.isInteger(v))throw Error(label+' fractional '+k+'='+v);if(k!=='prevCost'&&v<0)throw Error(label+' negative '+k+'='+v);}}}
const profiles=[['base',{hp:0,power:0,shield:0,energy:0}],['high',{hp:100000,power:5000,shield:50000,energy:200}]];
for(const [pname,up] of profiles)for(const seat of ['player','enemy'])for(const c of cards){
 try{
  createBattle([],1,up,true,[],1000+c.id);
  const me=seat==='player'?p:e,foe=seat==='player'?e:p;
  me.energy=me.cap=Math.max(me.energy,20);me.hand=[c.id,0,7,18];me.deck=[0,7,18,1,13,9];me.discard=[9,8,10];foe.hand=[0,7];foe.deck=[9,8,13];
  battle.phase=seat==='player'?'player':'cpu';
  const playable=canUse(me,c.id),used=use(me,foe,0);
  if(used!==playable)throw Error('canUse mismatch');
  if(!used)SMOKE.unplayable++;else SMOKE.executions++;
  check(p,'player');check(e,'enemy');
  if((p.hp===0||e.hp===0)&&battle.phase!=='done')throw Error('death unresolved');
  if(hookDepth!==0)throw Error('hookDepth leaked '+hookDepth);
 }catch(err){hookDepth=0;SMOKE.failures.push(pname+'/'+seat+'/'+c.id+' '+c.name+': '+err.message);}
}
SMOKE;`,ctx,{timeout:300000});
console.log(JSON.stringify({cards:report.cards,executions:report.executions,unplayable:report.unplayable,failures:report.failures.slice(0,20),failureCount:report.failures.length}));
assert.equal(report.cards,4048);
assert.equal(report.failures.length,0,report.failures.slice(0,5).join('\n'));
