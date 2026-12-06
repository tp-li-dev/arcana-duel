'use strict';
// 全スターターキットの強さ測定: 各キット(24枚固定レシピ)が基本デッキに何勝するか。先攻後攻を入れ替えて測る。
// 使い方: node scripts/kit-strength.cjs [--games=20] [--stage=1] [--vs=numeric]
const {runtime}=require('./benchmark-presets.cjs');
const argv=process.argv;const arg=(n,d)=>{const r=argv.find(a=>a.startsWith('--'+n+'='));return r?r.slice(n.length+3):d;};
const games=Number(arg('games',20)),stage=Number(arg('stage',1));
const R=runtime();
R.run(`function kitDeck(p){const core=p.core.map(n=>cards.find(c=>c.name===n).id);return buildStarterKitRecipe(core,p.theme,starterKitId(p));}
function kitVsBase(p,n,stage){const d=kitDeck(p);let w=0;for(let k=0;k<n;k++){const seed=3001+k*7919;if(duelDecks(d,BASE_DECK,seed,18,stage,{}).winner==='player')w++;if(duelDecks(BASE_DECK,d,seed+1,18,stage,{}).winner==='enemy')w++;}return w;}`);
const rows=R.json(`starterKitPresets().map(p=>({id:starterKitId(p),theme:p.theme,name:p.name,wins:kitVsBase(p,${games},${stage})}))`);
const total=games*2;
rows.sort((a,b)=>b.wins-a.wins);
for(const r of rows)console.log((r.wins+'/'+total).padEnd(7),r.theme.padEnd(9),r.id);
const byTheme={};for(const r of rows){(byTheme[r.theme]??=[]).push(r.wins/total);}
console.log('--- 平均(テーマ別)');
for(const [t,v] of Object.entries(byTheme).sort((a,b)=>b[1].reduce((x,y)=>x+y,0)/b[1].length-a[1].reduce((x,y)=>x+y,0)/a[1].length))console.log(t.padEnd(9),(v.reduce((x,y)=>x+y,0)/v.length).toFixed(2),v.length+'kits');
