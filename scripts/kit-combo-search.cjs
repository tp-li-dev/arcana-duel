'use strict';
// Search against the unchanged PR #18 baseline; no automatic recipe writes.
// node scripts/kit-combo-search.cjs fiend-sin 100
const {runtime}=require('./benchmark-presets.cjs');
const fs=require('node:fs'),path=require('node:path');
const ids=['fiend-sin','fiend-curse','slayer-brand','slayer-strip','heal'];
const id=process.argv[2],steps=Number(process.argv[3]||100);
if(!ids.includes(id)||!Number.isSafeInteger(steps)||steps<1)throw Error('invalid kit or steps');
const R=runtime();
R.run(`
const searchKit=${JSON.stringify(id)};
const searchPreset=starterKitPresets().find(p=>starterKitId(p)===searchKit);
const searchCore=searchPreset.core.map(n=>cards.find(c=>c.name===n).id);
const searchBase=buildStarterKitRecipe(searchCore,searchPreset.theme,searchKit);
let searchBattle=null,searchSeat=0,searchCombo=false;
const originalCreate=createBattle,originalUse=use;
createBattle=function(...args){const result=originalCreate(...args);searchBattle=battle;return result;};
use=function(a,b,index){
 // AI previews use cloned battle objects: never count them.
 const slot=searchCore.indexOf(a.hand[index]),real=battle===searchBattle&&a===(searchSeat===0?p:e);
 let ready=false;
 if(real&&slot>=0){
  if(searchKit==='fiend-sin')ready=slot===1?a.sin>=2:slot>=2&&a.sin>0;
  if(searchKit==='fiend-curse')ready=slot===3&&b.poison>0;
  if(searchKit==='slayer-brand')ready=slot>=3&&b.sin>0;
  if(searchKit==='slayer-strip')ready=(slot===0||slot===1)?b.resist>0:slot===2?b.power>0:slot===3?b.shield>0:false;
  if(searchKit==='heal')ready=slot===2?a.charge>=2:slot===5?a.healed>0:false;
 }
 const ok=originalUse(a,b,index);
 if(real&&ready&&ok)searchCombo=true;
 return ok;
};
function searchMeasure(d,n,seed){
 let wins=0,combo=0;
 for(let i=0;i<n;i++)for(let seat=0;seat<2;seat++){
  searchSeat=seat;searchCombo=false;
  const result=duelDecks(seat?BASE_DECK:d,seat?d:BASE_DECK,seed+i*7919+seat,18,1,{});
  wins+=result.winner===(seat?'enemy':'player');combo+=searchCombo;
 }
 return {wins,combo,total:n*2};
}
`);
const info=R.json('({core:searchCore,deck:searchBase,theme:searchPreset.theme})');
const meta=R.json('cards.map(c=>({id:c.id,theme:c.theme,cost:c.cost,name:c.name,desc:c.desc,role:c.role,rarity:c.rarity}))');
const staples=R.json('Object.values(STARTER_KIT_RECIPES).flat().map(n=>cards.find(c=>c.name===n).id)');
const core=new Set(info.core);
const resource=id.startsWith('fiend')?/自分に罪|自分の罪|敵に毒|魔力|ドロー|枚引/:id.startsWith('slayer')?/敵に罪|敵の罪|神罰|軽減を|盾を|貫通|魔力|ドロー|枚引/:/回復|蓄電|自傷|魔力|ドロー|枚引/;
const pool=meta.filter(c=>c.cost<=4&&resource.test(c.desc)&&(c.theme===info.theme||staples.includes(c.id)));
let seed=18391;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const measure=(d,n,seed)=>R.json(`searchMeasure(${JSON.stringify(d)},${n},${seed})`);
const score=r=>r.wins+.35*r.combo;
const train=24,trainSeed=12001;
let deck=info.deck.slice(),cur=measure(deck,train,trainSeed),start=cur;
for(let i=0;i<steps;i++){
 const slot=Math.floor(rnd()*24);if(core.has(deck[slot]))continue;
 const c=pool[Math.floor(rnd()*pool.length)];if(deck.includes(c.id))continue;
 const d=deck.slice();d[slot]=c.id;
 const m=measure(d,train,trainSeed);
 if(m.wins>=cur.wins&&m.combo>=cur.combo&&score(m)>score(cur)){deck=d;cur=m;}
}
const before=measure(info.deck,60,810001),after=measure(deck,60,810001);
const finalBefore=measure(info.deck,120,1900001),finalAfter=measure(deck,120,1900001);
const accepted=after.wins>=before.wins+6&&after.combo>before.combo&&finalAfter.wins>=finalBefore.wins+12&&finalAfter.combo>finalBefore.combo;
const report={id,start,train:cur,before,after,finalBefore,finalAfter,accepted,old:info.deck.map(i=>meta[i].name),names:deck.map(i=>meta[i].name)};
const dir=path.resolve(__dirname,'../out/kit-combo');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
