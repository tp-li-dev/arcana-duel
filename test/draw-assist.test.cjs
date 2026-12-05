'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {runtime}=require('../scripts/draw-analysis.cjs');
const root=path.resolve(__dirname,'..');
const r=runtime();
const run=code=>r.run(code),json=code=>r.json(code);
const setup=(seed=5,upgrades='{}')=>run(`createBattle([...BASE_DECK],1,${upgrades},true,[...BASE_DECK],${seed});simulation=false;battle.phase='player';DRAW_ASSIST.enabled=true;DRAW_ASSIST.look=3;DRAW_ASSIST.chance=1;DRAW_ASSIST.openingChance=1;p.energy=6;p.cap=6;`);
const FINDERS=`
 var NEUTRAL=cards.filter((c,i)=>i<112&&c.cost<=1&&!drawProfile(i).need.length&&!drawProfile(i).give.length).map(c=>c.id);
 var DEBT_PROVIDER=cards.findIndex((c,i)=>i<400&&c.cost<=1&&!drawProfile(i).need.length&&drawProfile(i).give.includes('debt'));
 var DEBT_CONSUMER=cards.findIndex((c,i)=>i<400&&drawProfile(i).need.length===1&&drawProfile(i).need[0]==='debt');
`;
run(FINDERS);

test('shipped table lists the same kinds as the analysis and a sample of cards still matches a fresh probe',()=>{
 assert.deepEqual(json('DRAW_KINDS'),json('PROBE_KINDS'));
 assert.equal(json('DRAW_TABLE_CARDS'),json('cards.length'),'draw table is stale: run node scripts/draw-analysis.cjs --table');
 const total=json('cards.length'),ids=[];for(let id=0;id<total;id+=23)ids.push(id);for(let id=4048;id<total;id+=5)ids.push(id);
 const rows=json(`probeIds(${JSON.stringify(ids)})`),stale=[];
 ids.forEach((id,i)=>{
  const shipped=json(`drawProfile(${id})`),want=rows[i];
  if(JSON.stringify([...shipped.need].sort())!==JSON.stringify([...want.need].sort())||JSON.stringify([...shipped.give].sort())!==JSON.stringify([...want.give].sort()))stale.push(id);
 });
 assert.deepEqual(stale,[],'draw table is stale for cards '+stale.join(',')+': run node scripts/draw-analysis.cjs --table');
});

test('table is plausible: known consumers need the kind they name',()=>{
 assert.deepEqual(json('drawProfile(56).need'),['debt']);           // 負債の錬金術
 assert.ok(json('drawProfile(50).need').includes('poison'));        // 毒の転売
 assert.ok(json('drawProfile(331).need').includes('minions'));      // 使い魔の救護
 assert.ok(json('drawProfile(9).need').includes('hurt'));           // 月の癒し: full HP heals nothing
 assert.equal(json('drawProfile(0).need.length+drawProfile(0).give.length>=0'),true);
 for(const id of [0,1,2,3])assert.ok(Array.isArray(json(`drawProfile(${id}).need`)));
 assert.deepEqual(json('drawProfile(99999)'),{need:[],scale:[],give:[]});
});

test('classification: needs are alternatives, hand providers can fix, timing kinds are never dead',()=>{
 setup();
 const status=(hand,state,table)=>json(`(()=>{p.hand=${JSON.stringify(hand)};Object.assign(p,${JSON.stringify(state)});const T=${JSON.stringify(table)};return drawCardStatus(p,e,0,id=>T[id]||DRAW_EMPTY_PROFILE);})()`);
 const T={7:{need:['debt'],scale:[],give:[]},8:{need:['debt','poison'],scale:[],give:[]},9:{need:[],scale:[],give:['debt']},10:{need:['debt','chain'],scale:[],give:[]},11:{need:['debt'],scale:[],give:[]}};
 // nothing on the board, nothing in hand: dead
 assert.equal(status([7],{debt:0,poison:0,energy:6},T).dead,true);
 // an affordable provider in the same hand fixes it
 const fixed=status([7,9],{debt:0,energy:6},T);assert.equal(fixed.dead,false);assert.equal(fixed.fixable,true);
 // ...but not an unaffordable one
 assert.equal(status([7,9],{debt:0,energy:cardsCost(9)-1},T).dead,cardsCost(9)>0);
 // any one met kind is enough
 assert.equal(status([8],{debt:0,poison:3,energy:6},T).dead,false);assert.equal(status([8],{debt:0,poison:3,energy:6},T).met,true);
 // timing kinds (chain) are never dead
 assert.equal(status([10],{debt:0,energy:6},T).dead,false);
 // prerequisite on the board
 assert.equal(status([11],{debt:2,energy:6},T).met,true);
 // cards without a table row are not dead
 assert.equal(status([0],{energy:6},T).dead,false);
 // foe-side kinds read the foe
 assert.equal(json(`drawKindSatisfied('f_poison',p,{poison:3})`),true);assert.equal(json(`drawKindSatisfied('f_poison',p,{poison:0})`),false);
});
function cardsCost(id){return json(`cards[${id}].cost`);}

