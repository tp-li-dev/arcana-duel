'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {runtime}=require('../scripts/benchmark-presets.cjs');
const ALL_PRESETS='[...PRESETS_A,...PRESETS_B,...EXPANSION_PRESETS,...CONFLUENCE_PRESETS,...MANA_PRESETS]';
const byName=(r,name)=>r.json(`(()=>{const c=cards.find(c=>c.name===${JSON.stringify(name)});return {id:c.id,...cardPrereqs(c)}})()`);

test('prerequisites are classified per kind from the effect text, ignoring optional bonuses and fallbacks',()=>{
 const r=runtime();
 let c=byName(r,'延滞の盾');assert.deepEqual(c.dependent,['debt']);                       // 借金×2の盾: zero without debt
 c=byName(r,'穴あきの槍');assert.deepEqual(c.dependent,['rift']);
 c=byName(r,'小さな穴');assert.ok(c.makes.includes('rift'));assert.deepEqual(c.dependent,[]);
 c=byName(r,'血印・抗体鋳造');assert.deepEqual(c.needs,['poison']);assert.ok(c.makes.includes('hp'));
 c=byName(r,'異種の呼び鈴');assert.ok(c.makes.includes('minion')&&c.makes.includes('minion:spirit')&&c.makes.includes('minion:beast'));
 c=byName(r,'炭化の斧');assert.deepEqual(c.dependent,[],'exiles its own cards, so it feeds itself');
 c=byName(r,'先駆・羽毛の避雷針');assert.deepEqual(c.dependent,[],'has a fallback (いなければ盾4), so the sacrifice is optional');
 c=byName(r,'尽きる魔弾');assert.deepEqual(c.needs,[]);                                   // mana is per-turn, not a prerequisite
 c=byName(r,'終焉の一撃');assert.deepEqual(c.dependent,[],'22 + lost HP: lost HP is only a bonus');
 const kinds=r.json('[...new Set(cards.flatMap(c=>cardPrereqs(c).needs))].sort()');
 for(const kind of ['debt','poison','heat','frost','charge','omen','rift','shield','pile','hp','minion'])assert.ok(kinds.includes(kind),kind+' has requiring cards');
 // every card classifies without error and arrays are consistent
 const bad=r.json('cards.filter(c=>{const i=cardPrereqs(c);return !Array.isArray(i.needs)||!Array.isArray(i.makes)||i.dependent.some(k=>!i.needs.includes(k)||i.makes.includes(k))}).length');
 assert.equal(bad,0);
});

test('prereqMet and cardStuck read live fighter state',()=>{
 const r=runtime();
 const out=r.json(`(()=>{createBattle([],1,{},true,[],5);const a=p,debtCard=cards.find(c=>c.name==='延滞の盾').id;
  const before=cardStuck(a,debtCard);a.debt=4;const after=cardStuck(a,debtCard);
  a.exile=[];const noPile=prereqMet(a,'pile');a.exile=[1];const pile=prereqMet(a,'pile');
  a.tribes.spirit=1;return {before,after,noPile,pile,spirit:prereqMet(a,'minion:spirit'),beast:prereqMet(a,'minion:beast'),nullFighter:prereqMet(null,'debt')}})()`);
 assert.deepEqual(out.before,['debt']);assert.deepEqual(out.after,[]);
 assert.equal(out.noPile,false);assert.equal(out.pile,true);assert.equal(out.spirit,true);assert.equal(out.beast,false);assert.equal(out.nullFighter,false);
});

test('chance helper matches the hypergeometric formula and handles edges',()=>{
 const r=runtime();
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
 near(r.run('chanceAtLeastOne(24,4,7)'),1-77520/346104);
 near(r.run('chanceAtLeastOne(24,0,7)'),0);near(r.run('chanceAtLeastOne(24,24,7)'),1);near(r.run('chanceAtLeastOne(5,3,4)'),1);
 assert.equal(r.run('chanceAtLeastOne(0,0,0)'),0);assert.equal(r.run('startersWanted(24,0)'),0);assert.equal(r.run('startersWanted(24,1)'),1);
 assert.ok(r.run('startersWanted(24,5)')>=4&&r.run('startersWanted(40,5)')>r.run('startersWanted(24,5)'));
});

