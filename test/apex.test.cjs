'use strict';
// 最上位篇 (src/cards-apex.js): catalog shape, exact values, and no NaN/Infinity/overflow in any seat or state.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
// Same module list as build.py, minus UI/app files. cards-apex.js is inserted right after cards-enabler2.js (not yet in build.py).
const order=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f));
// Once build.py lists cards-apex.js itself, the insertion below is skipped (no double load).
if(!order.includes('cards-apex.js')){
 const at=order.indexOf('cards-enabler2.js');
 assert.ok(at>=0,'cards-enabler2.js must be in build.py');
 order.splice(at+1,0,'cards-apex.js');
}
// persistence.js checks the catalog size and name uniqueness at load time. The APEX cards are not in CATALOG_SIZE yet,
// so those two statements are removed for this test only (the source file is not changed).
const guard=/if\(cards\.length!==CATALOG_SIZE\)throw Error\([^;]*\);if\(new Set\(cards\.map\(c=>c\.name\)\)\.size!==CATALOG_SIZE\)throw Error\('カード名が重複しています'\);/;
const CLASSIC=['poison','debt','blood','bomb','shield','grave','chain','heal','heat','frost','charge','omen','summon','rift','numeric','energy'];
const RESOURCES=['poison','debt','shield','sin','heat','frost','charge','omen','rift','energy','bomb','resist','power'];

let ctx=null;
function runtime(){
 if(ctx)return ctx;
 const store=new Map();
 ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,performance,Uint32Array,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});
 for(const f of order){
  let src=fs.readFileSync(path.join(root,'src',f),'utf8');
  if(f==='persistence.js'){assert.ok(guard.test(src),'persistence.js guard text changed');src=src.replace(guard,'');}
  vm.runInContext(src,ctx,{filename:f});
 }
 vm.runInContext('initializeCatalog();profile=freshProfile();',ctx);
 return ctx;
}
const g=code=>vm.runInContext(code,runtime());
// Fresh battle with empty piles. Returns the live fighters (p = user, e = CPU).
function fresh(){
 g("createBattle([],1,{hp:0,power:0,shield:0,energy:0},true,[],777);for(const x of [p,e]){x.hand=[];x.deck=[];x.discard=[];x.exile=[];}");
 return {p:g('p'),e:g('e')};
}
function card(name){
 const c=g(`cards.find(c=>c.name===${JSON.stringify(name)})`);
 assert.ok(c,'card not found: '+name);
 return c;
}
const apexCards=()=>JSON.parse(g('JSON.stringify(cards.filter(c=>c.edition===\'apex\').map(c=>({id:c.id,name:c.name,cost:c.cost,type:c.type,theme:c.theme,rarity:c.rarity,role:c.role,desc:c.desc,tags:[...c.tags]})))'));

test('catalog: 24 apex cards at the end, costs 9:8 / 10:6 / 11:5 / 12:5, all legend payoff',()=>{
 const list=apexCards();
 assert.equal(list.length,24);
 const endOfPrevious=g('ENABLER2_END');
 assert.deepEqual(list.map(c=>c.id),Array.from({length:24},(_,i)=>endOfPrevious+i),'IDs are consecutive right after the enabler II cards');
 const byCost={};for(const c of list)byCost[c.cost]=(byCost[c.cost]||0)+1;
 assert.deepEqual(byCost,{9:8,10:6,11:5,12:5});
 for(const c of list){
  assert.equal(c.rarity,'legend',c.name);
  assert.equal(c.role,'payoff',c.name);
  assert.ok(c.tags.includes('apex')&&c.tags.includes(c.theme),c.name);
 }
});

test('catalog: each classic theme has one apex card, and slayer/fiend are used',()=>{
 const themes=apexCards().map(c=>c.theme);
 for(const t of CLASSIC)assert.equal(themes.filter(x=>x===t).length>=1,true,'missing theme '+t);
 assert.ok(themes.includes('slayer')&&themes.includes('fiend'));
});

test('catalog: names are unique over the whole catalog and descriptions are short and finite',()=>{
 const names=JSON.parse(g('JSON.stringify(cards.map(c=>c.name))'));
 assert.equal(new Set(names).size,names.length,'duplicate card name');
 for(const c of apexCards()){
  assert.ok(c.desc.length<=80,c.name+' description is '+c.desc.length+' characters');
  assert.doesNotMatch(c.desc,/undefined|NaN|Infinity/,c.name);
 }
});

test('catalog: 24 effects are all different (name and description)',()=>{
 const list=apexCards();
 assert.equal(new Set(list.map(c=>c.desc)).size,24);
 assert.equal(new Set(list.map(c=>c.name)).size,24);
});

