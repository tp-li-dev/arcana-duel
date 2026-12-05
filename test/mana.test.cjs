'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const modules=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-hp.js','cards-slayer-a.js','cards-slayer-b.js','cards-fiend-a.js','cards-fiend-b.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js'];
function runtime(){
 const data=new Map(),storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)};
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,localStorage:storage});
 for(const file of modules)vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
 vm.runInContext(`
 initializeCatalog();profile=freshProfile();
 function cid(name){const card=cards.find(c=>c.name===name);if(!card)throw Error('Unknown card '+name);return card.id;}
 function fresh(energy=20){createBattle([],1,{},true,[],123456);p.max=e.max=180;p.hp=100;e.hp=120;p.energy=e.energy=energy;p.cap=7;p.deck=[0,1,3,4,7,8,9,10,11,12,13,14,15,16,17,18];p.hand=[];p.discard=[];p.exile=[];p.drawn=0;e.deck=[];e.hand=[];return battle;}
 function give(...names){p.hand=names.map(cid);p.carried=[];p.held=[];}
 function play(name){const index=p.hand.indexOf(cid(name));if(index<0||!use(p,e,index))throw Error('Cannot play '+name);}
 `,ctx);
 return {ctx,data,run:code=>vm.runInContext(code,ctx,{timeout:60000}),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:60000}))};
}

test('48 distinct mana cards append after confluence without moving any earlier ID',()=>{
 const r=runtime();
 assert.equal(r.run('cards.length'),4137);assert.equal(r.run('MANA_CARD_COUNT'),48);assert.equal(r.run('MANA_END'),4096);assert.equal(r.run('CATALOG_SIZE'),4137);
 assert.equal(r.run('cards[0].name'),'炎の斬撃');assert.equal(r.run('cards[3999].name'),'熟成・全財産の流星雨');assert.equal(r.run('cards[4000].name'),'異種の呼び鈴');assert.equal(r.run('cards[4047].name'),'炉心の放流');
 const list=r.json('cards.slice(4048,4096).map(c=>({id:c.id,name:c.name,theme:c.theme,rarity:c.rarity,cost:c.cost,desc:c.desc,edition:c.edition,tags:c.tags}))');
 assert.deepEqual(list.map(c=>c.id),Array.from({length:48},(_,i)=>4048+i));
 assert.equal(new Set(list.map(c=>c.name)).size,48);assert.equal(r.run('new Set(cards.map(c=>c.name)).size'),4137);
 assert.equal(new Set(list.map(c=>c.desc)).size,48);
 for(const card of list){assert.equal(card.edition,'mana');assert.ok(card.tags.includes('mana'));assert.ok(card.desc.length>8&&card.desc.length<=90,card.name);assert.ok(card.cost>=0&&card.cost<=3);}
 assert.deepEqual(r.json('Object.fromEntries(Object.keys(RARITIES).map(r=>[r,cards.slice(4048,4096).filter(c=>c.rarity===r).length]))'),{normal:12,rare:18,epic:12,legend:6});
 const themes={};for(const card of list)themes[card.theme]=(themes[card.theme]||0)+1;assert.deepEqual(themes,{energy:8,heal:8,shield:8,omen:8,debt:8,summon:8});
 assert.equal(r.run('cards.slice(4048,4096).filter(c=>c.cost===3&&c.type===X).length'),6);
});

test('six presets have valid anchors and support lists, and starter recipes are playable 24-card decks',()=>{
 const r=runtime();assert.equal(r.run('MANA_PRESETS.length'),6);assert.equal(r.run('MANA_COMBOS.length'),12);assert.equal(r.run('new Set(MANA_PRESETS.map(p=>p.id)).size'),6);
 const rows=r.json('MANA_PRESETS.map(p=>({id:p.id,core:p.core.length,support:p.support.length,focus:p.focus,missing:[...p.core,...p.support].filter(name=>!cards.some(c=>c.name===name)),dup:new Set([...p.core,...p.support]).size!==p.core.length+p.support.length}))');
 for(const row of rows){assert.equal(row.core,6);assert.ok(row.support>=13);assert.ok(row.focus.length>0);assert.deepEqual(row.missing,[]);assert.equal(row.dup,false,row.id);}
 assert.deepEqual(r.json('MANA_COMBOS.flatMap(c=>c.cards).filter(name=>!cards.some(c=>c.name===name))'),[]);
 const decks=r.json('MANA_PRESETS.map(p=>({id:p.id,deck:buildStarterKitRecipe(p.core.map(cid),p.theme),plan:deckPlanFor(p.theme,p.core).key,types:new Set(buildStarterKitRecipe(p.core.map(cid),p.theme).map(id=>cards[id].type)).size,mana:buildStarterKitRecipe(p.core.map(cid),p.theme).filter(id=>id>=4048).length}))');
 for(const row of decks){assert.equal(row.deck.length,24);assert.equal(new Set(row.deck).size,24);assert.equal(row.plan,row.id);assert.ok(row.types>=4,row.id);assert.ok(row.mana>=6,row.id);}
});