test('analyzeDeck is deterministic, bounded and never uses Math.random',()=>{
 const r=runtime();
 const out=r.json(`(()=>{profile=freshProfile();const real=Math.random;let calls=0;Math.random=()=>{calls++;return .5};
  const pr=EXPANSION_PRESETS[0],ids=buildStrategicDeck(pr.theme,pr.core,30,false,()=>0),a=analyzeDeck(ids),b=analyzeDeck(ids);Math.random=real;
  return {same:JSON.stringify(a)===JSON.stringify(b),calls,empty:analyzeDeck([]),junk:analyzeDeck([-1,1.5,99999,null,'x']),a}})()`);
 assert.ok(out.same);assert.equal(out.calls,0);assert.equal(out.empty.size,0);assert.equal(out.junk.size,0);
 const s=out.a.scores;for(const v of [s.stability,s.power,s.total]){assert.ok(Number.isInteger(v)&&v>=0&&v<=100);}
 for(const key of ['openPlayable','openStarter','resonance','stuck'])assert.ok(out.a[key]>=0&&out.a[key]<=1,key);
 for(const k of out.a.kinds)assert.ok(k.live>=0&&k.live<=1&&k.producers>=0&&k.dependents>0);
 const t0=Date.now();r.run('for(let i=0;i<20;i++)analyzeDeck(buildStrategicDeck("poison",[],40,false,()=>0))');
 assert.ok(Date.now()-t0<5000,'analysis stays cheap enough to run on every deck edit');
});

test('deficits are detected per prerequisite and disappear when a starter is added',()=>{
 const r=runtime();
 const out=r.json(`(()=>{const id=n=>cards.find(c=>c.name===n).id;
  const base=['延滞の盾','債権担保召喚','穴あきの槍','星の契約','魔力吸収','時間停止','連撃','集中'].map(id);
  const a=analyzeDeck(base),withStarters=analyzeDeck([...base,id('小さな穴'),id('悪徳金融'),id('貸付窓口')]);
  return {a:a.kinds.map(k=>k.kind+':'+k.status),b:withStarters.kinds.map(k=>k.kind+':'+k.status+':'+k.producers),issues:a.issues.filter(i=>i.severity==='high').length}})()`);
 assert.ok(out.a.includes('debt:none')&&out.a.includes('rift:none')&&out.a.includes('minion:none'),JSON.stringify(out.a));
 assert.ok(out.issues>=3);
 assert.ok(!out.b.some(x=>x.startsWith('rift:none'))&&!out.b.some(x=>x.startsWith('debt:none')),JSON.stringify(out.b));
});

test('automatic builds repair missing starters but keep core cards, size, uniqueness and ownership',()=>{
 const r=runtime();
 const rows=r.json(`(()=>{const out=[];
  for(const [label,owned] of [['all',cards.map(c=>c.id)],['legacy',Array.from({length:400},(_,i)=>i)],['fresh',null]]){
   profile=freshProfile();if(owned)profile.owned=owned;
   for(const pr of ${ALL_PRESETS})for(const size of [20,24,30,40]){
    const ids=buildStrategicDeck(pr.theme,pr.core,size,true,()=>0),again=buildStrategicDeck(pr.theme,pr.core,size,true,()=>0),plain=buildStrategicDeck(pr.theme,pr.core,size,true,()=>0,cards.length,{repair:false});
    const coreIds=pr.core.map(n=>cards.find(c=>c.name===n)?.id).filter(x=>x!==undefined&&plain.includes(x));
    out.push({label,name:pr.name,size,len:ids.length,unique:new Set(ids).size,same:JSON.stringify(ids)===JSON.stringify(again),core:coreIds.every(id=>ids.includes(id)),unowned:ids.filter(id=>!profile.owned.includes(id)).length,
     destructive:ids.filter(id=>${JSON.stringify(['世界の再起動','反転世界','全財産ベット','最後の保険金','共倒れ条約'])}.includes(cards[id].name)&&!pr.core.includes(cards[id].name)).length,
     worse:analyzeDeck(ids).kinds.filter(k=>k.status==='none').length>analyzeDeck(plain).kinds.filter(k=>k.status==='none').length});}
  }
  return out})()`);
 assert.equal(rows.length,3*49*4);
 for(const row of rows){const tag=`${row.label}/${row.name}/${row.size}`;
  assert.equal(row.len,row.size,tag);assert.equal(row.unique,row.size,tag);assert.ok(row.same,tag+' deterministic');assert.ok(row.core,tag+' keeps core');
  assert.equal(row.unowned,0,tag);assert.equal(row.destructive,0,tag);assert.ok(!row.worse,tag+' never adds no-source kinds');}
});

test('repair removes preset deficits when owned cards allow it, and reports honestly when they do not',()=>{
 const r=runtime();
 const out=r.json(`(()=>{profile=freshProfile();profile.owned=cards.map(c=>c.id);let before=0,after=0;
  for(const pr of ${ALL_PRESETS}){const a=buildStrategicDeck(pr.theme,pr.core,24,true,()=>0,cards.length,{repair:false}),b=buildStrategicDeck(pr.theme,pr.core,24,true,()=>0);
   if(analyzeDeck(a).kinds.some(k=>k.status!=='ok'))before++;if(analyzeDeck(b).kinds.some(k=>k.status!=='ok'))after++;}
  // nothing owned can create a debt: the repair must leave the deck alone instead of inventing cards
  const consumers=['延滞の盾','債権担保召喚'].map(n=>cards.find(c=>c.name===n).id),ids=[...consumers,...BASE_DECK.slice(0,22)];
  const none=repairDeckPrereqs(ids,{allowed:c=>!(cardPrereqs(c).makes.includes('debt')||cardPrereqs(c).makes.includes('minion')),locked:[]});
  return {before,after,none,ids,report:none.report}})()`);
 assert.ok(out.before>=10,'baseline has deficits to fix: '+out.before);assert.ok(out.after<=1,'after repair: '+out.after);
 assert.ok(out.report.unfixable.includes('debt'),JSON.stringify(out.report));
 assert.equal(out.none.length,out.ids.length);
});

