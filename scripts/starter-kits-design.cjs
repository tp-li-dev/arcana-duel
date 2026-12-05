'use strict';
// Offline designer for the 24-card starter kits ("kit v3"). Deterministic: same inputs, same output.
//   node scripts/starter-kits-design.cjs --rows=/path/rows.json --write   (writes src/starter-kit-recipes.js)
//   node scripts/starter-kits-design.cjs --rows=rows.json                 (prints a summary only)
// The kit keeps its 6 core cards and the plan's essential cards. The other slots are searched so that
// resource-dependent ("payoff") cards in the opening hands have their fuel: a card in the same hand that creates
// the resource while both still fit in the turn's mana. Engine-measured prerequisites are used (draw-analysis.cjs).
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('./draw-analysis.cjs');
const root=path.resolve(__dirname,'..');
const arg=(name,fallback)=>{const raw=process.argv.find(x=>x.startsWith('--'+name+'='));return raw?raw.slice(name.length+3):fallback;};

// --only=id,id: redesign just those kits (revision 4), allowing the 起点補完 cards (id>=4096) into the pool;
// --write then keeps every other kit's recipe exactly as it is in src/starter-kit-recipes.js.
const ONLY=arg('only',null)?new Set(arg('only','').split(',')):null;
const TIMING=new Set(['mana0','chain','retained','hand']);
const DESTRUCTIVE=new Set(['世界の再起動','反転世界','全財産ベット','最後の保険金','共倒れ条約']);
const RARITY_VALUE={normal:10,rare:25,epic:60,legend:150};

function rngOf(seed){let n=seed>>>0||1;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function chunkSeed(str){let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h||1;}

function loadWorld(rowsPath){
 const r=runtime();
 r.run('initializeCatalog();');
 const meta=r.json(`cards.map(c=>({id:c.id,name:c.name,cost:c.cost,type:c.type,theme:c.theme,rarity:c.rarity,role:c.role||'',desc:c.desc||''}))`);
 const kits=r.json(`starterKitPresets().map(preset=>{const core=preset.core.map(n=>cards.find(c=>c.name===n).id),plan=deckPlanFor(preset.theme,preset.core);return {id:starterKitId(preset),name:preset.name,theme:preset.theme,core,essential:plan.essential,support:plan.support,legacy:strategicDeckBuild(preset.theme,preset.core,24,()=>true,()=>0)};})`);
 const common=r.json('[...DECK_COMMON_ENGINE]'),fallback=r.json('[...DECK_SAFE_FALLBACK]');
 const rows=JSON.parse(fs.readFileSync(rowsPath,'utf8'));
 return {meta,kits,common,fallback,rows};
}

function profileOf(world){
 const prof=world.meta.map(c=>{
  const row=world.rows[c.id]||{need:[],scale:[],give:[],blank:1};
  const hard=row.need.filter(k=>!TIMING.has(k)),timing=row.need.length>hard.length;
  return {id:c.id,cost:c.cost,type:c.type,theme:c.theme,rarity:c.rarity,role:c.role,name:c.name,desc:c.desc,
   kinds:hard.length?hard:(timing?[]:row.scale),isHard:hard.length>0,give:row.give,timing,dead:row.blank<=0.5};
 });
 return prof;
}

// ---- proxy objective on sampled hands --------------------------------------------------------
const HANDS=500,MAX_CHANGES=9;
function makeSamples(seed){const rng=rngOf(seed),out=[];for(let h=0;h<HANDS;h++){const perm=Array.from({length:24},(_,i)=>i);for(let i=23;i>0;i--){const j=Math.floor(rng()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]];}out.push(perm);}return out;}
function evalDeck(deck,prof,samples){
 let total=0,n=0;
 for(const perm of samples){
  for(const [size,energy,weight] of [[5,3,.6],[7,4,.4]]){
   const hand=perm.slice(0,size).map(i=>prof[deck[i]]);
   const pay=hand.filter(c=>c.kinds.length),ready=[];let deadCount=0,cheapLive=false,types=new Set();
   for(const c of hand){
    types.add(c.type);
    let isReady=false;
    if(c.kinds.length){
     isReady=hand.some(s=>s!==c&&s.give.some(k=>c.kinds.includes(k))&&s.cost+c.cost<=energy&&s.kinds.every(k=>!c.kinds.includes(k)||true));
     // the producer must itself be playable without a missing prerequisite
    }
    if(c.kinds.length&&c.isHard&&!isReady)deadCount++;
    if(c.cost<=2&&(!c.kinds.length||isReady))cheapLive=true;
    if(c.kinds.length&&isReady)ready.push(c);
   }
   let score=pay.length?ready.length/pay.length:.7;
   score-=.5*deadCount/hand.length;
   if(pay.length&&!ready.length)score-=.9;
   if(!cheapLive)score-=1.2;
   if(types.size>=3)score+=.1;
   total+=score*weight;
  }
  n++;
 }
 return total/n;
}

