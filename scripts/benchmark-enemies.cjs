'use strict';
// Automatic play only: the player side uses the same one-ply AI as every other benchmark,
// so these numbers say how enemies behave against a competent but non-optimal pilot.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function runtime(){
 const store=new Map();
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,localStorage:{getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value)}});
 for(const file of ['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','starter-kit-recipes.js','deck-building.js','persistence.js','enemies.js'])vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
 vm.runInContext(`
 initializeCatalog();profile=freshProfile();
 function seededRandom(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
 function enemyDeckFor(theme,stage,profile,random){
  const pool=cards,ids=[],add=c=>{if(c&&!ids.includes(c.id)&&ids.length<30)ids.push(c.id)};
  for(const wanted of [c=>c.type===D&&c.cost<=2,c=>c.type===D,c=>/回復/.test(c.desc)&&c.cost<=2,c=>c.type===S&&/ドロー/.test(c.desc),c=>c.type===A&&c.cost<=1,c=>c.type===A,c=>c.cost===0])add(randomize(pool.filter(wanted),random).find(c=>!ids.includes(c.id)));
  for(const c of randomize(pool.filter(c=>c.theme===theme),random))add(c);
  for(const c of randomize(pool,random))add(c);
  return profile?tiltEnemyDeck(ids,profile,stage,random):ids;
 }
 function playerDeckFor(index){const preset=EXPANSION_PRESETS[index%EXPANSION_PRESETS.length],core=preset.core.map(name=>cards.find(c=>c.name===name).id);return buildStarterKitRecipe(core,preset.theme);}
 function duel(deck,stage,profileRaw,seed,upgrades={},maxRounds=24){
  const random=seededRandom(seed),theme=Object.keys(THEMES)[(stage-1)%16],kit=profileRaw?sanitizeEnemyProfile(profileRaw):null;
  createBattle(deck,stage,upgrades,true,enemyDeckFor(theme,stage,kit,random),seed,kit);simulation=true;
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
     for(const f of [p,e])for(const k of ['hp','shield','energy','power','poison','debt'])if(!Number.isFinite(f[k])||f[k]<0)nan=true;
     if(battle.phase==='done')break;
     if(playerTurn)a.held=chooseAIHolds(a,b);finish(a);checkWinner();
    }
    if(battle.phase==='done')break;battle.round++;battle.phase='player';begin(p);
   }
   return{winner:battle.winner||'timeout',rounds:battle.round,hp:p.hp,enemyHP:e.hp,phase:battle.enemyProfile?battle.enemyProfile.phase:0,nan};
  }finally{simulation=false;}
 }
 function measure(label,stage,profileRaw,seeds,upgrades,seedOffset=4001){
  let wins=0,rounds=0,timeouts=0,bad=0,phase2=0;
  for(let k=0;k<seeds;k++){const r=duel(playerDeckFor(k),stage,profileRaw,seedOffset+k*7919,upgrades);wins+=r.winner==='player'?1:0;rounds+=r.rounds;timeouts+=r.winner==='timeout'?1:0;bad+=r.nan?1:0;phase2+=r.phase===2?1:0;}
  return{label,stage,seeds,winRate:+(wins/seeds).toFixed(3),avgRounds:+(rounds/seeds).toFixed(2),timeouts,invalid:bad,phase2};
 }
 `,ctx,{filename:'benchmark-enemies.cjs:setup'});
 return{run:(code,timeout=900000)=>vm.runInContext(code,ctx,{timeout}),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:900000}))};
}
module.exports={runtime};
if(require.main===module){
 const opt=(n,f)=>{const r=process.argv.find(a=>a.startsWith('--'+n+'='));return r?Number(r.slice(n.length+3)):f;};
 const seeds=opt('seeds',12),stage=opt('stage',6),growth=process.argv.includes('--growth')?{hp:14,power:5,shield:5,energy:3}:{};
 const r=runtime(),start=Date.now(),rows=[],g=JSON.stringify(growth),bossStage=Math.max(5,stage-stage%5);
 rows.push(r.json(`measure('no enemy profile (legacy)',${stage},null,${seeds},${g})`));
 for(const id of r.json('ENEMY_ARCHETYPE_IDS'))rows.push(r.json(`measure(${JSON.stringify(id)},${stage},{id:${JSON.stringify(id)}},${seeds},${g})`));
 rows.push(r.json(`measure('legacy (boss stage, no boss)',${bossStage},null,${seeds},${g})`));
 for(const id of r.json('ENEMY_BOSS_IDS'))rows.push(r.json(`measure(${JSON.stringify('boss:'+id)},${bossStage},{id:'fortress',boss:${JSON.stringify(id)}},${seeds},${g})`));
 console.log(JSON.stringify({stage,bossStage,seeds,growth,seconds:(Date.now()-start)/1000,rows},null,1));
}