test('starter kits come from the fixed revision-3 recipe list, never from the runtime repair path',()=>{
 const r=runtime();
 const rows=r.json(`(()=>{profile=freshProfile();return EXPANSION_PRESETS.map(pr=>{const core=pr.core.map(n=>cards.find(c=>c.name===n).id),fixed=starterKitRecipeIds(core,starterKitId(pr)),kit=buildStarterKitRecipe(core,pr.theme,starterKitId(pr));
  return {name:pr.name,fixed:!!fixed,same:!!fixed&&JSON.stringify(fixed)===JSON.stringify(kit),len:kit.length,uniq:new Set(kit).size,core:core.every(id=>kit.includes(id)),low:kit.every(id=>id<(starterKitRevision(starterKitId(pr))===5?1e9:starterKitRevision(starterKitId(pr))===4?4395:4096))}})})()`);
 for(const row of rows){assert.ok(row.fixed&&row.same,row.name);assert.equal(row.len,24,row.name);assert.equal(row.uniq,24,row.name);assert.ok(row.core&&row.low,row.name);}
});

test('recommendations use owned cards, keep the player\'s payoffs, and say so when no source is owned',()=>{
 const r=runtime();
 const out=r.json(`(()=>{const id=n=>cards.find(c=>c.name===n).id;
  const deck=[...['延滞の盾','債権担保召喚','穴あきの槍'].map(id),...BASE_DECK.slice(0,24)];
  const uniq=[...new Set(deck)],ownedAll=new Set(cards.map(c=>c.id)),ownedNoDebt=new Set(cards.filter(c=>!cardPrereqs(c).makes.includes('debt')).map(c=>c.id));
  const all=recommendDeckFixes(uniq,{owned:ownedAll}),noDebt=recommendDeckFixes(uniq,{owned:ownedNoDebt}),small=recommendDeckFixes(uniq.slice(0,12),{owned:ownedAll});
  return {len:uniq.length,fix:all.fixes.map(f=>({kind:f.kind,add:cards[f.add].name,addMakes:cardPrereqs(cards[f.add]).makes.includes(f.kind),remove:f.remove==null?null:cards[f.remove].name,removeDependsSameKind:f.remove==null?false:cardPrereqs(cards[f.remove]).dependent.includes(f.kind),inDeck:uniq.includes(f.add),owned:ownedAll.has(f.add)})),
   noDebtUnavail:noDebt.unavailable.map(u=>u.kind),noDebtFixKinds:noDebt.fixes.map(f=>f.kind),smallRemovals:small.fixes.filter(f=>f.remove!=null).length,html:deckAnalysisHTML(uniq,ownedNoDebt)}})()`);
 assert.ok(out.len>=20);
 assert.ok(out.fix.length>0);
 for(const f of out.fix){assert.ok(f.addMakes&&!f.inDeck&&f.owned,JSON.stringify(f));assert.equal(f.removeDependsSameKind,false,'never removes the payoff the player chose: '+JSON.stringify(f));}
 assert.ok(out.noDebtUnavail.includes('debt')&&!out.noDebtFixKinds.includes('debt'));
 assert.ok(out.html.includes('作れる札がありません'));
 assert.equal(out.smallRemovals,0,'a deck under 20 cards gets additions, not swaps');
});

test('analysis HTML escapes text and renders compact and detailed sections',()=>{
 const r=runtime();
 const html=r.run(`(()=>{profile=freshProfile();profile.owned=cards.map(c=>c.id);const pr=PRESETS_A[0],ids=buildStrategicDeck(pr.theme,pr.core,24,false,()=>0);return deckAnalysisHTML(ids,new Set(profile.owned))})()`);
 assert.ok(html.includes('安定性')&&html.includes('構成の強さ')&&html.includes('詳細な内訳')&&html.includes('da-curve'));
 assert.ok(!/<script/i.test(html));
 assert.equal(r.run('deckAnalysisHTML([],null)').includes('da-empty'),true);
 assert.equal(r.run('typeof document'),'undefined','pure logic must load without a DOM');
 assert.doesNotThrow(()=>r.run('renderDeckAnalysis()'));
});
