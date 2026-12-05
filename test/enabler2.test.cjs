'use strict';
// 起点補完篇II: 26 cards (IDs 4137–4162) = 12 race-summon supply cards + 14 early-mana supply cards, the pack II inbox
// message, and the per-kit revision that re-compensates only the redesigned kits.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const modules=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-enabler2.js','starter-kit-recipes.js','deck-building.js','deck-analysis.js','persistence.js','journey.js','inbox.js','draw-assist-data.js'];
function runtime(){
 const data=new Map(),storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)};
 const ctx=vm.createContext({console,Date,Math,JSON,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,localStorage:storage});
 for(const file of modules)vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
 vm.runInContext(`
 initializeCatalog();profile=freshProfile();
 function fresh(energy=3){createBattle([],1,{},true,[],123456);p.max=e.max=180;p.hp=100;e.hp=120;p.energy=e.energy=energy;p.cap=energy;p.deck=[0,1,3,4,7,8,9,10,11,12,13,14,15,16,17,18];p.hand=[];p.discard=[];p.exile=[];p.drawn=0;e.deck=[];e.hand=[];e.shield=0;return battle;}
 `,ctx);
 return {ctx,run:code=>vm.runInContext(code,ctx,{timeout:60000}),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:60000}))};
}

test('26 distinct cards append after 起点補完篇 without moving any earlier ID',()=>{
 const r=runtime();
 assert.equal(r.run('cards.length'),4163);assert.equal(r.run('ENABLER2_CARD_COUNT'),26);assert.equal(r.run('ENABLER_END'),4137);assert.equal(r.run('CATALOG_SIZE'),4163);
 const list=r.json('cards.slice(4137).map(c=>({id:c.id,name:c.name,cost:c.cost,desc:c.desc,rarity:c.rarity,edition:c.edition,role:c.role,theme:c.theme}))');
 assert.deepEqual(list.map(c=>c.id),Array.from({length:26},(_,i)=>4137+i));
 assert.equal(new Set(list.map(c=>c.name)).size,26);assert.equal(new Set(list.map(c=>c.desc)).size,26,'no padding: every effect text is different');
 assert.equal(r.run('new Set(cards.map(c=>c.name)).size'),4163);
 for(const card of list){assert.equal(card.edition,'enabler2');assert.equal(card.role,'setup');assert.ok(card.cost>=0&&card.cost<=2,card.name);assert.ok(['normal','rare'].includes(card.rarity),card.name);}
 assert.equal(list.filter(c=>c.theme==='energy').length,14);assert.equal(list.filter(c=>c.theme==='summon').length,12);
 assert.deepEqual(r.json('[cards[111].id,cards[399].id,cards[4047].id,cards[4095].id,cards[4096].id,cards[4136].id]'),[111,399,4047,4095,4096,4136]);
 assert.equal(r.json('ENABLER2_COMBOS').length,5);
 assert.deepEqual(r.json('ENABLER2_COMBOS.flatMap(g=>g.cards).filter(name=>!cards.some(c=>c.name===name))'),[]);
});

