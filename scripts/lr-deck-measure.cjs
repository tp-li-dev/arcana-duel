'use strict';
// Deterministic paired-seat trial; instrument only actual plays, never AI forecasts.
const {runtime}=require('./benchmark-presets.cjs');
const R=runtime(),arg=(n,d)=>Number(process.argv.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]??d);
const games=arg('games',60),seed=arg('seed',872001),stage=arg('stage',1);
if(!Number.isSafeInteger(games)||games<1||games>1000||!Number.isSafeInteger(stage)||stage<1||stage>9999||!Number.isSafeInteger(seed)||seed<1)throw Error('invalid arguments');
R.run(`
let observed=null,seat=0,lr=0,heavy=0,peak=0,vault=false,names={};const prevCreate=createBattle,prevUse=use,prevFinish=finish,prevBegin=begin;
createBattle=function(...a){const x=prevCreate(...a);observed=battle;return x};
use=function(a,b,i,x){const actual=battle===observed&&a===(seat?e:p),id=a.hand[i],c=cards[id];if(actual)peak=Math.max(peak,a.energy);const ok=prevUse(a,b,i,x);if(actual&&ok){if(c.rarity==='mythic'){lr++;names[c.name]=(names[c.name]||0)+1;}if(c.cost>=8)heavy++;vault||=!!a.manaVault;peak=Math.max(peak,a.energy);}return ok;};
begin=function(a){const r=prevBegin(a);if(battle===observed&&a===(seat?e:p))peak=Math.max(peak,a.energy);return r;};
finish=function(a){if(battle===observed&&a===(seat?e:p))peak=Math.max(peak,a.energy);return prevFinish(a);};
function assess(id,n,seed,stage){let wins=0,lrGames=0,heavyGames=0,vaultGames=0,maxMana=0,lrUses=0,heavyUses=0,rounds=0,timeouts=0;const namesTotal={},deck=lrDeckRecipe(id);for(let i=0;i<n;i++)for(seat=0;seat<2;seat++){
 lr=0;heavy=0;peak=0;vault=false;names={};const result=duelDecks(seat?BASE_DECK:deck,seat?deck:BASE_DECK,seed+i*7919+seat,24,stage,{});
 wins+=result.winner===(seat?'enemy':'player');lrGames+=lr>0;heavyGames+=heavy>0;vaultGames+=vault;lrUses+=lr;heavyUses+=heavy;maxMana=Math.max(maxMana,peak);rounds+=result.rounds;timeouts+=result.winner==='timeout';
 for(const [name,count] of Object.entries(names))namesTotal[name]=(namesTotal[name]||0)+count;
}return {id,stage,battles:n*2,wins,lrGames,heavyGames,vaultGames,maxMana,lrUses,heavyUses,rounds,timeouts,lrNames:namesTotal};}
`);
for(const id of R.json('LR_DECK_PRESETS.map(d=>d.id)'))console.log(JSON.stringify(R.json(`assess(${JSON.stringify(id)},${games},${seed},${stage})`)));