test('every mana card resolves for both seats on empty, stocked, low-HP, zero-mana and heavily invested boards',()=>{
 const r=runtime(),failures=r.json(`(()=>{const failures=[],keys=['hp','max','shield','energy','power','armor','poison','debt','heat','frost','charge','omen','rift','regen','reflect','boost','tax','minions'];
  for(let id=4048;id<4096;id++)for(const seat of ['p','e'])for(let mode=0;mode<5;mode++){try{
   fresh();const a=seat==='p'?p:e,b=seat==='p'?e:p;battle.phase=seat==='p'?'player':'cpu';a.hand=[id,0,7];a.deck=[0,1,3,4,7,8,9];b.hand=[];b.hp=120;
   if(mode===1){for(const key of ['poison','debt','heat','frost','charge','omen','rift','shield','tax','regen'])a[key]=16;for(const race of Object.keys(SUMMON_RACES))summon(a,race,2);a.discard=[3,4];a.exile=[18,25];a.damageTaken=12;a.played=3;}
   if(mode===2)a.hp=1;
   if(mode===3)a.energy=cards[id].cost;
   if(mode===4){a.permanent={...(a.permanent||{}),energy:200,power:5000,shield:50000};a.max=a.hp=1e6;b.max=b.hp=1e9;a.energy=220;a.cap=227;}
   const before=JSON.stringify(battle);
   if(seat==='p'){const prediction=predictCardOutcome(0);if(JSON.stringify(battle)!==before)throw Error('forecast mutated live state');if(!prediction)throw Error('missing forecast');}
   if(!use(a,b,0))throw Error('cannot use');
   for(const side of [p,e])for(const key of keys)if(!Number.isFinite(side[key])||side[key]<0)throw Error(key+'='+side[key]);
   if(!Number.isInteger(a.hp)||!Number.isInteger(b.hp))throw Error('non-integer hp');
   if(hookDepth!==0)throw Error('hook depth leaked');
   if(battle.phase!=='done'&&(a.hand.length>9||b.hand.length>9))throw Error('hand overflow');
  }catch(error){failures.push(id+'/'+seat+'/'+mode+':'+error.message);}}
  return failures;})()`);
 assert.deepEqual(failures,[]);
});

test('X-style cards pay exactly what they claim and scale without an upper bound',()=>{
 const r=runtime();
 // 尽きる魔弾: cost 0, all remaining mana x3.
 r.run('fresh(5);give("尽きる魔弾");play("尽きる魔弾");');assert.equal(r.run('p.energy'),0);assert.equal(r.run('e.hp'),105);
 r.run('fresh(0);give("尽きる魔弾");play("尽きる魔弾");');assert.equal(r.run('e.hp'),120);
 // 終端の大放流: cost 3, then n*n+6 true damage with n = remaining mana.
 r.run('fresh(10);give("終端の大放流");play("終端の大放流");');assert.equal(r.run('p.energy'),0);assert.equal(r.run('e.hp'),120-(7*7+6));
 // 圧縮魔導弾 pays at most four mana.
 r.run('fresh(12);give("圧縮魔導弾");play("圧縮魔導弾");');assert.equal(r.run('p.energy'),7);assert.equal(r.run('e.hp'),120-(5+16));
 // Investment is not clipped: 220 mana pays 219 after cost 3 -> hundreds of thousands of damage.
 r.run('fresh(220);p.permanent={energy:200};e.max=e.hp=1e9;give("終端の大放流");play("終端の大放流");');assert.equal(r.run('1e9-e.hp'),217*217+6);assert.equal(r.run('p.energy'),0);
});

