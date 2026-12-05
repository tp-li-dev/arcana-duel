'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {runtime}=require('../scripts/benchmark-presets.cjs');

test('every reviewed deck name resolves and all 43 presets form legal 20–40 card decks',()=>{
 const r=runtime();
 assert.deepEqual(r.json('Object.values(DECK_PLANS).flatMap(p=>[...p.essential,...p.support]).concat(DECK_COMMON_ENGINE,DECK_SAFE_FALLBACK).filter(name=>!cards.some(c=>c.name===name))'),[]);
 const decks=r.json('(()=>{const rows=[];for(const preset of [...PRESETS_A,...PRESETS_B,...EXPANSION_PRESETS,...CONFLUENCE_PRESETS])for(const size of [20,24,30,40]){const ids=buildStrategicDeck(preset.theme,preset.core,size,false);rows.push({name:preset.name,size,ids,missing:preset.core.filter(name=>!ids.some(id=>cards[id].name===name)),cost:ids.reduce((n,id)=>n+cards[id].cost,0)/size});}return rows})()');
 assert.equal(decks.length,43*4);
 for(const row of decks){assert.equal(row.ids.length,row.size,row.name);assert.equal(new Set(row.ids).size,row.size,row.name);assert.deepEqual(row.missing,[],row.name);assert.ok(row.cost<=2,row.name+' has a playable opening curve');}
});

test('24-card kit recipes retain the complete combo and do not depend on ownership or random rolls',()=>{
 const r=runtime();
 const rows=r.json('EXPANSION_PRESETS.map(preset=>{const core=preset.core.map(name=>cards.find(c=>c.name===name).id),before=JSON.stringify(profile),a=buildStarterKitRecipe(core,preset.theme),after=JSON.stringify(profile);profile.owned=cards.map(c=>c.id);const b=buildStarterKitRecipe(core,preset.theme);profile=freshProfile();return {name:preset.name,core,a,b,before,after,cheap:a.filter(id=>cards[id].cost<=1).length}})');
 for(const row of rows){assert.equal(row.a.length,24);assert.equal(new Set(row.a).size,24);assert.ok(row.core.every(id=>row.a.includes(id)),row.name);assert.deepEqual(row.a,row.b,row.name);assert.equal(row.before,row.after,'preview never grants or spends cards');assert.ok(row.cheap>=12,row.name);}
});

test('owned-only builds honor ownership and the legacy card ceiling without adding destructive filler',()=>{
 const r=runtime();
 const rows=r.json('(()=>{profile=freshProfile();const out=[];for(const preset of [...PRESETS_A,...PRESETS_B,...EXPANSION_PRESETS,...CONFLUENCE_PRESETS])for(const size of [20,24,40]){const ids=buildStrategicDeck(preset.theme,preset.core,size,true,seededRandom(3),400);out.push({name:preset.name,size,ids,unowned:ids.filter(id=>!isOwned(id)),unrequested:ids.filter(id=>["世界の再起動","反転世界","全財産ベット","最後の保険金","共倒れ条約"].includes(cards[id].name)&&!preset.core.includes(cards[id].name))});}return out})()');
 for(const row of rows){assert.equal(row.ids.length,row.size,row.name);assert.deepEqual(row.unowned,[],row.name);assert.deepEqual(row.unrequested,[],row.name);assert.ok(row.ids.every(id=>id<400));}
});

