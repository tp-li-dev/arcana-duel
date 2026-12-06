'use strict';
// Reproducible paired-seat assessment against the base 40-card deck.
// node scripts/kit-rework-measure.cjs --games=60 --seed=810001 [--kit=fiend-sin] [--divine]
const {runtime}=require('./benchmark-presets.cjs');
const arg=(name,fallback)=>process.argv.find(v=>v.startsWith('--'+name+'='))?.split('=')[1]??fallback;
const games=Number(arg('games',60)),seed=Number(arg('seed',810001)),only=arg('kit',''),divine=process.argv.includes('--divine');
if(!Number.isSafeInteger(games)||games<1||games>1000||!Number.isSafeInteger(seed)||seed<1)throw Error('invalid arguments');
const R=runtime();
R.run(`
let measureBattle=null,measureSeat=0,measureCore=[],measureKit='',measureCombos=0,measureUsed=new Set(),measureCoreUsed=new Set(),measureLowest=1;
const measureCreate=createBattle,measureUse=use;
createBattle=function(...args){
 if(${divine}){while(args.length<8)args.push(null);args.push({player:DIVINE_DEFAULT,enemy:DIVINE_ENEMY});}
 const result=measureCreate(...args);measureBattle=battle;return result;
};
use=function(a,b,index){
 const actual=battle===measureBattle&&a===(measureSeat===0?p:e),id=a.hand[index],slot=measureCore.indexOf(id);
 let ready=false;
 if(actual){measureLowest=Math.min(measureLowest,a.hp/a.max);
  if(measureKit==='fiend-sin')ready=slot===1?a.sin>=2:slot>=2&&a.sin>0;
  if(measureKit==='fiend-curse')ready=slot===3&&b.poison>0;
  if(measureKit==='slayer-brand')ready=slot>=3&&b.sin>0;
  if(measureKit==='slayer-strip')ready=(slot===0||slot===1)?b.resist>0:slot===2?b.power>0:slot===3?b.shield>0:false;
  if(measureKit==='heal')ready=slot===2?a.charge>=2:slot===5?a.healed>0:false;
 }
 const ok=measureUse(a,b,index);
 if(actual&&ok){measureUsed.add(id);if(slot>=0)measureCoreUsed.add(id);if(ready)measureCombos++;measureLowest=Math.min(measureLowest,a.hp/a.max);}
 return ok;
};
function assessKit(id,n,seed){
 const preset=starterKitPresets().find(p=>starterKitId(p)===id);
 if(!preset)throw Error('unknown kit '+id);
 const core=preset.core.map(name=>cards.find(c=>c.name===name).id),deck=buildStarterKitRecipe(core,preset.theme,id);
 let wins=0,combos=0,comboUses=0,rounds=0,timeouts=0,distinct=0,coreUsed=0,comebacks=0,divineUsed=0,divineBattles=0;
 measureKit=id;measureCore=core;
 for(let i=0;i<n;i++)for(let seat=0;seat<2;seat++){
  measureSeat=seat;measureCombos=0;measureUsed=new Set();measureCoreUsed=new Set();measureLowest=1;
  const result=duelDecks(seat?BASE_DECK:deck,seat?deck:BASE_DECK,seed+i*7919+seat,18,1,{});
  const won=result.winner===(seat?'enemy':'player');
  wins+=won;combos+=measureCombos>0;comboUses+=measureCombos;rounds+=result.rounds;timeouts+=result.winner==='timeout';
  distinct+=measureUsed.size;coreUsed+=measureCoreUsed.size;comebacks+=won&&measureLowest<=.5;
  const used=(seat?e:p).divine?.used?.length||0;divineUsed+=used;divineBattles+=used>0;
 }
 return {id,total:n*2,wins,combos,comboUses,rounds,timeouts,distinct,coreUsed,comebacks,divineUsed,divineBattles};
}
`);
const kits=only?[only]:['fiend-sin','fiend-curse','slayer-brand','slayer-strip','heal','numeric','confluence-scar-arithmetic'];
for(const kit of kits)console.log(JSON.stringify(R.json(`assessKit(${JSON.stringify(kit)},${games},${seed})`)));
