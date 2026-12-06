'use strict';
// Strict measurement of the 24-card starter kits exactly as they are granted (no 40-card padding).
// Card prerequisites come from the engine-measured table (scripts/draw-analysis.cjs), not from text guesses.
//   node scripts/starter-kits.cjs --rows=/path/rows.json   (rows from: node scripts/draw-analysis.cjs --dump=rows.json)
//   options: --battles=100 --stage=1 --assist=1|0 --variant=current|legacy --json
// "legacy" is the frozen revision-2 recipe (first-N support order, no repair). "current" is buildStarterKitRecipe().
// Hand classes at the start of each player turn (strict):
//   live     affordable and does its whole job now (no prerequisite, or a prerequisite is on the board)
//   waiting  prerequisite missing but a card in hand can create it this turn
//   dead     affordable, prerequisite missing and nothing in hand creates it
//   weak     affordable, no hard prerequisite, but its effect only scales with a missing resource
//   unafford costs more mana than available
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('./draw-analysis.cjs');

const VM_CODE=`
function __seed(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function __legacyRecipe(coreIds,theme){return strategicDeckBuild(theme,coreIds.map(id=>cards[id].name),24,()=>true,()=>0);}
function __kits(variant){
 return starterKitPresets().map(preset=>{
  const core=preset.core.map(name=>cards.find(c=>c.name===name).id);
  return {id:starterKitId(preset),name:preset.name,theme:preset.theme,core,deck:variant==='legacy'?__legacyRecipe(core,preset.theme):buildStarterKitRecipe(core,preset.theme)};
 });
}
const __SOFT=new Set(['hurt','lowhp']);
function __rowOf(rows,id){return rows[id]||{need:[],scale:[],give:[],blank:1};}
function __deckKinds(deck,rows){const k=new Set();for(const id of deck)for(const x of __rowOf(rows,id).need)if(!DRAW_TIMING.has(x))k.add(x);return k;}
function __classify(a,b,rows,wanted){
 return a.hand.map((id,i)=>{
  const r=__rowOf(rows,id),c=cards[id],afford=c.cost<=a.energy;
  const hard=r.need.filter(k=>!DRAW_TIMING.has(k)),timing=r.need.length>hard.length;
  const unmet=hard.filter(k=>!drawKindSatisfied(k,a,b)),blocked=hard.length>0&&!timing&&unmet.length===hard.length;
  const fixable=blocked&&unmet.some(k=>a.hand.some((o,j)=>j!==i&&cards[o].cost<=a.energy&&__rowOf(rows,o).give.includes(k)));
  const weak=!hard.length&&r.scale.length>0&&r.scale.every(k=>!drawKindSatisfied(k,a,b));
  const starter=r.give.some(k=>wanted.has(k))||c.role==='setup';
  let cls=!afford?'unafford':blocked?(fixable?'waiting':'dead'):weak?'weak':'live';
  // payoff = a card whose effect depends on a resource (hard need or scaling). ready = the resource is on the board
  // or another affordable card in hand creates it this turn.
  const kindsOf=hard.length?hard:r.scale,payoff=kindsOf.length>0&&!timing;
  const metNow=payoff&&kindsOf.some(k=>drawKindSatisfied(k,a,b));
  const viaHand=payoff&&!metNow&&kindsOf.some(k=>a.hand.some((o,j)=>j!==i&&cards[o].cost<=a.energy&&__rowOf(rows,o).give.includes(k)));
  return {id,cls,cost:c.cost,starter,blank:r.blank,payoff,ready:metNow||viaHand,metNow};
 });
}
function __emptyAgg(){const t={};for(let k=1;k<=4;k++)t[k]={n:0,cards:0,live:0,waiting:0,dead:0,weak:0,unafford:0,hasStarter:0,hasCheapLive:0,stuck:0,deadInHand:0,payoffs:0,payoffReady:0,payoffMetNow:0,handsWithPayoff:0,handsPayoffReady:0,handsPayoffStranded:0};return t;}
function __simulateKit(kit,rows,opts){
 const assistWas=DRAW_ASSIST.enabled;DRAW_ASSIST.enabled=!!opts.assist;
 const agg=__emptyAgg(),wanted=__deckKinds(kit.deck,rows),out={battles:0,wins:0,rounds:0,timeouts:0,emptyTurns:0,turns:0};
 try{
  for(let n=0;n<opts.battles;n++){
   const seed=(opts.seedOffset||9101)+n*7919;
   createBattle(kit.deck,opts.stage||1,{},true,BASE_DECK,seed);simulation=true;out.battles++;
   let turnNo=0;
   const snap=()=>{
    turnNo++;out.turns++;if(turnNo>4)return;const A=agg[turnNo],cls=__classify(p,e,rows,wanted);
    A.n++;A.cards+=cls.length;
    for(const c of cls)A[c.cls]++;
    if(cls.some(c=>c.starter))A.hasStarter++;
    if(cls.some(c=>c.cls==='live'&&c.cost<=2))A.hasCheapLive++;
    if(!cls.some(c=>c.cls==='live'))A.stuck++;
    if(cls.some(c=>c.cls==='dead'))A.deadInHand++;
    const pay=cls.filter(c=>c.payoff);A.payoffs+=pay.length;A.payoffReady+=pay.filter(c=>c.ready).length;A.payoffMetNow+=pay.filter(c=>c.metNow).length;
    if(pay.length){A.handsWithPayoff++;if(pay.some(c=>c.ready))A.handsPayoffReady++;else A.handsPayoffStranded++;}
   };
   try{
    snap();
    for(let round=1;round<=12&&battle.phase!=='done';round++){
     for(const playerTurn of [true,false]){
      if(battle.phase==='done')break;
      const a=playerTurn?p:e,b=playerTurn?e:p;
      battle.phase=playerTurn?'player':'cpu';if(!playerTurn)begin(a);
      for(let action=0;action<32&&battle.phase!=='done';action++){
       const choice=chooseAI(a,b);if(choice){use(a,b,choice.index);continue;}
       if(canTacticalDraw(a)){tacticalDraw(a);continue;}break;
      }
      if(battle.phase==='done')break;
      if(playerTurn){if(p.played===0)out.emptyTurns++;a.held=chooseAIHolds(a,b);}
      finish(a);checkWinner();
     }
     if(battle.phase==='done')break;battle.round++;battle.phase='player';begin(p);if(battle.phase!=='done')snap();
    }
    if(battle.winner==='player')out.wins++;if(!battle.winner)out.timeouts++;out.rounds+=battle.round;
   }finally{simulation=false;}
  }
 }finally{DRAW_ASSIST.enabled=assistWas;}
 return {agg,out};
}
function __chance(total,special,draws){if(!special||!draws)return 0;if(total-special<draws)return 1;let none=1;for(let i=0;i<draws;i++)none*=(total-special-i)/(total-i);return 1-none;}
function __static(kit,rows){
 const wanted=__deckKinds(kit.deck,rows),kinds=[];
 for(const k of wanted){
  let consumers=0,producers=0;
  for(const id of kit.deck){const r=__rowOf(rows,id);if(r.need.includes(k)&&!r.give.includes(k))consumers++;if(r.give.includes(k)&&!r.need.includes(k))producers++;}
  if(!consumers)continue;
  kinds.push({kind:k,consumers,producers,open5:+__chance(24,producers,5).toFixed(3),by7:+__chance(24,producers,7).toFixed(3)});
 }
 const noProducer=kinds.filter(x=>x.producers===0).map(x=>x.kind);
 let needCards=0,scaleCards=0,deadBlank=0;
 for(const id of kit.deck){const r=__rowOf(rows,id);if(r.need.some(k=>!DRAW_TIMING.has(k)))needCards++;else if(r.scale.length)scaleCards++;if(r.blank<=0.5)deadBlank++;}
 return {kinds,noProducer,needCards,scaleCards,deadBlank};
}
`;

