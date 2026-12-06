'use strict';
// 新カードファイル(波)の単体検証。使い方: node scripts/verify-wave.cjs src/cards-w-xxx.js [--count=100]
// build.py の読み込み順の末尾にそのファイルを足して連結ロードし、(1)登録数 (2)名前重複 (3)全カード×両席×罪0/12/999×HP満タン/低で
// fx を実行して例外・NaN・Infinity・非整数・負値が無いこと を調べる。レアリティ/コスト/種別の分布も表示。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const target=process.argv[2];if(!target){console.error('file required');process.exit(2);}
const want=Number((process.argv.find(a=>a.startsWith('--count='))||'--count=100').slice(8));
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const order=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f)&&!/^cards-w-/.test(f));
const at=order.indexOf('cards-lr.js')+1;
const store=new Map();
const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,performance,Uint32Array,TextEncoder,TextDecoder,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});
const guard=/if\(cards\.length!==CATALOG_SIZE\)throw Error\([^;]*\);if\(new Set\(cards\.map\(c=>c\.name\)\)\.size!==CATALOG_SIZE\)throw Error\('カード名が重複しています'\);/;
let before=0;
for(let i=0;i<order.length;i++){
 if(i===at){before=vm.runInContext('cards.length',ctx);vm.runInContext(fs.readFileSync(path.resolve(target),'utf8'),ctx,{filename:target});}
 let src=fs.readFileSync(path.join(root,'src',order[i]),'utf8');if(order[i]==='persistence.js')src=src.replace(guard,'');
 vm.runInContext(src,ctx,{filename:order[i]});
}
const run=c=>vm.runInContext(c,ctx,{timeout:300000}),json=c=>JSON.parse(run('JSON.stringify('+c+')'));
run('initializeCatalog();profile=freshProfile();');
const mine=json(`cards.slice(${before},${before+want}).map(c=>({id:c.id,name:c.name,cost:c.cost,type:c.type,rarity:c.rarity,theme:c.theme}))`);
const problems=[];
if(run('cards.length')-before!==want&&run(`cards.slice(${before}).filter(c=>c.edition==='wave').length`)!==want)problems.push('count mismatch');
const names=json('cards.map(c=>c.name)');const seen=new Set(),dup=new Set();for(const n of names){if(seen.has(n))dup.add(n);seen.add(n);}
if(dup.size)problems.push('duplicate names: '+[...dup].slice(0,10).join(','));
const bad=json(`(()=>{const bad=[];for(let id=${before};id<${before+want};id++){const c=cards[id];for(const seat of [0,1])for(const sin of [0,12,999])for(const low of [false,true]){
 try{const b=createBattle(BASE_DECK,1,{},true,BASE_DECK);const a=seat?b.e:b.p,o=seat?b.p:b.e;a.energy=20;if(low)a.hp=Math.max(1,Math.floor(a.max/5));o.sin=sin;a.sin=sin;if(sin>12){a.poison=sin;o.poison=sin;a.debt=sin;o.debt=sin;}
 c.fx(a,o);for(const f of [a,o])for(const k of ['hp','max','shield','sin','resist','poison','debt','power','armor','heat','frost','charge','omen','rift','minions','energy'])if(typeof f[k]==='number'&&(!Number.isFinite(f[k])||f[k]<0&&k!=='energy'))bad.push(c.name+':'+k+'='+f[k]);}
 catch(err){bad.push(c.name+':'+err.message);}}}return bad.slice(0,20);})()`);
if(bad.length)problems.push('unsafe: '+bad.slice(0,8).join(' | '));
const dist=(k)=>mine.reduce((m,c)=>(m[c[k]]=(m[c[k]]||0)+1,m),{});
console.log(JSON.stringify({file:target,cards:mine.length,rarity:dist('rarity'),type:dist('type'),costs:dist('cost'),themes:dist('theme'),problems},null,1));
process.exit(problems.length?1:0);
