'use strict';
// 神殺し vs 邪神 の自動対戦測定。両陣営とも同じ既存AI、永続強化なし、陣営カードのみの24枚デッキ（シード付きランダム）。
// 使い方: node scripts/faction-duel.cjs [--games=60] [--stage=1]
const {runtime}=require('./benchmark-presets.cjs');
const arg=(n,d)=>{const r=process.argv.find(a=>a.startsWith('--'+n+'='));return r?Number(r.slice(n.length+3)):d;};
const games=arg('games',60),stage=arg('stage',1),size=arg('size',24);
const R=runtime();
R.run(`
function duelHook(left,right,seed,maxRounds,stage,upgrades,hook){createBattle(left,stage,upgrades,true,right,seed);if(hook)hook();simulation=true;try{for(let round=1;round<=maxRounds&&battle.phase!=='done';round++){for(const playerTurn of [true,false]){if(battle.phase==='done')break;const a=playerTurn?p:e,b=playerTurn?e:p;battle.phase=playerTurn?'player':'cpu';if(!playerTurn)begin(a);for(let action=0;action<32&&battle.phase!=='done';action++){const choice=chooseAI(a,b);if(choice){use(a,b,choice.index);continue;}if(canTacticalDraw(a)){tacticalDraw(a);continue;}break;}if(battle.phase==='done')break;if(playerTurn)a.held=chooseAIHolds(a,b);finish(a);checkWinner();}if(battle.phase==='done')break;battle.round++;battle.phase='player';begin(p);}return {winner:battle.winner||'timeout',rounds:battle.round,hp:p.hp,enemyHP:e.hp};}finally{simulation=false;}}
function factionPool(theme){return cards.filter(c=>c.theme===theme).map(c=>c.id)}
function factionDeck(theme,random,size){
 const pool=factionPool(theme),pick=(pred,n,out)=>{const c=pool.filter(id=>pred(cards[id])&&cards[id].cost<9&&!out.includes(id));for(let i=0;i<n&&c.length;i++){const k=Math.floor(random()*c.length);out.push(c.splice(k,1)[0]);}};
 const out=[];
 pick(c=>c.cost<=1,Math.round(size*0.33),out);pick(c=>c.cost===2,Math.round(size*0.3),out);pick(c=>c.cost>=3&&c.cost<=4,Math.round(size*0.25),out);pick(c=>c.cost>=5,Math.round(size*0.12),out);
 pick(()=>true,size-out.length,out);return out.slice(0,size);
}
function factionMatch(a,b,n,stage,size){
 let aWins=0,bWins=0,draws=0,rounds=0;
 for(let k=0;k<n;k++){
  const seed=7001+k*7919,r1=seededRandom(seed),r2=seededRandom(seed+1);
  const da=factionDeck(a,r1,size),db=factionDeck(b,r2,size);
  const first=duelHook(da,db,seed,18,stage,{},()=>{if(globalThis.HOOK)HOOK(e,p,false)});   // a is the 'player'
  const second=duelHook(db,da,seed+3,18,stage,{},()=>{if(globalThis.HOOK)HOOK(p,e,true)}); // b is the 'player'
  for(const [res,aIsPlayer] of [[first,true],[second,false]]){rounds+=res.rounds;
   if(res.winner==='timeout')draws++;else if((res.winner==='player')===aIsPlayer)aWins++;else bWins++;}
 }
 return {a,b,games:n*2,aWins,bWins,draws,avgRounds:+(rounds/(n*2)).toFixed(2)};
}
function factionVsBase(theme,n,stage,size){let w=0,t=0,rounds=0;for(let k=0;k<n;k++){const seed=9001+k*7919,d=factionDeck(theme,seededRandom(seed),size);const res=duelDecks(d,BASE_DECK,seed,18,stage,{});rounds+=res.rounds;if(res.winner==='player')w++;else if(res.winner==='timeout')t++;}return {theme,games:n,wins:w,timeouts:t,avgRounds:+(rounds/n).toFixed(2)};}
`);
const fp=arg('fiendPower',0),fh=arg('fiendHP',0);R.run(`globalThis.HOOK=(fiend,slayer)=>{fiend.power+=${fp};fiend.max+=${fh};fiend.hp+=${fh};}`);
console.log(JSON.stringify(R.json(`factionMatch('slayer','fiend',${games},${stage},${size})`)));
console.log(JSON.stringify(R.json(`factionVsBase('slayer',${games},${stage},${size})`)));
console.log(JSON.stringify(R.json(`factionVsBase('fiend',${games},${stage},${size})`)));
for(const t of (process.argv.find(a=>a.startsWith('--control='))||'--control=').slice(10).split(',').filter(Boolean))console.log(JSON.stringify(R.json(`factionVsBase('${t}',${games},${stage},${size})`)));

