'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const memory=new Map();
const ctx=vm.createContext({console,assert,Date,Math,JSON,Uint32Array,crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)}});
for(const file of ['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js'])vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
const result=vm.runInContext(`
initializeCatalog();profile=freshProfile();
const result={passed:[],failed:[],duels:0};
function test(name,fn){try{fn();result.passed.push(name)}catch(err){result.failed.push({name,error:err.message,stack:err.stack})}}
function fresh(){createBattle([],1,{},true,[],23456);p.energy=20;e.energy=20;p.hand=[];e.hand=[];p.deck=[];e.deck=[];p.discard=[];e.discard=[];p.exile=[];e.exile=[];return {p,e}}
function cid(name){const c=cards.find(x=>x.name===name);assert.ok(c,name);return c.id}
function cast(name){p.hand.push(cid(name));assert.ok(use(p,e,p.hand.length-1),name)}
test('Every core has 15 named mechanical aspects, stable ordered IDs and usable metadata',()=>{
 assert.equal(EXPANSION_CORES.length,240);assert.equal(EXPANSION_ASPECTS.length,15);
 const groups=new Map();for(const c of cards.slice(400)){if(!groups.has(c.coreKey))groups.set(c.coreKey,[]);groups.get(c.coreKey).push(c);assert.ok(c.expansion);assert.equal(c.coreName,c.baseName);assert.equal(c.coreKey,c.baseKey);assert.ok(c.aspectLabel&&c.comboHint&&c.baseDescription)}
 assert.equal(groups.size,240);for(const group of groups.values()){assert.equal(group.length,15);assert.equal(new Set(group.map(c=>c.aspect)).size,15);for(let i=1;i<15;i++)assert.equal(group[i].id,group[0].id+i)}
 for(const theme of Object.keys(THEMES).slice(0,CLASSIC_THEME_COUNT))for(const rarity of Object.keys(RARITIES).filter(k=>k!=='mythic'))assert.ok(cards.some(c=>c.expansion&&c.theme===theme&&c.rarity===rarity));
});
test('Blood seal pays before the core and does not resolve benefits after lethal payment',()=>{fresh();p.hp=3;cast('血印・静電気の手袋');assert.equal(p.hp,0);assert.equal(p.charge,0);assert.equal(p.focus,0);assert.equal(battle.winner,'enemy')});
test('Credit is created before a core that converts debt',()=>{fresh();p.hp=40;cast('借約・利息の分解');assert.equal(p.debt,0);assert.equal(p.heat,6);assert.equal(p.hp,46)});
test('Poison aspect supplies a real ingredient to its own conversion',()=>{fresh();p.debt=10;cast('毒誓・腐敗の資本金');assert.equal(p.poison,0);assert.equal(p.debt,6);assert.equal(p.charge,1)});
test('Frost aspect is available to the core before its payoff',()=>{fresh();cast('霜封・氷の巣箱');assert.equal(p.frost,0);assert.equal(p.minions,1);assert.equal(p.shield,4)});
test('Opening draws only when no card has already been played',()=>{fresh();p.deck=[0,1,7];cast('先駆・静電気の手袋');assert.equal(p.drawn,1);cast('先駆・静電気の手袋');assert.equal(p.drawn,1)});
test('Chain refunds only with two earlier cards, excluding the resolving card',()=>{fresh();p.energy=3;p.played=1;cast('連環・静電気の手袋');assert.equal(p.energy,3);cast('連環・静電気の手袋');assert.equal(p.energy,4)});
test('Low HP trigger snapshots before the core heals above half HP',()=>{fresh();p.hp=30;cast('背水・不味い薬草');assert.equal(p.hp,35);assert.equal(e.hp,56);fresh();p.hp=31;cast('背水・不味い薬草');assert.equal(e.hp,60)});
test('Discard and exile aspects move only the leftmost other card and fire matching hooks',()=>{fresh();p.hand=[0,1];rule(p,'discard','charge',3);cast('献納・静電気の手袋');assert.equal(p.hand[0],1);assert.equal(p.charge,5);assert.ok(p.discard.includes(0));fresh();p.hand=[0,1];rule(p,'exile','rift',2);cast('追放・静電気の手袋');assert.equal(p.hand[0],1);assert.equal(p.exile[0],0);assert.equal(p.rift,2)});
test('Odd HP snapshots before a core rounds HP to an even number',()=>{fresh();p.hp=37;cast('奇相・脈拍の切り捨て');assert.equal(p.hp,36);assert.equal(p.omen,2)});
test('Echo repeats the whole base effect only after the same type and always draws once',()=>{fresh();p.lastType=D;p.deck=[0,1];cast('残響・曲がった胸当て');assert.equal(p.shield,14);assert.equal(p.weak,2);assert.equal(p.drawn,1);fresh();p.lastType=A;p.deck=[0,1];cast('残響・曲がった胸当て');assert.equal(p.shield,7);assert.equal(p.weak,1);assert.equal(p.drawn,1)});
test('Reserve checks after payment and before the core gains magic',()=>{fresh();p.energy=1;cast('余力・小口の星屑');assert.equal(p.energy,2);assert.equal(p.charge,0);fresh();p.energy=2;cast('余力・小口の星屑');assert.equal(p.energy,3);assert.equal(p.charge,3)});
test('Renewal produces separate real HP loss and healing events',()=>{fresh();p.hp=40;rule(p,'hurt','charge',3);rule(p,'heal','omen',2);cast('再生・曲がった胸当て');assert.equal(p.hp,42);assert.equal(p.charge,3);assert.equal(p.omen,2);assert.equal(p.damageTaken,2);assert.equal(p.healed,4)});
test('Fortress condition snapshots before the core spends shield',()=>{fresh();p.shield=10;p.deck=[0,1];cast('城塞・装甲の頭金');assert.equal(p.armor,2);assert.equal(p.shield,12);assert.equal(p.drawn,1);fresh();p.shield=9;p.deck=[0,1];cast('城塞・装甲の頭金');assert.equal(p.drawn,0)});
test('Mature requires the exact carried occurrence and cannot be replayed from discard for another bonus',()=>{fresh();const id=cid('熟成・静電気の手袋');p.energy=3;p.hand=[id];p.carried=[0];assert.ok(use(p,e,0));assert.equal(p.energy,4);assert.equal(p.shield,5);recover(p,1);p.energy=3;assert.ok(use(p,e,0));assert.equal(p.energy,3);assert.equal(p.shield,5)});
test('Mature without retention grants no free magic or shield',()=>{fresh();p.energy=3;cast('熟成・静電気の手袋');assert.equal(p.energy,3);assert.equal(p.shield,0)});
test('Poison/debt bridge is an actual two-card combination',()=>{fresh();cast('借約・胞子採掘');assert.equal(p.debt,6);assert.equal(p.poison,4);cast('毒誓・腐敗の資本金');assert.equal(p.debt,0);assert.equal(p.poison,0);assert.equal(p.charge,3)});
test('Summon on credit can be converted back into repayment and foresight',()=>{fresh();cast('先駆・餌代の前借り');assert.equal(p.minions,3);assert.equal(p.debt,8);cast('連環・鳴き声の保証人');assert.equal(p.minions,1);assert.equal(p.debt,0);assert.equal(p.omen,2)});
test('Discard-to-exile conversion counts each exile and fires the installed law',()=>{fresh();rule(p,'exile','charge',3);p.discard=[0,1];cast('連環・墓地の質入れ');assert.equal(p.exile.length,2);assert.equal(p.exiled,2);assert.equal(p.charge,6);assert.equal(p.discard.length,1)});
test('Decimal HP rounding keeps 1 HP and reports actual payment',()=>{fresh();p.hp=7;cast('先駆・十進法の冷蔵庫');assert.equal(p.hp,1);assert.equal(e.frost,6);fresh();p.hp=1;cast('奇相・九捨一生');assert.equal(p.hp,1);assert.equal(p.shield,0);assert.equal(p.charge,0);assert.equal(p.omen,2)});
test('Prime detector has precise behavior for 1, 2, 9 and 13 HP',()=>{for(const [hp,count] of [[1,1],[2,3],[9,1],[13,3]]){fresh();p.hp=hp;p.deck=[0,1,7,8,9];cast('熟成・素数の夕食');assert.equal(p.drawn,count)}});
test('21 expansion preset duels exercise AI, retention, races and cross-theme effects within bounds',()=>{
 for(let j=0;j<EXPANSION_PRESETS.length;j++){const preset=EXPANSION_PRESETS[j];const deck=buildDeck(preset.theme,preset.core,30,false,()=>0.41);createBattle(deck,1,{},true,deck,500+j);
  for(let turn=0;turn<12&&battle.phase!=='done';turn++){const actor=turn%2===0?p:e,foe=turn%2===0?e:p;if(turn){battle.phase=turn%2===0?'player':'cpu';if(turn%2===0)battle.round++;begin(actor)}
   for(let action=0;action<18&&battle.phase!=='done';action++){const move=chooseAI(actor,foe);if(!move)break;assert.ok(use(actor,foe,move.index));assert.ok(actor.hand.length<=9);assert.ok(actor.energy<=20);assert.ok(Number.isInteger(actor.hp));}
   if(battle.phase!=='done'){if(actor===p)actor.held=chooseAIHolds(actor,foe);finish(actor)}
  }
  assert.ok(p.hp>=0&&e.hp>=0);assert.equal(hookDepth,0);result.duels++;
 }
});
result;
`,ctx,{filename:'expansion-aspects.test.cjs:vm',timeout:120000});
console.log(JSON.stringify({passed:result.passed.length,failed:result.failed.length,expansionDuels:result.duels,tests:result.passed,failures:result.failed},null,2));
if(result.failed.length)process.exitCode=1;