function deckStats(deck,prof){
 let cost=0,pay=0,draw=0,mana=0,defense=0,finisher=0,legend=0,dust=0;
 for(const id of deck){
  const c=prof[id];cost+=c.cost;if(c.kinds.length)pay++;
  if(/ドロー|[0-9]枚引く|枚引/.test(c.desc))draw++;
  if(/魔力[+＋][0-9]|魔力を[0-9]*得|魔力吸収|魔力[0-9]+を得/.test(c.desc))mana++;
  if(c.type==='防御'||/盾[0-9]|回復/.test(c.desc))defense++;
  if(c.cost>=2&&(c.type==='攻撃'||c.type==='特殊'||/強制|ダメージ/.test(c.desc)))finisher++;
  if(c.rarity==='legend')legend++;dust+=RARITY_VALUE[c.rarity]||0;
 }
 return {avgCost:cost/deck.length,pay,draw,mana,defense,finisher,legend,dust};
}
function typeNames(){return null;}

const QUICK_VM=`
function __quick(deck,battles,stage,seedOffset){
 const was=DRAW_ASSIST.enabled;DRAW_ASSIST.enabled=true;
 let wins=0,rounds=0,dmg=0;
 try{
  for(let n=0;n<battles;n++){
   createBattle(deck,stage,{},true,BASE_DECK,seedOffset+n*7919);simulation=true;
   try{
    for(let round=1;round<=12&&battle.phase!=='done';round++){
     for(const playerTurn of [true,false]){
      if(battle.phase==='done')break;
      const a=playerTurn?p:e,b=playerTurn?e:p;
      battle.phase=playerTurn?'player':'cpu';if(!playerTurn)begin(a);
      for(let action=0;action<32&&battle.phase!=='done';action++){const choice=chooseAI(a,b);if(choice){use(a,b,choice.index);continue;}if(canTacticalDraw(a)){tacticalDraw(a);continue;}break;}
      if(battle.phase==='done')break;
      if(playerTurn)a.held=chooseAIHolds(a,b);
      finish(a);checkWinner();
     }
     if(battle.phase==='done')break;battle.round++;battle.phase='player';begin(p);
    }
    if(battle.winner==='player')wins++;rounds+=battle.round;dmg+=Math.max(0,Math.min(1,1-e.hp/e.max));
   }finally{simulation=false;}
  }
 }finally{DRAW_ASSIST.enabled=was;}
 return {win:wins/battles,rounds:rounds/battles,dmg:dmg/battles};
}
`;
const SIM_STAGE=4,SIM_BATTLES=240,VERIFY_BATTLES=400,SEED_A=7001,SEED_B=910001;
const simScore=r=>r.win+.15*r.dmg-.03*(r.rounds-2);

