'use strict';
// 神殺し篇ファイルA (src/cards-slayer-a.js): 50 cards. Checks counts, names, rarity/cost shape,
// summon races and combinations, a smoke run from both seats at three HP levels, and exact
// numbers for the cards whose effects are numeric.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const files=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f));
// Same position as build.py will give it: right after cards-enabler.js.
files.splice(files.indexOf('cards-enabler.js')+1,0,'cards-slayer-a.js');

function runtime(){
 const store=new Map();
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,performance,Uint32Array,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});
 for(const f of files){
  let src=fs.readFileSync(path.join(root,'src',f),'utf8');
  // persistence.js asserts the integrated catalog size (4,137 before this file exists). The
  // integrator updates that count when wiring cards-slayer-a.js into build.py. This test drops
  // only that guard; it checks id continuity and name uniqueness itself.
  if(f==='persistence.js')src=src.replace(/if\(cards\.length!==CATALOG_SIZE\)throw[^;]*;/,'').replace(/if\(new Set\(cards\.map\(c=>c\.name\)\)\.size!==CATALOG_SIZE\)throw[^;]*;/,'');
  vm.runInContext(src,ctx,{filename:f});
  // THEMES is a fixed registry in engine.js and has no 'slayer' entry on this branch. The
  // integrator adds it there. The test registers the same entry so the catalog validator accepts it.
  if(f==='engine.js')vm.runInContext("THEMES.slayer={name:'神殺し',icon:'🗡️',color:'#c9a85a',hint:'神を討ち、罪を神罰へ変える'};",ctx);
 }
 vm.runInContext("initializeCatalog();profile=freshProfile();function fresh(){createBattle([],1,{hp:0,power:0,shield:0,energy:0},true,[],777);p.hand=[];e.hand=[];p.deck=[];e.deck=[];return {p,e}}",ctx);
 return {run:code=>vm.runInContext(code,ctx),ctx};
}

const RUN=runtime();
const slayer=RUN.run("cards.filter(c=>c.edition==='slayer').map(c=>({id:c.id,name:c.name,icon:c.icon,cost:c.cost,type:c.type,desc:c.desc,rarity:c.rarity,role:c.role,theme:c.theme,summonRace:c.summonRace,summonRaces:c.summonRaces,tags:c.tags}))");
const CATALOG_NAMES=RUN.run("cards.map(c=>c.name)");
const RACES=['spirit','beast','undead','machine','dragon'];
const isInt=n=>Number.isInteger(n)&&Number.isFinite(n);

test('SLAYER_A_COUNT is 50 and the file registers exactly that many cards',()=>{
 assert.equal(RUN.run('SLAYER_A_COUNT'),50);
 assert.equal(slayer.length,50);
});

test('ids are consecutive and every card carries theme slayer, edition slayer',()=>{
 const ids=slayer.map(c=>c.id);
 for(let i=1;i<ids.length;i++)assert.equal(ids[i],ids[i-1]+1,'ids must be consecutive');
 assert.ok(slayer.every(c=>c.theme==='slayer'&&RUN.run("cards["+c.id+"].edition")==='slayer'));
});

test('card names are unique across the whole catalog',()=>{
 const count=new Map();
 for(const n of CATALOG_NAMES)count.set(n,(count.get(n)||0)+1);
 for(const c of slayer)assert.equal(count.get(c.name),1,'duplicate name: '+c.name);
});

test('every description is at most 80 characters and every cost is an integer 0-8',()=>{
 for(const c of slayer){
  assert.ok([...c.desc].length<=80,c.name+' description too long');
  assert.ok(Number.isInteger(c.cost)&&c.cost>=0&&c.cost<=8,c.name+' cost out of range');
 }
});

test('rarity split is normal 15 / rare 15 / epic 12 / legend 8',()=>{
 const by=r=>slayer.filter(c=>c.rarity===r).length;
 assert.deepEqual({normal:by('normal'),rare:by('rare'),epic:by('epic'),legend:by('legend')},{normal:15,rare:15,epic:12,legend:8});
});

