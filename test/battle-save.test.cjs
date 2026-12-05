'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const FILES=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','starter-kit-recipes.js','deck-building.js','persistence.js','battle-save.js','draw-assist-data.js','draw-assist.js'];
function load(){
 const memory=new Map(),flags={failSet:false,failRemove:false,toasts:[]};
 const localStorage={getItem:k=>memory.has(k)?memory.get(k):null,setItem(k,v){if(flags.failSet)throw Error('quota');memory.set(k,String(v));},removeItem(k){if(flags.failRemove)throw Error('blocked');memory.delete(k);}};
 const ctx=vm.createContext({console,localStorage,crypto:require('node:crypto').webcrypto,performance,Date,Math,JSON,Uint32Array,toast:m=>flags.toasts.push(m)});
 for(const name of FILES)vm.runInContext(fs.readFileSync(path.join(root,'src',name),'utf8'),ctx,{filename:name,timeout:20000});
 vm.runInContext(`initializeCatalog();profile=freshProfile();
 // Deterministic scripted play: first affordable card, otherwise end the turn. CPU uses the real AI.
 function playerStep(){for(let i=0;i<p.hand.length;i++)if(canUse(p,p.hand[i])){use(p,e,i);return true;}return false;}
 function endTurn(){battle.phase='cpu';finish(p);if(checkWinner())return;begin(e);if(battle.phase==='done')return;
  for(let k=0;k<24;k++){const move=chooseAI();if(!move){if(tacticalDraw(e))continue;break;}use(e,p,move.index);if(battle.phase==='done')return;}
  finish(e);if(checkWinner())return;battle.round++;battle.phase='player';begin(p);}
 function advance(actions){for(let n=0;n<actions&&battle.phase!=='done';n++){if(battle.phase==='player'&&playerStep()){if(battle.phase==='done')break;continue;}if(battle.phase==='player')endTurn();}return JSON.stringify(battle);}
 function startRaw(seed,stage=1,upgrades={hp:0,power:0,shield:0,energy:0},trial=false){createBattle(activeDeckIds(),stage,upgrades,trial,enemyDeckForTest(stage),seed);}
 function start(seed,stage=1,upgrades,trial=false){startRaw(seed,stage,upgrades,trial);battle.progress.cardsPlayed=1;}
 function activeDeckIds(){return [...BASE_DECK];}
 function enemyDeckForTest(stage){return [...BASE_DECK];}
 `,ctx);
 const run=code=>vm.runInContext(code,ctx);
 return{ctx,run,memory,flags,stored:()=>JSON.parse(memory.get('arcana-battle-v1')||'null')};
}
const mutate=(t,fn)=>{const record=t.stored();fn(record);t.memory.set('arcana-battle-v1',JSON.stringify(record));return t.run('readBattleSave()');};

test('round trip restores an identical battle and an identical future',()=>{
 for(const [seed,stage,upg,trial] of [[11,1,{hp:0,power:0,shield:0,energy:0},false],[2024,7,{hp:40,power:12,shield:20,energy:3},false],[99,3,{hp:0,power:0,shield:0,energy:0},true],[7,25,{hp:5e6,power:3e5,shield:4e5,energy:30},false]]){
  const t=load();t.run(`start(${seed},${stage},${JSON.stringify(upg)},${trial})`);
  for(let turn=0;turn<40;turn++){
   const state=t.run(`battle.phase==='done'`);if(state)break;
   t.run('advance(3)');if(t.run(`battle.phase!=='player'`))continue;
   const saved=t.run('saveBattleNow(true)');assert.equal(saved.ok,true);
   const before=t.run('JSON.stringify(battle)');
   const found=t.run('readBattleSave()');assert.ok(found.record,found.error);
   t.run('restoreBattleSave(readBattleSave().record)');
   assert.equal(t.run('JSON.stringify(battle)'),before,'restore changed the snapshot');
   assert.equal(t.run('p===battle.p&&e===battle.e'),true);
   // The same future must unfold from the restored state as from the original.
   const future1=t.run('advance(40)');
   t.run('battle=JSON.parse(readBattleSave().record?JSON.stringify(readBattleSave().record.battle):"null");p=battle.p;e=battle.e;');
   const future2=t.run('advance(40)');
   assert.equal(future2,future1,'restored battle diverged');
   break;
  }
 }
});