function rate(a,b){return b?+(a/b).toFixed(3):0;}
function arg(name,fallback){const raw=process.argv.find(x=>x.startsWith('--'+name+'='));return raw?raw.slice(name.length+3):fallback;}

function measure({rowsPath,battles=100,stage=1,assist=true,variant='current',root=null}={}){
 const r=runtime();
 r.run(VM_CODE);
 const rows=rowsPath?JSON.parse(fs.readFileSync(rowsPath,'utf8')):r.json('probeCatalog()');
 r.run('var __rows='+JSON.stringify(rows)+';initializeCatalog();');
 const kits=r.json(`__kits(${JSON.stringify(variant)}).map(k=>({id:k.id,name:k.name,size:k.deck.length,unique:new Set(k.deck).size}))`);
 const result=[];
 for(let i=0;i<kits.length;i++){
  const sim=r.json(`__simulateKit(__kits(${JSON.stringify(variant)})[${i}],__rows,${JSON.stringify({battles,stage,assist})})`);
  const stat=r.json(`__static(__kits(${JSON.stringify(variant)})[${i}],__rows)`);
  const turns={};
  for(let t=1;t<=4;t++){
   const A=sim.agg[t];
   turns[t]={payoffReady:rate(A.payoffReady,A.payoffs),payoffMetNow:rate(A.payoffMetNow,A.payoffs),payoffsPerHand:rate(A.payoffs,A.n),handsStranded:rate(A.handsPayoffStranded,A.n),dead:rate(A.dead,A.cards),weak:rate(A.weak,A.cards),live:rate(A.live,A.cards),starterInHand:rate(A.hasStarter,A.n),cheapLive:rate(A.hasCheapLive,A.n),stuck:rate(A.stuck,A.n),deadInHand:rate(A.deadInHand,A.n)};
  }
  result.push({...kits[i],static:stat,turns,winRate:rate(sim.out.wins,sim.out.battles),avgRounds:+(sim.out.rounds/Math.max(1,sim.out.battles)).toFixed(2),timeouts:sim.out.timeouts,emptyTurnRate:rate(sim.out.emptyTurns,sim.out.turns)});
 }
 return result;
}
function summarize(list){
 const avg=f=>+(list.reduce((s,k)=>s+f(k),0)/list.length).toFixed(3);
 return {kits:list.length,winRate:avg(k=>k.winRate),avgRounds:avg(k=>k.avgRounds),timeouts:list.reduce((s,k)=>s+k.timeouts,0),
  deadT1:avg(k=>k.turns[1].dead),deadT2:avg(k=>k.turns[2].dead),weakT1:avg(k=>k.turns[1].weak),
  starterT1:avg(k=>k.turns[1].starterInHand),starterT2:avg(k=>k.turns[2].starterInHand),
  cheapLiveT1:avg(k=>k.turns[1].cheapLive),stuckT1:avg(k=>k.turns[1].stuck),stuckT2:avg(k=>k.turns[2].stuck),stuckT3:avg(k=>k.turns[3].stuck),
  deadInHandT1:avg(k=>k.turns[1].deadInHand),payoffReadyT1:avg(k=>k.turns[1].payoffReady),payoffReadyT2:avg(k=>k.turns[2].payoffReady),payoffMetNowT2:avg(k=>k.turns[2].payoffMetNow),payoffsPerHandT1:avg(k=>k.turns[1].payoffsPerHand),handsStrandedT1:avg(k=>k.turns[1].handsStranded),handsStrandedT2:avg(k=>k.turns[2].handsStranded),emptyTurnRate:avg(k=>k.emptyTurnRate),
  kitsWithNoProducer:list.filter(k=>k.static.noProducer.length).length};
}
module.exports={measure,summarize,VM_CODE};

