'use strict';
// 神殺し vs 邪神 の自動対戦測定。両陣営とも同じ既存AI、永続強化なし、陣営カードのみの24枚デッキ（シード付きランダム）。
// 使い方: node scripts/faction-duel.cjs [--games=60] [--stage=1]
const {runtime}=require('./benchmark-presets.cjs');
const arg=(n,d)=>{const r=process.argv.find(a=>a.startsWith('--'+n+'='));return r?Number(r.slice(n.length+3)):d;};
const games=arg('games',60),stage=arg('stage',1),size=arg('size',24);
const R=runtime();
R.run(`
function factionPool(theme){return cards.filter(c=>c.theme===theme).map(c=>c.id)}
function factionDeck(theme,random,size){
 const pool=factionPool(theme),pick=(pred,n,out)=>{const c=pool.filter(id=>pred(cards[id])&&!out.includes(id));for(let i=0;i<n&&c.length;i++){const k=Math.floor(random()*c.length);out.push(c.splice(k,1)[0]);}};
 const out=[];
 pick(c=>c.cost<=1,Math.round(size*0.33),out);pick(c=>c.cost===2,Math.round(size*0.3),out);pick(c=>c.cost>=3&&c.cost<=4,Math.round(size*0.25),out);pick(c=>c.cost>=5,Math.round(size*0.12),out);
 pick(()=>true,size-out.length,out);return out.slice(0,size);
}
function factionMatch(a,b,n,stage,size){
 let aWins=0,bWins=0,draws=0,rounds=0;
 for(let k=0;k<n;k++){
  const seed=7001+k*7919,r1=seededRandom(seed),r2=seededRandom(seed+1);
  const da=factionDeck(a,r1,size),db=factionDeck(b,r2,size);
  const first=duelDecks(da,db,seed,18,stage,{});   // a is the 'player'
  const second=duelDecks(db,da,seed+3,18,stage,{}); // b is the 'player'
  for(const [res,aIsPlayer] of [[first,true],[second,false]]){rounds+=res.rounds;
   if(res.winner==='timeout')draws++;else if((res.winner==='player')===aIsPlayer)aWins++;else bWins++;}
 }
 return {a,b,games:n*2,aWins,bWins,draws,avgRounds:+(rounds/(n*2)).toFixed(2)};
}
function factionVsBase(theme,n,stage,size){let w=0,t=0,rounds=0;for(let k=0;k<n;k++){const seed=9001+k*7919,d=factionDeck(theme,seededRandom(seed),size);const res=duelDecks(d,BASE_DECK,seed,18,stage,{});rounds+=res.rounds;if(res.winner==='player')w++;else if(res.winner==='timeout')t++;}return {theme,games:n,wins:w,timeouts:t,avgRounds:+(rounds/n).toFixed(2)};}
`);
console.log(JSON.stringify(R.json(`factionMatch('slayer','fiend',${games},${stage},${size})`)));
console.log(JSON.stringify(R.json(`factionVsBase('slayer',${games},${stage},${size})`)));
console.log(JSON.stringify(R.json(`factionVsBase('fiend',${games},${stage},${size})`)));
for(const t of (process.argv.find(a=>a.startsWith('--control='))||'--control=').slice(10).split(',').filter(Boolean))console.log(JSON.stringify(R.json(`factionVsBase('${t}',${games},${stage},${size})`)));