test('randomized builds vary safe support while fixed presets and essential cards stay stable',()=>{
 const r=runtime();
 const result=r.json('(()=>{profile.owned=cards.map(c=>c.id);const preset=EXPANSION_PRESETS.find(x=>x.theme==="poison"),fixedA=buildStrategicDeck(preset.theme,preset.core,24,false,()=>0),fixedB=buildStrategicDeck(preset.theme,preset.core,24,false,()=>.99),randoms=Array.from({length:10},(_,i)=>buildStrategicDeck(preset.theme,preset.core,24,true,seededRandom(i+1),cards.length,{randomized:true}));return {fixedA,fixedB,randoms,required:[...preset.core,...deckPlanFor(preset.theme,preset.core).essential].map(name=>cards.find(c=>c.name===name).id)}})()');
 assert.deepEqual(result.fixedA,result.fixedB);
 assert.ok(new Set(result.randoms.map(ids=>[...ids].sort((a,b)=>a-b).join(','))).size>=3);
 for(const ids of result.randoms){assert.equal(ids.length,24);assert.ok(result.required.every(id=>ids.includes(id)));}
});

test('each summon race kit supplies a working generator, racial payoff and drawback exit',()=>{
 const r=runtime();
 r.run(`
 function kitRitual(race,names){
  const preset=EXPANSION_PRESETS.find(p=>p.race===race),recipe=buildStarterKitRecipe(preset.core.map(name=>cards.find(c=>c.name===name).id),preset.theme);
  const ids=names.map(name=>cards.find(c=>c.name===name)?.id);
  if(ids.some(id=>!recipe.includes(id)))throw Error(race+' kit is missing a combo component');
  createBattle([],1,{},true,[],77);p.max=120;p.hp=60;e.max=e.hp=300;p.energy=20;p.hand=[...ids];p.deck=[];p.discard=[];e.deck=[];
  for(const id of ids){const index=p.hand.indexOf(id);if(index<0||!use(p,e,index))throw Error('Could not resolve '+cards[id].name);}
  return {player:copy(p),enemy:copy(e)};
 }
 `);
 let state=r.json('kitRitual("spirit",["先駆・寝坊する使い魔","再生・群れの数え歌","熟成・生贄の有給休暇"])');
 assert.equal(state.player.tribes.spirit,0);assert.equal(state.player.omen,2);assert.equal(state.player.hp,74);
 state=r.json('kitRitual("beast",["先駆・餌代の前借り","熟成・進化を急ぐ標本","連環・鳴き声の保証人"])');
 assert.equal(state.player.tribes.beast,0);assert.equal(state.player.tribes.dragon,1);assert.equal(state.player.armor,2);assert.equal(state.player.debt,0);
 state=r.json('kitRitual("undead",["先駆・迷い獣の置き手紙","熟成・獣骨の筆記具","真空斬り"])');
 assert.equal(state.player.tribes.undead,0);assert.equal(state.player.shield,4);assert.equal(state.enemy.hp,292);assert.ok(state.player.hand.includes(r.run('cards.find(c=>c.name==="先駆・迷い獣の置き手紙").id')));
 state=r.json('kitRitual("machine",["氷漬けの前借り","残響・氷の巣箱","熟成・契約獣の再定義"])');
 assert.equal(state.player.tribes.machine,0);assert.equal(state.player.charge,8);assert.equal(state.enemy.hp,286);assert.equal(state.player.frost,3);
 state=r.json('(()=>{kitRitual("dragon",["先駆・牙の共同債権","債務の入替"]);resolveSummons(p);return {player:copy(p),enemy:copy(e)}})()');
 assert.equal(state.player.debt,0);assert.equal(state.enemy.debt,10);assert.equal(state.enemy.hp,292);assert.equal(state.player.heat,2);assert.equal(state.player.tribes.dragon,1);
});

test('curated kits improve aggregate seeded play against the unchanged initial 40-card deck',()=>{
 const r=runtime(),rows=r.json('comparePresetBalance(12,"kits",1,41239)');
 const oldWins=rows.reduce((n,row)=>n+row.oldWins,0),newWins=rows.reduce((n,row)=>n+row.newWins,0),games=rows.length*12;
 assert.ok(newWins>oldWins,`new ${newWins}/${games}, old ${oldWins}/${games}`);
 assert.ok(newWins/games>=.70,`new ${newWins}/${games}`);
 assert.equal(rows.reduce((n,row)=>n+row.newTimeouts,0),0);
});
