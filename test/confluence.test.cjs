'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function runtime(){
 const ctx=vm.createContext({console,Date,Math,JSON});
 for(const file of ['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js'])vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
 vm.runInContext(`
 function cid(name){const card=cards.find(c=>c.name===name);if(!card)throw Error('Unknown card '+name);return card.id;}
 function fresh(){createBattle([],1,{},true,[],123456);p.max=e.max=180;p.hp=100;e.hp=120;p.energy=e.energy=20;p.deck=[0,1,3,4,7,8,9,10,11,12,13,14,15,16,17,18];p.hand=[];p.discard=[];p.exile=[];p.drawn=0;e.deck=[];e.hand=[];return battle;}
 function give(...names){p.hand=names.map(cid);p.carried=[];p.held=[];}
 function play(name){const index=p.hand.indexOf(cid(name));if(index<0||!use(p,e,index))throw Error('Cannot play '+name);}
 `,ctx);
 return {run:code=>vm.runInContext(code,ctx,{timeout:30000}),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:30000}))};
}

test('48 distinct authored effects append without moving the first 4,000 card IDs',()=>{
 const r=runtime();
 assert.equal(r.run('cards.length'),4048);assert.equal(r.run('CONFLUENCE_CARD_COUNT'),48);
 assert.equal(r.run('cards[0].name'),'炎の斬撃');assert.equal(r.run('cards[112].name'),'微量投与');assert.equal(r.run('cards[400].name'),'血印・胞子採掘');assert.equal(r.run('cards[3999].name'),'熟成・全財産の流星雨');
 const list=r.json('cards.slice(4000).map(c=>({id:c.id,name:c.name,theme:c.theme,rarity:c.rarity,cost:c.cost,desc:c.desc,confluence:c.confluence}))');
 assert.equal(new Set(list.map(c=>c.name)).size,48);assert.equal(r.run('new Set(cards.map(c=>c.name)).size'),4048);
 assert.deepEqual(list.map(c=>c.id),Array.from({length:48},(_,i)=>4000+i));
 for(const card of list){assert.ok(card.confluence);assert.ok(card.desc.length>8);assert.ok(card.cost>=0&&card.cost<=3);}
 assert.deepEqual(r.json('Object.fromEntries(Object.keys(RARITIES).filter(r=>r!=="mythic").map(r=>[r,cards.slice(4000).filter(c=>c.rarity===r).length]))'),{normal:12,rare:18,epic:12,legend:6});
});

test('all six presets have six valid anchors, complete support lists, and twelve valid combo guides',()=>{
 const r=runtime();assert.equal(r.run('CONFLUENCE_PRESETS.length'),6);assert.equal(r.run('CONFLUENCE_COMBOS.length'),12);
 assert.equal(r.run('new Set(CONFLUENCE_PRESETS.map(p=>p.id)).size'),6);
 const rows=r.json('CONFLUENCE_PRESETS.map(p=>({id:p.id,core:p.core.length,support:p.support.length,focus:p.focus,missing:[...p.core,...p.support].filter(name=>!cards.some(c=>c.name===name))}))');
 for(const row of rows){assert.equal(row.core,6);assert.ok(row.support>=13);assert.ok(row.focus.length>0);assert.deepEqual(row.missing,[]);}
 assert.deepEqual(r.json('CONFLUENCE_COMBOS.flatMap(c=>c.cards).filter(name=>!cards.some(c=>c.name===name))'),[]);
});

