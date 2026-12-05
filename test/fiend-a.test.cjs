'use strict';
// 邪神(fiend) ファイルA: 50 cards in src/cards-fiend-a.js (docs/factions.md).
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const files=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f));
// The fiend file is not in build.py yet. CATALOG_SIZE (persistence.js) is fixed at 4137 on this branch,
// so initializeCatalog() runs on the existing catalog first and the fiend cards are appended afterwards.
// Registration into build.py / CATALOG_SIZE / THEMES is the integration step, not this file's job.
function runtime(){
 const store=new Map();
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,performance,Uint32Array,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),ctx,{filename:f});
 vm.runInContext("initializeCatalog();profile=freshProfile();",ctx);
 vm.runInContext("function fresh(){createBattle([],1,{hp:0,power:0,shield:0,energy:0},true,[],777);p.hand=[];e.hand=[];p.deck=[];e.deck=[];p.shield=0;e.shield=0;p.power=0;e.power=0;return {p,e}}",ctx);
 return {run:code=>vm.runInContext(code,ctx)};
}
const RACE_NAME={spirit:'精霊',beast:'幻獣',undead:'不死者',machine:'機械兵',dragon:'竜'};
const fiendIds=r=>JSON.parse(r.run("JSON.stringify(cards.filter(c=>(c.edition==='fiend'&&c.id>=SLAYER_END&&c.id<SLAYER_END+50)).map(c=>c.id))"));

test('FIEND_A_COUNT is 50 and exactly 50 fiend cards are appended at the end of the catalog',()=>{
 const r=runtime();
 assert.equal(r.run('FIEND_A_COUNT'),50);
 const ids=fiendIds(r);
 assert.equal(ids.length,50);
 assert.deepEqual(ids,Array.from({length:50},(_,i)=>ids[0]+i),'contiguous IDs');
 assert.equal(ids[49],r.run('SLAYER_END+49'));
});

test('card names are unique across the whole catalog',()=>{
 const r=runtime();
 const names=r.run("cards.map(c=>c.name)");
 assert.equal(new Set(names).size,names.length,'no duplicate names');
});

test('rarity split is normal 15 / rare 15 / epic 12 / legend 8',()=>{
 const r=runtime();
 const rarity=JSON.parse(r.run("JSON.stringify(cards.filter(c=>(c.edition==='fiend'&&c.id>=SLAYER_END&&c.id<SLAYER_END+50)).map(c=>c.rarity))"));
 const count=k=>rarity.filter(x=>x===k).length;
 assert.deepEqual([count('normal'),count('rare'),count('epic'),count('legend')],[15,15,12,8]);
});

test('costs are integers 0-8, half are cost 0-2, and only legend/epic cost 5 or more (6 cards)',()=>{
 const r=runtime();
 const rows=JSON.parse(r.run("JSON.stringify(cards.filter(c=>(c.edition==='fiend'&&c.id>=SLAYER_END&&c.id<SLAYER_END+50)).map(c=>({cost:c.cost,rarity:c.rarity})))"));
 assert.ok(rows.every(x=>Number.isInteger(x.cost)&&x.cost>=0&&x.cost<=8));
 assert.ok(rows.filter(x=>x.cost<=2).length>=25,'cost 0-2 is about half');
 const high=rows.filter(x=>x.cost>=5);
 assert.equal(high.length,6);
 assert.ok(high.every(x=>x.rarity==='legend'||x.rarity==='epic'));
});

test('summon cards: 25 total, five per race, each tagged with its race and described consistently',()=>{
 const r=runtime();
 const rows=JSON.parse(r.run("JSON.stringify(cards.filter(c=>(c.edition==='fiend'&&c.id>=SLAYER_END&&c.id<SLAYER_END+50)&&c.summonRace).map(c=>({id:c.id,race:c.summonRace,races:c.summonRaces,desc:c.desc})))"));
 assert.equal(rows.length,25);
 const per={};
 for(const row of rows){
  per[row.race]=(per[row.race]||0)+1;
  assert.deepEqual(row.races,[row.race]);
  assert.match(row.desc,new RegExp('^'+RACE_NAME[row.race]+'\\d体を召喚。'),row.desc);
 }
 assert.deepEqual(per,{spirit:5,beast:5,undead:5,machine:5,dragon:5});
});

test('summon cards each add a distinct effect set after the summon sentence',()=>{
 const r=runtime();
 const tails=JSON.parse(r.run("JSON.stringify(cards.filter(c=>(c.edition==='fiend'&&c.id>=SLAYER_END&&c.id<SLAYER_END+50)&&c.summonRace).map(c=>c.desc.replace(/^[^。]+。/,'')))"));
 assert.equal(new Set(tails).size,tails.length,'no duplicate extra-effect combinations');
});

test('every fiend card runs without exceptions or invalid numbers for both seats, HP full/10/1, sin 0 and 10',()=>{
 const r=runtime();
 const report=r.run(`(function(){
  const bad=[];
  const ids=cards.filter(c=>(c.edition==='fiend'&&c.id>=SLAYER_END&&c.id<SLAYER_END+50)).map(c=>c.id);
  const keys=['hp','max','shield','armor','power','resist','sin','poison','weak','vuln','debt','frost','energy','minions','heat','rift','omen'];
  for(const id of ids)for(const seat of [0,1])for(const mode of ['full','ten','one'])for(const sin of [0,10]){
   const {p,e}=fresh();
   const a=seat?e:p,b=seat?p:e;
   a.hp=mode==='full'?a.max:mode==='ten'?10:1;
   a.sin=sin;b.sin=sin;
   const label=cards[id].name+' seat'+seat+' '+mode+' sin'+sin;
   try{cards[id].fx(a,b)}catch(err){bad.push(label+': '+err.message);continue}
   for(const who of [p,e])for(const k of keys){
    const v=who[k];
    if(!Number.isSafeInteger(v)||v<0)bad.push(label+': '+k+'='+v);
   }
   if(p.resist>90||e.resist>90)bad.push(label+': resist over cap');
   if(a.hp<0||a.hp>a.max)bad.push(label+': hp '+a.hp+'/'+a.max);
  }
  return bad.join('\\n');
 })()`);
 assert.equal(report,'',report);
});