test('every player-phase boundary of many random battles restores identically',()=>{
 let checked=0;
 for(let seed=1;seed<=24;seed++){
  const t=load();t.run(`start(${seed*7919},${1+seed%12},{hp:${seed},power:${seed},shield:${seed},energy:${seed%4}})`);
  for(let n=0;n<60&&t.run(`battle.phase!=='done'`);n++){
   t.run('advance(1)');
   if(t.run(`battle.phase!=='player'`))continue;
   const r=t.run('saveBattleNow()');if(r.reason==='unchanged')continue;
   assert.equal(r.ok,true);const before=t.run('JSON.stringify(battle)');
   assert.equal(t.run('restoreBattleSave(readBattleSave().record)'),true);
   assert.equal(t.run('JSON.stringify(battle)'),before);checked++;
  }
 }
 assert.ok(checked>200,'checked '+checked);
});

test('corrupt, tampered and out-of-range saves are rejected without throwing',()=>{
 const t=load();t.run('start(5)');t.run('advance(2)');assert.equal(t.run('saveBattleNow(true)').ok,true);
 assert.ok(t.run('readBattleSave()').record);
 const cases={
  'garbage':null,'array':null,
  'version':r=>{r.version=99},'format':r=>{r.format='x'},
  'newer catalog':r=>{r.catalog+=1},
  'bad generation':r=>{r.generation=null},
  'progress changed':r=>{r.mark='999|999|999'},
  'cpu phase':r=>{r.battle.phase='cpu'},
  'done':r=>{r.battle.phase='done'},
  'rewarded':r=>{r.battle.rewarded=true},
  'winner set':r=>{r.battle.winner='player'},
  'null hp':r=>{r.battle.p.hp=null},
  'string energy':r=>{r.battle.p.energy='9'},
  'zero hp':r=>{r.battle.e.hp=0},
  'hp over max':r=>{r.battle.p.hp=r.battle.p.max+1},
  'bad card id in hand':r=>{r.battle.p.hand[0]=999999},
  'negative card id':r=>{r.battle.e.deck[0]=-1},
  'fractional card id':r=>{r.battle.p.discard=[1.5]},
  'card id not number':r=>{r.battle.p.exile=['0']},
  'oversized hand':r=>{r.battle.p.hand=Array(10).fill(0)},
  'held out of range':r=>{r.battle.p.held=[8]},
  'malformed rule':r=>{r.battle.p.rules=[{event:1}]},
  'bad theme':r=>{r.battle.enemyTheme='nope'},
  'bad rng':r=>{r.battle.rng=0},
  'missing enemy':r=>{delete r.battle.e},
  'bad round':r=>{r.battle.round=0},
  'bad priority':r=>{r.battle.p.sacrificePriority='x'},
  'trial type':r=>{r.battle.trial='no'}
 };
 for(const [name,fn] of Object.entries(cases)){
  const fresh=load();fresh.run('start(5)');fresh.run('advance(2)');fresh.run('saveBattleNow(true)');
  const result=name==='garbage'||name==='array'?(()=>{fresh.memory.set('arcana-battle-v1',name==='garbage'?'{not json':'[]');return fresh.run('readBattleSave()');})():mutate(fresh,fn);
  assert.equal(result.record,null,name+' should be rejected');
  assert.equal(result.reason,'invalid',name);
 }
 assert.equal(load().run('readBattleSave()').reason,'none');
});

test('finished or rewarded battles are cleared and a completed battle blocks stale restores',()=>{
 const t=load();t.run('start(31)');t.run('advance(2)');t.run('saveBattleNow(true)');
 assert.ok(t.stored());
 // Simulate "won, rewarded, app died before clearing": profile progress moved on.
 t.run('profile.wins+=1;profile.xp+=50');
 assert.equal(t.run('readBattleSave()').record,null);
 // A finished battle clears the key when the autosave hook runs.
 const u=load();u.run('start(31)');u.run('saveBattleNow(true)');assert.ok(u.stored());
 u.run('battle.phase="done";battle.winner="player";autosaveBattle()');assert.equal(u.stored(),null);
 const v=load();v.run('start(31)');v.run('saveBattleNow(true)');v.run('battle.phase="done";battle.rewarded=true;battle.winner="enemy"');
 assert.equal(v.run('saveBattleNow(true)').reason,'finished');assert.equal(v.stored(),null);
 // Restoring never re-awards: a restored battle has rewarded=false only while still in progress.
 const w=load();w.run('start(8)');w.run('saveBattleNow(true)');w.run('restoreBattleSave(readBattleSave().record)');
 assert.equal(w.run('battle.rewarded'),false);assert.equal(w.run('battle.phase'),'player');
});

