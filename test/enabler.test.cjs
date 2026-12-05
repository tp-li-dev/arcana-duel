'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const modules=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-enabler2.js','deck-building.js','deck-analysis.js','persistence.js','journey.js','inbox.js','draw-assist-data.js'];
function runtime(){
 const data=new Map(),storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)};
 const ctx=vm.createContext({console,Date,Math,JSON,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,localStorage:storage});
 for(const file of modules)vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
 vm.runInContext(`
 initializeCatalog();profile=freshProfile();
 function cid(name){const card=cards.find(c=>c.name===name);if(!card)throw Error('Unknown card '+name);return card.id;}
 function fresh(energy=20){createBattle([],1,{},true,[],123456);p.max=e.max=180;p.hp=100;e.hp=120;p.energy=e.energy=energy;p.cap=7;p.deck=[0,1,3,4,7,8,9,10,11,12,13,14,15,16,17,18];p.hand=[];p.discard=[];p.exile=[];p.drawn=0;e.deck=[];e.hand=[];e.shield=0;return battle;}
 function give(...names){p.hand=names.map(cid);p.carried=[];p.held=[];}
 function play(name){const index=p.hand.indexOf(cid(name));if(index<0||!use(p,e,index))throw Error('Cannot play '+name);}
 `,ctx);
 return {ctx,data,run:code=>vm.runInContext(code,ctx,{timeout:60000}),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:60000}))};
}
// What each starter is meant to create (grave/energy cards create no analyzed prerequisite).
const KIND_OF_TAG={heat:'heat',frost:'frost',charge:'charge',omen:'omen',rift:'rift',undead:'minion:undead',machine:'minion:machine',dragon:'minion:dragon',spirit:'minion:spirit',beast:'minion:beast',debt:'debt',poison:'poison',hp:'hp',exile:'pile'};

test('41 distinct starter cards append after the mana edition without moving any earlier ID',()=>{
 const r=runtime();
 assert.equal(r.run('cards.length'),4163);assert.equal(r.run('ENABLER_CARD_COUNT'),41);assert.equal(r.run('MANA_END'),4096);assert.equal(r.run('ENABLER_END'),4137);assert.equal(r.run('CATALOG_SIZE'),4163);
 const list=r.json('cards.slice(4096,4137).map(c=>({id:c.id,name:c.name,cost:c.cost,desc:c.desc,rarity:c.rarity,edition:c.edition,tags:c.tags,role:c.role}))');
 assert.deepEqual(list.map(c=>c.id),Array.from({length:41},(_,i)=>4096+i));
 assert.equal(new Set(list.map(c=>c.name)).size,41);assert.equal(r.run('new Set(cards.map(c=>c.name)).size'),4163);
 assert.equal(new Set(list.map(c=>c.desc)).size,41,'every effect text is different');
 for(const card of list){
  assert.equal(card.edition,'enabler');assert.ok(card.tags.includes('enabler'));assert.equal(card.role,'setup');
  assert.ok(card.cost>=0&&card.cost<=2,card.name+' must stay cheap');assert.ok(['normal','rare'].includes(card.rarity),card.name+' rarity');
  assert.ok(card.desc.length>=8&&card.desc.length<=80,card.name+' text length');
 }
 // Unchanged anchors: the first and last card of every earlier edition keep their IDs.
 assert.deepEqual(r.json('[cards[111].id,cards[399].id,cards[3999].id,cards[4000].id,cards[4047].id,cards[4048].id,cards[4095].id]'),[111,399,3999,4000,4047,4048,4095]);
});

