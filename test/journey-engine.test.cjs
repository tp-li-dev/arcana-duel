'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const source=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js'].map(name=>fs.readFileSync(path.join(root,'src',name),'utf8')).join('\n');
function runtime(){
 const context=vm.createContext({console,Date,Math,JSON});
 vm.runInContext(source+`\nfunction fresh(loadout,trial=false){createBattle([],1,{hp:0,power:0,shield:0,energy:0,loadout},trial,[],12345);return battle;}function named(name){return cards.find(c=>c.name===name).id;}fresh();`,context);
 return {run:code=>vm.runInContext(code,context),json:code=>JSON.parse(vm.runInContext('JSON.stringify(('+code+'))',context))};
}
const empty={cardsPlayed:0,summoned:0,sacrificed:0,retainedPlayed:0,tacticalDraws:0};

test('Each battle starts with independent zeroed objective counters',()=>{
 const r=runtime();assert.deepEqual(r.json('battle.progress'),empty);
 r.run("p.hand=[0];use(p,e,0);summon(p,'spirit',2);fresh(undefined,true)");
 assert.deepEqual(r.json('battle.progress'),empty);assert.equal(r.run('battle.trial'),true);
});

test('Successful and lethal player cards count once; invalid and unaffordable cards do not',()=>{
 const r=runtime();r.run('p.hand=[0,42];p.energy=0');
 assert.equal(r.run('use(p,e,0)'),false);assert.equal(r.run('use(p,e,4)'),false);
 r.run('p.energy=20;p.hp=8');assert.equal(r.run('use(p,e,1)'),false);
 assert.deepEqual(r.json('battle.progress'),empty);
 r.run('e.hp=1');assert.equal(r.run('use(p,e,0)'),true);
 assert.equal(r.run('battle.progress.cardsPlayed'),1);assert.equal(r.run('battle.winner'),'player');
 assert.equal(r.run('use(p,e,0)'),false);assert.equal(r.run('battle.progress.cardsPlayed'),1);
 r.run("fresh();N('自滅の計数','x',0,S,'',a=>force(a,999),{theme:'blood'});p.hand=[cards.length-1];use(p,e,0)");
 assert.equal(r.run('battle.winner'),'enemy');assert.equal(r.run('battle.progress.cardsPlayed'),1);
});

test('Enemy cards and enemy refill actions do not increment player objectives',()=>{
 const r=runtime();r.run("battle.phase='cpu';e.hand=[0];e.energy=20;e.deck=[7,9];use(e,p,0);tacticalDraw(e);summon(e,'beast',3);sacrifice(e,2)");
 assert.deepEqual(r.json('battle.progress'),empty);
});

test('Retained objective follows each individual occurrence, not duplicate card IDs',()=>{
 const r=runtime();r.run('p.hand=[0,0];toggleHold(p,1);finish(p);begin(p);p.hand.push(0);p.energy=20');
 assert.equal(r.run('use(p,e,1)'),true);assert.equal(r.run('battle.progress.retainedPlayed'),0);
 assert.equal(r.run('use(p,e,0)'),true);assert.equal(r.run('battle.progress.retainedPlayed'),1);
 assert.equal(r.run('battle.progress.cardsPlayed'),2);
 r.run('recover(p,1);p.energy=20;use(p,e,0)');assert.equal(r.run('battle.progress.retainedPlayed'),1);
});

test('Only paid successful tactical draws count; mulligan and ordinary draws do not',()=>{
 const r=runtime();r.run('p.hand=[0,1];p.deck=[7,8,9,13,15,18];mulligan([0]);draw(p,1);p.energy=20');
 assert.equal(r.run('battle.progress.tacticalDraws'),0);
 assert.equal(r.run('tacticalDraw(p)'),true);assert.equal(r.run('tacticalDraw(p)'),true);assert.equal(r.run('tacticalDraw(p)'),true);
 assert.equal(r.run('tacticalDraw(p)'),false);assert.equal(r.run('battle.progress.tacticalDraws'),3);
 r.run('fresh();p.energy=20');assert.equal(r.run('tacticalDraw(p)'),false);assert.equal(r.run('battle.progress.tacticalDraws'),0);
 r.run('p.deck=[0];p.energy=0');assert.equal(r.run('tacticalDraw(p)'),false);
 assert.equal(r.run('battle.progress.tacticalDraws'),0);
});

test('Typed, generic and rule-based summons count actual additions once at the twelve-unit cap',()=>{
 const r=runtime();r.run("summon(p,'spirit',2);gain(p,'minions',3);rule(p,'start','minions',2);begin(p)");
 assert.equal(r.run('battle.progress.summoned'),7);assert.equal(r.run('p.minions'),7);
 assert.equal(r.run("summon(p,'machine',10)"),5);assert.equal(r.run('battle.progress.summoned'),12);
 assert.equal(r.run("summon(p,'dragon',3)"),0);assert.equal(r.run('battle.progress.summoned'),12);
 assert.equal(r.run("summon(p,'unknown',2)"),0);
 assert.equal(r.run("summon(p,'spirit',-1)"),0);assert.equal(r.run('battle.progress.summoned'),12);
});