test('each of the 48 cards resolves on empty, stocked, low-HP and retained/resonated boards',()=>{
 const r=runtime(),failures=r.json(`(()=>{const failures=[];for(let id=4000;id<4048;id++)for(let mode=0;mode<4;mode++){try{fresh();p.hand=[id,0,7];if(mode===1){for(const key of ['poison','debt','heat','frost','charge','omen','rift','shield'])p[key]=16;for(const race of Object.keys(SUMMON_RACES))summon(p,race,2);p.discard=[3,4];p.exile=[18,25];p.damageTaken=12;}if(mode===2)p.hp=1;if(mode===3){p.carried=[0];p.resonated=true;p.turnTypes=[A,D,S];p.discard=[3,4];p.exile=[18,25];}const before=JSON.stringify(battle),prediction=predictCardOutcome(0);if(JSON.stringify(battle)!==before)throw Error('forecast mutated live state');if(!prediction||!prediction.playable)throw Error('missing forecast');use(p,e,0);for(const side of [p,e]){for(const key of ['hp','max','shield','energy','power','armor','poison','debt','heat','frost','charge','omen','rift'])if(!Number.isFinite(side[key])||side[key]<0)throw Error('invalid '+key);if(side.hand.length>9)throw Error('hand overflow');if(side.minions!==Object.values(side.tribes).reduce((n,x)=>n+x,0)||side.minions>12)throw Error('summon overflow');}if(JSON.stringify(cardOutcomeSnapshot(p))!==JSON.stringify(prediction.player.after)||JSON.stringify(cardOutcomeSnapshot(e))!==JSON.stringify(prediction.enemy.after))throw Error('forecast mismatch');}catch(error){failures.push({id,mode,error:error.message});}}return failures})()`);
 assert.deepEqual(failures,[]);
});

test('three distinct types resonate once; repeated types and non-card draws do not advance it',()=>{
 const r=runtime();r.run('fresh();p.energy=10;give("炎の斬撃","炎の斬撃","氷の障壁","魔力解放","星の契約");play("炎の斬撃");play("炎の斬撃");');
 assert.deepEqual(r.json('p.turnTypes'),['攻撃']);assert.equal(r.run('p.resonated'),false);
 r.run('play("氷の障壁");');assert.equal(r.run('p.energy'),7);
 r.run('play("魔力解放");');assert.equal(r.run('p.energy'),7);assert.equal(r.run('p.resonated'),true);assert.equal(r.run('p.drawn'),1);
 r.run('play("星の契約");');assert.equal(r.run('p.energy'),6);assert.equal(r.run('p.drawn'),3);
 const types=r.json('p.turnTypes');r.run('tacticalDraw(p);');assert.deepEqual(r.json('p.turnTypes'),types);assert.equal(r.run('p.resonated'),true);
});

test('resonance resets at actor turn start and follows the same rules for the enemy',()=>{
 const r=runtime();r.run('fresh();p.resonated=true;p.turnTypes=[A,D,S];begin(p);');assert.equal(r.run('p.resonated'),false);assert.deepEqual(r.json('p.turnTypes'),[]);
 r.run('battle.phase="cpu";e.energy=6;e.hand=[0,7,13];e.deck=[18];e.drawn=0;use(e,p,0);use(e,p,0);use(e,p,0);');
 assert.equal(r.run('e.resonated'),true);assert.equal(r.run('e.energy'),4);assert.equal(r.run('e.drawn'),1);assert.deepEqual(r.json('e.turnTypes'),['攻撃','防御','強化']);assert.equal(r.run('p.resonated'),false);
});

test('a lethal card or lethal ordinary card hook never awards posthumous resonance',()=>{
 const r=runtime();
 for(const setup of ['p.hp=10;give("共倒れ条約")','e.hp=1;give("隕石召喚")','rule(p,"card","force",999,"enemy");give("魔力解放")']){
  r.run('fresh();p.turnTypes=[A,D];'+setup+';use(p,e,0);');assert.equal(r.run('p.resonated'),false);assert.equal(r.run('p.drawn'),0);assert.equal(r.run('battle.phase'),'done');
 }
});

test('resonance respects a full hand, and fatal draw hooks stop its additional rule rewards',()=>{
 const r=runtime();r.run('fresh();p.energy=10;p.turnTypes=[A,D];p.hand=[18,0,0,0,0,0,0,0,0];use(p,e,0);');
 assert.equal(r.run('p.hand.length'),9);assert.equal(r.run('p.drawn'),1);assert.equal(r.run('p.energy'),10);assert.equal(r.run('p.resonated'),true);
 r.run('fresh();p.turnTypes=[A,D];rule(p,"draw","force",100);rule(p,"resonance","charge",5);give("防御税");play("防御税");');
 assert.equal(r.run('p.hp'),0);assert.equal(r.run('p.drawn'),1);assert.equal(r.run('p.charge'),0);assert.equal(r.run('battle.winner'),'enemy');
});