if(require.main===module){
 const rowsPath=arg('rows',null),battles=Number(arg('battles',100)),stage=Number(arg('stage',1)),assist=arg('assist','1')!=='0',variant=arg('variant','current');
 const start=Date.now(),list=measure({rowsPath,battles,stage,assist,variant});
 if(process.argv.includes('--json')){console.log(JSON.stringify({variant,assist,stage,battles,summary:summarize(list),kits:list},null,1));}
 else{
  console.log(`variant=${variant} assist=${assist} stage=${stage} battles/kit=${battles} (${((Date.now()-start)/1000).toFixed(0)}s)`);
  console.log('kit'.padEnd(26),'win','rnd','dead1','weak1','pay/h','payRdy1','payRdy2','strand1','strand2','noProd');
  for(const k of list)console.log(k.name.slice(0,12).padEnd(26),String(k.winRate).slice(0,4),String(k.avgRounds).slice(0,4),String(k.turns[1].dead).slice(0,5),String(k.turns[1].weak).slice(0,5),String(k.turns[1].payoffsPerHand).slice(0,4),String(k.turns[1].payoffReady).slice(0,5),String(k.turns[2].payoffReady).slice(0,5),String(k.turns[1].handsStranded).slice(0,5),String(k.turns[2].handsStranded).slice(0,5),k.static.noProducer.join('/'));
  console.log(JSON.stringify(summarize(list)));
 }
}