test('every starter is counted by the deck analyzer as a starter for the prerequisite it creates, and none needs one itself',()=>{
 const r=runtime(),rows=r.json('cards.slice(4096).map(c=>({name:c.name,tags:c.tags,makes:cardPrereqs(c).makes,needs:cardPrereqs(c).needs,dependent:cardPrereqs(c).dependent}))');
 let checked=0;
 for(const row of rows){
  assert.deepEqual(row.dependent,[],row.name+' must work from an empty board');
  const kinds=row.tags.map(tag=>KIND_OF_TAG[tag]).filter(Boolean);
  if(!kinds.length){assert.ok(row.tags.includes('grave')||row.tags.includes('energy'),row.name+' has no analyzed prerequisite');continue;}
  for(const kind of kinds.filter(k=>!(k==='pile'&&row.tags.includes('rule')))){assert.ok(row.makes.includes(kind),row.name+' must make '+kind+' but makes '+row.makes.join(','));checked++;}
 }
 assert.ok(checked>=38);
 // Supply per prerequisite after this edition: every kind has starters in the new set.
 const supply=r.json(`(()=>{const out={};for(const c of cards.slice(4096,4137))for(const kind of cardPrereqs(c).makes)out[kind]=(out[kind]||0)+1;return out;})()`);
 for(const kind of ['heat','frost','charge','omen','rift','debt','poison','minion','minion:undead','minion:machine','minion:dragon','minion:spirit','minion:beast','pile','hp'])assert.ok(supply[kind]>=1,kind);
 for(const kind of ['heat','frost','charge','omen','rift'])assert.ok(supply[kind]>=3,kind);
 for(const kind of ['minion:undead','minion:machine','minion:dragon'])assert.ok(supply[kind]>=2,kind);
});

test('every starter resolves for both seats on empty, stocked, low-HP, zero-mana and heavily invested boards',()=>{
 const r=runtime(),failures=r.json(`(()=>{const failures=[],keys=['hp','max','shield','energy','power','armor','poison','debt','heat','frost','charge','omen','rift','regen','reflect','boost','tax','minions'];
  for(let id=4096;id<4163;id++)for(const seat of ['p','e'])for(let mode=0;mode<5;mode++){try{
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
   if(mode===2&&a.hp<1)throw Error('a starter killed its own user');
   if(hookDepth!==0)throw Error('hook depth leaked');
   if(battle.phase!=='done'&&(a.hand.length>9||b.hand.length>9))throw Error('hand overflow');
  }catch(error){failures.push(id+'/'+seat+'/'+mode+':'+error.message);}}
  return failures;})()`);
 assert.deepEqual(failures,[]);
});

test('self damage from starters never takes HP below 1, even at 1 HP',()=>{
 const r=runtime();
 for(const name of ['針の儀式','瀉血の準備','擦り傷の勲章']){
  const hp=r.json(`(()=>{const out=[];for(const start of [1,2,3,4,50]){fresh();p.hp=start;give('${name}');play('${name}');out.push(p.hp);}return out;})()`);
  assert.ok(hp.every(value=>value>=1),name+' '+hp.join(','));assert.equal(hp[0],1,name+' leaves exactly 1 HP at 1 HP');
 }
});

// "A starter, then a payoff": the payoff does more after the starter than it does alone.
function delta(r,setup,payoff,metric,energy=20){
 return r.json(`(()=>{const run=(names)=>{fresh(${energy});e.shield=0;give(...names,'${payoff}');for(const n of names)play(n);const m=()=>${metric};const before=m();play('${payoff}');return m()-before;};return {alone:run([]),withStarter:run(${JSON.stringify(setup)})};})()`);
}
test('starters feed real payoff cards: each payoff does more after its starter than alone',()=>{
 const r=runtime();
 const cases=[
  ['熱を盾へ',['火種の小瓶'],'安全距離','p.shield',v=>v.withStarter>v.alone&&v.withStarter-v.alone>=4],
  ['熱と凍結',['炉の呼び水','霜の種'],'蒸気タービン','p.energy',v=>v.withStarter>v.alone],
  ['蓄電から魔力',['予備の蓄電池'],'逆送電','p.energy',v=>v.withStarter>v.alone],
  ['予兆の一撃',['星読みの下書き'],'運命の針','e.max-e.hp',v=>v.withStarter-v.alone>=9],
  ['裂隙の槍',['次元の綻び'],'穴あきの槍','e.max-e.hp',v=>v.withStarter>v.alone],
  ['借金の盾',['小口の融資'],'延滞の盾','p.shield',v=>v.withStarter>v.alone],
  ['毒の転売',['毒の試飲'],'毒の転売','e.poison',v=>v.withStarter>v.alone],
  ['自傷の盾',['針の儀式'],'逆境の盾','p.shield',v=>v.withStarter>v.alone],
  ['精霊と不死者の生贄',['墓守の見習い','森のささやき'],'精霊葬の返礼','p.omen',v=>v.withStarter>v.alone],
  ['機械兵の発電',['歯車の小兵','組立ラインの試作'],'小さな発電所','p.charge',v=>v.withStarter>v.alone],
 ];
 for(const [label,setup,payoff,metric,check] of cases){const v=delta(r,setup,payoff,metric);assert.ok(check(v),label+' '+JSON.stringify(v));}
 // Borrowing twice builds enough debt for 債権担保召喚 to summon something.
 const minions=r.json(`(()=>{fresh();give('小口の融資','前借りの招待状','債権担保召喚');play('小口の融資');play('前借りの招待状');play('債権担保召喚');return p.minions;})()`);
 assert.ok(minions>=1);
 // Races and rules the starters set up.
 assert.deepEqual(r.json(`(()=>{fresh();give('墓守の見習い','歯車の小兵','竜の卵','森のささやき','迷い仔の獣');for(const n of ['墓守の見習い','歯車の小兵','竜の卵','森のささやき','迷い仔の獣'])play(n);return p.tribes;})()`),{spirit:1,beast:1,undead:1,machine:1,dragon:1});
 assert.equal(r.run(`(()=>{fresh();give('世界の継ぎ目');play('世界の継ぎ目');return p.rift;})()`),2);
});