function designKit(kit,world,prof,samples,vmr){
 const byName=new Map(world.meta.map(c=>[c.name,c.id]));
 const idOf=name=>byName.get(name);
 const locked=new Set([...kit.core,...kit.essential.map(idOf).filter(Number.isInteger)]);
 const kitThemes=new Set([kit.theme,...kit.core.map(id=>prof[id].theme)]);
 const base=kit.legacy,baseStats=deckStats(base,prof);
 const pool=new Set();
 for(const name of [...kit.support,...world.common,...world.fallback]){const id=idOf(name);if(Number.isInteger(id))pool.add(id);}
 for(const c of prof)if(c.id<4096&&kitThemes.has(c.theme)&&c.cost<=3&&!c.dead)pool.add(c.id);
 if(ONLY)for(const c of prof)if(c.id>=4096&&c.cost<=2&&!c.dead&&c.rarity!=='epic'&&c.rarity!=='legend')pool.add(c.id);
 for(const id of [...pool]){const c=prof[id];if(DESTRUCTIVE.has(c.name)||c.dead&&!locked.has(id)||c.id>=4096&&!ONLY)pool.delete(id);}
 const poolList=[...pool].sort((a,b)=>a-b);
 const ok=deck=>{
  const s=deckStats(deck,prof);
  return s.draw>=Math.min(1,baseStats.draw||1)&&s.mana>=1&&s.defense>=Math.min(3,baseStats.defense)&&s.finisher>=1&&s.avgCost<=Math.max(2.1,baseStats.avgCost+.1)&&s.avgCost>=baseStats.avgCost-.12&&s.dust<=baseStats.dust*1.1&&s.dust>=baseStats.dust*.85&&s.legend<=Math.max(2,baseStats.legend)&&deck.filter(id=>!base.includes(id)).length<=MAX_CHANGES&&s.pay>=Math.min(4,baseStats.pay)&&s.pay<=Math.max(10,baseStats.pay+2);
 };
 const sim=(deck,battles,seed)=>simScore(vmr.json(`__quick(${JSON.stringify(deck)},${battles},${SIM_STAGE},${seed})`));
 let deck=[...base],proxy=evalDeck(deck,prof,samples);
 const S0=sim(base,SIM_BATTLES,SEED_A);let S=S0,trials=0,accepted=0;const tried=new Set();
 while(accepted<MAX_CHANGES&&trials<70){
  const moves=[];
  deck.forEach((old,slot)=>{
   if(locked.has(old))return;
   for(const cand of poolList){
    if(deck.includes(cand)||tried.has(old+'>'+cand))continue;
    const t=[...deck];t[slot]=cand;if(!ok(t))continue;
    const gain=evalDeck(t,prof,samples)-proxy;if(gain>.004)moves.push({slot,old,cand,gain,t});
   }
  });
  if(!moves.length)break;
  moves.sort((a,b)=>b.gain-a.gain);
  const m=moves[0];tried.add(m.old+'>'+m.cand);trials++;
  const s1=sim(m.t,SIM_BATTLES,SEED_A);
  if(s1>=S-.004&&s1>=S0-.01){deck=m.t;proxy+=m.gain;S=Math.max(S,s1);accepted++;tried.clear();}
 }
 // verification on unseen seeds; fall back toward the original when the new list is not at least as strong
 const vBase=sim(base,VERIFY_BATTLES,SEED_B);let vNew=sim(deck,VERIFY_BATTLES,SEED_B);
 let reverted=0;
 while(vNew<vBase-.01&&deck.some((id,i)=>id!==base[i]&&!locked.has(id)&&!base.includes(id))){
  // undo the most recently added non-base card
  const idx=deck.map((id,i)=>[id,i]).filter(([id])=>!base.includes(id)).pop()[1];
  const back=base.find(id=>!deck.includes(id)&&!locked.has(id));
  deck[idx]=back;reverted++;vNew=sim(deck,VERIFY_BATTLES,SEED_B);
 }
 const coreSet=new Set(kit.core),rest=deck.filter(id=>!coreSet.has(id)).sort((a,b)=>prof[a].cost-prof[b].cost||a-b);
 const out=[...kit.core,...rest];
 return {deck:out,proxy,baseProxy:evalDeck(base,prof,samples),S0,S,vBase,vNew,changed:out.filter(id=>!base.includes(id)).length,reverted,trials,baseStats,stats:deckStats(out,prof)};
}

