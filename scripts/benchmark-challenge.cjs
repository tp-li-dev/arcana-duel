'use strict';
// Automatic play only: both sides use the same one-ply AI as the other benchmarks, so these numbers
// say how trial levels behave against a competent but non-optimal pilot, not against a human who
// builds a combo on purpose. Usage: node scripts/benchmark-challenge.cjs [--seeds=12] [--growth] [--vows=a,b]
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const FILES=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-hp.js','cards-slayer-a.js','cards-slayer-b.js','cards-fiend-a.js','cards-fiend-b.js','cards-enabler2.js','cards-apex.js','cards-allinone.js','cards-lr.js','cards-w-blood-1.js','cards-w-blood-2.js','cards-w-blood-3.js','cards-w-bomb-1.js','cards-w-bomb-2.js','cards-w-bomb-3.js','cards-w-chain-1.js','cards-w-chain-2.js','cards-w-chain-3.js','cards-w-charge-1.js','cards-w-charge-2.js','cards-w-charge-3.js','cards-w-debt-1.js','cards-w-debt-2.js','cards-w-debt-3.js','cards-w-energy-1.js','cards-w-energy-2.js','cards-w-energy-3.js','cards-w-fiend-1.js','cards-w-fiend-2.js','cards-w-fiend-3.js','cards-w-frost-1.js','cards-w-frost-2.js','cards-w-frost-3.js','cards-w-gen-1.js','cards-w-gen-10.js','cards-w-gen-2.js','cards-w-gen-3.js','cards-w-gen-4.js','cards-w-gen-5.js','cards-w-gen-6.js','cards-w-gen-7.js','cards-w-gen-8.js','cards-w-gen-9.js','cards-w-grave-1.js','cards-w-grave-2.js','cards-w-grave-3.js','cards-w-heal-1.js','cards-w-heal-2.js','cards-w-heal-3.js','cards-w-heat-1.js','cards-w-heat-2.js','cards-w-heat-3.js','cards-w-numeric-1.js','cards-w-numeric-2.js','cards-w-numeric-3.js','cards-w-omen-1.js','cards-w-omen-2.js','cards-w-omen-3.js','cards-w-poison-1.js','cards-w-poison-2.js','cards-w-poison-3.js','cards-w-rift-1.js','cards-w-rift-2.js','cards-w-rift-3.js','cards-w-shield-1.js','cards-w-shield-2.js','cards-w-shield-3.js','cards-w-slayer-1.js','cards-w-slayer-2.js','cards-w-slayer-3.js','cards-w-summon-1.js','cards-w-summon-2.js','cards-w-summon-3.js','starter-kit-recipes.js','deck-building.js','persistence.js','battle-save.js','enemies.js','challenge.js','journey.js'];
function runtime(){
 const store=new Map();
 const ctx=vm.createContext({console,Date,Math,JSON,Uint32Array,crypto:require('node:crypto').webcrypto,localStorage:{getItem:key=>store.has(key)?store.get(key):null,setItem:(key,value)=>store.set(key,String(value)),removeItem:key=>store.delete(key)}});
 for(const file of FILES)vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file,timeout:30000});
 vm.runInContext(`
 initializeCatalog();profile=freshProfile();
 function seededRandom(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
 function enemyDeck(stage,kit,random){
  const theme=Object.keys(THEMES)[(stage-1)%16],ids=[],add=c=>{if(c&&!ids.includes(c.id)&&ids.length<30)ids.push(c.id)};
  for(const wanted of [c=>c.type===D&&c.cost<=2,c=>c.type===D,c=>/回復/.test(c.desc)&&c.cost<=2,c=>c.type===S&&/ドロー/.test(c.desc),c=>c.type===A&&c.cost<=1,c=>c.type===A,c=>c.cost===0])add(randomize(cards.filter(wanted),random).find(c=>!ids.includes(c.id)));
  for(const c of randomize(cards.filter(c=>c.theme===theme),random))add(c);
  for(const c of randomize(cards,random))add(c);
  return kit?tiltEnemyDeck(ids,kit,stage,random):ids;
 }
 function playerDeckFor(index){const presets=[...EXPANSION_PRESETS,...CONFLUENCE_PRESETS,...MANA_PRESETS],preset=presets[index%presets.length],core=preset.core.map(name=>cards.find(c=>c.name===name).id);return buildStarterKitRecipe(core,preset.theme);}
 function duel(deck,level,vows,special,seed,upgrades={},maxRounds=40){
  const cfg=sanitizeChallenge({level,vows,special}),stage=challengeStage(cfg.level),kit=challengeEnemyKit(cfg),random=seededRandom(seed);
  createBattle(deck,stage,upgrades,true,enemyDeck(stage,kit,random),seed,kit,cfg);simulation=true;
  let nan=false;
  try{
   for(let round=1;round<=maxRounds&&battle.phase!=='done';round++){
    for(const playerTurn of [true,false]){
     if(battle.phase==='done')break;
     const a=playerTurn?p:e,b=playerTurn?e:p;
     battle.phase=playerTurn?'player':'cpu';if(!playerTurn)begin(a);
     for(let action=0;action<40&&battle.phase!=='done';action++){
      const choice=chooseAI(a,b);if(choice){use(a,b,choice.index);continue;}
      if(canTacticalDraw(a)){tacticalDraw(a);continue;}break;
     }
     for(const f of [p,e])for(const k of ['hp','shield','energy','power','poison','debt','heat','frost','freeze'])if(!Number.isFinite(f[k])||f[k]<0)nan=true;
     if(battle.phase==='done')break;
     if(playerTurn&&!challengeHas('nohold'))a.held=chooseAIHolds(a,b);finish(a);checkWinner();
    }
    if(battle.phase==='done')break;battle.round++;battle.phase='player';begin(p);
   }
   return{winner:battle.winner||'timeout',rounds:battle.round,hp:p.hp,enemyHP:e.hp,nan};
  }finally{simulation=false;}
 }
 function measure(level,vows,special,seeds,upgrades,seedOffset=9001){
  let wins=0,rounds=0,timeouts=0,bad=0;
  for(let k=0;k<seeds;k++){const r=duel(playerDeckFor(k),level,vows,special,seedOffset+k*7919,upgrades);wins+=r.winner==='player'?1:0;rounds+=r.rounds;timeouts+=r.winner==='timeout'?1:0;bad+=r.nan?1:0;}
  return{level,vows,special,seeds,winRate:+(wins/seeds).toFixed(3),avgRounds:+(rounds/seeds).toFixed(2),timeouts,invalid:bad};
 }
 `,ctx,{filename:'benchmark-challenge.cjs:setup'});
 return{ctx,store,run:(code,timeout=900000)=>vm.runInContext(code,ctx,{timeout}),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:900000}))};
}
module.exports={runtime,FILES};
if(require.main===module){
 const opt=(n,f)=>{const r=process.argv.find(a=>a.startsWith('--'+n+'='));return r?r.slice(n.length+3):f;};
 const seeds=Number(opt('seeds',12)),growthLevel=process.argv.includes('--growth'),vows=opt('vows','').split(',').filter(Boolean);
 const levels=opt('levels','1,3,5,8,12,20,30,50,100').split(',').map(Number);
 const tiers={none:{},'light (hp+14 pw+5 sh+5 en+3)':{hp:14,power:5,shield:5,energy:3},'heavy (hp+300 pw+60 sh+60 en+20)':{hp:300,power:60,shield:60,energy:20}};
 const r=runtime(),start=Date.now();
 for(const [name,up] of Object.entries(tiers)){
  if(!growthLevel&&name.startsWith('heavy'))continue;
  console.log('\n== player investment: '+name+' | vows: '+(vows.join('+')||'none'));
  for(const level of levels){const row=r.json(`measure(${level},${JSON.stringify(vows)},'',${seeds},${JSON.stringify(up)})`);console.log(`Lv.${String(level).padEnd(5)} win ${row.winRate}  rounds ${row.avgRounds}  timeouts ${row.timeouts}  invalid ${row.invalid}`);}
 }
 console.log('\nelapsed '+((Date.now()-start)/1000).toFixed(1)+'s');
}