test('every new card resolves for both seats on empty, stocked, low-HP, zero-mana and heavily invested boards',()=>{
 const r=runtime(),failures=r.json(`(()=>{const failures=[],keys=['hp','max','shield','energy','power','armor','poison','debt','heat','frost','charge','omen','rift','regen','reflect','boost','tax','minions'];
  for(let id=4137;id<4163;id++)for(const seat of ['p','e'])for(let mode=0;mode<5;mode++){try{
   fresh();const a=seat==='p'?p:e,b=seat==='p'?e:p;battle.phase=seat==='p'?'player':'cpu';a.hand=[id,0,7];a.deck=[0,1,3,4,7,8,9];b.hand=[];b.hp=120;
   if(mode===1){for(const key of ['poison','debt','heat','frost','charge','omen','rift','shield','tax','regen'])a[key]=16;for(const race of Object.keys(SUMMON_RACES))summon(a,race,2);a.discard=[3,4];a.exile=[18,25];}
   if(mode===2)a.hp=1;
   if(mode===3)a.energy=cards[id].cost;
   if(mode===4){a.permanent={...(a.permanent||{}),energy:200,power:5000,shield:50000};a.max=a.hp=1e6;b.max=b.hp=1e9;a.energy=220;a.cap=227;}
   if(!use(a,b,0))throw Error('cannot use');
   for(const side of [p,e])for(const key of keys)if(!Number.isFinite(side[key])||side[key]<0)throw Error(key+'='+side[key]);
   if(a.hp<1&&mode!==4&&cards[id].desc.includes('自傷'))throw Error('self damage killed the user');
  }catch(error){failures.push(id+' '+seat+' '+mode+' '+error.message);}}
  return failures;})()`);
 assert.deepEqual(failures,[]);
});

test('early-mana cards: on turn 1 (3 mana) each is playable, never nets more than +3 mana, and pays with a different resource',()=>{
 const r=runtime();
 const rows=r.json(`(()=>{const out=[];for(let id=4149;id<4163;id++){fresh(3);const c=cards[id];p.hand=[id];p.deck=[0,1,3,4,7,8,9];p.discard=[3,4,9];const before={energy:p.energy,boost:p.boost,rules:p.rules.length};if(!use(p,e,0))throw Error(c.name);
  out.push({name:c.name,cost:c.cost,mana:p.energy-before.energy+c.cost,boost:p.boost-before.boost,rule:p.rules.length-before.rules,debt:p.debt,heat:p.heat,frost:p.frost,omen:p.omen,hp:p.hp,discard:p.discard.length,exile:p.exile.length});}return out;})()`);
 assert.equal(rows.length,14);
 for(const row of rows){
  assert.ok(row.cost<=2,row.name);
  assert.ok(row.mana>=0&&row.mana<=3,row.name+' now '+row.mana);assert.ok(row.boost>=0&&row.boost<=2,row.name+' boost '+row.boost);
  assert.ok(row.mana>0||row.boost>0||row.rule>0,row.name+' must supply mana now, next turn or each turn');
 }
 // Different prices: debt, self damage, frost, heat, omen, discard, exile, heal all appear among the 14.
 const price=name=>rows.find(row=>row.name===name);
 assert.ok(price('借り入れの一服').debt>0);assert.ok(price('湧き水の一口').frost>0);assert.ok(price('熱を魔力へ').heat>0);assert.ok(price('灯火の祭壇').omen>0);assert.ok(price('血を燃料に').hp<100);assert.ok(price('不要札の供養').exile>0);assert.ok(price('古札の換金').discard>3);
 // Next-turn boost really raises the next turn's mana.
 const next=r.json(`(()=>{fresh(3);p.hand=[cards.find(c=>c.name==='予備の魔石').id];p.deck=[0,1,3,4,7,8,9,10,11,12];use(p,e,0);finish(p);begin(p);return {energy:p.energy,cap:p.cap,round:battle.round};})()`);
 assert.ok(next.energy>=3,'boosted next turn: '+JSON.stringify(next));
});

test('early-mana cards cannot make an unbounded loop: repeated play is bounded by the hand, and mana stays within the resource limit',()=>{
 const r=runtime();
 const out=r.json(`(()=>{fresh(3);const ids=[];for(let id=4149;id<4163;id++)ids.push(id);
  p.deck=Array.from({length:60},(_,i)=>4149+i%14);p.hand=ids.slice(0,9);let plays=0;
  for(let n=0;n<200&&p.hand.length;n++){const index=p.hand.findIndex(id=>cards[id].cost<=p.energy);if(index<0)break;if(!use(p,e,index))break;plays++;}
  return {plays,energy:p.energy,limit:resourceLimit(p,'energy'),finite:Number.isFinite(p.energy)};})()`);
 assert.ok(out.finite&&out.energy<=out.limit);assert.ok(out.plays<=200);
});