test('cost 0-2 is half or more, and cost 5 and above is only epic or legend (about six cards)',()=>{
 assert.ok(slayer.filter(c=>c.cost<=2).length>=25,'cost 0-2 should be at least half');
 const high=slayer.filter(c=>c.cost>=5);
 assert.equal(high.length,6);
 assert.ok(high.every(c=>c.rarity==='epic'||c.rarity==='legend'),'cost 5+ must be epic or legend');
});

test('roles are only setup or payoff',()=>{
 assert.ok(slayer.every(c=>c.role==='setup'||c.role==='payoff'));
});

const summons=slayer.filter(c=>c.summonRace);
const SUMMON_EFFECT=d=>{
 const kinds=[];
 if(/HP[0-9]+回復/.test(d))kinds.push('H');
 if(/盾[0-9]/.test(d))kinds.push('Sh');
 if(/装甲[0-9]/.test(d))kinds.push('Ar');
 if(/貫通[0-9]+ダメージ/.test(d))kinds.push('D');
 if(/敵に罪[0-9]/.test(d))kinds.push('Si');
 if(/神罰/.test(d))kinds.push('Sm');
 return kinds;
};

test('exactly 25 summons, five per race, each with the matching race tag',()=>{
 assert.equal(summons.length,25);
 for(const race of RACES){
  const group=summons.filter(c=>c.summonRace===race);
  assert.equal(group.length,5,race+' must have 5 summons');
  assert.ok(group.every(c=>c.summonRaces.length===1&&c.summonRaces[0]===race&&c.tags.includes(race)));
 }
});

test('each summon adds 1 or 2 effects beyond the summon, and no two in one race share a combination',()=>{
 for(const race of RACES){
  const seen=new Set();
  for(const c of summons.filter(x=>x.summonRace===race)){
   const kinds=SUMMON_EFFECT(c.desc);
   assert.ok(kinds.length>=1&&kinds.length<=2,c.name+' has '+kinds.length+' extra effects: '+c.desc);
   const key=[...kinds].sort().join('+');
   assert.ok(!seen.has(key),race+' repeats the combination '+key+' at '+c.name);
   seen.add(key);
  }
 }
});

test('summon cards really summon their race (summon count goes up by the stated number)',()=>{
 const expect={'聖印の見習い':['spirit',1],'聖句の囁き':['spirit',2],'神殺しの亡霊':['undead',2],'神殺しの砲台':['machine',2],'神罰の猟犬':['beast',2],'竜の聖火':['dragon',2],'狩猟犬の仔':['beast',1]};
 for(const [name,[race,n]] of Object.entries(expect)){
  const out=RUN.run(`(()=>{const {p,e}=fresh();const c=cards.find(x=>x.name===${JSON.stringify(name)});const before=summonCount(p,'${race}');c.fx(p,e);return summonCount(p,'${race}')-before})()`);
  assert.equal(out,n,name);
 }
});

test('smoke: all 50 cards from both seats at full, 10 and 1 HP, no throw, no NaN/Infinity/fractional/negative',()=>{
 const ids=slayer.map(c=>c.id);
 const bad=RUN.run(`(()=>{
  const out=[];
  const check=(a,label)=>{for(const [k,v] of Object.entries(a)){if(typeof v==='number'){if(!Number.isFinite(v))throw Error(label+' nonfinite '+k);if(!Number.isInteger(v))throw Error(label+' fractional '+k+'='+v);if(k!=='prevCost'&&v<0)throw Error(label+' negative '+k+'='+v);}}};
  for(const hp of ['full',10,1])for(const seat of ['player','enemy'])for(const id of ${JSON.stringify(ids)}){
   try{
    const {p,e}=fresh();
    const hpOf=f=>hp==='full'?f.max:Math.min(hp,f.max);
    p.hp=hpOf(p);e.hp=hpOf(e);
    const me=seat==='player'?p:e,foe=seat==='player'?e:p;
    me.energy=me.cap=20;me.hand=[id];me.deck=[0,7,18,1,13,9];me.discard=[9,8,10];foe.hand=[0,7];foe.deck=[9,8,13];
    battle.phase=seat==='player'?'player':'cpu';
    if(!use(me,foe,0))out.push(hp+'/'+seat+'/'+id+': not playable');
    check(p,'player');check(e,'enemy');
    if(hookDepth!==0)throw Error('hookDepth leaked');
   }catch(err){hookDepth=0;out.push(hp+'/'+seat+'/'+id+': '+err.message);}
  }
  return out;
 })()`);
 // The array comes from the vm realm, so compare its length instead of deepEqual.
 assert.equal(bad.length,0,[...bad].slice(0,5).join('\n'));
});