test('resonance conditions inspect the pre-card flag; the third type earns its bonus afterward',()=>{
 const r=runtime();r.run('fresh();p.turnTypes=[B,D];give("共鳴の余白","共鳴の余白");play("共鳴の余白");');
 assert.equal(r.run('p.resonated'),true);assert.equal(r.run('p.charge'),0);assert.equal(r.run('p.drawn'),2);
 r.run('play("共鳴の余白");');assert.equal(r.run('p.charge'),3);assert.equal(r.run('p.drawn'),4);
 r.run('fresh();p.turnTypes=[B,D];give("合奏の終止符","合奏の終止符");play("合奏の終止符");');assert.equal(r.run('e.hp'),114);
 r.run('play("合奏の終止符");');assert.equal(r.run('e.hp'),96);assert.equal(r.run('p.hp'),104);
});

test('resonance laws trigger once after the basic reward, and matching rules keep the strongest value',()=>{
 const r=runtime();r.run('fresh();give("三色の誓約","異音の導入","防奏のアクセント","共鳴の余白");play("三色の誓約");play("異音の導入");play("防奏のアクセント");');
 assert.equal(r.run('p.hp'),104);assert.equal(r.run('p.charge'),4);assert.equal(r.run('p.drawn'),1);
 r.run('play("共鳴の余白");');assert.equal(r.run('p.hp'),104);assert.equal(r.run('p.charge'),7);
 r.run('fresh();give("三色の誓約","交替式の発電契約","異音の導入","防奏のアクセント");for(const name of ["三色の誓約","交替式の発電契約","異音の導入","防奏のアクセント"])play(name);');
 assert.equal(r.run('p.charge'),5);assert.equal(r.run('p.rules.filter(rule=>rule.event==="resonance"&&rule.effect==="charge").length'),1);
});

test('lethal resonance laws stop the remaining resonance-only rewards',()=>{
 const r=runtime();r.run('fresh();p.turnTypes=[A,D];e.hp=4;p.invertHeal=1;rule(p,"resonance","heal",4);rule(p,"resonance","charge",5);give("防御税");play("防御税");');
 assert.equal(r.run('battle.winner'),'player');assert.equal(r.run('p.resonated'),true);assert.equal(r.run('p.drawn'),1);assert.equal(r.run('p.charge'),0);
});

test('mixed-race setup, resonance, focus and a selective round-table sacrifice form a real combo',()=>{
 const r=runtime();r.run('fresh();give("異種の呼び鈴","骨鉄の握手","種族横断の軍旗","多様性の牙","五族の円卓");for(const name of ["異種の呼び鈴","骨鉄の握手","種族横断の軍旗"])play(name);');
 assert.equal(r.run('p.minions'),4);assert.equal(r.run('p.focus'),8);assert.equal(r.run('p.resonated'),true);assert.equal(r.run('p.drawn'),2);
 r.run('play("多様性の牙");');assert.equal(r.run('e.hp'),96);
 r.run('play("五族の円卓");');assert.equal(r.run('e.hp'),72);assert.equal(r.run('p.hp'),112);assert.equal(r.run('p.minions'),0);assert.equal(r.run('p.rift'),2);assert.equal(r.run('p.shield'),6);
});

test('race-specific sacrifice never consumes another race and the dragon exchange is atomic',()=>{
 const r=runtime();r.run('fresh();summon(p,"beast",3);give("精霊葬の返礼");play("精霊葬の返礼");');assert.equal(r.run('p.tribes.beast'),3);assert.equal(r.run('p.hp'),100);assert.equal(r.run('p.omen'),0);
 r.run('fresh();summon(p,"machine",1);give("竜骨の委任状");play("竜骨の委任状");');assert.equal(r.run('p.tribes.machine'),1);assert.equal(r.run('p.tribes.dragon'),0);assert.equal(r.run('p.shield'),8);assert.equal(r.run('p.drawn'),1);
 r.run('fresh();summon(p,"machine",1);summon(p,"undead",1);give("竜骨の委任状");play("竜骨の委任状");');assert.equal(r.run('p.tribes.machine'),0);assert.equal(r.run('p.tribes.undead'),0);assert.equal(r.run('p.tribes.dragon'),2);assert.equal(r.run('p.rift'),2);assert.equal(r.run('p.shield'),2);
});