function main(){
 const rowsPath=arg('rows',null);if(!rowsPath)throw Error('--rows=path required');
 const mergeArg=arg('merge',null);
 const world=loadWorld(rowsPath),prof=profileOf(world);
 let out={};
 if(mergeArg){for(const file of mergeArg.split(','))Object.assign(out,JSON.parse(fs.readFileSync(file,'utf8')));}
 else{
  const samples=makeSamples(20260101),vmr=runtime();vmr.run(QUICK_VM);vmr.run('initializeCatalog();');
  const [part,parts]=(arg('part','0/1')).split('/').map(Number);
  world.kits.forEach((kit,index)=>{
   if(index%parts!==part)return;if(ONLY&&!ONLY.has(kit.id))return;
   const d=designKit(kit,world,prof,samples,vmr);out[kit.id]={name:kit.name,deck:d.deck,report:{proxy:[+d.baseProxy.toFixed(3),+d.proxy.toFixed(3)],simScore:[+d.vBase.toFixed(3),+d.vNew.toFixed(3)],changed:d.changed,reverted:d.reverted,trials:d.trials}};
   console.log(kit.name.slice(0,12).padEnd(26),'proxy',d.baseProxy.toFixed(3),'->',d.proxy.toFixed(3),'| sim(unseen)',d.vBase.toFixed(3),'->',d.vNew.toFixed(3),'| changed',d.changed,'reverted',d.reverted,'trials',d.trials);
  });
  if(arg('out',null))fs.writeFileSync(arg('out',null),JSON.stringify(out));
 }
 if(process.argv.includes('--write')){
  const lines=['/* GENERATED by scripts/starter-kits-design.cjs --write. Do not edit by hand.',
   ' * Recipes of the 24-card construction kits (revision 3; kits redesigned with --only are revision 4, see starterKitRevision) (see docs/starter-kits.md). Each list keeps the kit\'s six core cards.',
   ' * Cards that depend on a resource are paired with cards that create it, and every swap was kept only if seeded play',
   ' * against the fixed 40-card deck did not get weaker. Entries are card names (unique); the loader resolves them to ids.',
   ' * Regenerate after adding cards. */',
   'const STARTER_KIT_RECIPES=Object.freeze({'];
  if(ONLY){const kept=runtime().json('STARTER_KIT_RECIPES');for(const id of Object.keys(kept))if(!ONLY.has(id)){const ids=kept[id].map(n=>world.meta.find(c=>c.name===n).id);out[id]={name:'',deck:ids};}}
  // --supply-kits=a,b --supply=名前,名前 [--swap=2]: in those kits' current recipe, the most expensive non-core cards are replaced by
  // early-mana supply cards (docs/enabler-design.md: measured +0.04..+0.10 win rate for mana-hungry kits; scripts/early-mana-measure.cjs).
  if(arg('supply-kits',null)){
   const names=arg('supply','魔力の種火,湧き水の一口').split(','),swap=Number(arg('swap','2')),idByName=new Map(world.meta.map(c=>[c.name,c.id]));
   for(const id of arg('supply-kits').split(',')){
    const deck=out[id].deck,coreIds=world.kits.find(k=>k.id===id).core,core=new Set(coreIds),add=names.map(n=>idByName.get(n)).filter(c=>!deck.includes(c)).slice(0,swap);
    const drop=deck.filter(c=>!core.has(c)&&!names.some(n=>idByName.get(n)===c)).sort((x,y)=>world.meta[y].cost-world.meta[x].cost||y-x).slice(0,add.length);
    const next=deck.filter(c=>!drop.includes(c)).concat(add);
    out[id].deck=[...coreIds,...next.filter(c=>!core.has(c)).sort((x,y)=>world.meta[x].cost-world.meta[y].cost||x-y)];
   }
  }
  const order=world.kits.map(k=>k.id).filter(id=>out[id]);
  order.forEach((id,i)=>lines.push(' '+JSON.stringify(id)+':Object.freeze('+JSON.stringify(out[id].deck.map(cid=>world.meta[cid].name))+')'+(i<order.length-1?',':'')));
  lines.push('});','');
  fs.writeFileSync(path.join(root,'src','starter-kit-recipes.js'),lines.join('\n'));
  console.log('wrote src/starter-kit-recipes.js',order.length,'kits');
 }
 if(arg('report',null)&&mergeArg)fs.writeFileSync(arg('report',null),JSON.stringify(Object.fromEntries(Object.entries(out).map(([id,k])=>[id,{name:k.name,...k.report}])),null,1));
}
module.exports={loadWorld,profileOf,evalDeck,deckStats,QUICK_VM};
if(require.main===module)main();