// Exact numbers for cards with numeric effects. Each case sets state, runs the card's effect,
// and reads the result. Starting HP is 60 for both fighters with an empty battle.
const EXACT=[
 ['聖水の一滴','p.hp=30;',"p.hp",34],
 ['祈りの灯','p.hp=30;',"p.hp",32],
 ['鉄の護符','',"p.shield",4],
 ['薄い装甲','',"p.armor",2],
 ['薄い外套','',"p.resist",10],
 ['罪の結界','e.sin=3;',"p.shield",3],
 ['罪の結界','e.sin=9;',"p.shield",4,'capped at 4'],
 ['砕けた聖印','e.shield=10;',"p.shield*1000+e.shield",3*1000+7],
 ['罪喰らいの杯','p.hp=20;e.sin=3;',"p.hp*1000+e.sin",26*1000+0,'spends sin 3, heals 6'],
 ['罪喰らいの包帯','e.sin=9;',"p.hp",60,'hp is full, heal clamps at max'],
 ['罪喰らいの包帯','p.hp=20;e.sin=9;',"p.hp",26,'heals min(6, sin 9)'],
 ['神殺しの血','e.shield=5;p.hp=20;',"p.hp*1000+e.shield",25*1000+0],
 ['剥がれた加護','e.resist=60;p.hp=20;',"p.hp*1000+e.resist",26*1000+0],
 ['神罰の聖餐','p.hp=20;',"e.hp*1000+p.hp",58*1000+22],
 ['聖堂の鐘','p.hp=20;e.sin=3;',"p.hp",32,'6 + min(10, sin 3 * 2)'],
 ['祈りの殉教','p.hp=30;',"p.hp",34,'pays 4 then heals 8'],
 ['神罰の後の壁','',"e.hp*1000+p.shield",59*1000+6],
 ['剥がれた神の鱗','e.resist=60;',"p.resist*1000+e.resist",30*1000+0],
 ['神殺しの鉄鎖','e.resist=50;',"p.shield",10],
 ['討神の陣営','e.shield=10;e.sin=4;',"p.shield*1000+e.shield*0+e.sin",14*1000+0],
 ['天蓋の結界','e.shield=25;',"p.armor*1000+e.shield",25*1000+0],
 ['討神の城塞','e.shield=10;e.sin=5;',"p.shield*1000+p.armor",30*1000+6],
 ['狩猟犬の仔','e.shield=10;',"e.hp*1000+e.shield",57*1000+10,'pierce ignores shield'],
 ['聖句の囁き','',"e.sin",1,'sin on foe'],
];
test('exact values for the numeric cards',()=>{
 const failures=[];
 for(const [name,setup,expr,want,note] of EXACT){
  const got=RUN.run(`(()=>{const {p,e}=fresh();${setup}const c=cards.find(x=>x.name===${JSON.stringify(name)});c.fx(p,e);return ${expr}})()`);
  if(got!==want)failures.push(name+(note?' ('+note+')':'')+': want '+want+', got '+got);
 }
 assert.deepEqual(failures,[]);
});