test('storage failures never interrupt the battle',()=>{
 const t=load();t.run('start(3)');t.flags.failSet=true;
 let result;assert.doesNotThrow(()=>{result=t.run('saveBattleNow(true)');});
 assert.equal(result.ok,false);assert.equal(result.reason,'error');
 const before=t.run('JSON.stringify(battle)');assert.doesNotThrow(()=>t.run('autosaveBattle()'));
 assert.equal(t.run('JSON.stringify(battle)'),before);
 t.run('advance(5)');assert.ok(t.run('battle.round')>=1);
 t.flags.failSet=false;assert.equal(t.run('saveBattleNow(true)').ok,true);
 t.flags.failRemove=true;assert.doesNotThrow(()=>t.run('clearBattleSave()'));
 const noStorage=load();noStorage.run('start(3)');noStorage.run('localStorage.getItem=()=>{throw Error("denied")}');
 assert.deepEqual({...noStorage.run('readBattleSave()')},{record:null,reason:'unavailable'});
});

test('only player-phase states are saved; CPU turns keep the last safe snapshot',()=>{
 const t=load();t.run('start(21)');t.run('advance(2)');assert.equal(t.run('saveBattleNow(true)').ok,true);
 const kept=t.memory.get('arcana-battle-v1');
 t.run('battle.phase="cpu"');assert.equal(t.run('saveBattleNow(true)').reason,'not-player-phase');
 assert.equal(t.memory.get('arcana-battle-v1'),kept);
 t.run('battle.phase="player"');
});

test('an older tab cannot overwrite a newer save; adopting the stored generation lets it save again',()=>{
 const t=load();t.run('start(41)');assert.equal(t.run('saveBattleNow(true)').reason,'saved');
 const other=t.stored();other.generation+=5;t.memory.set('arcana-battle-v1',JSON.stringify(other));
 t.run('advance(3)');
 const stale=t.run('saveBattleNow(true)');assert.equal(stale.reason,'stale');
 assert.equal(t.stored().generation,other.generation,'newer save was overwritten');
 t.run('autosaveBattle();autosaveBattle()');assert.equal(t.flags.toasts.length,1,'stale toast shows once');
 // Reading the newer record adopts its generation (e.g. after choosing "discard" and starting anew).
 t.run('readBattleSave()');
 assert.equal(t.run('saveBattleNow(true)').reason,'saved');assert.equal(t.stored().generation,other.generation+1);
 // Generation monotonically increases with every write.
 const g=t.stored().generation;t.run('advance(2)');t.run('saveBattleNow()');assert.ok(t.stored().generation>=g);
});

test('profile save format is untouched and the battle key is separate',()=>{
 const t=load();t.run('start(2)');t.run('saveBattleNow(true)');
 assert.deepEqual([...t.memory.keys()],['arcana-battle-v1']);
 assert.equal(t.run('SAVE_KEY'),'arcana-nexus-4000-v5');
 const record=t.stored();assert.deepEqual(Object.keys(record).sort(),['battle','catalog','format','generation','mark','savedAt','version']);
});

test('index.html wires the module before app.js and keeps the resume prompt non-destructive',()=>{
 const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
 assert.ok(build.indexOf("'persistence.js', 'battle-save.js'")>0);
 assert.ok(build.indexOf("'battle-save.js'")<build.indexOf("'app.js'"));
 const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
 assert.ok(app.includes('autosaveBattle();\n}'));assert.ok(app.includes('offerBattleResume()'));
 const source=fs.readFileSync(path.join(root,'src/battle-save.js'),'utf8');
 assert.ok(/addEventListener\('close',resume/.test(source));
});

test('a battle the player has not acted in is never saved, and a stale untouched save is dropped instead of prompting',()=>{
 const t=load();t.run('startRaw(5)');
 assert.equal(t.run('saveBattleNow(true)').reason,'no-progress');assert.equal(t.stored(),null);
 t.run('start(5)');assert.equal(t.run('saveBattleNow(true)').ok,true);assert.ok(t.stored());
 // an old save written by an untouched battle must not trigger the resume prompt
 const u=load();u.run('startRaw(6)');u.run('battle.progress.cardsPlayed=1;saveBattleNow(true);battle.progress.cardsPlayed=0');
 const rec=u.stored();rec.battle.progress.cardsPlayed=0;
 assert.equal(u.run('battleHasProgress('+JSON.stringify(rec.battle)+')'),false);
 assert.equal(u.run('battleHasProgress({round:2,progress:{}})'),true);
});