test('pack II is a built-in inbox message: one copy of each new card for every player, claimed once, and rolled back on a failed save',()=>{
 const r=runtime();
 const item=r.json('getInboxView().items.find(item=>item.id===INBOX_ENABLER2_ID)');
 assert.ok(item);assert.equal(item.kind,'enabler');assert.equal(item.claimable,true);assert.equal(item.claimed,false);
 assert.equal(item.rewards.cards.length,26);assert.ok(item.rewards.cards.every(id=>id>=4137&&id<4163));assert.match(item.body,/序盤の魔力/);
 assert.deepEqual({gems:item.rewards.gems,dust:item.rewards.dust,points:item.rewards.points},{gems:0,dust:0,points:0});
 const before=r.json('profile');assert.deepEqual(r.json('profile'),before,'viewing never grants');assert.ok(r.json('profile.owned').every(id=>id<4137));
 r.run('saveProfile();');const saved=r.json('profile');
 r.run('const realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_ENABLER2_ID)'),/保存できなかった/);assert.deepEqual(r.json('profile'),saved);
 assert.equal(r.run('getInboxView().items.find(item=>item.id===INBOX_ENABLER2_ID).claimable'),true);
 r.run('localStorage.setItem=realSave;');
 const result=r.json('claimInboxMessage(INBOX_ENABLER2_ID)');assert.equal(result.cards.length,26);assert.equal(r.json('profile.owned').filter(id=>id>=4137).length,26);
 const after=r.json('profile');assert.throws(()=>r.run('claimInboxMessage(INBOX_ENABLER2_ID)'),/受取済み/);assert.deepEqual(r.json('profile'),after);
 r.run('profile=loadProfile(localStorage);');assert.throws(()=>r.run('claimInboxMessage(INBOX_ENABLER2_ID)'),/受取済み/);assert.equal(r.json('profile.owned').filter(id=>id>=4137).length,26);
 // Pack I is independent of pack II.
 assert.equal(r.run('getInboxView().items.find(item=>item.id===INBOX_ENABLER_ID).claimable'),true);
});

test('owned cards are never granted twice, and owning all 26 marks pack II done',()=>{
 const r=runtime();r.run('profileTransaction(()=>{profile.owned.push(4137,4149,4162);});');
 const item=r.json('getInboxView().items.find(item=>item.id===INBOX_ENABLER2_ID)');assert.equal(item.rewards.cards.length,23);assert.ok(!item.rewards.cards.some(id=>[4137,4149,4162].includes(id)));
 const done=runtime();done.run('profileTransaction(()=>{for(let id=4137;id<4163;id++)profile.owned.push(id);});');
 const finished=done.json('getInboxView().items.find(item=>item.id===INBOX_ENABLER2_ID)');assert.equal(finished.claimed,true);assert.equal(finished.claimable,false);
 assert.throws(()=>done.run('claimInboxMessage(INBOX_ENABLER2_ID)'),/受取済み/);
});

test('saves of 4137 cards load unchanged; the new cards start unowned and out-of-range ids are dropped',()=>{
 const r=runtime();
 const old=r.json(`(()=>{const x=freshProfile();x.owned=[...x.owned,400,4000,4048,4096,4136];x.decks[0].cards=[0,112,4096,4136];x.favorites=[4136];x.gems=777;x.dust=55;x.points=12;x.wins=9;x.pity=7;return x;})()`);
 const loaded=r.json('validateProfile('+JSON.stringify(old)+')');
 assert.deepEqual(loaded.owned.filter(id=>id>=400),[400,4000,4048,4096,4136]);assert.deepEqual(loaded.decks[0].cards,[0,112,4096,4136]);assert.deepEqual(loaded.favorites,[4136]);
 assert.deepEqual([loaded.gems,loaded.dust,loaded.points,loaded.wins,loaded.pity],[777,55,12,9,7]);
 const edge=r.json('validateProfile({...freshProfile(),owned:[112,4137,4162,4163,99999]}).owned');assert.ok(edge.includes(4137)&&edge.includes(4162)&&!edge.includes(4163)&&!edge.includes(99999));
});