test('retention bonuses follow the hand occurrence and cannot be reused after recovery in the same turn',()=>{
 const r=runtime();r.run('fresh();give("預けた刃","預けた刃");p.carried=[1];play("預けた刃");');assert.equal(r.run('e.hp'),114);
 r.run('play("預けた刃");');assert.equal(r.run('e.hp'),101);
 r.run('recover(p,1);play("預けた刃");');assert.equal(r.run('e.hp'),95);
 r.run('fresh();give("明日の栞");p.carried=[0];p.energy=2;play("明日の栞");');assert.equal(r.run('p.energy'),3);assert.equal(r.run('p.shield'),5);assert.equal(r.run('p.omen'),2);
});

test('exile and retained return pay the stated cost and preserve normal draw and hand limits',()=>{
 const r=runtime();r.run('fresh();give("除外の先払い","境界の私書箱");play("除外の先払い");play("境界の私書箱");');assert.equal(r.run('p.hp'),97);assert.equal(r.run('p.exile.length'),2);assert.equal(r.run('p.rift'),2);assert.equal(r.run('p.drawn'),1);
 r.run('give("空白の貸出証");p.carried=[0];play("空白の貸出証");');assert.equal(r.run('p.exile.length'),0);assert.equal(r.run('p.debt'),4);assert.equal(r.run('p.hand.length'),2);
 r.run('fresh();p.hp=2;give("除外の先払い");play("除外の先払い");');assert.equal(r.run('p.hp'),0);assert.equal(r.run('p.exile.length'),0);
});

test('poison and debt conversions use actual available amounts and the finisher caps at 40',()=>{
 const r=runtime();r.run('fresh();give("毒債の小切手","清算菌の一刺し");play("毒債の小切手");play("清算菌の一刺し");');assert.equal(r.run('p.poison'),0);assert.equal(r.run('p.debt'),1);assert.equal(r.run('e.hp'),104);
 r.run('fresh();give("毒債の小切手","菌糸の債務整理");play("毒債の小切手");play("菌糸の債務整理");');assert.equal(r.run('p.poison'),0);assert.equal(r.run('p.debt'),0);assert.equal(r.run('e.poison'),3);
 r.run('fresh();p.poison=p.debt=50;give("解毒不能の領収書");play("解毒不能の領収書");');assert.equal(r.run('e.hp'),80);assert.equal(r.run('p.poison'),40);assert.equal(r.run('p.debt'),40);assert.equal(r.run('p.heat'),4);
});

test('rounding costs leave one HP; healing does not erase the injury record used by the payoff',()=>{
 const r=runtime();for(const name of ['端数採血','三拍子の血印','端数の輸血']){r.run('fresh();p.hp=1;give('+JSON.stringify(name)+');play('+JSON.stringify(name)+');');assert.ok(r.run('p.hp')>=1,name);}
 r.run('fresh();p.hp=17;give("生命保険","端数の輸血","切り捨ての返礼");play("生命保険");play("端数の輸血");');assert.equal(r.run('p.hp'),24);assert.equal(r.run('p.damageTaken'),7);assert.equal(r.run('p.shield'),4);
 r.run('play("切り捨ての返礼");');assert.equal(r.run('e.hp'),100);assert.equal(r.run('p.hp'),30);
 r.run('fresh();p.damageTaken=999;give("切り捨ての返礼");play("切り捨ての返礼");');assert.equal(r.run('e.hp'),90);
});

