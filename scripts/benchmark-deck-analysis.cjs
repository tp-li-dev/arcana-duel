'use strict';
// Before/after comparison for automatic deck building with prerequisite repair.
// Same AI, same fixed opponent (BASE_DECK), same seeds, zero permanent upgrades.
// "Stuck hand rate" is measured live: at the start of each player turn, the share of hand cards
// that need a prerequisite the player does not currently have (cardStuck).
// Usage: node scripts/benchmark-deck-analysis.cjs [--seeds=20] [--stage=1] [--size=24]
const {runtime}=require('./benchmark-presets.cjs');
function setup(r){
 r.run(`
 function measuredDuel(left,right,seed,stage){
  createBattle(left,stage,{},true,right,seed);simulation=true;let stuck=0,cards_=0,eff=0;
  try{
   for(let round=1;round<=18&&battle.phase!=='done';round++){
    for(const playerTurn of [true,false]){
     if(battle.phase==='done')break;
     const a=playerTurn?p:e,b=playerTurn?e:p;
     battle.phase=playerTurn?'player':'cpu';if(!playerTurn)begin(a);
     if(playerTurn){a.hand.forEach((id,i)=>{cards_++;const miss=cardStuck(a,id);if(miss.length){stuck++;/* effective: no other card in hand can create the missing prerequisite this turn */if(miss.some(k=>!a.hand.some((other,j)=>j!==i&&cardPrereqs(cards[other]).makes.includes(k)||(k.startsWith('minion:')&&a.hand.some((o2,j2)=>j2!==i&&cardPrereqs(cards[o2]).makes.includes('minion'))))))eff++;}});}
     for(let action=0;action<32&&battle.phase!=='done';action++){
      const choice=chooseAI(a,b);if(choice){use(a,b,choice.index);continue;}
      if(canTacticalDraw(a)){tacticalDraw(a);continue;}break;
     }
     if(battle.phase==='done')break;
     if(playerTurn)a.held=chooseAIHolds(a,b);finish(a);checkWinner();
    }
    if(battle.phase==='done')break;battle.round++;battle.phase='player';begin(p);
   }
   return {winner:battle.winner||'timeout',rounds:battle.round,stuck,eff,hand:cards_};
  }finally{simulation=false;}
 }
 function compareRepair(seeds,stage,size,seedOffset){
  const presets=[...PRESETS_A,...PRESETS_B,...EXPANSION_PRESETS,...CONFLUENCE_PRESETS,...MANA_PRESETS];
  return presets.map(preset=>{
   const before=buildStrategicDeck(preset.theme,preset.core,size,false,()=>0,cards.length,{repair:false}),after=buildStrategicDeck(preset.theme,preset.core,size,false,()=>0);
   const a0=analyzeDeck(before),a1=analyzeDeck(after),row={name:preset.name,changed:before.filter(id=>!after.includes(id)).length,
    deficitsBefore:a0.kinds.filter(k=>k.status!=='ok').map(k=>k.kind+':'+k.producers+'/'+k.dependents),deficitsAfter:a1.kinds.filter(k=>k.status!=='ok').map(k=>k.kind+':'+k.producers+'/'+k.dependents),
    stabilityBefore:a0.scores.stability,stabilityAfter:a1.scores.stability,estStuckBefore:a0.stuck,estStuckAfter:a1.stuck};
   for(const [label,deck] of [['before',before],['after',after]]){
    let wins=0,rounds=0,timeouts=0,stuck=0,eff=0,hand=0;
    for(let k=0;k<seeds;k++){const seed=seedOffset+k*7919,res=measuredDuel(deck,BASE_DECK,seed,stage);wins+=res.winner==='player'?1:0;rounds+=res.rounds;timeouts+=res.winner==='timeout'?1:0;stuck+=res.stuck;eff+=res.eff;hand+=res.hand;}
    row[label]={wins,rounds:+(rounds/seeds).toFixed(2),timeouts,stuckRate:+(stuck/Math.max(1,hand)).toFixed(3),deadRate:+(eff/Math.max(1,hand)).toFixed(3)};
   }
   return row;
  });
 }
 `);
}
module.exports={setup};
if(require.main===module){
 const option=(name,fallback)=>{const raw=process.argv.find(arg=>arg.startsWith('--'+name+'='));return raw?Number(raw.slice(name.length+3)):fallback;};
 const seeds=Math.max(1,Math.min(100,option('seeds',20))),stage=option('stage',1),size=option('size',24),seedOffset=option('offset',9001);
 const r=runtime();setup(r);
 const rows=r.json(`compareRepair(${seeds},${stage},${size},${seedOffset})`);
 const sum=(label,key)=>rows.reduce((n,row)=>n+row[label][key],0),games=rows.length*seeds;
 const changed=rows.filter(row=>row.changed>0).length;
 console.log(JSON.stringify({seeds,stage,size,presets:rows.length,changedPresets:changed,games,
  winsBefore:sum('before','wins'),winsAfter:sum('after','wins'),timeoutsBefore:sum('before','timeouts'),timeoutsAfter:sum('after','timeouts'),
  avgRoundsBefore:+(sum('before','rounds')/rows.length).toFixed(2),avgRoundsAfter:+(sum('after','rounds')/rows.length).toFixed(2),
  stuckRateBefore:+(sum('before','stuckRate')/rows.length).toFixed(3),stuckRateAfter:+(sum('after','stuckRate')/rows.length).toFixed(3),deadRateBefore:+(sum('before','deadRate')/rows.length).toFixed(3),deadRateAfter:+(sum('after','deadRate')/rows.length).toFixed(3),
  deficitPresetsBefore:rows.filter(x=>x.deficitsBefore.length).length,deficitPresetsAfter:rows.filter(x=>x.deficitsAfter.length).length}));
 if(process.argv.includes('--rows'))for(const row of rows)if(row.changed)console.log(row.name.padEnd(12),'swapped',row.changed,'win',row.before.wins+'→'+row.after.wins,'stuck',row.before.stuckRate+'→'+row.after.stuckRate,'dead',row.before.deadRate+'→'+row.after.deadRate,'def',row.deficitsBefore.join(' ')||'-','→',row.deficitsAfter.join(' ')||'-');
}