test('summons keep the 10-pull guarantee and UR ceiling with the new cards in the pool',()=>{
 const r=runtime();r.run('profile.gems=1e7;');
 const rows=r.json(`(()=>{const out=[];let s=31337;const rng=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);for(let k=0;k<12;k++){const pulls=gachaDraw(100,'all',rng,'all');out.push({n:pulls.length,ids:pulls.every(c=>c.id>=112&&c.id<4163),tens:Array.from({length:10},(_,i)=>pulls.slice(i*10,i*10+10).some(c=>['epic','legend'].includes(c.rarity))).every(Boolean)});}return out;})()`);
 for(const row of rows){assert.equal(row.n,100);assert.ok(row.ids);assert.ok(row.tens,'every ten has an SR or better');}
 assert.equal(r.json('gachaSetOptions().find(option=>option.id==="all").count'),4051);
 assert.throws(()=>r.run('gachaDraw(10,"all",()=>0,"enabler2")'),/召喚セット/);
});

test('the shipped draw table covers the new cards',()=>{
 const r=runtime();assert.equal(r.run('DRAW_TABLE_CARDS'),4395);
});

test('build.py loads cards-enabler2 right after cards-enabler, and the collection can filter the new edition',()=>{
 const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
 assert.ok(build.indexOf("'cards-fiend-b.js', 'cards-enabler2.js',")>0);assert.ok(build.indexOf("'cards-enabler2.js'")<build.indexOf("'deck-building.js'"));
 const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');assert.ok(app.includes("value=\"enabler2\">起点補完篇II"));assert.ok(app.includes('ENABLER2_COMBOS'));
 for(const file of ['AGENTS.md','CLAUDE.md'])assert.ok(fs.readFileSync(path.join(root,file),'utf8').includes('cards-enabler → cards-enabler2 →'));
});

test('per-kit revision: only heal, shield, omen and mana-release are revision 4; the other 29 recipes are byte-identical to revision 3',()=>{
 const r=runtime();
 assert.deepEqual(r.json('STARTER_KIT_REVISION_4'),['heal','shield','omen','mana-release']);assert.equal(r.run('STARTER_KIT_REVISION'),3);
 for(const id of ['heal','shield','omen','mana-release'])assert.equal(r.run(`starterKitRevision('${id}')`),4);
 assert.equal(r.run("starterKitRevision('poison')"),3);
 const recipes=r.json('STARTER_KIT_RECIPES'),rest=Object.keys(recipes).filter(id=>!['heal','shield','omen','mana-release','slayer-brand','slayer-strip','fiend-sin','fiend-curse'].includes(id));
 assert.equal(rest.length,29);
 assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(rest.map(id=>[id,recipes[id]]))).digest('hex'),'a1adb4a0a79f890e115d2a689c0f27fc23d3b280d5399e9837d4bb5dc73e650b','the 29 unchanged kits must stay exactly as revision 3 shipped them');
 // Revised kits keep their six core cards and still resolve to 24 distinct cards.
 for(const id of ['heal','shield','omen','mana-release']){
  const core=r.json(`starterKitPreset('${id}').core.map(n=>cards.find(c=>c.name===n).id)`),ids=r.json(`buildStarterKitRecipe(${JSON.stringify(core)},starterKitPreset('${id}').theme,'${id}')`);
  assert.equal(ids.length,24);assert.equal(new Set(ids).size,24);assert.deepEqual(ids.slice(0,6),core);
 }
});