test('shield/heat/charge conversion and resonance create a bounded resource loop',()=>{
 const r=runtime();r.run('fresh();give("盾電の接点","冷却の分割払い","装甲蓄電器");play("盾電の接点");play("冷却の分割払い");play("装甲蓄電器");');
 assert.equal(r.run('p.energy'),20);assert.equal(r.run('p.charge'),6);assert.equal(r.run('p.shield'),2);assert.equal(r.run('p.heat'),0);assert.equal(r.run('p.drawn'),2);assert.equal(r.run('p.resonated'),true);
 r.run('fresh();p.charge=p.heat=999;give("炉心の放流");play("炉心の放流");');assert.equal(r.run('e.hp'),80);assert.equal(r.run('p.charge'),987);assert.equal(r.run('p.heat'),991);assert.equal(r.run('p.shield'),8);
});

test('card forecasts match real resolution including reshuffles, random effects and lethal results',()=>{
 const r=runtime();
 for(const code of ['give("星の契約");p.deck=[];p.discard=[0,1,7,8]','give("最後の賭け")','give("全財産ベット")','give("血の税金");e.hp=50','give("共倒れ条約");p.hp=e.hp=10','give("素数裁判");e.hp=113']){
  const result=r.json('(()=>{fresh();'+code+';const original=battle,oldP=p,oldE=e,before=JSON.stringify(battle),cache=JSON.stringify([...primeHPCache]),first=predictCardOutcome(0),again=predictCardOutcome(0),intact=original===battle&&oldP===p&&oldE===e&&before===JSON.stringify(battle)&&cache===JSON.stringify([...primeHPCache]);use(p,e,0);return {first,again,intact,actualP:cardOutcomeSnapshot(p),actualE:cardOutcomeSnapshot(e),winner:battle.winner}})()');
  assert.ok(result.intact,code);assert.deepEqual(result.first,result.again);assert.deepEqual(result.first.player.after,result.actualP);assert.deepEqual(result.first.enemy.after,result.actualE);assert.equal(result.first.winner,result.winner);
 }
 r.run('fresh();give("最後の賭け");');assert.equal(r.run('predictCardOutcome(0).randomEffect'),true);
 r.run('give("星の契約");');assert.equal(r.run('predictCardOutcome(0).randomEffect'),false);
});

test('unplayable forecasts explain the block without spending resources or fabricating a result',()=>{
 const r=runtime();for(const setup of ['p.energy=0;give("炎の斬撃")','p.hp=8;give("人体錬成")','battle.phase="cpu";give("炎の斬撃")','battle.phase="done";give("炎の斬撃")']){
  const result=r.json('(()=>{fresh();'+setup+';const before=JSON.stringify(battle),forecast=predictCardOutcome(0);return {forecast,intact:before===JSON.stringify(battle)}})()');assert.ok(result.intact);assert.equal(result.forecast.playable,false);assert.ok(result.forecast.reason.length>0);assert.deepEqual(result.forecast.player.before,result.forecast.player.after);assert.equal(result.forecast.player.delta.energy,0);
 }
 assert.equal(r.run('predictCardOutcome(-1)'),null);assert.equal(r.run('predictCardOutcome(.5)'),null);r.run('battle=null;');assert.equal(r.run('predictCardOutcome(0)'),null);
});

test('forecasts and AI probes preserve resonance, progress, RNG, flags and object identity',()=>{
 const r=runtime(),result=r.json('(()=>{fresh();give("異音の導入","防奏のアクセント","返歌の短剣");p.turnTypes=[S];p.energy=7;p.progress={sample:1};const before=JSON.stringify(battle),oldBattle=battle,oldP=p,oldE=e;predictCardOutcome(2);chooseAI(p,e);chooseAIHolds(p,e);predictEnemyIntent();const intact=before===JSON.stringify(battle)&&oldBattle===battle&&oldP===p&&oldE===e;simulation=true;hookDepth=2;predictCardOutcome(0);const flags=simulation&&hookDepth===2;simulation=false;hookDepth=0;return {intact,flags,progress:battle.progress}})()');assert.ok(result.intact);assert.ok(result.flags);assert.deepEqual(result.progress,{cardsPlayed:0,summoned:0,sacrificed:0,retainedPlayed:0,tacticalDraws:0});
});