test('Generic legacy summon and sacrifice cards share the same exact counters',()=>{
 const r=runtime();r.run("p.hand=[named('紙の使い魔'),named('使い魔の救護')];p.hp=40;p.energy=20;use(p,e,0);use(p,e,0)");
 assert.deepEqual(r.json('battle.progress'),{...empty,cardsPlayed:2,summoned:2,sacrificed:2});
 assert.equal(r.run('p.hp'),50);assert.equal(r.run('p.minions'),0);
});

test('Sacrifice counts actual typed payments and never double-counts inheritance or generic spend',()=>{
 const r=runtime();r.run("summon(p,'undead',3);summon(p,'spirit',2);setSacrificePriority(p,'undead')");
 assert.equal(r.run("spend(p,'minions',2)"),2);assert.equal(r.run('battle.progress.sacrificed'),2);
 assert.equal(r.run('p.rift'),4);assert.equal(r.run('p.shield'),4);
 assert.equal(r.run("sacrifice(p,1,'spirit')"),1);assert.equal(r.run('battle.progress.sacrificed'),3);
 assert.equal(r.run("sacrifice(p,99,'spirit')"),2);assert.equal(r.run('battle.progress.sacrificed'),5);
 assert.equal(r.run('sacrifice(p,1)'),0);assert.equal(r.run('battle.progress.sacrificed'),5);
});

test('Automatic return, removal, roster reconciliation and world reset are not sacrifice actions',()=>{
 const r=runtime();r.run("summon(p,'undead',3);finish(p);gain(p,'minions',-1);p.minions=8;normalize(p);resetEffects(p)");
 assert.equal(r.run('battle.progress.summoned'),3);assert.equal(r.run('battle.progress.sacrificed'),0);
 r.run("p.hp=0;summon(p,'beast',3);sacrifice(p,2)");
 assert.equal(r.run('battle.progress.summoned'),3);assert.equal(r.run('battle.progress.sacrificed'),0);
});

test('AI choices, hold forecasts and enemy intent preserve objective counters, state and RNG',()=>{
 const r=runtime();r.run("p.hand=[named('紙の使い魔'),0];p.energy=10;p.carried=[0];e.hand=[0,7];e.energy=10;summon(p,'spirit',2);rule(p,'end','minions',2);const before=JSON.stringify(battle);const oldP=p,oldE=e,oldBattle=battle;chooseAI(p,e);chooseAI(e,p);chooseAIHolds(p,e);chooseAIHolds(e,p);predictEnemyIntent()");
 assert.equal(r.run('JSON.stringify(battle)===before'),true);assert.equal(r.run('p===oldP&&e===oldE&&battle===oldBattle'),true);
 assert.equal(r.run('simulation'),false);assert.equal(r.run('hookDepth'),0);
});

test('The simulation flag suppresses every objective hook',()=>{
 const r=runtime();r.run("simulation=true;p.hand=[named('紙の使い魔')];p.carried=[0];p.energy=20;p.deck=[0,7];use(p,e,0);summon(p,'undead',3);sacrifice(p,2);tacticalDraw(p);simulation=false");
 assert.deepEqual(r.json('battle.progress'),empty);
});

test('Progress counters are finite capped integers and unknown keys are ignored',()=>{
 const r=runtime();r.run("battle.progress.cardsPlayed=1e9;trackBattleProgress(p,'cardsPlayed',8);trackBattleProgress(p,'summoned',Infinity);trackBattleProgress(p,'summoned',-1);trackBattleProgress(p,'summoned',2.8);trackBattleProgress(p,'notAMetric',500);battle.progress.sacrificed=NaN;trackBattleProgress(p,'sacrificed',1)");
 assert.deepEqual(r.json('battle.progress'),{...empty,cardsPlayed:1e9,summoned:2,sacrificed:1});
});

test('Max HP blessing stacks with ordinary upgrades once and never affects the enemy',()=>{
 const r=runtime();r.run("createBattle([],1,{hp:2,power:1,shield:2,energy:1,loadout:{title:'はじまりの術師',blessingId:'life',blessingName:'生命',mods:{maxHp:6}}},false,[],123)");
 assert.equal(r.run('p.max'),72);assert.equal(r.run('p.hp'),72);assert.equal(r.run('p.power'),1);assert.equal(r.run('p.armor'),2);assert.equal(r.run('p.energy'),4);
 assert.equal(r.run('e.max'),60);assert.equal(r.run('battle.loadout.title'),'はじまりの術師');
 r.run('begin(p);begin(p)');assert.equal(r.run('p.max'),72);
});