// Exact values for the numeric cards: setup code, then the card's fx, then the checked fields.
function check(name,setup,want){
 test(name,()=>{
  const r=runtime();
  const got=JSON.parse(r.run(`(function(){const {p,e}=fresh();const card=n=>cards.find(c=>c.name===n);${setup};card(${JSON.stringify(name)}).fx(p,e);return JSON.stringify({p:{hp:p.hp,shield:p.shield,armor:p.armor,resist:p.resist,sin:p.sin,spirit:summonCount(p,'spirit'),beast:summonCount(p,'beast'),undead:summonCount(p,'undead'),machine:summonCount(p,'machine'),dragon:summonCount(p,'dragon'),rules:p.rules},e:{hp:e.hp,shield:e.shield,poison:e.poison,weak:e.weak,vuln:e.vuln,debt:e.debt,frost:e.frost}})})()`));
  for(const [who,fields] of Object.entries(want))for(const [k,v] of Object.entries(fields))assert.deepEqual(got[who][k],v,`${name} ${who}.${k}`);
 });
}
check('陰る燐光','p.hp=50',{p:{hp:53,spirit:1}});
check('飢えた仔狼','e.hp=60',{e:{hp:57},p:{beast:1}});
check('血に飢えた狼群','e.hp=60',{e:{hp:56,debt:3},p:{beast:2}});
check('罪喰らいの牙','p.hp=50;p.sin=0;e.hp=60',{e:{hp:58},p:{hp:52}});
check('罪喰らいの牙','p.hp=50;p.sin=5;e.hp=60',{e:{hp:55},p:{hp:55}});
check('血啜りの刃','p.hp=50;e.hp=60',{e:{hp:56},p:{hp:52}});
check('霜を喰む牙','p.hp=50;e.hp=60',{e:{hp:57,frost:2},p:{hp:53}});
check('血の盟約','p.hp=10',{p:{hp:12}});
check('血の盟約','p.hp=2',{p:{hp:6}});
check('堕落の祈り','p.hp=40;p.sin=7',{p:{hp:54}});
check('贖いの血判','p.sin=5',{p:{shield:4,sin:3}});
check('罪鋳の鎧','p.sin=6',{p:{armor:6,sin:0}});
check('代償の盾','p.sin=0',{p:{shield:1}});
check('代償の盾','p.sin=3',{p:{shield:4,sin:2}});
check('罪の城壁','p.sin=20',{p:{shield:24}});
check('罪の城壁','p.sin=5',{p:{shield:10}});
check('深淵の衣','p.sin=30',{p:{resist:30,shield:5}});
check('深淵の衣','p.sin=50',{p:{resist:40,shield:5}});
check('懺悔の結界','p.sin=5',{p:{resist:10,shield:8}});
check('懺悔の結界','p.sin=4',{p:{resist:10,shield:0}});
check('魔神の鱗鎧','p.sin=4',{p:{resist:10,armor:4}});
check('魔神の鱗鎧','p.sin=3',{p:{resist:0,armor:4}});
check('懺悔の鎖帷子','p.sin=5',{p:{sin:3,resist:5}});
check('冥府の大釜','p.hp=50;e.hp=60',{p:{hp:60},e:{debt:3}});
check('呪具の組立工','',{p:{machine:2,shield:2},e:{poison:1}});
check('竜牙の騎兵','e.hp=60',{p:{dragon:2,shield:4},e:{hp:57}});
check('罪深き守り','p.sin=4',{p:{shield:7}});
check('堕神の衣','p.sin=7',{p:{resist:14}});
check('堕神の衣','p.sin=30',{p:{resist:30}});
test('終わらぬ堕落 adds an end-of-turn shield rule and resist',()=>{
 const r=runtime();
 assert.equal(r.run("(function(){const {p,e}=fresh();cards.find(c=>c.name==='終わらぬ堕落').fx(p,e);return p.resist+':'+p.rules.map(x=>x.event+x.effect+x.n).join(',')})()"),'20:endshield3');
});
test('sin-cut cards stay within the sin they hold (no negative sin, no overspend)',()=>{
 const r=runtime();
 assert.equal(r.run("(function(){const {p,e}=fresh();p.sin=1;cards.find(c=>c.name==='代償の盾').fx(p,e);return p.sin})()"),0);
 assert.equal(r.run("(function(){const {p,e}=fresh();p.sin=0;cards.find(c=>c.name==='罪鋳の鎧').fx(p,e);return p.sin+':'+p.armor})()"),'0:0');
});
test('finite-value guard: huge sin and HP stay safe integers',()=>{
 const r=runtime();
 const out=r.run("(function(){const {p,e}=fresh();p.sin=999;p.hp=p.max;const c=cards.find(x=>x.name==='堕落の祈り');c.fx(p,e);return [Number.isSafeInteger(p.hp),p.hp<=p.max,p.hp>=0].join()})()");
 assert.equal(out,'true,true,true');
});
