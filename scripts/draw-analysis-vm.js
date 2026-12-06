// Evaluated inside the game's vm context by draw-analysis.cjs (engine globals are in scope).
initializeCatalog();profile=freshProfile();
const PROBE_KINDS=['debt','poison','heat','frost','charge','omen','rift','shield','regen','weak','vuln','bomb','focus','power','minions','spirit','beast','undead','machine','dragon','discard','exile','hurt','lowhp','mana0','chain','retained','hand','f_poison','f_debt','f_shield','f_frost','f_heat','f_weak','f_vuln','f_lowhp'];
const PROBE_SEEDS=[7,1234,99991];
const SELF_STATUS=['debt','poison','heat','frost','charge','omen','rift','shield','regen','weak','vuln','bomb','focus','power'];
const RACES=['spirit','beast','undead','machine','dragon'];
const FILL=[0,1];
const MODIFIER_KINDS=['power','focus','vuln','weak','f_vuln','f_weak'];
function fieldsOf(x){const o={};for(const k of ['hp','shield','power','armor','poison','regen','weak','vuln','focus','reflect','boost','guard','forceGuard','debt','tax','freeze','bomb','heat','frost','charge','omen','minions','rift'])o[k]=x[k];o.rules=x.rules.length;for(const k of RULE_FLAGS)o[k]=x[k]?1:0;for(const r of RACES)o['t_'+r]=x.tribes[r];return o;}
function probeSnap(){return {p:fieldsOf(p),e:fieldsOf(e),ph:p.hand.length,pd:p.deck.length,en:p.energy,disc:p.discard.length,ex:p.exile.length,eh:e.hand.length,ed:e.deck.length};}
function probeImpact(a,b,cost){let n=0;for(const k of Object.keys(a.p))n+=Math.abs(b.p[k]-a.p[k]);for(const k of Object.keys(a.e))n+=Math.abs(b.e[k]-a.e[k]);n+=Math.abs(b.ph-(a.ph-1))+Math.abs(b.pd-a.pd)+Math.abs(b.eh-a.eh)+Math.abs(b.ed-a.ed)+Math.abs(b.en-(a.en-cost));return n;}
const PROBE_SETUP={
 debt:a=>{a.debt=6},poison:a=>{a.poison=6},heat:a=>{a.heat=8},frost:a=>{a.frost=6},charge:a=>{a.charge=6},omen:a=>{a.omen=6},rift:a=>{a.rift=6},shield:a=>{a.shield=12},regen:a=>{a.regen=3},weak:a=>{a.weak=2},vuln:a=>{a.vuln=2},bomb:a=>{a.bomb=2},focus:a=>{a.focus=4},power:a=>{a.power+=4},
 minions:a=>{summon(a,'beast',2)},spirit:a=>{summon(a,'spirit',2)},beast:a=>{summon(a,'beast',2)},undead:a=>{summon(a,'undead',2)},machine:a=>{summon(a,'machine',2)},dragon:a=>{summon(a,'dragon',2)},
 discard:a=>{a.discard=[2,3,4,5,6,7,8,9]},exile:a=>{a.exile=[2,3,4,5]},hurt:a=>{a.hp=a.max-15},lowhp:a=>{a.hp=10},
 chain:(a,id)=>{const c=cards[id];a.played=3;a.combo=2;a.lastType=c.type;a.prevCost=Math.max(0,c.cost-1)},
 retained:a=>{a.carried=[0]},hand:a=>{a.hand.push(2,3,4,5,6,7)}
};
const FOE_GIVES=[['f_poison','poison',2],['f_debt','debt',2],['f_shield','shield',4],['f_frost','frost',2],['f_heat','heat',2],['f_weak','weak',1],['f_vuln','vuln',1]];
const FOE_SETUP={f_poison:x=>{x.poison=6},f_debt:x=>{x.debt=6},f_shield:x=>{x.shield=12},f_frost:x=>{x.frost=6},f_heat:x=>{x.heat=8},f_weak:x=>{x.weak=2},f_vuln:x=>{x.vuln=2},f_lowhp:x=>{x.hp=10}};
function probeRun(id,seed,kind,saved){
 battle=copy(saved);p=battle.p;e=battle.e;battle.rng=seed>>>0||1;simulation=true;hookDepth=0;battle.phase='player';
 const c=cards[id];p.hand=[id,...FILL];p.deck=[10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29];p.discard=[];p.exile=[];e.hand=[];e.deck=[30,31,32,33,34,35,36,37,38,39];e.discard=[];e.exile=[];
 p.energy=10;p.cap=10;p.hp=p.max;e.hp=e.max;
 if(kind==='mana0')p.energy=c.cost;else if(PROBE_SETUP[kind])PROBE_SETUP[kind](p,id);else if(FOE_SETUP[kind])FOE_SETUP[kind](e);
 if(c.id===42&&p.hp<9)p.hp=9;
 normalize(p);normalize(e);
 const before=probeSnap();let ok=true;
 try{ok=use(p,e,0);}catch(err){ok=false;}
 const after=probeSnap();
 return {ok,before,after,impact:ok?probeImpact(before,after,c.cost):0};
}
function probeCard(id,saved){
 const need=[],scale=[],give=[];let blankImpacts=PROBE_SEEDS.map(s=>probeRun(id,s,'blank',saved));
 const blank=blankImpacts.map(r=>r.impact);
 const first=blankImpacts[0];
 // providers (from the blank run)
 const cost=cards[id].cost,A=first.before,B=first.after;
 if(first.ok){
  for(const k of SELF_STATUS)if(B.p[k]>A.p[k])give.push(k);
  if(B.p.minions>A.p.minions)give.push('minions');
  for(const r of RACES)if(B.p['t_'+r]>A.p['t_'+r])give.push(r);
  const extra=(B.disc+B.ex)-(A.disc+A.ex)-1;
  if(extra>=1){if(B.disc-A.disc>(cards[id].type===X?0:1))give.push('discard');if(B.ex-A.ex>(cards[id].type===X?1:0))give.push('exile');}
  // Foe-side prerequisites: a card that puts the status on the enemy (same thresholds as DRAW_FOE_SAT).
  for(const [kind,key,min] of FOE_GIVES)if(B.e[key]-A.e[key]>=min&&B.e[key]>=min)give.push(kind);
  if(B.p.hp<A.p.hp){give.push('hurt');if(B.p.hp<=12)give.push('lowhp');}
  if(B.en<=A.en-cost-2)give.push('mana0');
 }
 for(const kind of PROBE_KINDS){
  let hard=0,soft=0;
  PROBE_SEEDS.forEach((s,i)=>{const r=probeRun(id,s,kind,saved);if(!r.ok)return;if(blank[i]<=0.5&&r.impact>0.5)hard++;else if(r.impact-blank[i]>=3&&r.impact>=blank[i]*1.5)soft++;});
  if(hard>=2)need.push(kind);else if(hard+soft>=2)scale.push(kind);
 }
 if(need.includes('hurt')){const i=need.indexOf('lowhp');if(i>=0)need.splice(i,1);}
 // flat modifiers add damage even to a zero-base attack: they are scaling, never a real prerequisite
 for(const k of MODIFIER_KINDS){const i=need.indexOf(k);if(i>=0){need.splice(i,1);if(!scale.includes(k))scale.push(k);}}
 // 'any summon' already covers every race probe; keep a race need only for cards that do not need summons at all
 if(need.includes('minions'))for(const k of ['beast',...RACES]){const i=need.indexOf(k);if(i>=0)need.splice(i,1);}
 if(scale.includes('hurt')){const i=scale.indexOf('lowhp');if(i>=0)scale.splice(i,1);}
 return {need,scale,give,blank:blank[0]};
}
function probeCatalog(limit=cards.length){
 const assistWas=DRAW_ASSIST.enabled;DRAW_ASSIST.enabled=false;try{return probeCatalogInner(limit);}finally{DRAW_ASSIST.enabled=assistWas;}
}
function probeCatalogInner(limit){const ids=[];for(let id=0;id<Math.min(limit,cards.length);id++)ids.push(id);return probeIdsInner(ids);}
function probeIdsInner(ids){
 createBattle(BASE_DECK,3,{},true,BASE_DECK,12345);simulation=true;const saved=copy(battle);
 const out=ids.map(id=>probeCard(id,saved));
 battle=null;simulation=false;return out;
}
// Probe only some cards (tests use this to check a sample of the shipped table). Assist is off while probing.
function probeIds(ids){const was=DRAW_ASSIST.enabled;DRAW_ASSIST.enabled=false;try{return probeIdsInner(ids);}finally{DRAW_ASSIST.enabled=was;}}
function kindBit(kind){return 2**PROBE_KINDS.indexOf(kind);}
function maskOf(list){let m=0;for(const k of list)m+=kindBit(k);return m;}
function catalogSummary(rows){
 const s={};for(const k of PROBE_KINDS)s[k]={need:0,scale:0,give:0};
 rows.forEach(r=>{for(const k of r.need)s[k].need++;for(const k of r.scale)s[k].scale++;for(const k of r.give)s[k].give++;});
 const t={cards:rows.length,deadBlank:rows.filter(r=>r.blank<=0.5).length,hardNeed:rows.filter(r=>r.need.length).length,scaling:rows.filter(r=>!r.need.length&&r.scale.length).length,giving:rows.filter(r=>r.give.length).length};
 return {total:t,kinds:s};
}