test('Initial shield and mana bonuses are applied after turn setup and are not repeated',()=>{
 const r=runtime();r.run("fresh({blessingId:'shield',mods:{shield:8}})");assert.equal(r.run('p.shield'),8);
 r.run('begin(p)');assert.equal(r.run('p.shield'),0);
 r.run("fresh({blessingId:'energy',mods:{energy:1}})");assert.equal(r.run('p.energy'),4);assert.equal(r.run('p.cap'),3);
 r.run('begin(p)');assert.equal(r.run('p.energy'),3);assert.equal(r.run('battle.progress.tacticalDraws'),0);
});

test('Initial focus and omen are consumable and are not restored at later turn starts',()=>{
 const r=runtime();r.run("fresh({blessingId:'focus',mods:{focus:1}});p.hand=[0];use(p,e,0)");
 assert.equal(r.run('e.hp'),53);assert.equal(r.run('p.focus'),0);r.run('begin(p)');assert.equal(r.run('p.focus'),0);
 r.run("fresh({blessingId:'omen',mods:{omen:4}})");assert.equal(r.run('p.omen'),4);
 r.run("spend(p,'omen',4);begin(p)");assert.equal(r.run('p.omen'),0);
});

test('Initial spirits and machines work normally while not granting free summon progress',()=>{
 for(const race of ['spirit','machine']){
  const r=runtime();r.run(`fresh({blessingId:'${race}',mods:{summonRace:'${race}',summonCount:1}})`);
  assert.equal(r.run(`summonCount(p,'${race}')`),1);assert.deepEqual(r.json('battle.progress'),empty);
  r.run('p.hp=50;finish(p)');assert.equal(r.run('p.minions'),0);assert.equal(r.run('battle.progress.sacrificed'),0);
  assert.equal(r.run(race==='spirit'?'p.hp':'p.shield'),race==='spirit'?51:3);
  r.run(`summon(p,'${race}',1)`);assert.equal(r.run('battle.progress.summoned'),1);
 }
});

test('Power with self-heat starts intact and pays its heat on the next turn',()=>{
 const r=runtime();r.run("fresh({blessingId:'ember',mods:{power:1,heat:2}})");
 assert.equal(r.run('p.power'),1);assert.equal(r.run('p.heat'),2);assert.equal(r.run('p.hp'),60);
 r.run('begin(p)');assert.equal(r.run('p.hp'),59);assert.equal(r.run('p.heat'),1);assert.equal(r.run('p.power'),1);
 r.run('resetEffects(p);begin(p)');assert.equal(r.run('p.power'),0);assert.equal(r.run('p.heat'),0);
});

test('Loadout is snapshotted, whitelisted and bounded; later equip changes cannot affect a battle',()=>{
 const r=runtime();r.run("const equipped={title:'称号',titleId:'title-1',blessingId:'life',blessingName:'生命',mods:{maxHp:99,shield:-2,energy:Infinity,focus:'1',summonRace:'dragon',summonCount:99,guard:1}};fresh(equipped);equipped.title='変更';equipped.mods.maxHp=0");
 assert.equal(r.run('p.max'),66);assert.equal(r.run('p.guard'),0);assert.equal(r.run('p.minions'),0);
 assert.equal(r.run('battle.loadout.title'),'称号');assert.equal(r.run('battle.loadout.titleId'),'title-1');
 assert.deepEqual(r.json('battle.loadout.mods'),{maxHp:6,shield:0,energy:0,focus:0,power:0,heat:0,omen:0,summonRace:'',summonCount:0});
 assert.equal(r.run('battle.loadout.mods===equipped.mods'),false);
});

test('Missing, array and unequipped loadouts grant no blessing; next battles never accumulate bonuses',()=>{
 const r=runtime();r.run("fresh({title:'見習い',mods:{maxHp:6}})");assert.equal(r.run('p.max'),60);assert.equal(r.run('battle.loadout.title'),'見習い');
 r.run("fresh([{blessingId:'life',mods:{maxHp:6}}])");assert.equal(r.run('p.max'),60);
 r.run("fresh({blessingId:'life',mods:{maxHp:6}},true)");assert.equal(r.run('p.max'),66);
 r.run("fresh({blessingId:'shield',mods:{shield:8}})");assert.equal(r.run('p.max'),60);assert.equal(r.run('p.shield'),8);
 r.run('fresh()');assert.equal(r.run('p.shield'),0);assert.equal(r.run('p.max'),60);
});

test('Battle events do not write to the persistent profile while the match is in progress or abandoned',()=>{
 const r=runtime();r.run("const profile={gems:2000,journey:{total:{}}};const saved=JSON.stringify(profile);p.hand=[named('紙の使い魔')];use(p,e,0);sacrifice(p,1);fresh()");
 assert.equal(r.run('JSON.stringify(profile)===saved'),true);assert.deepEqual(r.json('battle.progress'),empty);
});