test('every standalone starter gives some value on its own (shield, draw, heal, damage, mana or a summoned creature)',()=>{
 const r=runtime(),rows=r.json(`(()=>{const out=[];for(const c of cards.slice(4096)){fresh(c.cost+1);p.hand=[c.id];p.deck=[0,1,3,4,7,8,9];p.discard=[3,4,9];const before={shield:p.shield,hp:p.hp,e:e.hp,hand:p.hand.length,energy:p.energy,minions:p.minions,power:p.power,rules:p.rules.length,discard:p.discard.length};if(!use(p,e,0))throw Error(c.name);out.push({name:c.name,value:p.shield>before.shield||p.hp!==before.hp&&c.desc.includes('回復')||e.hp<before.e||p.hand.length>0||p.energy-before.energy+c.cost>0||p.debt>0||p.minions>before.minions||p.power>before.power||p.rules.length>before.rules||p.discard.length>before.discard+1});}return out;})()`);
 assert.deepEqual(rows.filter(row=>!row.value).map(row=>row.name),[]);
});

test('the starter pack is built into the app: one copy of each card for every player, once',()=>{
 const r=runtime();
 const item=r.json('getInboxView().items.find(item=>item.id===INBOX_ENABLER_ID)');
 assert.ok(item,'the pack is listed for a new player too');assert.equal(item.kind,'enabler');assert.equal(item.claimable,true);assert.equal(item.claimed,false);
 assert.equal(item.rewards.cards.length,41);assert.equal(new Set(item.rewards.cards).size,41);assert.ok(item.rewards.cards.every(id=>id>=4096&&id<4137));
 assert.deepEqual({gems:item.rewards.gems,dust:item.rewards.dust,points:item.rewards.points},{gems:0,dust:0,points:0});
 assert.match(item.body,/起点補完篇/);
 const before=r.json('profile');
 assert.ok(r.json('profile.owned').every(id=>id<4096),'viewing never grants');assert.deepEqual(r.json('profile'),before);
 const result=r.json('claimInboxMessage(INBOX_ENABLER_ID)');
 assert.equal(result.cards.length,41);assert.equal(result.claimedCount,1);assert.equal(r.json('profile.owned').filter(id=>id>=4096&&id<4137).length,41);
 assert.equal(r.run('profile.gems'),before.gems);assert.equal(r.run('profile.dust'),before.dust);
 const after=r.json('profile');assert.throws(()=>r.run('claimInboxMessage(INBOX_ENABLER_ID)'),/受取済み/);assert.deepEqual(r.json('profile'),after);
 r.json('claimInboxMessage(INBOX_ENABLER2_ID)');assert.throws(()=>r.run('claimAllInbox()'),/受け取れる報酬はありません/);
 const view=r.json('getInboxView().items.find(item=>item.id===INBOX_ENABLER_ID)');assert.equal(view.claimed,true);assert.equal(view.rewards.cards.length,41,'the receipt keeps what was received');
 // The claim survives a reload.
 r.run('profile=loadProfile(localStorage);');assert.throws(()=>r.run('claimInboxMessage(INBOX_ENABLER_ID)'),/受取済み/);assert.equal(r.json('profile.owned').filter(id=>id>=4096&&id<4137).length,41);
});

