'use strict';
// Deterministic comparative playtest. Both sides use the same existing AI,
// zero permanent upgrades, the same card rules and a fixed opponent deck.
// This measures automatic play, not optimal human combo sequencing.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function runtime(){
 const store=new Map();
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,localStorage:{getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value)}});
 for(const file of ['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-hp.js','cards-slayer-a.js','cards-slayer-b.js','cards-fiend-a.js','cards-fiend-b.js','cards-enabler2.js','cards-apex.js','cards-allinone.js','cards-lr.js','cards-w-blood-1.js','cards-w-blood-2.js','cards-w-blood-3.js','cards-w-bomb-1.js','cards-w-bomb-2.js','cards-w-bomb-3.js','cards-w-chain-1.js','cards-w-chain-2.js','cards-w-chain-3.js','cards-w-charge-1.js','cards-w-charge-2.js','cards-w-charge-3.js','cards-w-debt-1.js','cards-w-debt-2.js','cards-w-debt-3.js','cards-w-energy-1.js','cards-w-energy-2.js','cards-w-energy-3.js','cards-w-fiend-1.js','cards-w-fiend-2.js','cards-w-fiend-3.js','cards-w-frost-1.js','cards-w-frost-2.js','cards-w-frost-3.js','cards-w-gen-1.js','cards-w-gen-10.js','cards-w-gen-2.js','cards-w-gen-3.js','cards-w-gen-4.js','cards-w-gen-5.js','cards-w-gen-6.js','cards-w-gen-7.js','cards-w-gen-8.js','cards-w-gen-9.js','cards-w-grave-1.js','cards-w-grave-2.js','cards-w-grave-3.js','cards-w-heal-1.js','cards-w-heal-2.js','cards-w-heal-3.js','cards-w-heat-1.js','cards-w-heat-2.js','cards-w-heat-3.js','cards-w-numeric-1.js','cards-w-numeric-2.js','cards-w-numeric-3.js','cards-w-omen-1.js','cards-w-omen-2.js','cards-w-omen-3.js','cards-w-poison-1.js','cards-w-poison-2.js','cards-w-poison-3.js','cards-w-rift-1.js','cards-w-rift-2.js','cards-w-rift-3.js','cards-w-shield-1.js','cards-w-shield-2.js','cards-w-shield-3.js','cards-w-slayer-1.js','cards-w-slayer-2.js','cards-w-slayer-3.js','cards-w-summon-1.js','cards-w-summon-2.js','cards-w-summon-3.js','faction-kits.js','starter-kit-recipes.js','persistence.js','deck-building.js','deck-analysis.js'])vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
 vm.runInContext(`
 initializeCatalog();profile=freshProfile();
 function referenceKit(coreIds,theme){const permitted=new Set([...Array.from({length:112},(_,i)=>i),...coreIds]),ids=[],add=id=>{if(permitted.has(id)&&cards[id]&&!ids.includes(id)&&ids.length<24)ids.push(id)};for(const id of coreIds)add(id);for(const id of [7,9,18,15,8,0,1,3,13,20,24,25])add(id);for(const c of cards.slice(0,112).filter(c=>c.theme===theme))add(c.id);for(const id of BASE_DECK)add(id);for(let id=0;id<112;id++)add(id);return ids;}
 function referencePreset(theme,coreNames,count,random){const pool=cards,ids=[],add=c=>{if(c&&!ids.includes(c.id)&&ids.length<count)ids.push(c.id)};for(const name of coreNames)add(pool.find(c=>c.name===name));for(const wanted of [c=>c.type===D&&c.cost<=2,c=>c.type===D,c=>/回復/.test(c.desc)&&c.cost<=2,c=>c.type===S&&/ドロー/.test(c.desc),c=>c.type===A&&c.cost<=1,c=>c.type===A,c=>c.cost===0])add(randomize(pool.filter(wanted),random).find(c=>!ids.includes(c.id)));for(const c of randomize(pool.filter(c=>c.theme===theme),random))add(c);for(const c of randomize(pool.filter(c=>c.tags&&c.tags.includes(theme)),random))add(c);for(const c of randomize(pool,random))add(c);return ids;}
 function seededRandom(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
 function duelDecks(left,right,seed,maxRounds=18,stage=1,upgrades={}){
  createBattle(left,stage,upgrades,true,right,seed);simulation=true;
  try{
   for(let round=1;round<=maxRounds&&battle.phase!=='done';round++){
    for(const playerTurn of [true,false]){
     if(battle.phase==='done')break;
     const a=playerTurn?p:e,b=playerTurn?e:p;
     battle.phase=playerTurn?'player':'cpu';if(!playerTurn)begin(a);
     for(let action=0;action<32&&battle.phase!=='done';action++){
      const choice=chooseAI(a,b);if(choice){use(a,b,choice.index);continue;}
      if(canTacticalDraw(a)){tacticalDraw(a);continue;}break;
     }
     if(battle.phase==='done')break;
     if(playerTurn)a.held=chooseAIHolds(a,b);finish(a);checkWinner();
    }
    if(battle.phase==='done')break;battle.round++;battle.phase='player';begin(p);
   }
   return {winner:battle.winner||'timeout',rounds:battle.round,hp:p.hp,enemyHP:e.hp};
  }finally{simulation=false;}
 }
 function comparePresetBalance(seedCount=8,mode='kits',stage=1,seedOffset=1129,upgrades={}){
  const presets=mode==='presets'?[...PRESETS_A,...PRESETS_B,...EXPANSION_PRESETS]:mode==='mana'?MANA_PRESETS:mode==='confluence'?CONFLUENCE_PRESETS:EXPANSION_PRESETS;
  return presets.map((preset,i)=>{
   const core=preset.core.map(name=>cards.find(c=>c.name===name).id),next=mode==='presets'?buildStrategicDeck(preset.theme,preset.core,24,false):buildStarterKitRecipe(core,preset.theme);
   let oldWins=0,newWins=0,oldRounds=0,newRounds=0,oldTimeouts=0,newTimeouts=0,baselineWins=0;
   for(let k=0;k<seedCount;k++){
    const seed=seedOffset+k*7919;
    const old=mode==='presets'?referencePreset(preset.theme,preset.core,24,seededRandom(seed)):referenceKit(core,preset.theme);
    const before=duelDecks(old,BASE_DECK,seed,18,stage,upgrades),after=duelDecks(next,BASE_DECK,seed,18,stage,upgrades);
    oldWins+=before.winner==='player'?1:0;newWins+=after.winner==='player'?1:0;
    oldRounds+=before.rounds;newRounds+=after.rounds;oldTimeouts+=before.winner==='timeout'?1:0;newTimeouts+=after.winner==='timeout'?1:0;
    if(i===0)baselineWins+=duelDecks(BASE_DECK,BASE_DECK,seed,18,stage,upgrades).winner==='player'?1:0;
   }
   return {name:preset.name,key:deckPlanFor(preset.theme,preset.core).key,seeds:seedCount,oldWins,newWins,oldTimeouts,newTimeouts,oldRounds:+(oldRounds/seedCount).toFixed(2),newRounds:+(newRounds/seedCount).toFixed(2),...(i===0?{baselineWins}:{}),size:next.length,avgCost:+(next.reduce((s,id)=>s+cards[id].cost,0)/next.length).toFixed(2)};
  });
 }
 `,ctx,{filename:'benchmark-presets.cjs:setup'});
 return {run:(code,timeout=600000)=>vm.runInContext(code,ctx,{timeout}),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:600000}))};
}
module.exports={runtime};
if(require.main===module){
 const option=(name,fallback)=>{const raw=process.argv.find(arg=>arg.startsWith('--'+name+'='));return raw?Number(raw.slice(name.length+3)):fallback;};
 const mode=process.argv.includes('--presets')?'presets':process.argv.includes('--mana')?'mana':process.argv.includes('--confluence')?'confluence':'kits',seeds=Math.max(1,Math.min(100,option('seeds',8))),stage=Math.max(1,Math.min(9999,option('stage',1))),seedOffset=option('seed-offset',1129)>>>0;
 const upgrades=process.argv.includes('--growth')?{hp:14,power:5,shield:5,energy:3}:{};
 const start=Date.now(),r=runtime(),rows=r.json(`comparePresetBalance(${seeds},${JSON.stringify(mode)},${stage},${seedOffset},${JSON.stringify(upgrades)})`);
 const oldWins=rows.reduce((n,row)=>n+row.oldWins,0),newWins=rows.reduce((n,row)=>n+row.newWins,0),games=rows.length*seeds;
 console.log(JSON.stringify({mode,seeds,stage,seedOffset,upgrades,opponent:'unchanged 40-card BASE_DECK; identical AI, equal investment for old/new player decks, normal enemy stage scaling',gamesEach:games,oldWins,newWins,oldWinRate:oldWins/games,newWinRate:newWins/games,initial40WinRate:rows[0].baselineWins/seeds,elapsedSeconds:(Date.now()-start)/1000,rows},null,2));
}