test('mana cards convert between mana, healing, shields, draws and summons as described',()=>{
 const r=runtime();
 r.run('fresh(6);p.hp=40;give("魔力輸血");play("魔力輸血");');assert.equal(r.run('p.energy'),2);assert.equal(r.run('p.hp'),55);assert.equal(r.run('p.shield'),6);
 r.run('fresh(1);give("空杯の防壁");play("空杯の防壁");');assert.equal(r.run('p.shield'),14);
 r.run('fresh(5);give("空杯の防壁");play("空杯の防壁");');assert.equal(r.run('p.shield'),5);
 r.run('fresh();p.cap=7;give("上限を鎧にする");play("上限を鎧にする");');assert.equal(r.run('p.shield'),21);
 r.run('fresh();p.cap=227;give("上限を鎧にする");play("上限を鎧にする");');assert.equal(r.run('p.shield'),681);
 r.run('fresh(6);give("余熱の障壁");play("余熱の障壁");');assert.equal(r.run('p.shield'),25);assert.equal(r.run('p.energy'),5);
 r.run('fresh(5);give("零の演算");play("零の演算");');assert.equal(r.run('e.hp'),116);
 r.run('fresh(1);give("零の演算");play("零の演算");');assert.equal(r.run('e.hp'),112);
 // remaining mana is read after the card's own cost: 6 -> 5 (odd) draws, 5 -> 4 (even) gives mana.
 r.run('fresh(6);p.deck=[0,1,3,4,7];give("偶奇の魔導秤");play("偶奇の魔導秤");');assert.equal(r.run('p.energy'),5);assert.equal(r.run('p.drawn'),1);
 r.run('fresh(5);p.deck=[0,1,3,4,7];give("偶奇の魔導秤");play("偶奇の魔導秤");');assert.equal(r.run('p.energy'),5);assert.equal(r.run('p.drawn'),0);
 r.run('fresh(8);p.debt=0;give("返済の魔力");p.debt=8;play("返済の魔力");');assert.equal(r.run('p.debt'),0);assert.equal(r.run('p.energy'),11);
 r.run('fresh(5);give("盾から魔力へ");p.shield=14;play("盾から魔力へ");');assert.equal(r.run('p.shield'),4);assert.equal(r.run('p.energy'),6);
 r.run('fresh(5);give("生贄の魔力変換");summon(p,"spirit",2);play("生贄の魔力変換");');assert.equal(r.run('p.minions'),0);assert.equal(r.run('p.energy'),8);
 r.run('fresh(6);give("魔力で呼ぶ小精霊");play("魔力で呼ぶ小精霊");');assert.equal(r.run('summonCount(p,"spirit")'),2);assert.equal(r.run('p.energy'),3);
 r.run('fresh(9);give("魔神降臨の儀");summon(p,"beast",2);summon(p,"machine",1);play("魔神降臨の儀");');assert.equal(r.run('summonCount(p,"dragon")'),2);assert.equal(r.run('summonCount(p)'),2);assert.equal(r.run('120-e.hp'),6*3+3*5);assert.equal(r.run('p.energy'),0);
});

test('rules and costs: heal engine, per-turn mana, debt furnace and zero-mana payoffs chain without looping',()=>{
 const r=runtime();
 // 命脈の増幅 sets a heal->mana rule; 祈りの両替 then returns the mana it pays, once per card play.
 r.run('fresh(10);p.hp=50;give("命脈の増幅","祈りの両替");play("命脈の増幅");');assert.equal(r.run('p.energy'),9);
 r.run('play("祈りの両替");');assert.equal(r.run('p.energy'),9);assert.equal(r.run('p.hp'),50+4+6);assert.equal(r.run('hookDepth'),0);
 // 代償の魔導炉: debt 6 now, +2 mana at each of the player's turn starts.
 r.run('fresh(10);give("代償の魔導炉");play("代償の魔導炉");');assert.equal(r.run('p.debt'),6);
 const cap=r.run('(()=>{begin(p);return p.cap;})()'),energy=r.run('p.energy');assert.equal(energy,cap-0+2-0);
 // 浪費の令状 gives omen per card played afterwards.
 r.run('fresh(10);give("浪費の令状","魔力吸収","連撃");play("浪費の令状");const base=p.omen;play("魔力吸収");');assert.ok(r.run('p.omen')>=1);
 // 空の杯の予言: zero mana -> 4 omen and 2 cards; otherwise 1 omen.
 r.run('fresh(1);p.deck=[0,1,3,4,7];give("空の杯の予言");play("空の杯の予言");');assert.equal(r.run('p.omen'),4);assert.equal(r.run('p.drawn'),2);
 r.run('fresh(4);give("空の杯の予言");play("空の杯の予言");');assert.equal(r.run('p.omen'),1);
 // 魔力の質入れ: leftmost card discarded; cost>=2 returns 3 mana.
 r.run('fresh(4);give("魔力の質入れ","竜の魔力炉");play("魔力の質入れ");');assert.equal(r.run('p.discard.length'),2);assert.equal(r.run('p.energy'),7);
 // 破産宣告 spends both debt and mana.
 r.run('fresh(6);give("破産宣告");p.debt=10;play("破産宣告");');assert.equal(r.run('120-e.hp'),10*2+3*3);assert.equal(r.run('p.debt'),0);
 // 不滅の灯台 turns overflow healing into shield.
 r.run('fresh(7);p.hp=170;give("不滅の灯台");play("不滅の灯台");');assert.equal(r.run('p.hp'),180);assert.ok(r.run('p.shield')>0);
});