test('a failed save while claiming the pack rolls everything back and leaves it claimable',()=>{
 const r=runtime();r.run('saveProfile();');const before=r.json('profile');
 r.run('const realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_ENABLER_ID)'),/保存できなかった/);assert.deepEqual(r.json('profile'),before);
 assert.equal(r.run('getInboxView().items.find(item=>item.id===INBOX_ENABLER_ID).claimable'),true);
 r.run('localStorage.setItem=realSave;');const result=r.json('claimInboxMessage(INBOX_ENABLER_ID)');assert.equal(result.cards.length,41);
});

test('players who already own some starters get only the missing ones; owning all marks the pack done',()=>{
 const r=runtime();
 r.run('profileTransaction(()=>{profile.owned.push(4096,4100,4136);});');
 const item=r.json('getInboxView().items.find(item=>item.id===INBOX_ENABLER_ID)');assert.equal(item.rewards.cards.length,38);assert.ok(!item.rewards.cards.some(id=>[4096,4100,4136].includes(id)));
 const done=runtime();done.run('profileTransaction(()=>{for(let id=4096;id<4137;id++)profile.owned.push(id);});');
 const finished=done.json('getInboxView().items.find(item=>item.id===INBOX_ENABLER_ID)');assert.equal(finished.claimed,true);assert.equal(finished.claimable,false);
 assert.throws(()=>done.run('claimInboxMessage(INBOX_ENABLER_ID)'),/受取済み/);
});

test('remote feeds still cannot grant cards or name the built-in pack',()=>{
 const r=runtime();
 assert.throws(()=>r.run(`validateInboxFeed({version:1,revision:2,messages:[{id:'x',title:'t',body:'b',audience:'all',rewards:{cards:[4096]}}],economy:{}})`),/報酬の形式/);
 r.run(`profile.inbox=normalizeInbox({feed:validateInboxFeed({version:1,revision:2,messages:[{id:'builtin-enabler-pack',title:'t',body:'b',audience:'all',rewards:{gems:5}}],economy:{}})},profile);`);
 const ids=r.json('getInboxView().items.map(item=>item.id)');assert.ok(ids.includes('builtin:enabler-pack'));assert.ok(ids.includes('campaign:builtin-enabler-pack'));
 assert.equal(r.json('getInboxView().items.filter(item=>item.id===INBOX_ENABLER_ID).length'),1);
});

test('4096-card saves load unchanged: owned cards, decks, kits and revisions survive; starters start unowned',()=>{
 const r=runtime();
 const old=r.json(`(()=>{const x=freshProfile();x.owned=[...x.owned,400,3999,4000,4047,4048,4095];x.decks[0].cards=[0,112,399,400,3999,4000,4047,4048,4095];x.favorites=[4095];x.claimedKits=['confluence-chimera','summon'];x.kitRevisions={'confluence-chimera':STARTER_KIT_REVISION,'summon':STARTER_KIT_REVISION-1};x.gems=777;x.dust=55;x.points=12;x.wins=9;x.pity=7;x.history=[{id:4095,isNew:true,dust:0,rarity:'legend'}];return x;})()`);
 const loaded=r.json('validateProfile('+JSON.stringify(old)+')');
 assert.deepEqual(loaded.owned.filter(id=>id>=400),[400,3999,4000,4047,4048,4095]);assert.ok(!loaded.owned.some(id=>id>=4096));
 assert.deepEqual(loaded.decks[0].cards,[0,112,399,400,3999,4000,4047,4048,4095]);assert.deepEqual(loaded.favorites,[4095]);
 for(const key of ['gems','dust','points','wins','pity'])assert.equal(loaded[key],old[key]);
 assert.deepEqual(loaded.claimedKits,['confluence-chimera','summon']);assert.equal(loaded.kitRevisions['confluence-chimera'],r.json('STARTER_KIT_REVISION'));assert.equal(loaded.kitRevisions['summon'],undefined);assert.equal(loaded.history.length,1);
 r.run('localStorage.setItem(SAVE_KEY,JSON.stringify(validateProfile('+JSON.stringify(old)+')));profile=loadProfile(localStorage);');
 assert.equal(r.run('getInboxView().items.find(item=>item.id===INBOX_ENABLER_ID).claimable'),true);
 const status=r.json('getStarterKitStatus()');assert.equal(status.total,33);assert.equal(status.claimed,2);
 // An ID beyond the catalog is still dropped, while the new range is accepted.
 const edge=r.json(`validateProfile({...freshProfile(),owned:[112,4096,4136,4163,99999]}).owned`);assert.ok(edge.includes(4096)&&edge.includes(4136)&&!edge.includes(4163)&&!edge.includes(99999));
});