// ---- deck simulation ----
function seededRandomJ(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
// Classification logic is shared with the game (src/draw-assist.js); only the card table differs (probe rows here).
function classifyHand(a,b,table){return a.hand.map((_,i)=>drawCardStatus(a,b,i,id=>table[id]||DRAW_EMPTY_PROFILE));}
const TIMING=DRAW_TIMING;
function newStats(){return {turns:0,handCards:0,unaffordable:0,dead:0,emptyTurns:0,liveTurns:0,openHands:0,openNoLive:0,openDead:0,openWithConsumerNoSupport:0,kind:{},coreFirst2:[],coreSeen2By3:0,coreBattles:0,pairTurn:[],battles:0,wins:0,rounds:0,timeouts:0};}
function kindRec(st,k){return st.kind[k]||(st.kind[k]={consumerTurns:0,satisfied:0,satisfiable:0,dead:0});}
function simulateDeck(deck,table,battles,opts={}){
 const assistWas=DRAW_ASSIST.enabled;DRAW_ASSIST.enabled=!!opts.assist;try{return simulateDeckInner(deck,table,battles,opts);}finally{DRAW_ASSIST.enabled=assistWas;}
}
function simulateDeckInner(deck,table,battles,opts){
 const st=newStats();const coreIds=opts.coreIds||[];const enemyDeck=opts.enemyDeck||BASE_DECK;
 for(let n=0;n<battles;n++){
  const seed=(opts.seedOffset||4401)+n*7919;
  createBattle(deck,opts.stage||1,opts.upgrades||{},true,enemyDeck,seed);simulation=true;st.battles++;
  const seen=new Set();let coreFirst=null,pairFirst=null,turnNo=0;
  const snap=()=>{
   turnNo++;st.turns++;const cls=classifyHand(p,e,table);st.handCards+=cls.length;
   let live=0;for(const c of cls){if(!c.afford)st.unaffordable++;else if(c.dead)st.dead++;else live++;
    if(c.need.length&&!c.timing){for(const k of c.need){const r=kindRec(st,k);r.consumerTurns++;if(!c.unmet.includes(k))r.satisfied++;else if(p.hand.some(o=>o!==c.id&&cards[o].cost<=p.energy&&(table[o]?.give||[]).includes(k)))r.satisfiable++;else r.dead++;}}}
   if(live>0)st.liveTurns++;
   if(turnNo===1){st.openHands++;if(live===0)st.openNoLive++;if(cls.some(c=>c.dead))st.openDead++;}
   for(const id of p.hand)seen.add(id);
   if(coreFirst===null&&coreIds.length&&coreIds.filter(i=>seen.has(i)).length>=Math.min(2,coreIds.length))coreFirst=turnNo;
   if(pairFirst===null&&cls.some(c=>c.need.length&&!c.timing&&c.afford&&c.met))pairFirst=turnNo;
  };
  try{
   snap();
   for(let round=1;round<=12&&battle.phase!=='done';round++){
    for(const playerTurn of [true,false]){
     if(battle.phase==='done')break;
     const a=playerTurn?p:e,b=playerTurn?e:p;
     battle.phase=playerTurn?'player':'cpu';if(!playerTurn)begin(a);
     for(let action=0;action<32&&battle.phase!=='done';action++){
      const choice=chooseAI(a,b);if(choice){use(a,b,choice.index);continue;}
      if(canTacticalDraw(a)){tacticalDraw(a);continue;}break;
     }
     if(battle.phase==='done')break;
     if(playerTurn){if(p.played===0)st.emptyTurns++;a.held=chooseAIHolds(a,b);}
     finish(a);checkWinner();
    }
    if(battle.phase==='done')break;battle.round++;battle.phase='player';begin(p);if(battle.phase!=='done')snap();
   }
   if(battle.winner==='player')st.wins++;if(!battle.winner)st.timeouts++;st.rounds+=battle.round;
   if(coreIds.length){st.coreBattles++;if(coreFirst!==null)st.coreFirst2.push(coreFirst);}
   if(pairFirst!==null)st.pairTurn.push(pairFirst);
  }finally{simulation=false;}
 }
 return st;
}
function mergeStats(list){
 const t=newStats();
 for(const s of list){for(const k of ['turns','handCards','unaffordable','dead','emptyTurns','liveTurns','openHands','openNoLive','openDead','battles','wins','rounds','timeouts','coreBattles'])t[k]+=s[k];t.coreFirst2.push(...s.coreFirst2);t.pairTurn.push(...s.pairTurn);
  for(const [k,r] of Object.entries(s.kind)){const q=kindRec(t,k);for(const f of ['consumerTurns','satisfied','satisfiable','dead'])q[f]+=r[f];}}
 return t;
}
function summarizeStats(t){
 const r=(a,b)=>b?+(a/b).toFixed(4):null,avg=l=>l.length?+(l.reduce((s,x)=>s+x,0)/l.length).toFixed(2):null;
 const kinds={};for(const [k,v] of Object.entries(t.kind))kinds[k]={consumerTurns:v.consumerTurns,satisfied:r(v.satisfied,v.consumerTurns),satisfiable:r(v.satisfiable,v.consumerTurns),dead:r(v.dead,v.consumerTurns)};
 return {battles:t.battles,winRate:r(t.wins,t.battles),avgRounds:r(t.rounds,t.battles),timeouts:t.timeouts,playerTurns:t.turns,
  unaffordableHandRate:r(t.unaffordable,t.handCards),deadHandRate:r(t.dead,t.handCards),unusableHandRate:r(t.unaffordable+t.dead,t.handCards),
  noLiveCardTurnRate:r(t.turns-t.liveTurns,t.turns),emptyTurnRate:r(t.emptyTurns,t.turns),
  openingNoLiveRate:r(t.openNoLive,t.openHands),openingHasDeadRate:r(t.openDead,t.openHands),
  coreTwoSeenAvgTurn:avg(t.coreFirst2),coreTwoSeenReached:r(t.coreFirst2.length,t.coreBattles),
  firstReadyConsumerAvgTurn:avg(t.pairTurn),firstReadyConsumerReached:r(t.pairTurn.length,t.battles),kinds};
}
function deckList(){
 const out=[{name:'初期40枚',deck:[...BASE_DECK],core:[]}];
 const kitSets=[['expansion',EXPANSION_PRESETS],['confluence',typeof CONFLUENCE_PRESETS==='undefined'?[]:CONFLUENCE_PRESETS],['mana',typeof MANA_PRESETS==='undefined'?[]:MANA_PRESETS]];
 for(const [set,list] of kitSets)for(const preset of list){const core=preset.core.map(n=>cards.find(c=>c.name===n)?.id).filter(Number.isInteger);out.push({name:set+':'+preset.name,deck:buildStarterKitRecipe(core,preset.theme),core});}
 for(const preset of [...PRESETS_A,...PRESETS_B]){const core=preset.core.map(n=>cards.find(c=>c.name===n)?.id).filter(Number.isInteger);out.push({name:'preset:'+preset.name,deck:buildStrategicDeck(preset.theme,preset.core,24,false,seededRandomJ(7)),core});}
 return out;
}

// How many cards of each deck need / give each kind, and how many decks have consumers but no provider at all.
function deckMix(list,table){
 const kinds={};
 for(const d of list){
  const need={},give={};
  for(const id of d.deck){const row=table[id]||DRAW_EMPTY_PROFILE;for(const k of row.need)if(!DRAW_TIMING.has(k))need[k]=(need[k]||0)+1;for(const k of row.give)give[k]=(give[k]||0)+1;}
  for(const k of Object.keys(need)){const r=kinds[k]||(kinds[k]={decks:0,needCards:0,giveCards:0,decksWithoutProvider:0});r.decks++;r.needCards+=need[k];r.giveCards+=give[k]||0;if(!give[k])r.decksWithoutProvider++;}
 }
 const out={};for(const [k,r] of Object.entries(kinds))out[k]={decksWithConsumers:r.decks,avgConsumers:+(r.needCards/r.decks).toFixed(2),avgProviders:+(r.giveCards/r.decks).toFixed(2),decksWithoutProvider:r.decksWithoutProvider};
 return out;
}
