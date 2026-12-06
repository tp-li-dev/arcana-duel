'use strict';
// キット強化の山登り: 24枚のうちコア6枚を固定し、残りを波カードなどと入れ替えて基本デッキへの勝数を上げる。
//   node scripts/kit-climb.cjs --kit=fiend-sin [--steps=150] [--games=16] [--target=0.78]   → out/kit-climb/<id>.json
//   node scripts/kit-climb.cjs --all [--jobs=4] [--except=numeric,confluence-scar-arithmetic] [--below=0.74]
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const argv=process.argv;const arg=(n,d)=>{const r=argv.find(a=>a.startsWith('--'+n+'='));return r?r.slice(n.length+3):d;};
const OUT=path.resolve(__dirname,'..','out','kit-climb');fs.mkdirSync(OUT,{recursive:true});
if(argv.includes('--all')){
  const {runtime}=require('./benchmark-presets.cjs');const R=runtime();
  const ids=R.json('starterKitPresets().map(p=>starterKitId(p))');
  const except=new Set(arg('except','numeric,confluence-scar-arithmetic').split(','));
  const jobs=Number(arg('jobs',4));let queue=ids.filter(i=>!except.has(i)&&!(arg('only',null)&&!arg('only','').split(',').includes(i)));
  const run=()=>{const id=queue.shift();if(!id)return Promise.resolve();return new Promise(res=>{
    const c=cp.spawn(process.execPath,[__filename,'--kit='+id,...argv.filter(a=>/^--(steps|games|target)=/.test(a))],{stdio:'inherit'});c.on('exit',()=>res(run()));});};
  Promise.all(Array.from({length:jobs},run)).then(()=>console.log('ALL DONE'));
}else{
  const kitId=arg('kit'),steps=Number(arg('steps',150)),games=Number(arg('games',16)),target=Number(arg('target',0.8));
  const {runtime}=require('./benchmark-presets.cjs');const R=runtime();
  R.run(`function kitInfo(id){const p=starterKitPresets().find(p=>starterKitId(p)===id);const core=p.core.map(n=>cards.find(c=>c.name===n).id);return {theme:p.theme,core,deck:buildStarterKitRecipe(core,p.theme,id)};}
  function winsOf(d,n,off){let w=0;for(let k=0;k<n;k++){const seed=9001+off+k*7919;if(duelDecks(d,BASE_DECK,seed,18,1,{}).winner==='player')w++;if(duelDecks(BASE_DECK,d,seed+1,18,1,{}).winner==='enemy')w++;}return w;}`);
  const info=R.json(`kitInfo(${JSON.stringify(kitId)})`);
  const pool=R.json(`cards.filter(c=>c.id>=112&&c.type!=='U'&&!c.name.startsWith('試作')).map(c=>({id:c.id,theme:c.theme,rarity:c.rarity,wave:c.edition==='wave'||c.id>=4395}))`);
  const rr={normal:0,rare:1,epic:3,legend:5,mythic:6};
  const tag=arg('tag','');let seed=([...kitId].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)+Number(arg('seed',0))*7919)>>>0||1;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // 候補: 同テーマの上位レアリティを優先
  const wide=argv.includes('--wide');const cand=pool.filter(c=>c.rarity!=='normal'&&(c.theme===info.theme||c.wave||wide));
  const wins=(d,off=0)=>R.json(`winsOf(${JSON.stringify(d)},${games},${off})`);
  let deck=info.deck.slice(),cur=wins(deck);const total=games*2,start=cur;let ema=cur/total;
  const core=new Set(info.core);
  for(let s=0;s<steps&&ema<target;s++){
    const slot=Math.floor(rnd()*24);if(core.has(deck[slot]))continue;
    let c;do{c=cand[Math.floor(rnd()*cand.length)];}while(deck.includes(c.id)||(c.theme!==info.theme&&rnd()<0.5));
    const next=deck.slice();next[slot]=c.id;const w=wins(next);
    if(w>cur){deck=next;cur=w;}ema=cur/total;
  }
  const check=R.json(`winsOf(${JSON.stringify(deck)},60,500000)`),baseVal=R.json(`winsOf(${JSON.stringify(info.deck)},60,500000)`);
  const names=R.json(`${JSON.stringify(deck)}.map(id=>cards[id].name)`);
  fs.writeFileSync(path.join(OUT,kitId+(tag?'--'+tag:'')+'.json'),JSON.stringify({id:kitId,theme:info.theme,start,after:cur,total,validation:check,baseVal,validationTotal:120,names},null,1));
  console.log(kitId.padEnd(26),start+'/'+total,'→',cur+'/'+total,'検証',check+'/120 (元'+baseVal+')');
}