// --aio: 一体型篇の20枚 + 同勢力の軽いカード4枚 vs 基本デッキ（一体型の単体の強さの目安）
if(process.argv.includes('--aio')){
 for(const theme of ['slayer','fiend']){
  console.log(JSON.stringify(R.json(`(()=>{let w=0,rounds=0;const aio=cards.filter(c=>c.theme==='${theme}'&&c.edition==='aio').map(c=>c.id);for(let k=0;k<${games};k++){const seed=9101+k*7919,rnd=seededRandom(seed),rest=cards.filter(c=>c.theme==='${theme}'&&c.edition!=='aio'&&c.edition!=='apex'&&c.cost<=2).map(c=>c.id),d=[...aio];while(d.length<24){const i=Math.floor(rnd()*rest.length);d.push(rest.splice(i,1)[0]);}const res=duelDecks(d,BASE_DECK,seed,18,${stage},{});rounds+=res.rounds;if(res.winner==='player')w++;}return {theme:'${theme}',aioDeckWinsVsBase:w,games:${games},avgRounds:+(rounds/${games}).toFixed(2)};})()`)));
 }
 process.exit(0);
}

// --kits: 勢力キット(固定24枚)同士・基本デッキ・既存キット代表との対戦
if(process.argv.includes('--kits')){
 R.run(`
 function kitDeck(p){const core=p.core.map(n=>cards.find(c=>c.name===n).id);return buildStarterKitRecipe(core,p.theme,starterKitId(p));}
 function kitVs(a,b,n,stage){let aw=0,bw=0,t=0;for(let k=0;k<n;k++){const seed=5003+k*7919;const x=duelDecks(a,b,seed,18,stage,{});const y=duelDecks(b,a,seed+3,18,stage,{});for(const [r,aP] of [[x,true],[y,false]]){if(r.winner==='timeout')t++;else if((r.winner==='player')===aP)aw++;else bw++;}}return {aw,bw,t};}
 `);
 const names=R.json("FACTION_PRESETS.map(p=>p.id)");
 for(const id of names){
  const base=R.json(`(()=>{const d=kitDeck(FACTION_PRESETS.find(p=>p.id==='${id}'));let w=0;for(let k=0;k<${games};k++){if(duelDecks(d,BASE_DECK,3001+k*7919,18,${stage},{}).winner==='player')w++;}return {id:'${id}',len:d.length,winsVsBase:w,games:${games}}})()`);
  console.log(JSON.stringify(base));
 }
 for(const a of names)for(const b of names){if(a>=b||a.split('-')[0]===b.split('-')[0])continue;console.log(a,'vs',b,JSON.stringify(R.json(`kitVs(kitDeck(FACTION_PRESETS.find(p=>p.id==='${a}')),kitDeck(FACTION_PRESETS.find(p=>p.id==='${b}')),${Math.max(10,Math.floor(games/2))},${stage})`)));}
 // reference: 既存キットの代表(魔力解放篇/拡張の先頭3つ)
 for(const i of [0,5,10])console.log('ref',R.json(`(()=>{const p=EXPANSION_PRESETS[${i}],d=kitDeck(p);let w=0;for(let k=0;k<${games};k++){if(duelDecks(d,BASE_DECK,3001+k*7919,18,${stage},{}).winner==='player')w++;}return {id:p.name,winsVsBase:w,games:${games}}})()`));
 process.exit(0);
}
