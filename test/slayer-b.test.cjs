'use strict';
// 神殺し篇 B (src/cards-slayer-b.js): registration, rarity/cost/role split, unique names,
// safe execution from both seats at full / 10 / 1 HP (plus a stress profile), and exact numbers
// for the numeric cards.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const files=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f));
if(!files.includes('cards-slayer-b.js'))files.splice(files.indexOf('cards-enabler.js')+1,0,'cards-slayer-b.js');

function runtime(){
 const store=new Map();
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,performance,Uint32Array,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),ctx,{filename:f});
 // initializeCatalog() is not run: it checks the catalog size (4137, base files only) and that every
 // theme is in THEMES. This file adds 50 cards, and THEMES has no 'slayer' yet (integration adds both).
 // The test supplies a stub theme entry in its own context only, so the card code can be exercised.
 vm.runInContext(`THEMES.slayer={name:'神殺し',icon:'⚔️',color:'#e0c070',hint:'test stub'};
 function fresh(){createBattle([],1,{hp:0,power:0,shield:0,energy:0},true,[],777);p.hand=[];e.hand=[];p.deck=[];e.deck=[];p.discard=[];e.discard=[];p.energy=20;e.energy=20;return {p,e}}
 const cid=name=>{const c=cards.find(x=>x.name===name);if(!c)throw Error('missing card '+name);return c.id};
 function play(name){p.hand=[cid(name)];p.carried=[];p.held=[];p.deck=[0,1,3,4,7,8,9];p.discard=[9,8,10];if(!use(p,e,0))throw Error('cannot play '+name);}`,ctx);
 return {run:code=>vm.runInContext(code,ctx),json:code=>JSON.parse(JSON.stringify(vm.runInContext(code,ctx)))};
}
const R=runtime();
// Runs a setup expression after a fresh battle, plays one card from the player's hand, and reports the effect.
const state=name=>(pre)=>R.json(`(()=>{fresh();${pre};const b={eh:e.hp,ph:p.hp,drawn:p.drawn,energy:p.energy};play(${JSON.stringify(name)});return {dealt:b.eh-e.hp,selfLoss:b.ph-p.hp,drawn:p.drawn-b.drawn,energyDelta:p.energy-b.energy,eShield:e.shield,eResist:e.resist,ePower:e.power,eSin:e.sin,pPower:p.power,pShield:p.shield,pSin:p.sin,rules:p.rules.map(x=>x.event+'/'+x.effect+'/'+x.n+'/'+x.target)};})()`);

test('the file registers exactly 50 slayer cards with the agreed split',()=>{
 const info=R.json(`(()=>{const s=cards.filter(c=>c.edition==='slayer');const ids=s.map(c=>c.id);const count=k=>s.filter(c=>c.rarity===k).length;
  const names=cards.map(c=>c.name);
  return {count:s.length,constant:typeof SLAYER_B_COUNT==='number'?SLAYER_B_COUNT:null,contiguous:ids.every((id,i)=>i===0||id===ids[i-1]+1),
   theme:[...new Set(s.map(c=>c.theme))],tagged:s.every(c=>c.tags.includes('slayer')&&c.tags.includes(c.theme)),
   rarity:{normal:count('normal'),rare:count('rare'),epic:count('epic'),legend:count('legend')},
   roles:{setup:s.filter(c=>c.role==='setup').length,payoff:s.filter(c=>c.role==='payoff').length,support:s.filter(c=>c.role==='support').length},
   cheap:s.filter(c=>c.cost<=2).length,highCostNotTop:s.filter(c=>c.cost>=5&&!['epic','legend'].includes(c.rarity)).length,highCost:s.filter(c=>c.cost>=5).length,
   costRange:[Math.min(...s.map(c=>c.cost)),Math.max(...s.map(c=>c.cost))],
   duplicateNames:names.length-new Set(names).size,
   smiteNotPayoff:s.filter(c=>c.desc.includes('固定ダメージ')&&c.role!=='payoff').length,
   nonInteger:s.filter(c=>!Number.isInteger(c.cost)||!Number.isFinite(c.cost)).length}})()`);
 assert.equal(info.count,50);
 assert.equal(info.constant,50);
 assert.ok(info.contiguous,'slayer cards occupy one contiguous ID range');
 assert.deepEqual(info.theme,['slayer']);
 assert.ok(info.tagged,'every card has the slayer theme tag');
 assert.deepEqual(info.rarity,{normal:15,rare:15,epic:13,legend:7});
 assert.deepEqual(info.roles,{setup:15,payoff:27,support:8});
 assert.ok(info.cheap>=25,'cost 0-2 is about half of the file');
 assert.equal(info.highCostNotTop,0,'cost 5+ is epic or legend only');
 assert.equal(info.highCost,6);
 assert.deepEqual(info.costRange,[0,8]);
 assert.equal(info.duplicateNames,0,'no card name is duplicated in the whole catalog');
 assert.equal(info.smiteNotPayoff,0);
 assert.equal(info.nonInteger,0);
});