test('4048-card saves load unchanged: owned cards, decks, claimed kits and revisions survive; new cards start unowned',()=>{
 const r=runtime();
 const old=r.json(`(()=>{const x=freshProfile();x.owned=[...x.owned,400,3999,4000,4047];x.decks[0].cards=[0,112,399,400,3999,4000,4047];x.favorites=[4047];x.claimedKits=['confluence-chimera','summon'];x.kitRevisions={'confluence-chimera':2};x.gems=777;x.dust=55;x.points=12;x.wins=9;x.pity=7;x.history=[{id:4047,isNew:true,dust:0,rarity:'legend'}];return x;})()`);
 const loaded=r.json('validateProfile('+JSON.stringify(old)+')');
 assert.deepEqual(loaded.owned.filter(id=>id>=400),[400,3999,4000,4047]);assert.ok(loaded.owned.every(id=>id<4048));assert.ok(!loaded.owned.some(id=>id>=4048));
 assert.deepEqual(loaded.decks[0].cards,[0,112,399,400,3999,4000,4047]);assert.deepEqual(loaded.favorites,[4047]);
 for(const key of ['gems','dust','points','wins','pity'])assert.equal(loaded[key],old[key]);
 assert.deepEqual(loaded.claimedKits,['confluence-chimera','summon']);assert.equal(loaded.kitRevisions['confluence-chimera'],undefined,'revision-2 receipts do not count as the current revision, so the improved kit is offered once');
 assert.equal(loaded.history.length,1);
 // The profile round-trips through storage and can still claim every new mana kit.
 r.run('localStorage.setItem(SAVE_KEY,JSON.stringify(validateProfile('+JSON.stringify(old)+')));profile=loadProfile(localStorage);profile.wins=100;');
 const status=r.json('getStarterKitStatus()');assert.equal(status.total,33);assert.equal(status.claimed,2);assert.equal(status.newAvailable,31);
 for(const id of r.json('MANA_PRESETS.map(p=>p.id)')){const kit=r.json('claimStarterKit('+JSON.stringify(id)+')');assert.equal(kit.deck.length,24);assert.ok(kit.grantedIDs.some(card=>card>=4048));assert.equal(r.run('validateDeck('+JSON.stringify(kit.deck)+',true)'),'');}
 assert.deepEqual(r.json('profile.decks[0].cards'),[0,112,399,400,3999,4000,4047]);
});

test('mana pulls keep the 10-pull guarantee and UR ceiling and never grant cards outside the set',()=>{
 const r=runtime();r.run('profile.gems=1e7;');
 const rows=r.json(`(()=>{const out=[];let s=2468;const rng=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);for(let k=0;k<6;k++){const pulls=gachaDraw(100,'all',rng,'mana');out.push({n:pulls.length,ids:pulls.every(c=>c.id>=4048&&c.id<4096),tens:Array.from({length:10},(_,i)=>pulls.slice(i*10,i*10+10).some(c=>['epic','legend'].includes(c.rarity))),pity:profile.pity});}return out;})()`);
 for(const row of rows){assert.equal(row.n,100);assert.equal(row.ids,true);assert.ok(row.tens.every(Boolean));assert.ok(row.pity>=0&&row.pity<20);}
});