test('assist pulls forward the provider a stuck card is waiting for',()=>{
 setup(11);
 const out=json(`(()=>{const [n1,n2]=NEUTRAL;p.hand=[DEBT_CONSUMER];p.debt=0;p.deck=[n1,DEBT_PROVIDER,n2];draw(p,1);return {drawn:p.hand[1],provider:DEBT_PROVIDER,left:[...p.deck].sort((a,b)=>a-b),want:[n1,n2].sort((a,b)=>a-b)};})()`);
 assert.equal(out.drawn,out.provider);assert.deepEqual(out.left,out.want,'deck keeps the same cards');
});

test('assist avoids a card that would sit dead in this hand',()=>{
 setup(12);
 const out=json(`(()=>{const [n1,n2]=NEUTRAL;p.hand=[];p.debt=0;p.deck=[n1,n2,DEBT_CONSUMER];draw(p,1);return {drawn:p.hand[0],dead:DEBT_CONSUMER};})()`);
 assert.notEqual(out.drawn,out.dead);
});

test('assist prefers a ready consumer when its prerequisite is on the board',()=>{
 setup(13);
 const out=json(`(()=>{const [n1,n2]=NEUTRAL;p.hand=[];p.debt=0;p.deck=[n1,DEBT_CONSUMER,n2];p.debt=4;draw(p,1);return {drawn:p.hand[0],consumer:DEBT_CONSUMER};})()`);
 assert.equal(out.drawn,out.consumer);
});

test('assist only looks at the top cards, never touches enemies and can be switched off',()=>{
 setup(14);
 const deep=json(`(()=>{const [n1,n2,n3]=NEUTRAL;p.hand=[DEBT_CONSUMER];p.debt=0;p.deck=[DEBT_PROVIDER,n1,n2,n3];draw(p,1);return {drawn:p.hand[1],top:n3};})()`);
 assert.equal(deep.drawn,deep.top,'a provider deeper than look=3 is not pulled');
 const foe=json(`(()=>{const [n1,n2]=NEUTRAL;e.hand=[];e.debt=0;e.deck=[n1,n2,DEBT_CONSUMER];draw(e,1);return {drawn:e.hand[0],consumer:DEBT_CONSUMER};})()`);
 assert.equal(foe.drawn,foe.consumer,'enemy draws are untouched');
 const off=json(`(()=>{DRAW_ASSIST.enabled=false;const [n1,n2]=NEUTRAL;p.hand=[];p.debt=0;p.deck=[n1,n2,DEBT_CONSUMER];draw(p,1);const r={drawn:p.hand[0],consumer:DEBT_CONSUMER};DRAW_ASSIST.enabled=true;return r;})()`);
 assert.equal(off.drawn,off.consumer,'disabled assist draws the top card');
});

test('assist is deterministic for a seed and never changes the deck contents',()=>{
 const once=seed=>{setup(seed);return json(`(()=>{DRAW_ASSIST.chance=0.7;const seq=[];p.discard.push(...p.hand);p.hand=[];const before=[...p.deck,...p.discard].sort((a,b)=>a-b);for(let k=0;k<30;k++){p.hand=[];draw(p,3);seq.push([...p.hand]);p.discard.push(...p.hand);p.hand=[];}const after=[...p.deck,...p.discard,...p.hand].sort((a,b)=>a-b);return {seq,same:JSON.stringify(before)===JSON.stringify(after)};})()`);};
 const a=once(77),b=once(77),c=once(78);
 assert.deepEqual(a.seq,b.seq);assert.equal(a.same,true);assert.notDeepEqual(a.seq,c.seq);
});

test('swap: pay the refill ladder, replace one card, work with a full hand, stop after three',()=>{
 setup(21);
 const out=json(`(()=>{p.hand=[0,1,2,3,4,5,6,7,8];p.energy=10;p.refills=0;const log=[];const discardBefore=p.discard.length,total0=p.deck.length+p.discard.length+p.hand.length;
  for(let k=0;k<4;k++){const e0=p.energy;const ok=cycleCard(p,0);log.push([ok,e0-p.energy,p.refills,p.hand.length]);}
  return {log,discardGain:p.discard.length-discardBefore,total0,cardsKept:p.deck.length+p.discard.length+p.hand.length};})()`);
 assert.deepEqual(out.log,[[true,1,1,9],[true,2,2,9],[true,3,3,9],[false,0,3,9]]);
 assert.equal(out.cardsKept,out.total0,'no card is lost or created: deck+discard+hand');
});