test('every slayer card executes from both seats at full, 10 and 1 HP, with and without stress, without NaN/Infinity',()=>{
 const failures=R.json(`(()=>{const fails=[];const ids=cards.filter(c=>c.edition==='slayer').map(c=>c.id);
  const keys=['hp','max','shield','energy','power','armor','resist','sin','poison','heat','frost','debt','minions','cap'];
  for(const id of ids)for(const seat of ['player','enemy'])for(const level of ['full','ten','one'])for(const stress of [false,true]){
   const tag=cards[id].name+'/'+seat+'/'+level+(stress?'/stress':'');
   try{
    fresh();
    if(stress){for(const f of [p,e]){f.power=500;f.shield=900;f.resist=90;f.sin=999;f.armor=900;}}
    const me=seat==='player'?p:e,foe=seat==='player'?e:p;
    battle.phase=seat==='player'?'player':'cpu';
    for(const f of [p,e])f.hp=level==='full'?f.max:level==='ten'?Math.min(10,f.max):1;
    me.energy=20;me.hand=[id,0,7];me.carried=[];me.held=[];me.deck=[0,1,3,4,7,8,9];me.discard=[9,8,10];foe.hand=[0,7];foe.deck=[9,8,13];
    if(!use(me,foe,0))fails.push(tag+': unplayable');
    normalize(p);normalize(e);
    for(const f of [p,e])for(const k of keys){const v=f[k];if(v===undefined)continue;if(typeof v!=='number'||!Number.isFinite(v)||!Number.isInteger(v)||v<0)fails.push(tag+': '+k+'='+v);}
    if(p.hp>p.max||e.hp>e.max)fails.push(tag+': hp above max');
    if(hookDepth!==0)fails.push(tag+': hookDepth leaked '+hookDepth);
   }catch(err){hookDepth=0;fails.push(tag+': '+err.message);}
  }
  return fails;})()`);
 assert.deepEqual(failures,[]);
});