test('exact values: poison, debt, blood, bomb, shield',()=>{
 let {p,e}=fresh();p.hp=10;e.poison=5;let eh=e.hp;
 card('毒喰らいの大聖杯').fx(p,e);
 assert.equal(eh-e.hp,20,'5 poison x4');assert.equal(e.poison,0);assert.equal(p.hp,15,'heal equal to consumed');

 ({p,e}=fresh());p.shield=0;e.poison=50;
 card('毒泉の主').fx(p,e);
 assert.equal(p.shield,100,'50 poison capped at 25 then x4');assert.equal(e.poison,0);

 ({p,e}=fresh());e.debt=3;p.debt=2;p.shield=0;
 card('禁断の清算').fx(p,e);
 assert.equal(p.shield,6,'own debt 2 x3 shield');assert.equal(e.debt,0);assert.equal(p.debt,0);

 ({p,e}=fresh());p.hp=100;e.hp=e.max=500;
 card('血の大契約').fx(p,e);
 assert.equal(p.hp,50,'half of 100 paid');assert.equal(500-e.hp,120,'50 paid capped at 40, x3');

 ({p,e}=fresh());e.hp=e.max=500;e.bomb=2;
 card('爆弾の一斉起爆').fx(p,e);
 assert.equal(500-e.hp,16,'2 bomb x8');assert.equal(e.bomb,0);

 ({p,e}=fresh());p.shield=10;e.hp=e.max=500;
 card('要塞の崩落').fx(p,e);
 assert.equal(500-e.hp,20,'10 shield x2');assert.equal(p.shield,0);
});

test('exact values: discard, chain, heal, heat, frost',()=>{
 let {p,e}=fresh();e.hp=e.max=500;p.discard=[1,2,3];e.shield=0;
 card('忘却の大禁書').fx(p,e);
 assert.equal(500-e.hp,27,'3 discards x9');

 ({p,e}=fresh());e.hp=e.max=500;p.discard=Array.from({length:15},(_,i)=>i);
 card('忘却の大禁書').fx(p,e);
 assert.equal(500-e.hp,90,'discard count capped at 10');

 ({p,e}=fresh());e.hp=e.max=500;p.played=4;
 card('連鎖の終端').fx(p,e);
 assert.equal(500-e.hp,44,'4 earlier cards x11');

 ({p,e}=fresh());e.hp=e.max=500;p.played=15;
 card('連鎖の終端').fx(p,e);
 assert.equal(500-e.hp,110,'capped at 10 cards');

 ({p,e}=fresh());p.max=60;p.hp=30;
 card('生命の大循環').fx(p,e);
 assert.equal(p.max,80,'max +20');assert.equal(p.hp,80,'full heal');

 ({p,e}=fresh());e.hp=e.max=500;p.heat=5;
 card('熱の炉心').fx(p,e);
 assert.equal(500-e.hp,20,'5 heat x4');assert.equal(p.heat,0);assert.equal(p.shield,5,'shield equal to consumed');

 ({p,e}=fresh());e.hp=e.max=500;e.frost=4;
 card('凍て付く終局').fx(p,e);
 assert.equal(500-e.hp,20,'4 frost x5');assert.equal(e.frost,0);
});

test('exact values: charge, omen, summon, rift, numeric, energy',()=>{
 let {p,e}=fresh();e.hp=e.max=500;e.shield=0;p.charge=3;
 card('雷霆の放電').fx(p,e);
 assert.equal(500-e.hp,30,'3 charge x10 (attack)');assert.equal(p.charge,0);

 ({p,e}=fresh());p.hp=10;p.charge=3;
 card('充電の嵐').fx(p,e);
 assert.equal(p.hp,34,'3 charge x8');

 ({p,e}=fresh());p.omen=3;p.deck=[0];p.power=0;
 card('予言の完成').fx(p,e);
 assert.equal(p.power,6,'3 omen x2');assert.equal(p.omen,0);assert.equal(p.hand.length,1,'draws 1');

 ({p,e}=fresh());e.hp=e.max=500;g("summon(p,'beast',4)");
 card('眷属の供犠').fx(p,e);
 assert.equal(500-e.hp,40,'4 minions x10');assert.equal(p.minions,0);

 ({p,e}=fresh());e.hp=e.max=500;p.rift=100;
 card('裂隙の崩落').fx(p,e);
 assert.equal(500-e.hp,108,'rift capped at 18 then x6');assert.equal(p.rift,0);

 ({p,e}=fresh());e.hp=e.max=500;p.hp=10;
 card('数理の裁き').fx(p,e);
 assert.equal(500-e.hp,60,'even HP: 60 force');assert.equal(p.shield,0);

 ({p,e}=fresh());e.hp=e.max=500;p.hp=11;
 card('数理の裁き').fx(p,e);
 assert.equal(500-e.hp,0,'odd HP: no damage');assert.equal(p.shield,60,'odd HP: shield 60');

 ({p,e}=fresh());e.hp=e.max=500;p.energy=7;
 card('魔力の大爆発').fx(p,e);
 assert.equal(500-e.hp,70,'7 energy x10');assert.equal(p.energy,0);
});