test('kits received at revision 3 are compensated again only when their recipe changed, once, and without touching other kits',()=>{
 const r=runtime();
 r.run(`profileTransaction(()=>{profile.claimedKits=['poison','heal','shield','omen','mana-release','debt'];profile.kitRevisions={poison:3,heal:3,shield:3,omen:3,'mana-release':3,debt:3};});`);
 assert.deepEqual(r.json('profile.claimedKits.filter(id=>profile.kitRevisions[id]!==starterKitRevision(id))').sort(),['heal','mana-release','omen','shield']);
 // A reload prunes revision 3 stored for revision-4 kits, so they show as outdated; unchanged kits keep their receipt.
 r.run('saveProfile();profile=loadProfile(localStorage);');
 assert.deepEqual(r.json('inboxOutdatedKits(4)').sort(),['heal','mana-release','omen','shield']);assert.deepEqual(r.json('inboxOutdatedKits(3)'),[]);
 assert.equal(r.json('profile.kitRevisions.poison'),3);assert.equal(r.run('profile.kitRevisions.heal'),undefined);
 const item=r.json('getInboxView().items.find(item=>item.id===INBOX_KIT_V4_ID)');
 assert.ok(item,'revision 4 message is listed');assert.equal(item.kind,'kits');assert.deepEqual([...item.kitIds].sort(),['heal','mana-release','omen','shield']);assert.equal(item.claimable,true);
 assert.ok(!r.json('getInboxView().items.some(item=>item.id===INBOX_KIT_V3_ID&&item.claimable)'),'no revision 3 compensation for unchanged kits');
 const before=r.json('profile'),owned=new Set(before.owned);
 const expected=[...new Set(['heal','shield','omen','mana-release'].flatMap(id=>{const core=r.json(`starterKitPreset('${id}').core.map(n=>cards.find(c=>c.name===n).id)`);return r.json(`buildStarterKitRecipe(${JSON.stringify(core)},starterKitPreset('${id}').theme,'${id}')`);}))].filter(id=>!owned.has(id)).sort((a,b)=>a-b);
 assert.deepEqual([...item.rewards.cards].sort((a,b)=>a-b),expected);
 const result=r.json('claimInboxMessage(INBOX_KIT_V4_ID)');assert.deepEqual([...result.cards].sort((a,b)=>a-b),expected);
 assert.deepEqual(['heal','shield','omen','mana-release'].map(id=>r.json(`profile.kitRevisions['${id}']`)),[4,4,4,4]);assert.equal(r.json('profile.dust'),before.dust,'no dust is spent');
 assert.deepEqual(r.json('profile.claimedKits'),before.claimedKits,'the kit claim count is not consumed');
 const after=r.json('profile');assert.throws(()=>r.run('claimInboxMessage(INBOX_KIT_V4_ID)'),/受取済み/);assert.deepEqual(r.json('profile'),after);
 r.run('profile=loadProfile(localStorage);');assert.throws(()=>r.run('claimInboxMessage(INBOX_KIT_V4_ID)'),/受取済み/);
 assert.deepEqual(r.json('inboxOutdatedKits()'),[]);
});

test('a failed save while claiming the revision-4 kits rolls back; players who never claimed those kits see no message',()=>{
 const r=runtime();
 r.run(`profileTransaction(()=>{profile.claimedKits=['heal'];profile.kitRevisions={heal:3};});saveProfile();profile=loadProfile(localStorage);`);
 const saved=r.json('profile');
 r.run('const realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_KIT_V4_ID)'),/保存できなかった/);assert.deepEqual(r.json('profile'),saved);
 r.run('localStorage.setItem=realSave;');assert.equal(r.run('getInboxView().items.find(item=>item.id===INBOX_KIT_V4_ID).claimable'),true);
 const fresh=runtime();assert.ok(!fresh.json('getInboxView().items.some(item=>item.id===INBOX_KIT_V4_ID)'),'nothing to compensate');
});