test('swap is refused with too little mana, an invalid index, the wrong phase or a finished battle',()=>{
 setup(22);
 assert.equal(json('(()=>{p.energy=0;return canCycle(p,0);})()'),false);
 assert.deepEqual(json('(()=>{p.energy=5;p.refills=0;return [canCycle(p,-1),canCycle(p,99),canCycle(p,0.5),canCycle(null,0)];})()'),[false,false,false,false]);
 assert.equal(json('(()=>{battle.phase="cpu";const v=canCycle(p,0);battle.phase="player";return v;})()'),false);
 assert.equal(json('(()=>{battle.phase="done";const v=canCycle(p,0);battle.phase="player";return v;})()'),false);
 assert.equal(json('(()=>{p.energy=5;p.refills=0;return canCycle(p,0);})()'),true);
});

test('with huge investment the assist never produces NaN, undefined or a lost card',()=>{
 setup(31,'{hp:1000000,power:100000,shield:100000,energy:200}');
 const out=json(`(()=>{DRAW_ASSIST.chance=0.7;let bad=0,played=0;
  for(let n=0;n<60&&battle.phase!=='done';n++){
   for(let action=0;action<20&&battle.phase==='player';action++){const c=chooseAI(p,e);if(c){use(p,e,c.index);played++;continue;}if(canTacticalDraw(p)){tacticalDraw(p);continue;}break;}
   if(battle.phase==='done')break;battle.phase='cpu';finish(p);if(checkWinner())break;begin(e);for(let k=0;k<12&&battle.phase==='cpu';k++){const m=chooseAI(e,p);if(!m)break;use(e,p,m.index);}
   if(battle.phase==='done')break;finish(e);if(checkWinner())break;battle.round++;battle.phase='player';begin(p);
   for(const x of [...p.hand,...p.deck,...p.discard,...p.exile])if(!Number.isInteger(x)||!cards[x])bad++;
   if(![p.hp,p.energy,p.shield,p.power].every(Number.isFinite))bad++;
  }
  return {bad,played};})()`);
 assert.equal(out.bad,0);assert.ok(out.played>0);
});

test('save round trip with assist: the restored battle draws the same future',()=>{
 setup(41);
 const same=json(`(()=>{DRAW_ASSIST.chance=0.7;
  function step(n){for(let i=0;i<n&&battle.phase!=='done';i++){if(battle.phase==='player'){const c=chooseAI(p,e);if(c){use(p,e,c.index);continue;}battle.phase='cpu';finish(p);if(checkWinner())return;begin(e);for(let k=0;k<12&&battle.phase==='cpu';k++){const m=chooseAI(e,p);if(!m)break;use(e,p,m.index);}if(battle.phase==='done')return;finish(e);if(checkWinner())return;battle.round++;battle.phase='player';begin(p);}}}
  step(6);const saved=copy(battle);const a=[];step(25);a.push(JSON.stringify(battle));
  battle=copy(saved);p=battle.p;e=battle.e;step(25);a.push(JSON.stringify(battle));return a[0]===a[1];})()`);
 assert.equal(same,true);
});

test('effect: dead hands drop sharply, opening hands improve and the player is not weakened',()=>{
 const out=json(`(()=>{
  const table=cards.map((c,i)=>drawProfile(i)),list=deckList().filter((d,i)=>i%4===0);
  const go=assist=>{const sts=list.map(d=>simulateDeck(d.deck,table,40,{coreIds:d.core,assist}));return summarizeStats(mergeStats(sts));};
  const off=go(false),on=go(true);
  return {off:{dead:off.deadHandRate,open:off.openingHasDeadRate,win:off.winRate,decks:list.length},on:{dead:on.deadHandRate,open:on.openingHasDeadRate,win:on.winRate}};})()`);
 assert.ok(out.off.dead>0.02,'baseline should have dead hands to fix: '+JSON.stringify(out));
 assert.ok(out.on.dead<out.off.dead*0.6,'dead hand rate should drop by 40% or more: '+JSON.stringify(out));
 assert.ok(out.on.open<out.off.open*0.5,'opening hands with a dead card should halve: '+JSON.stringify(out));
 assert.ok(out.on.win>=out.off.win-0.03,'assist must not weaken the player: '+JSON.stringify(out));
});

test('build wiring: data before logic, both before the UI, and the rules text mentions the swap',()=>{
 const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
 const at=name=>build.indexOf("'"+name+"'");
 assert.ok(at('draw-assist-data.js')>0&&at('draw-assist-data.js')<at('draw-assist.js')&&at('draw-assist.js')<at('strategy-ui.js')&&at('draw-assist.js')<at('app.js'));
 const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');assert.ok(app.includes('入れ替え'));
 const shell=fs.readFileSync(path.join(root,'src/shell.html'),'utf8');assert.ok(shell.includes('id="cycle-card"'));
});