test('numeric cards deal and strip exactly what their text says',()=>{
 const st=state;
 const cases=[
  ['陰を穿つ針','e.shield=5',{dealt:2,eShield:5}],
  ['砕けた護符','e.shield=5',{dealt:3,eShield:0}],
  ['罪裂きの鉤','e.sin=2',{dealt:4,eSin:2}],
  ['罪裂きの鉤','e.sin=10',{dealt:5}],
  ['罪割りの斧','e.sin=7',{dealt:8}],
  ['神殺しの投石','e.shield=0',{dealt:3,drawn:1}],
  ['断神の刃','e.shield=50',{dealt:4}],
  ['軽減砕き','e.resist=50',{dealt:9,eResist:0}],
  ['罪深き鎖','e.sin=3',{dealt:10,eSin:3}],
  ['罪深き鎖','e.sin=20',{dealt:12}],
  ['神殺しの大剣','e.sin=0;e.shield=50',{dealt:12}],
  ['神殺しの大剣','e.sin=5;e.shield=50',{dealt:22}],
  ['神殺しの大剣','e.sin=100',{dealt:24}],
  ['護符剥がし','e.shield=5',{eShield:3}],
  ['護符剥がし','e.shield=1',{eShield:0}],
  ['軽減の亀裂','e.resist=40',{eResist:0,eSin:2}],
  ['軽減の半減','e.resist=41',{eResist:20,eSin:3}],
  ['神の名札','e.sin=0',{eSin:3,drawn:1}],
  ['神威を剥ぐ','e.resist=30;e.power=7',{eResist:0,ePower:0,eSin:3}],
  ['神罰の鐘','e.sin=4;e.shield=50;e.resist=90',{dealt:10,eSin:0,eShield:50}],
  ['罪の審判','e.sin=4',{dealt:7,eSin:0}],
  ['天罰の雷','e.sin=4',{dealt:14,eSin:0}],
  ['慈悲なき神罰','e.sin=3',{dealt:10,eSin:3}],
  ['罪の鋳造','e.sin=1',{dealt:8,eSin:0}],
  ['神殺しの業火','e.sin=5',{dealt:21,eSin:0}],
  ['神殺しの終幕','e.sin=2;e.shield=9;e.resist=50;e.power=4',{dealt:22,eShield:0,eResist:0,ePower:0,eSin:0}],
  ['神殺しの号令','e.sin=0',{eSin:2,pPower:2,drawn:1}],
  ['罪の換金','p.energy=10;e.sin=7',{eSin:3,energyDelta:0}],
  ['神域の偵察','e.sin=3',{drawn:1}],
  ['神域の偵察','e.sin=2',{drawn:0}],
  ['神殺しの審判','e.sin=5',{dealt:23,eSin:0}],
  ['終末の神罰','e.sin=3',{dealt:22,eSin:0}],
 ];
 for(const [name,pre,want] of cases){
  const got=st(name)(pre);
  for(const [k,v] of Object.entries(want))assert.equal(got[k],v,name+' ('+pre+') '+k+': '+JSON.stringify(got));
 }
});

test('the 5-cost-and-up sin cards spend the whole sin pool and leave nothing behind',()=>{
 const st=state;
 const g=st('神殺しの業火')('e.max=5000;e.hp=5000;e.sin=999');
 assert.equal(g.eSin,0);
 assert.equal(g.dealt,6+999*3);
});

test('rules persist: end-of-turn, attack, start and hurt triggers reach the foe',()=>{
 const st=state;
 assert.ok(st('罪の寄生')('').rules.includes('end/sin/1/enemy'));
 assert.equal(R.json(`(()=>{fresh();play('罪の寄生');trigger(p,'end');return {eSin:e.sin}})()`).eSin,1,'end trigger puts sin on the foe');
 assert.equal(R.json(`(()=>{fresh();play('穢れた刃');hit(p,e,1);return {eSin:e.sin}})()`).eSin,1,'each attack adds sin');
 assert.equal(R.json(`(()=>{fresh();play('夜明けの鐘');trigger(p,'start');return {pPower:p.power}})()`).pPower,2);
 assert.equal(R.json(`(()=>{fresh();play('報復の刻印');hurt(p,5);return {eSin:e.sin}})()`).eSin,2,'damage taken adds sin to the foe');
 assert.ok(st('神罰の予告')('').rules.includes('start/sin/1/enemy'));
 assert.ok(st('神罰の予告')('').rules.includes('end/power/1/self'));
});

test('huge sin and resist values stay finite integers',()=>{
 const r=R.json(`(()=>{fresh();e.sin=Number.MAX_SAFE_INTEGER;e.shield=Number.MAX_SAFE_INTEGER;e.resist=90;play('神殺しの終幕');normalize(e);normalize(p);
  return {hp:e.hp,ok:[e.hp,p.hp,e.sin,e.shield,e.power].every(v=>Number.isSafeInteger(v)&&v>=0)}})()`);
 assert.equal(r.ok,true);
 assert.ok(Number.isSafeInteger(r.hp)&&r.hp>=0);
});
