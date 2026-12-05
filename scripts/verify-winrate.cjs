'use strict';
// Version-comparison playtest: every starter kit vs every enemy type, on one source tree.
// Run once per tree (--root=<dir>) and diff the JSON. Automatic play only (same one-ply AI both sides),
// so this measures regressions, not how a human who builds a combo on purpose would fare.
// Usage: node scripts/verify-winrate.cjs [--root=.] [--seeds=3] [--stage=6] [--growth] [--legacy-kits] [--no-assist]
// (--legacy-kits / --no-assist switch off the revision-3 recipes / the draw assist, to attribute a difference)
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const arg=(n,f)=>{const r=process.argv.find(a=>a.startsWith('--'+n+'='));return r?r.slice(n.length+3):f;};
const root=path.resolve(arg('root',path.join(__dirname,'..'))),seeds=Number(arg('seeds',3)),stage=Number(arg('stage',6));
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const FILES=[...build.match(/scripts = \[([^\]]*)\]/)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^app\.js$|^fx\.js$|^battle-save\.js$|^journey/.test(f)&&f!=='inbox.js');
const store=new Map();
const ctx=vm.createContext({console,Date,Math,JSON,Uint32Array,crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,v)}});
for(const f of FILES)vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),ctx,{filename:f,timeout:60000});
vm.runInContext(`
initializeCatalog();profile=freshProfile();
function seededRandom(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function enemyDeck(st,kit,random){
 const theme=Object.keys(THEMES)[(st-1)%16],ids=[],add=c=>{if(c&&!ids.includes(c.id)&&ids.length<30)ids.push(c.id)};
 for(const wanted of [c=>c.type===D&&c.cost<=2,c=>c.type===D,c=>/回復/.test(c.desc)&&c.cost<=2,c=>c.type===S&&/ドロー/.test(c.desc),c=>c.type===A&&c.cost<=1,c=>c.type===A,c=>c.cost===0])add(randomize(cards.filter(wanted),random).find(c=>!ids.includes(c.id)));
 for(const c of randomize(cards.filter(c=>c.theme===theme),random))add(c);
 for(const c of randomize(cards.filter(c=>c.id<(st<4?400:cards.length)),random))add(c);
 return kit&&typeof tiltEnemyDeck==='function'?tiltEnemyDeck(ids,kit,st,random):ids;
}
function kitList(legacy){return starterKitPresets().map(pr=>{const core=pr.core.map(n=>cards.find(c=>c.name===n).id);return{id:starterKitId(pr),deck:legacy&&typeof legacyStarterKitRecipe==='function'?legacyStarterKitRecipe(core,pr.theme):buildStarterKitRecipe(core,pr.theme,starterKitId(pr))};});}
function duel(deck,st,kitRaw,seed,upgrades,maxRounds=30){
 const random=seededRandom(seed),kit=kitRaw&&typeof sanitizeEnemyProfile==='function'?sanitizeEnemyProfile(kitRaw):null;
 createBattle(deck,st,upgrades,true,enemyDeck(st,kit,random),seed,kit);simulation=true;let bad=false;
 try{
  for(let round=1;round<=maxRounds&&battle.phase!=='done';round++){
   for(const playerTurn of [true,false]){
    if(battle.phase==='done')break;
    const a=playerTurn?p:e,b=playerTurn?e:p;battle.phase=playerTurn?'player':'cpu';if(!playerTurn)begin(a);
    for(let k=0;k<40&&battle.phase!=='done';k++){const c=chooseAI(a,b);if(c){use(a,b,c.index);continue;}if(canTacticalDraw(a)){tacticalDraw(a);continue;}break;}
    for(const f of [p,e])for(const key of ['hp','shield','energy','power','poison','debt'])if(!Number.isFinite(f[key])||f[key]<0)bad=true;
    if(battle.phase==='done')break;if(playerTurn)a.held=chooseAIHolds(a,b);finish(a);checkWinner();
   }
   if(battle.phase==='done')break;battle.round++;battle.phase='player';begin(p);
  }
  return{w:battle.winner||'timeout',r:battle.round,bad};
 }finally{simulation=false;}
}
`,ctx,{filename:'verify-winrate:setup'});
const j=code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:3600000}));
if(process.argv.includes('--no-assist'))vm.runInContext('if(typeof DRAW_ASSIST!=="undefined")DRAW_ASSIST.enabled=false',ctx);
const kits=j('kitList('+process.argv.includes('--legacy-kits')+')'),arch=j('typeof ENEMY_ARCHETYPE_IDS!=="undefined"?ENEMY_ARCHETYPE_IDS:[]'),bosses=j('typeof ENEMY_BOSS_IDS!=="undefined"?ENEMY_BOSS_IDS:[]');
const enemies=[{name:'legacy',st:stage,kit:null},...arch.map(id=>({name:'arch:'+id,st:stage,kit:{id}})),...bosses.map(id=>({name:'boss:'+id,st:Math.max(5,stage-stage%5),kit:{id:'fortress',boss:id}}))];
const growth=process.argv.includes('--growth')?{hp:14,power:5,shield:5,energy:3}:{};
const out={root,files:FILES.length,kits:kits.length,seeds,stage,growth,byEnemy:{},byKit:{},total:{}};
const tot={n:0,w:0,r:0,to:0,bad:0};
for(const en of enemies){
 const agg={n:0,w:0,r:0,to:0,bad:0};
 kits.forEach((kit,ki)=>{
  const kk=out.byKit[kit.id]||(out.byKit[kit.id]={n:0,w:0,r:0,to:0,bad:0});
  for(let s=0;s<seeds;s++){
   const r=j(`duel(${JSON.stringify(kit.deck)},${en.st},${JSON.stringify(en.kit)},${9001+s*7919+ki*131},${JSON.stringify(growth)})`);
   for(const t of [agg,kk,tot]){t.n++;t.w+=r.w==='player'?1:0;t.r+=r.r;t.to+=r.w==='timeout'?1:0;t.bad+=r.bad?1:0;}
  }
 });
 out.byEnemy[en.name]={n:agg.n,win:+(agg.w/agg.n).toFixed(3),rounds:+(agg.r/agg.n).toFixed(2),timeouts:agg.to,invalid:agg.bad};
}
for(const k of Object.keys(out.byKit)){const t=out.byKit[k];out.byKit[k]={win:+(t.w/t.n).toFixed(3),rounds:+(t.r/t.n).toFixed(2),timeouts:t.to,invalid:t.bad};}
out.total={n:tot.n,win:+(tot.w/tot.n).toFixed(3),rounds:+(tot.r/tot.n).toFixed(2),timeouts:tot.to,invalid:tot.bad};
console.log(JSON.stringify(out,null,1));