test('exact values: slayer and fiend',()=>{
 let {p,e}=fresh();e.hp=e.max=500;e.sin=3;
 card('神殺しの一撃').fx(p,e);
 assert.equal(500-e.hp,35,'20 + 3 sin x5');assert.equal(e.sin,0,'enemy sin spent');

 ({p,e}=fresh());e.hp=e.max=500;e.sin=100;
 card('神殺しの一撃').fx(p,e);
 assert.equal(500-e.hp,90,'capped at 14 sin');

 ({p,e}=fresh());e.hp=e.max=500;e.shield=30;e.resist=50;
 card('神殺しの剥奪').fx(p,e);
 assert.equal(500-e.hp,40,'shield and resist removed first');assert.equal(e.shield,0);assert.equal(e.resist,0);

 ({p,e}=fresh());e.hp=e.max=500;e.sin=0;
 card('罪人の烙印').fx(p,e);
 assert.equal(500-e.hp,50,'marks 5, then 5 x10');assert.equal(e.sin,5);

 ({p,e}=fresh());p.sin=6;p.power=0;
 card('罪の大供物').fx(p,e);
 assert.equal(p.power,30,'6 sin x5');assert.equal(p.sin,0);

 ({p,e}=fresh());p.sin=7;p.resist=0;e.poison=0;
 card('邪神の囁き').fx(p,e);
 assert.equal(e.poison,7,'poison equal to own sin');assert.equal(p.resist,20);

 ({p,e}=fresh());e.hp=e.max=500;p.sin=4;
 card('堕神の降臨').fx(p,e);
 assert.equal(500-e.hp,32,'4 sin x8');assert.equal(p.sin,0);

 ({p,e}=fresh());e.hp=e.max=500;p.sin=999;
 card('堕神の降臨').fx(p,e);
 assert.equal(500-e.hp,120,'999 sin: capped at 15 then x8');
});

test('no card throws, produces NaN/Infinity, negative values or HP over max, in every seat and state',()=>{
 const names=apexCards().map(c=>c.name);
 const hpStates=[['full',null],['10',10],['1',1]];
 const resStates=[['zero',0],['999',999],['1e15',1e15]];
 const failures=[];
 for(const name of names)for(const seat of ['p','e'])for(const [hl,hp] of hpStates)for(const [rl,amount] of resStates){
  const s=fresh();
  const user=seat==='p'?s.p:s.e,foe=seat==='p'?s.e:s.p;
  for(const f of [s.p,s.e]){
   f.hp=hp===null?f.max:Math.min(hp,f.max);
   for(const key of RESOURCES)f[key]=amount;
   f.discard=Array.from({length:Math.min(amount,50)},(_,i)=>i);
   f.played=Math.min(amount,50);
  }
  if(amount>=999){g("summon(p,'beast',12);summon(e,'undead',12)");}
  const label=`${name} seat=${seat} hp=${hl} res=${rl}`;
  try{
   card(name).fx(user,foe);
  }catch(err){failures.push(label+': threw '+err.message);continue;}
  for(const f of [s.p,s.e]){
   for(const key of ['hp','max','shield','power','poison','debt','sin','heat','frost','charge','omen','rift','energy','bomb','resist','minions']){
    const v=f[key];
    if(typeof v!=='number'||!Number.isFinite(v)||v<0)failures.push(label+': '+key+'='+v);
   }
   if(!Number.isInteger(f.hp)||f.hp>f.max)failures.push(label+': hp '+f.hp+' / max '+f.max);
  }
 }
 assert.deepEqual(failures,[]);
});

test('huge HP (1e15) and status values: finite, integer, and no overflow',()=>{
 const names=apexCards().map(c=>c.name);
 for(const name of names){
  const {p,e}=fresh();
  for(const f of [p,e]){f.max=1e15;f.hp=1e15;for(const key of RESOURCES)f[key]=1e15;}
  p.hp=1e15-7;
  card(name).fx(p,e);
  for(const f of [p,e]){
   assert.ok(Number.isSafeInteger(f.hp)&&f.hp>=0&&f.hp<=f.max,name+' hp '+f.hp);
   assert.ok(Number.isSafeInteger(f.max),name+' max '+f.max);
  }
 }
});