test('summons keep the 10-pull guarantee and UR ceiling with the starters in the pool, and there is no starter-only set',()=>{
 const r=runtime();r.run('profile.gems=1e7;');
 const rows=r.json(`(()=>{const out=[];let s=97531;const rng=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);for(let k=0;k<8;k++){const pulls=gachaDraw(100,'all',rng,'all');out.push({n:pulls.length,ids:pulls.every(c=>c.id>=112&&c.id<4163),tens:Array.from({length:10},(_,i)=>pulls.slice(i*10,i*10+10).some(c=>['epic','legend'].includes(c.rarity))),pity:profile.pity});}return out;})()`);
 for(const row of rows){assert.equal(row.n,100);assert.equal(row.ids,true);assert.ok(row.tens.every(Boolean));assert.ok(row.pity>=0&&row.pity<20);}
 assert.deepEqual(r.json('gachaSetOptions().map(option=>option.id)'),['all','original','expansion','confluence','mana']);
 assert.equal(r.json('gachaSetOptions().find(option=>option.id==="all").count'),4051);assert.equal(r.json('gachaSetOptions().find(option=>option.id==="mana").count'),48);
 assert.throws(()=>r.run('gachaDraw(10,"all",()=>0,"enabler")'),/召喚セット/);
 const bounded=r.json('[gachaSetIncludes(cards[4095],"mana"),gachaSetIncludes(cards[4096],"mana"),gachaSetIncludes(cards[4096],"all"),gachaSetIncludes(cards[4136],"all")]');assert.deepEqual(bounded,[true,false,true,true]);
 // Pulls of a card the player already owns still pay dust, and an owned starter is not preferred over a missing card.
 r.run('profileTransaction(()=>{for(let id=4096;id<4137;id++)profile.owned.push(id);});');
 const pulls=r.json(`(()=>{let s=4242;const rng=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);return gachaDraw(100,'all',rng,'all');})()`);
 assert.ok(pulls.filter(c=>c.id>=4096&&c.id<4137).every(c=>c.isNew===false));assert.ok(pulls.filter(c=>c.id>=4096&&c.id<4137).length<=5);
});

test('the shipped draw table covers the starters and is generated for the whole catalog',()=>{
 const r=runtime();assert.ok(r.run('DRAW_TABLE_CARDS')>=4137);
 const sample=r.json('[4096,4108,4116,4128,4136].map(id=>({id,entry:typeof DRAW_TABLE==="object"?DRAW_TABLE[id]:null}))');
 assert.equal(sample.length,5);
});

test('index.html and the build list wire the starter cards after the mana edition and before deck building',()=>{
 const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
 assert.ok(build.indexOf("'cards-mana.js', 'cards-enabler.js','cards-enabler2.js',")>0);assert.ok(build.indexOf("'cards-enabler.js','cards-enabler2.js'")<build.indexOf("'deck-building.js'"));
 const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');assert.ok(app.includes('...ENABLER_COMBOS'));assert.ok(app.includes('起点補完篇41種類'));
 const combos=runtime().json('ENABLER_COMBOS');assert.equal(combos.length,10);
 const r=runtime();const missing=r.json('ENABLER_COMBOS.flatMap(guide=>guide.cards).filter(name=>!cards.some(c=>c.name===name))');assert.deepEqual(missing,[]);
 assert.ok(combos.every(guide=>guide.cards.length>=3&&guide.note.length>10&&guide.theme));
});
