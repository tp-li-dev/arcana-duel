'use strict';
const THEMES = {
 poison:{name:'毒の錬金',icon:'🧪',color:'#83cba7',hint:'毒を育て、回復と火力へ変える'},
 debt:{name:'禁断金融',icon:'⚖️',color:'#e1bf78',hint:'未来の代償を今の資源に変える'},
 blood:{name:'血の契約',icon:'🩸',color:'#ee8a9e',hint:'失ったHPが切り札になる'},
 bomb:{name:'爆弾郵便',icon:'💣',color:'#f5aa7c',hint:'時限式の代償を押し付ける'},
 shield:{name:'要塞反転',icon:'🛡️',color:'#8cb9e5',hint:'守りを蓄え、一気に攻撃へ'},
 grave:{name:'忘却書庫',icon:'🪦',color:'#baa3e6',hint:'捨て札と除外を使い分ける'},
 chain:{name:'連鎖術式',icon:'🔗',color:'#f0a6cd',hint:'順番と手札の枚数で変化する'},
 heal:{name:'生命の反転',icon:'🌿',color:'#96d2af',hint:'回復の行き先を変えて戦う'},
 heat:{name:'過熱機関',icon:'🔥',color:'#f29b76',hint:'危険な熱を燃料として使う'},
 frost:{name:'氷結演算',icon:'❄️',color:'#8cd3e4',hint:'凍結を抱えて変換する'},
 charge:{name:'蓄電実験',icon:'⚡',color:'#ead381',hint:'充電と放電のタイミングが鍵'},
 omen:{name:'予言書',icon:'🔮',color:'#bda5f3',hint:'予兆を積み、未来の手を読む'},
 summon:{name:'幻獣契約',icon:'🦊',color:'#b8d58d',hint:'使い魔を育て、生贄にもする'},
 rift:{name:'次元裂傷',icon:'🌀',color:'#9baaf4',hint:'裂隙と除外カードを操る'},
 numeric:{name:'数理改竄',icon:'➗',color:'#d5b0df',hint:'HPの桁・偶奇・条件を操作'},
 energy:{name:'魔力経済',icon:'✦',color:'#a6bbff',hint:'貯める・使い切る・持ち越す'}
 ,slayer:{name:'神殺し',icon:'🗡️',color:'#e8d9a8',hint:'罪を刻み、神罰で守りごと討つ'},
 fiend:{name:'邪神',icon:'👁️',color:'#9b6bd1',hint:'罪を力に変え、呪いと軽減で蝕む'}
};
// Enemy rotation, random decks and starter kits only cycle the original themes so existing progression is unchanged.
const CLASSIC_THEME_COUNT=16;
const RARITIES={normal:{name:'N',label:'ノーマル',dust:10,craft:30,rate:40},rare:{name:'R',label:'レア',dust:25,craft:60,rate:30},epic:{name:'SR',label:'スーパーレア',dust:60,craft:120,rate:22},legend:{name:'UR',label:'ウルトラレア',dust:150,craft:300,rate:8},mythic:{name:'LR',label:'レジェンドレア',dust:400,craft:900,rate:0.5}};
const TYPE_NAMES=['攻撃','防御','強化','スペル','特殊','呪い','法則'];
const HOLD_LIMIT=2;
// Percent damage reduction never reaches 100: some damage always gets through, so no stack is invulnerable.
const RESIST_CAP=90;
const RESONANCE_TYPE_GOAL=3;
const BASE_DECK=[0,1,3,4,7,8,9,13,15,18,20,24,25,30,31,33,34,42,48,49,50,51,52,53,54,55,56,57,58,60,61,62,63,64,65,66,67,68,76,79];
let battle=null,p=null,e=null;
let hookDepth=0, simulation=false;
const clamp=(n,lo=0,hi=999)=>Math.max(lo,Math.min(hi,Math.floor(Number.isFinite(Number(n))?Number(n):0)));
const COMBAT_INTEGER_MAX=Number.MAX_SAFE_INTEGER;
// Card-effect reserves stay bounded, while permanent investment always adds on top.
// These values travel with simulation snapshots, so forecasts use the same limits.
function resourceLimit(a,key){const base=a?.permanent||{};if(key==='energy'||key==='mana')return clamp((a?.manaVault?1000:20)+(base.energy||0),0,COMBAT_INTEGER_MAX);if(key==='power')return clamp(200+(base.power||0),0,COMBAT_INTEGER_MAX);if(key==='armor'||key==='shield')return clamp(999+(base.shield||0),0,COMBAT_INTEGER_MAX);return key==='minions'?12:key==='resist'?RESIST_CAP:999;}
const primeHPCache=new Map();
// Deterministic for safe JS integers; avoids sqrt(HP) work after endless growth.
// Witness range: https://github.com/sympy/sympy/blob/master/sympy/ntheory/primetest.py
function isPrimeInteger(n){
 if(!Number.isSafeInteger(n)||n<2)return false;
 if(primeHPCache.has(n))return primeHPCache.get(n);
 let answer=true;
 for(const q of [2,3,5,7,11,13,17,19,23,29,31,37]){if(n===q)return true;if(n%q===0)return false;}
 const value=BigInt(n),last=value-1n;let odd=last,twos=0;
 while((odd&1n)===0n){odd>>=1n;twos++;}
 const modPow=(base,exponent)=>{let result=1n;base%=value;while(exponent){if(exponent&1n)result=result*base%value;base=base*base%value;exponent>>=1n;}return result;};
 for(const witness of [2n,325n,9375n,28178n,450775n,9780504n,1795265022n]){
  if(witness%value===0n)continue;let residue=modPow(witness,odd);if(residue===1n||residue===last)continue;
  let passed=false;for(let step=1;step<twos;step++){residue=residue*residue%value;if(residue===last){passed=true;break;}}
  if(!passed){answer=false;break;}
 }
 if(primeHPCache.size>=128)primeHPCache.delete(primeHPCache.keys().next().value);primeHPCache.set(n,answer);return answer;
}
const copy=x=>JSON.parse(JSON.stringify(x));
const BATTLE_PROGRESS_KEYS=['cardsPlayed','summoned','sacrificed','retainedPlayed','tacticalDraws'];
function freshBattleProgress(){return Object.fromEntries(BATTLE_PROGRESS_KEYS.map(key=>[key,0]));}
// Only committed, real player actions count. AI forecasts never change these counters.
function trackBattleProgress(a,key,n=1){if(!battle||simulation||a!==p||!BATTLE_PROGRESS_KEYS.includes(key))return;const amount=Number.isFinite(n)?clamp(n,0,1e9):0;if(!amount)return;if(!battle.progress)battle.progress=freshBattleProgress();battle.progress[key]=clamp(clamp(battle.progress[key],0,1e9)+amount,0,1e9);}
function snapshotBattleLoadout(raw){
 const text=value=>typeof value==='string'?value.trim().slice(0,48):'';
 const source=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 const out={title:text(source.title),titleId:text(source.titleId),blessingId:text(source.blessingId),blessingName:text(source.blessingName),mods:{}};
 const mods=out.blessingId&&source.mods&&typeof source.mods==='object'&&!Array.isArray(source.mods)?source.mods:{};
 for(const [key,limit] of Object.entries({maxHp:6,shield:8,energy:1,focus:1,power:1,heat:2,omen:4}))out.mods[key]=Number.isFinite(mods[key])?clamp(mods[key],0,limit):0;
 out.mods.summonRace=['spirit','machine'].includes(mods.summonRace)?mods.summonRace:'';
 out.mods.summonCount=out.mods.summonRace&&Number.isFinite(mods.summonCount)?clamp(mods.summonCount,0,1):0;
 return out;
}
function N(name,icon,cost,type,desc,fx,meta){cards.push({id:cards.length,name,icon,cost,type,desc,fx,...meta,newCard:true});}
function rand(){if(!battle)return Math.random(); let x=battle.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;battle.rng=x>>>0;return (x>>>0)/4294967296;}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function log(s){if(battle&&!simulation){battle.logs.push(String(s));if(battle.logs.length>90)battle.logs.shift();}}
function other(a){return a===p?e:p;}
function fighter(name,deck){return {name,max:60,hp:60,power:0,armor:0,shield:0,energy:0,cap:0,resist:0,sin:0,
 poison:0,regen:0,weak:0,vuln:0,focus:0,reflect:0,boost:0,guard:0,forceGuard:0,debt:0,tax:0,freeze:0,bomb:0,
 antidote:0,masochism:0,insurance:0,weakGift:0,vulnGift:0,recycle:0,invertHeal:0,crown:0,
 ledger:0,loss:0,interest:0,overheal:0,toxicArmor:0,bank:0,
 heat:0,frost:0,charge:0,omen:0,minions:0,rift:0,combo:0,played:0,healed:0,damageTaken:0,discarded:0,exiled:0,drawn:0,refills:0,
 prevCost:-1,lastType:'',last:null,startHP:60,rules:[],turns:0,turnTypes:[],resonated:false,
 deck:shuffle([...(deck||BASE_DECK)]),hand:[],discard:[],exile:[],held:[],carried:[],pendingRetained:[],resolvingRetained:null,
 tribes:{spirit:0,beast:0,undead:0,machine:0,dragon:0},sacrificePriority:'beast'};}
// Track positions, not card IDs: a copied card is a separate occurrence.
function handMarks(a,marks){return [...new Set((Array.isArray(marks)?marks:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<a.hand.length))].sort((x,y)=>x-y).slice(0,HOLD_LIMIT);}
function isHeld(a,index){return handMarks(a,a.held).includes(index);}
function heldCount(a){return handMarks(a,a.held).length;}
function isCarried(a,index){return handMarks(a,a.carried).includes(index);}
function wasRetained(a,id){return Number.isInteger(a.resolvingRetained)&&(id===undefined||a.resolvingRetained===id);}
function toggleHold(a,index){if(typeof challengeHas==='function'&&challengeHas('nohold'))return false;if(!battle||battle.phase==='done'||a.hp<=0||(a===p?battle.phase!=='player':a===e?battle.phase!=='cpu':true)||!Number.isInteger(index)||index<0||index>=a.hand.length)return false;const marks=handMarks(a,a.held),at=marks.indexOf(index);if(at>=0)marks.splice(at,1);else{if(marks.length>=HOLD_LIMIT)return false;marks.push(index);}a.held=marks.sort((x,y)=>x-y);return true;}
function removeHand(a,index,count=1){const amount=Math.min(Math.max(0,Math.floor(count)),Math.max(0,a.hand.length-index));if(!Number.isInteger(index)||index<0||!amount)return[];for(const key of ['held','carried','pendingRetained'])a[key]=handMarks(a,a[key]).filter(i=>i<index||i>=index+amount).map(i=>i<index?i:i-amount);return a.hand.splice(index,amount);}
// Vaults are opt-in card effects. Unmodified decks keep their original mana rules.
function openManaVault(a){a.manaVault=true;if(!Number.isSafeInteger(a.manaStored))a.manaStored=0;}
function bankRemainingMana(a){if(a.manaVault){a.manaStored=spend(a,'energy',a.energy);if(a.manaStored)log(a.name+'：魔力'+a.manaStored+'を次のターンへ保管');}}
function chosenMana(a,amount){return spend(a,'energy',amount===undefined?a.energy:amount);}
function maxExtraMana(a,c){return c?.variableMana?Math.max(0,a.energy-cardPlayCost(a,c)):0;}
function validExtraMana(a,c,amount){return amount===undefined||!!c?.variableMana&&Number.isSafeInteger(amount)&&amount>=0&&amount<=maxExtraMana(a,c);}
function mana(a,n){a.energy=clamp(a.energy+n,0,resourceLimit(a,'energy'));return a.energy;}
function gain(a,key,n){if(key==='mana'||key==='energy')return mana(a,n);if(key==='hp')return heal(a,n);if(key==='minions'&&typeof summon==='function'){if(n>=0)summon(a,'beast',n);else{a.minions=clamp(a.minions+n,0,12);syncSummons(a);}return a.minions;}a[key]=clamp((a[key]||0)+n,0,resourceLimit(a,key));return a[key];}
function spend(a,key,n){if(key==='minions'&&typeof sacrifice==='function')return sacrifice(a,n);const value=Math.min(a[key]||0,clamp(n,0,resourceLimit(a,key)));a[key]=Math.max(0,(a[key]||0)-value);return value;}
function rule(a,event,effect,n,target='self'){const found=a.rules.find(x=>x.event===event&&x.effect===effect&&x.target===target);if(found)found.n=Math.max(found.n,n);else a.rules.push({event,effect,n:clamp(n),target});}
function trigger(a,event){if(hookDepth||!a.hp)return;hookDepth++;try{for(const r of [...a.rules]){if(event==='resonance'&&(a.hp<=0||other(a)?.hp<=0))break;if(r.event!==event)continue;const target=r.target==='enemy'?other(a):a;if(!target||!target.hp)continue;if(r.effect==='force')force(target,r.n);else if(r.effect==='heal')heal(target,r.n);else gain(target,r.effect,r.n);}}finally{hookDepth--;}}
function lost(a,old){if(a.hp>=old)return;const amount=old-a.hp;a.damageTaken+=amount;if(a.ledger)a.loss+=amount;if(a.masochism)gain(a,'power',1);if(a.insurance)gain(a,'shield',4);trigger(a,'hurt');if(a===e&&battle?.enemyProfile?.boss&&typeof bossCheckPhase==='function')bossCheckPhase();}
function setHP(a,n){if(a.hp<=0)return 0;const old=a.hp;a.hp=clamp(n,0,a.max);lost(a,old);return old-a.hp;}
function force(a,n){n=clamp(n,0,COMBAT_INTEGER_MAX);if(!a.hp||!n)return 0;const old=a.hp;a.hp=Math.max(0,a.hp-n);if(a.hp===0&&a.forceGuard){a.forceGuard=0;a.hp=1;log(a.name+'：強制ダメージを耐えた');}lost(a,old);log(a.name+'に強制'+(old-a.hp));return old-a.hp;}
// 神罰: true damage that feeds on the target's accumulated sin (罪). Ignores shield, reflect and percent reduction like force().
// The sin is consumed unless keep is set. A foe without sin takes only the base amount.
function smite(a,b,base,per=2,keep=false){if(!b||!b.hp)return 0;const sin=clamp(b.sin,0,COMBAT_INTEGER_MAX);if(!keep)b.sin=0;const n=clamp(clamp(base,0,COMBAT_INTEGER_MAX)+clamp(a?.power,0,COMBAT_INTEGER_MAX)+Math.min(COMBAT_INTEGER_MAX,sin*clamp(per,0,999)),0,COMBAT_INTEGER_MAX);log('神罰'+(sin?'（罪 '+sin+'）':''));return force(b,n);}
function hurt(a,n){n=clamp(n,0,COMBAT_INTEGER_MAX);if(!a.hp||!n)return 0;if(a.resist>0){const cut=Math.floor(n*(100-clamp(a.resist,0,RESIST_CAP))/100);if(cut<n)log(a.name+'：軽減'+clamp(a.resist,0,RESIST_CAP)+'%');n=Math.max(1,cut);}const old=a.hp;a.hp=Math.max(0,a.hp-n);if(a.hp===0&&a.guard){a.guard=0;a.hp=1;log(a.name+'：不死鳥が発動');}lost(a,old);return old-a.hp;}
function growMax(a,n,fill=true){n=clamp(n,0,COMBAT_INTEGER_MAX);if(!a.hp||!n)return 0;const old=a.max;a.max=Math.min(COMBAT_INTEGER_MAX,a.max+n);const d=a.max-old;if(fill)a.hp=Math.min(a.max,a.hp+d);if(d)log(a.name+'：最大HP+'+d);return d;}
function shrinkMax(a,n){n=clamp(n,0,COMBAT_INTEGER_MAX);if(!a.hp||!n)return 0;const old=a.max;a.max=Math.max(1,a.max-n);a.hp=Math.min(a.hp,a.max);return old-a.max;}
function payLife(a,n,keep=1){n=clamp(n,0,COMBAT_INTEGER_MAX);const can=Math.max(0,Math.min(n,a.hp-keep));if(!can)return 0;return force(a,can);}
function heal(a,n){n=clamp(n,0,COMBAT_INTEGER_MAX);if(a===p&&n&&typeof challengeHas==='function'&&challengeHas('halfheal'))n=Math.floor(n/2);if(!a.hp||!n)return 0;if(a.invertHeal){force(other(a),n);return 0;}const old=a.hp;if(a.overheal)gain(a,'shield',Math.max(0,a.hp+n-a.max));a.hp=Math.min(a.max,a.hp+n);const actual=a.hp-old;a.healed+=actual;if(actual)trigger(a,'heal');return actual;}
function hit(a,b,n,pierce=false){if(!a.hp||!b.hp)return 0;n=Math.max(0,Math.floor(n+a.power+a.focus+(a.weak?(a.weakGift?6:-3):0)+(b.vuln?(b.vulnGift?-3:3):0)));a.focus=0;const block=pierce?0:Math.min(b.shield,n);b.shield-=block;const actual=hurt(b,n-block);log(b.name+'に'+actual+'ダメージ'+(block?'（盾 '+block+'）':''));if(b.reflect&&a.hp){const r=b.reflect;b.reflect=0;hurt(a,r);log('反射 '+r);}trigger(a,'attack');return actual;}
function draw(a,n){let result=0;for(let k=0;k<clamp(n,0,99)&&a.hand.length<9;k++){if(!a.deck.length){if(!a.discard.length)break;a.deck=shuffle(a.discard);a.discard=[];log(a.name+'：捨て札を山札に戻した');}if(typeof drawAssistActive==='function'&&drawAssistActive(a))drawAssistReorder(a);a.hand.push(a.deck.pop());a.drawn++;result++;trigger(a,'draw');}return result;}
function tacticalDrawCost(a){if(!a)return null;const used=clamp(a.refills,0,3);return used<3?used+1+(divineLaw(a)==='famine'?1:0):null;}
function canTacticalDraw(a){const cost=tacticalDrawCost(a);return !!(battle&&a&&cost!==null&&a.hp>0&&other(a)?.hp>0&&(a===p&&battle.phase==='player'||a===e&&battle.phase==='cpu')&&a.hand.length<9&&a.energy>=cost&&(a.deck.length||a.discard.length));}
function tacticalDraw(a){if(!canTacticalDraw(a))return false;const cost=tacticalDrawCost(a);mana(a,-cost);a.refills=clamp(a.refills,0,3)+1;log(a.name+'：魔力'+cost+'で手札を1枚補充');const result=draw(a,1);if(result===1)trackBattleProgress(a,'tacticalDraws');normalize(a);normalize(other(a));checkWinner();return result===1;}
// Swap: pay the same 1→2→3 mana ladder as a refill to put one hand card at the bottom of the discard pile
// and draw 1. Meant for a card that cannot work this turn. Works with a full hand. Shares the 3-per-turn limit.
function canCycle(a,index){const cost=tacticalDrawCost(a);return !!(battle&&a&&cost!==null&&Number.isInteger(index)&&index>=0&&index<a.hand.length&&a.hp>0&&other(a)?.hp>0&&(a===p&&battle.phase==='player'||a===e&&battle.phase==='cpu')&&a.energy>=cost&&(a.deck.length||a.discard.length));}
function cycleCard(a,index){if(!canCycle(a,index))return false;const cost=tacticalDrawCost(a);mana(a,-cost);a.refills=clamp(a.refills,0,3)+1;const id=a.hand[index];removeHand(a,index);log(a.name+'：魔力'+cost+'で'+(cards[id]?.name||'1枚')+'を入れ替え');const drawn=draw(a,1);a.discard.push(id);a.discarded++;trigger(a,'discard');if(drawn===1)trackBattleProgress(a,'tacticalDraws');normalize(a);normalize(other(a));checkWinner();return true;}
function canMulligan(){return !!(battle&&!(typeof challengeHas==='function'&&challengeHas('nomull'))&&p&&e&&battle.phase==='player'&&battle.round===1&&p.turns===1&&p.played===0&&clamp(p.refills,0,3)===0&&!battle.mulliganUsed&&p.hp>0&&e.hp>0&&p.hand.length&&(p.deck.length||p.discard.length));}
function mulligan(indices){if(!canMulligan()||!Array.isArray(indices)||indices.length<1||indices.length>2||new Set(indices).size!==indices.length||indices.some(i=>!Number.isInteger(i)||i<0||i>=p.hand.length)||p.deck.length+p.discard.length<indices.length)return false;const positions=[...indices].sort((x,y)=>x-y),returned=positions.map(i=>p.hand[i]);battle.mulliganUsed=true;for(const index of [...positions].reverse())removeHand(p,index);log('あなた：初手'+returned.length+'枚を交換');try{draw(p,returned.length);}finally{p.deck.unshift(...returned);}normalize(p);normalize(e);checkWinner();return true;}
function toss(a,n,exhaust=false){const removed=removeHand(a,0,clamp(n,0,9));for(const id of removed){(exhaust?a.exile:a.discard).push(id);a[exhaust?'exiled':'discarded']++;trigger(a,exhaust?'exile':'discard');}return removed.length;}
function mill(a,n,exhaust=false){const amount=Math.min(a.deck.length,clamp(n,0,999));const removed=amount?a.deck.splice(-amount):[];for(const id of removed){(exhaust?a.exile:a.discard).push(id);a[exhaust?'exiled':'discarded']++;trigger(a,exhaust?'exile':'discard');}return removed.length;}
function recover(a,n,from='discard'){let amount=0;if(!['discard','exile'].includes(from))return 0;for(let k=0;k<clamp(n,0,99)&&a.hand.length<9&&a[from].length;k++){a.hand.push(a[from].pop());amount++;}return amount;}
function peekCard(a){return a.deck.length?a.deck[a.deck.length-1]:null;}
const RULE_FLAGS=['antidote','masochism','insurance','weakGift','vulnGift','recycle','invertHeal','crown','forceGuard','ledger','interest','overheal','toxicArmor','bank'];
function resetEffects(a){for(const key of [...RULE_FLAGS,'shield','poison','power','armor','regen','weak','vuln','focus','reflect','boost','guard','debt','tax','freeze','loss','bomb','heat','frost','charge','omen','minions','rift','resist','sin'])a[key]=0;a.rules=[];if(a.manaVault){delete a.manaVault;delete a.manaStored;}if(typeof syncSummons==='function')syncSummons(a);else a.tribes={spirit:0,beast:0,undead:0,machine:0,dragon:0};}
function normalize(a){a.hp=clamp(a.hp,0,a.max);for(const key of ['energy','shield','power','armor','poison','regen','weak','vuln','focus','reflect','boost','debt','tax','freeze','bomb','loss','heat','frost','charge','omen','minions','rift','resist','sin'])a[key]=clamp(a[key],0,resourceLimit(a,key));if(typeof syncSummons==='function')syncSummons(a);}
function checkWinner(){if(!battle||battle.phase==='done')return battle&&battle.phase==='done';if(p.hp>0&&e.hp>0)return false;battle.phase='done';battle.winner=p.hp===0&&e.hp===0?'draw':e.hp===0?'player':'enemy';log(battle.winner==='player'?'決闘に勝利':battle.winner==='enemy'?'決闘に敗北':'相打ち');return true;}
function begin(a){a.carried=handMarks(a,a.pendingRetained);a.pendingRetained=[];a.held=[];a.resolvingRetained=null;a.turns++;divineBegin(a);if(!battle?.pvp&&a===e&&a.divine?.grace>=4)divineDispel(a);a.played=0;a.combo=0;a.prevCost=-1;a.lastType='';a.turnTypes=[];a.resonated=false;a.healed=0;a.damageTaken=0;a.discarded=0;a.exiled=0;a.drawn=0;a.refills=0;a.startHP=a.hp;a.shield=a.armor+(a.toxicArmor?a.poison:0);a.reflect=0;a.resist=Math.floor(clamp(a.resist,0,RESIST_CAP)/2);
 if(a.bomb){const n=a.bomb;a.bomb=0;force(a,n*10);if(checkWinner())return;}
 if(a.debt){const n=a.debt;a.debt=0;if(a.interest)gain(a,'power',Math.floor(n/2));force(a,n);if(checkWinner())return;}
 if(a.heat){const n=Math.floor(a.heat/2);a.heat=Math.floor(a.heat/2);force(a,n);if(checkWinner())return;}
 if(a.poison){const n=a.poison;a.poison--;if(a.antidote)heal(a,n);else hurt(a,n);if(checkWinner())return;}
 if(a.regen){heal(a,a.regen);a.regen--;if(checkWinner())return;}
 const extra=battle.pvp?(a.permanent?.energy||0):a===p?battle.upgrades.energy:Math.min(4,Math.floor((battle.stage-1)/5));
 a.cap=clamp(Math.min(7,battle.round+2)+extra+a.boost+(a.manaVault?a.manaStored||0:0)+(a.recycle?Math.min(3,Math.floor(a.discard.length/5)):0)+(a.crown&&a.hp<=10?3:0),0,resourceLimit(a,'energy'));
 const frostTax=Math.min(3,Math.floor(a.frost/3));a.frost=Math.max(0,a.frost-3);a.energy=clamp(a.cap-a.tax-frostTax,0,resourceLimit(a,'energy'));if(a.manaVault)a.manaStored=0;a.boost=0;a.tax=0;if(a.crown&&a.hp<=10)gain(a,'shield',10);
 trigger(a,'start');if(checkWinner())return;if(battle.enemyProfile?.boss&&typeof bossTurnStart==='function'){bossTurnStart(a);normalize(a);normalize(other(a));if(checkWinner())return;}if(battle.challenge&&typeof challengeTurnStart==='function'){challengeTurnStart(a);normalize(a);normalize(other(a));if(checkWinner())return;}draw(a,Math.max(0,5-a.hand.length-a.freeze));a.freeze=0;normalize(a);checkWinner();
}
function finish(a){if(battle?.enemyProfile?.boss&&typeof bossTurnEnd==='function')bossTurnEnd(a);if(a.bank)a.boost+=Math.min(3,a.energy);trigger(a,'end');if(checkWinner())return;if(typeof resolveSummons==='function'){resolveSummons(a);if(checkWinner())return;}else if(a.minions>0&&a.hp&&other(a).hp){const b=other(a);const dmg=a.minions*2;const block=Math.min(b.shield,dmg);b.shield-=block;hurt(b,dmg-block);log(a.name+'の使い魔：'+(dmg-block)+'ダメージ');a.minions--;if(checkWinner())return;}if(!battle?.pvp&&a===e)a.held=chooseAIHolds(a,other(a));const keep=new Set(handMarks(a,a.held)),discarded=[];a.hand=a.hand.filter((id,index)=>{if(keep.has(index))return true;discarded.push(id);return false;});a.held=a.hand.map((_,i)=>i);a.pendingRetained=[...a.held];a.carried=[];for(const id of discarded){a.discard.push(id);a.discarded++;trigger(a,'discard');}if(a.hand.length)log(a.name+'：'+a.hand.length+'枚をキープ');if(a.weak)a.weak--;if(a.vuln)a.vuln--;bankRemainingMana(a);}
function canUse(a,id){const c=cards[id];return !!c&&a.hp>0&&cardPlayCost(a,c)<=a.energy&&!cardBlockedByDivineLaw(a,c)&&!(id===42&&a.hp<9);}
function distinctTurnTypes(a){return [...new Set((Array.isArray(a?.turnTypes)?a.turnTypes:[]).filter(type=>TYPE_NAMES.includes(type)))];}
// Resolved card types count once. Card effects and their ordinary hooks finish
// before the third distinct type awards mana/draw; neither dead side can trigger it.
function resolveResonance(a,b,type){
 a.turnTypes=distinctTurnTypes(a);if(TYPE_NAMES.includes(type)&&!a.turnTypes.includes(type))a.turnTypes.push(type);
 if(a.resonated||a.turnTypes.length<RESONANCE_TYPE_GOAL||a.hp<=0||b.hp<=0)return false;
 a.resonated=true;mana(a,1);draw(a,1);
 if(a.hp>0&&b.hp>0)trigger(a,'resonance');if(battle?.enemyProfile?.boss&&typeof bossAfterResonance==='function')bossAfterResonance(a);
 log(a.name+'：共鳴（魔力+1・1枚ドロー）');return true;
}
function use(a,b,index,extraMana){if(battle?.phase==='done')return false;const id=a.hand[index],c=cards[id];if(!canUse(a,id)||!validExtraMana(a,c,extraMana))return false;a.energy-=cardPlayCost(a,c);const retained=isCarried(a,index);removeHand(a,index);a.resolvingRetained=retained?id:null;log(a.name+'：'+c.name);try{c.fx(a,b,extraMana);}finally{a.resolvingRetained=null;}a.combo=a.lastType===c.type?a.combo+1:1;a.lastType=c.type;a.prevCost=c.cost;a.played++;a.last=id;trackBattleProgress(a,'cardsPlayed');if(retained)trackBattleProgress(a,'retainedPlayed');
 if(c.type===X){a.exile.push(id);a.exiled++;trigger(a,'exile');}else a.discard.push(id);
 trigger(a,'card');if(battle?.enemyProfile?.boss&&typeof bossAfterCard==='function')bossAfterCard(a,b,c);normalize(a);normalize(b);resolveResonance(a,b,c.type);divineAfterCard(a,b,c.type);normalize(a);normalize(b);checkWinner();return true;}
function createBattle(deck,stage,upgrades,trial=false,enemyDeck=null,seed=null,enemyProfile=null,challenge=null,divine=null){stage=clamp(stage,1,9999);const loadout=snapshotBattleLoadout(upgrades?.loadout),investment=Object.fromEntries(['hp','power','shield','energy'].map(key=>[key,clamp(upgrades?.[key],0,COMBAT_INTEGER_MAX)]));battle={round:1,phase:'player',winner:null,rewarded:false,trial,stage,upgrades:{...investment,loadout},economy:typeof snapshotEconomy==='function'?snapshotEconomy():null,loadout,progress:freshBattleProgress(),rng:seed||((Date.now()^Math.floor(Math.random()*0xffffffff))>>>0)||1,logs:[],enemyTheme:Object.keys(THEMES)[(stage-1)%16],cpuActions:0,mulliganUsed:false};
 p=fighter('あなた',deck);e=fighter('CPU',enemyDeck||BASE_DECK);p.permanent={...investment};p.max=p.hp=clamp(60+investment.hp*3+loadout.mods.maxHp,1,COMBAT_INTEGER_MAX);p.power=clamp(investment.power+loadout.mods.power,0,COMBAT_INTEGER_MAX);p.armor=investment.shield;e.max=e.hp=60+(stage-1)*6;e.power=Math.floor((stage-1)/3);e.armor=Math.floor((stage-1)/4);e.permanent={power:e.power,shield:e.armor,energy:Math.min(4,Math.floor((stage-1)/5))};battle.p=p;battle.e=e;battle.enemyProfile=null;if(enemyProfile&&typeof applyEnemyProfile==='function')applyEnemyProfile(enemyProfile,stage);battle.challenge=null;if(challenge&&typeof applyChallenge==='function')applyChallenge(challenge,stage);if(!challenge&&typeof applyDifficulty==='function')applyDifficulty(typeof difficultyLevel==='function'?difficultyLevel():0);log(trial?'試運転開始（報酬なし）':'第'+stage+'層の決闘');begin(p);
 // Opening bonuses are applied after normal turn setup and are never reapplied by begin().
 for(const key of ['shield','energy','focus','heat','omen'])if(loadout.mods[key])gain(p,key,loadout.mods[key]);
 if(loadout.mods.summonCount&&typeof summon==='function')summon(p,loadout.mods.summonRace,loadout.mods.summonCount);
 normalize(p);if(divine)divineSetup(p,e,divine);battle.progress=freshBattleProgress();return battle;}
function valueState(a,b){const pressure=a.antidote?-0.4:1.3;return a.hp*1.4-b.hp*1.5+Math.min(a.shield,35)*.38-Math.min(b.shield,35)*.35+a.power*2.0-b.power*1.5+a.armor*.9-b.armor*.8-a.poison*pressure+b.poison*(b.antidote?-.4:1.2)-a.debt*.75+b.debt*.8-a.bomb*6+b.bomb*6+a.energy*1.3+(a.manaVault?8+Math.min(40,a.energy)*.6+Math.min(40,a.manaStored||0)*.6:0)+a.hand.length*1.7+a.rules.length*3+RULE_FLAGS.reduce((s,k)=>s+(a[k]?2:0),0)+a.charge*.35+a.omen*.5+a.rift*.4+a.minions*2.8-a.heat*.15+b.frost*.4+a.resist*.35-b.resist*.3+b.sin*.6-a.sin*.2+(a.divine?Math.min(4,a.divine.grace)*1.2:0)-(b.divine?Math.min(4,b.divine.grace)*.9:0)+(divineLaw(b)?2:0)-(divineLaw(a)?2:0);}
// AI planning runs on clones. Depth 2 (enemies from stage 4) also looks one card
// past the three best first moves, so setup→payoff chains are played on purpose.
function withAIState(clone,fn){const original=battle,oldP=p,oldE=e,oldSimulation=simulation,oldHookDepth=hookDepth;battle=clone;p=clone.p;e=clone.e;simulation=true;try{return fn();}finally{simulation=oldSimulation;hookDepth=oldHookDepth;battle=original;p=oldP;e=oldE;}}
function aiBias(me,foe){return battle?.enemyProfile&&typeof enemyAIBias==='function'?enemyAIBias(me,foe):0;}
function aiDepth(a){return a===e&&battle?.enemyProfile&&typeof enemyAIDepth==='function'?enemyAIDepth():1;}
function aiMoveScores(a,b,depth){
 const isPlayer=a===p,base=valueState(a,b)+aiBias(a,b),moves=[];
 for(let index=0;index<a.hand.length;index++){const id=a.hand[index];if(!canUse(a,id))continue;
  const score=withAIState(copy(battle),()=>{const me=isPlayer?p:e,foe=isPlayer?e:p;let score=-1e6;use(me,foe,index);score=valueState(me,foe)+aiBias(me,foe)-base;if(foe.hp===0&&me.hp>0)score+=100000;if(me.hp===0)score-=200000;if(cards[id].role==='setup'&&a.hand.some(i=>i!==id&&cards[i].theme===cards[id].theme&&cards[i].role==='payoff'))score+=6;score+=cards[id].type===R&&a.turns<4?2:0;return score;});
  moves.push({index,id,score,total:score});}
 if(depth>1){
  const top=moves.filter(m=>m.score>-5&&m.score<50000).sort((x,y)=>y.score-x.score||x.index-y.index).slice(0,3);
  for(const m of top){const next=withAIState(copy(battle),()=>{const me=isPlayer?p:e,foe=isPlayer?e:p;use(me,foe,m.index);if(battle.phase==='done'||me.hp<=0||foe.hp<=0)return 0;const nx=aiMoveScores(me,foe,1).sort((x,y)=>y.score-x.score||x.index-y.index)[0];return nx?nx.score:0;});m.total=m.score+.7*Math.max(0,next);}
 }
 return moves;
}
function chooseAI(a=e,b=p,depth){
 if(depth===undefined)depth=aiDepth(a);
 let best=null;for(const m of aiMoveScores(a,b,depth))if(!best||m.total>best.total)best=m;
 return best&&best.score>-5?{index:best.index,id:best.id,score:best.total}:null;
}
// Forecast the value of each remaining card next turn without touching live state.
function chooseAIHolds(a=e,b=p){if(!battle||!a.hp||!a.hand.length)return[];const original=battle,oldP=p,oldE=e,oldSimulation=simulation,oldHookDepth=hookDepth,isPlayer=a===p;const ranked=[];for(let index=0;index<a.hand.length;index++){const id=a.hand[index],c=cards[id];if(!c)continue;const clone=copy(original);battle=clone;p=clone.p;e=clone.e;const me=isPlayer?p:e,foe=isPlayer?e:p;simulation=true;let score=-Infinity;try{battle.phase=isPlayer?'player':'cpu';const extra=isPlayer?battle.upgrades.energy:Math.min(4,Math.floor((battle.stage-1)/5));me.energy=clamp(Math.min(7,battle.round+3)+extra+me.boost+(me.manaVault?me.energy:0)-me.tax-Math.min(3,Math.floor(me.frost/3)),0,resourceLimit(me,'energy'));me.cap=me.energy;me.carried=[index];me.played=0;me.combo=0;me.prevCost=-1;me.lastType='';me.turnTypes=[];me.resonated=false;me.healed=0;me.damageTaken=0;me.discarded=0;me.exiled=0;me.drawn=0;me.startHP=me.hp;const before=valueState(me,foe);if(canUse(me,id)){use(me,foe,index);score=valueState(me,foe)-before;if(foe.hp===0&&me.hp>0)score+=100000;if(me.hp===0)score=-Infinity;if(c.role==='setup'&&a.hand.some((otherId,j)=>j!==index&&cards[otherId]?.theme===c.theme&&cards[otherId]?.role==='payoff'))score+=5;if(c.role==='payoff'&&a.hand.some((otherId,j)=>j!==index&&cards[otherId]?.theme===c.theme&&cards[otherId]?.role==='setup'))score+=3;}else if(c.role==='payoff'&&(c.cost<=me.energy+1||me.manaVault&&c.cost<=12))score=1;}finally{simulation=oldSimulation;hookDepth=oldHookDepth;battle=original;p=oldP;e=oldE;}if(score>0)ranked.push({index,score});}return ranked.sort((x,y)=>y.score-x.score||x.index-y.index).slice(0,HOLD_LIMIT).map(x=>x.index).sort((x,y)=>x-y);}
function predictEnemyIntent(){if(!battle||battle.phase!=='player'||!p||!e)return null;const original=battle,oldP=p,oldE=e,oldSimulation=simulation,oldHookDepth=hookDepth;try{battle=copy(original);p=battle.p;e=battle.e;simulation=true;hookDepth=0;battle.phase='cpu';finish(p);if(!checkWinner()){begin(e);checkWinner();}if(battle.phase==='done')return{kind:'terminal',name:battle.winner==='player'?'決着予測：あなたの勝利':battle.winner==='enemy'?'決着予測：相手の勝利':'決着予測：相打ち',icon:'⚑',desc:'ターン終了・開始時の効果で、相手の行動前に決着します。'};const move=chooseAI(e,p);if(move){const c=cards[move.id],before={ph:p.hp,ps:p.shield,eh:e.hp,es:e.shield,en:e.energy};battle=copy(battle);p=battle.p;e=battle.e;use(e,p,move.index);const dealt=Math.max(0,before.ph-p.hp),gained=Math.max(0,e.shield-before.es),healed=Math.max(0,e.hp-before.eh),lethal=p.hp<=0&&e.hp>0,forecast=[];if(dealt)forecast.push('あなたに'+dealt+'ダメージ');if(gained)forecast.push('盾+'+gained);if(healed)forecast.push('HP+'+healed);return{kind:'card',id:c.id,name:c.name,icon:c.icon,desc:c.desc,label:c.type,forecast,lethal};}if(canTacticalDraw(e))return{kind:'draw',name:'手札補充',icon:'↻',desc:'魔力'+tacticalDrawCost(e)+'を使って手札を1枚補充します。'};return{kind:'end',name:'ターン終了',icon:'⌛',desc:'現在の盤面では札を使わずターンを終える見込みです。'};}finally{simulation=oldSimulation;hookDepth=oldHookDepth;battle=original;p=oldP;e=oldE;}}

function cardOutcomeSnapshot(a){
 const out={};for(const key of ['hp','max','shield','energy','power','armor','focus','drawn','minions','poison','debt','heat','frost','charge','omen','rift','resist','sin'])out[key]=Number.isFinite(a[key])?a[key]:0;
 out.hand=a.hand.length;out.turnTypes=distinctTurnTypes(a);out.resonated=!!a.resonated;return out;
}
function cardOutcomeDelta(before,after){const delta={};for(const key of Object.keys(before))if(typeof before[key]==='number')delta[key]=after[key]-before[key];return delta;}
// Resolve exactly one current hand occurrence inside a clone. Even random draws,
// shuffle order, cached prime tests and nested forecast flags leave live state intact.
function predictCardOutcome(index,extraMana){
 if(!battle||!p||!e||!Number.isInteger(index)||index<0||index>=p.hand.length)return null;
 const id=p.hand[index],card=cards[id];if(!card)return null;
 const beforeP=cardOutcomeSnapshot(p),beforeE=cardOutcomeSnapshot(e),retained=isCarried(p,index);
 const reason=battle.phase==='done'||p.hp<=0||e.hp<=0?'決闘は終了しています':battle.phase!=='player'?'相手の行動中です':cardBlockedByDivineLaw(p,card)?'神域法則で使用不可':cardPlayCost(p,card)>p.energy?'魔力が'+(cardPlayCost(p,card)-p.energy)+'足りません':!validExtraMana(p,card,extraMana)?'追加消費魔力が不正です':id===42&&p.hp<9?'HP9以上で使用できます':'';
 const result=(afterP,afterE,playable,winner)=>({
  index,cardId:id,cost:card.cost,retained,playable,reason,
  player:{before:beforeP,after:afterP,delta:cardOutcomeDelta(beforeP,afterP)},
  enemy:{before:beforeE,after:afterE,delta:cardOutcomeDelta(beforeE,afterE)},
  drawn:afterP.drawn-beforeP.drawn,handDelta:afterP.hand-beforeP.hand,
  resonanceTriggered:!beforeP.resonated&&afterP.resonated,
  playerDied:afterP.hp<=0,enemyDied:afterE.hp<=0,winner:winner||null,
  terminal:afterP.hp<=0||afterE.hp<=0,
  randomEffect:!!card.randomEffect||id===28||id===39
 });
 if(reason)return result({...beforeP,turnTypes:[...beforeP.turnTypes]},{...beforeE,turnTypes:[...beforeE.turnTypes]},false,battle.winner);
 const original=battle,oldP=p,oldE=e,oldSimulation=simulation,oldHookDepth=hookDepth,oldPrimeCache=new Map(primeHPCache);
 try{
  battle=copy(original);p=battle.p;e=battle.e;simulation=true;hookDepth=0;
  const used=use(p,e,index,extraMana);return result(cardOutcomeSnapshot(p),cardOutcomeSnapshot(e),used,battle.winner);
 }finally{
  simulation=oldSimulation;hookDepth=oldHookDepth;battle=original;p=oldP;e=oldE;
  primeHPCache.clear();for(const [key,value]of oldPrimeCache)primeHPCache.set(key,value);
 }
}

// Divine realm: a separate opt-in zone, never included in cards[] or normal piles.
// Stable string IDs; effects resolve at most once per fighter turn. No recursive use().
const DIVINE_COST=4,DIVINE_SIZE=6,DIVINE_GRACE_MAX=12;
const DIVINE_LAWS=Object.freeze({tribute:'魔力徴税（2枚目以降の札 +1魔力）',silence:'静寂（法則札 +1魔力）',famine:'天界封鎖（手札補充 +1魔力）',repeat:'重ねの禁令（同じ種類の札は各ターン1枚まで）'});
const DIVINE_CARDS=Object.freeze([
 {id:'genesis',name:'最高神・創世の宣言',icon:'✧',theme:'最高神',desc:'盾8、再生2、魔力1、攻撃力1。',fx:a=>{gain(a,'shield',8);gain(a,'regen',2);mana(a,1);gain(a,'power',1);}},
 {id:'absolution',name:'最高神・万象の赦し',icon:'☀',theme:'最高神',desc:'自分の毒・借金・罪を各最大3消費。HPを消費量+3回復、同量の蓄電（最大6）。',fx:a=>{const n=spend(a,'poison',3)+spend(a,'debt',3)+spend(a,'sin',3);heal(a,n+3);gain(a,'charge',Math.min(6,n+3));}},
 {id:'tribute',name:'最高神・天界の徴税',icon:'⚖',theme:'最高神',desc:'敵に次のターンの魔力徴税を課す。予兆2、1枚ドロー。',fx:(a,b)=>{divineImpose(b,'tribute');gain(a,'omen',2);draw(a,1);}},
 {id:'covenant',name:'邪神・禁忌の盟約',icon:'☾',theme:'邪神',desc:'HPを最大3支払い、罪3。敵に罪に応じた強制ダメージ（最大12）。1枚ドロー。',fx:(a,b)=>{payLife(a,3);gain(a,'sin',3);force(b,Math.min(12,a.sin+2));if(b.hp)draw(a,1);}},
 {id:'judgement',name:'神殺し・天罰の反逆者',icon:'†',theme:'神殺し',desc:'自分に課された神域法則を解除。敵に罪2を刻み、神罰（基礎3）。盾5。',fx:(a,b)=>{a.divine.law=null;gain(b,'sin',2);smite(a,b,3);gain(a,'shield',5);}},
 {id:'chronos',name:'時空神・時の封鎖',icon:'⌛',theme:'時空神',desc:'魔力1と2枚ドロー。敵の次のターンの手札補充に追加魔力1。',fx:(a,b)=>{mana(a,1);draw(a,2);divineImpose(b,'famine');}},
 {id:'abyss',name:'冥界神・忘却からの帰還',icon:'◇',theme:'冥界神',desc:'捨て札の最後の1枚を手札へ（空きがあれば）。裂隙3、盾4。',fx:a=>{if(a.discard.length&&a.hand.length<9)a.hand.push(a.discard.pop());gain(a,'rift',3);gain(a,'shield',4);}},
 {id:'beasts',name:'原初神・万獣の目覚め',icon:'✿',theme:'原初神',desc:'精霊2体と幻獣1体を召喚。眷属数に応じて盾（最大8）。',fx:a=>{summon(a,'spirit',2);summon(a,'beast',1);gain(a,'shield',Math.min(8,a.minions*2));}},
 {id:'mercy',name:'生命神・奇跡の反転',icon:'♡',theme:'生命神',desc:'HP8回復。実際の回復量と同じ蓄電（最大8）。このターンの総回復量に応じた強制ダメージ（最大10）。',fx:(a,b)=>{const n=heal(a,8);gain(a,'charge',Math.min(8,n));force(b,Math.min(10,a.healed));}},
 {id:'silence',name:'虚無神・静寂の王座',icon:'◈',theme:'虚無神',desc:'敵の盾を最大8消費。敵は次のターン同じ種類の札を1枚までしか使えない。自分に裂隙2。',fx:(a,b)=>{spend(b,'shield',8);divineImpose(b,'repeat');gain(a,'rift',2);}},
 {id:'blood',name:'血神・瀕死の誓約',icon:'♦',theme:'血神',desc:'自分のHPが半分以下なら敵に強制9、そうでなければ強制4。HP3回復、罪2。',fx:(a,b)=>{force(b,a.hp<=a.max/2?9:4);heal(a,3);gain(a,'sin',2);}},
 {id:'rift',name:'次元神・断絶の扉',icon:'✦',theme:'次元神',desc:'自分の神域法則を解除。敵の盾・装甲を各最大5消費、合計に応じて裂隙（最大6）。',fx:(a,b)=>{a.divine.law=null;const n=spend(b,'shield',5)+spend(b,'armor',5);gain(a,'rift',Math.min(6,n));}}
].map(Object.freeze));
const DIVINE_DEFAULT=Object.freeze(['genesis','absolution','tribute','judgement','mercy','beasts']);
const DIVINE_ENEMY=Object.freeze(['covenant','chronos','abyss','silence','blood','rift']);
const DIVINE_PRESETS=Object.freeze({
 supreme:DIVINE_DEFAULT,
 curse:Object.freeze(['covenant','blood','absolution','abyss','mercy','tribute']),
 breaker:Object.freeze(['judgement','rift','silence','chronos','genesis','beasts'])
});
function divineCard(id){return DIVINE_CARDS.find(c=>c.id===id);}
function validDivineDeck(ids){return Array.isArray(ids)&&ids.length===DIVINE_SIZE&&new Set(ids).size===DIVINE_SIZE&&ids.every(id=>typeof id==='string'&&!!divineCard(id));}
function divineState(ids){return {deck:shuffle([...ids]),used:[],grace:0,turn:0,types:[],summoned:false,law:null};}
function divineSetup(a,b,config){if(!config||!validDivineDeck(config.player)||!validDivineDeck(config.enemy))return false;a.divine=divineState(config.player);b.divine=divineState(config.enemy);return true;}
function divineLaw(a){const l=a?.divine?.law;return l&&a.turns<=l.until&&Object.hasOwn(DIVINE_LAWS,l.kind)?l.kind:null;}
function divineImpose(a,kind){if(!a.divine||!Object.hasOwn(DIVINE_LAWS,kind))return false;a.divine.law={kind,until:a.turns+1};log(a.name+'：'+DIVINE_LAWS[kind]);return true;}
function divineBegin(a){const d=a.divine;if(!d)return;if(d.law&&!divineLaw(a))d.law=null;d.turn=a.turns;d.types=[];d.summoned=false;}
function divineDispel(a){const d=a?.divine;if(!d||!divineLaw(a)||d.grace<2||!a.hp||!other(a)?.hp||(a===p?battle?.phase!=='player':a===e?battle?.phase!=='cpu':true))return false;d.grace-=2;d.law=null;log(a.name+'：恩寵2で神域法則を解除');return true;}
function cardBlockedByDivineLaw(a,c){return divineLaw(a)==='repeat'&&Array.isArray(a.turnTypes)&&a.turnTypes.includes(c.type);}
function cardPlayCost(a,c){const law=divineLaw(a);return c.cost+(law==='tribute'&&a.played>=1||law==='silence'&&c.type===R?1:0);}
function divineSummon(a,b){const d=a?.divine;if(!d||d.summoned||d.grace<DIVINE_COST||!d.deck.length||!a.hp||!b.hp||battle.phase==='done')return false;const c=divineCard(d.deck.at(-1));if(!c)return false;d.grace-=DIVINE_COST;d.summoned=true;d.deck.pop();d.used.push(c.id);log(a.name+'：神域降臨 '+c.name);c.fx(a,b);return true;}
function divineAfterCard(a,b,type){const d=a.divine;if(!d||!a.hp||!b.hp||battle.phase==='done')return;if(d.turn!==a.turns)divineBegin(a);if(!d.types.includes(type)&&TYPE_NAMES.includes(type)){d.types.push(type);d.grace=Math.min(DIVINE_GRACE_MAX,d.grace+1);}divineSummon(a,b);}
function validDivineState(d,turns){
 if(!d||typeof d!=='object'||Array.isArray(d)||!Array.isArray(d.deck)||!Array.isArray(d.used)||!validDivineDeck([...d.deck,...d.used]))return false;
 if(!Number.isInteger(d.grace)||d.grace<0||d.grace>DIVINE_GRACE_MAX||!Number.isInteger(d.turn)||d.turn<0||d.turn>turns||typeof d.summoned!=='boolean'||!Array.isArray(d.types)||d.types.length>TYPE_NAMES.length||new Set(d.types).size!==d.types.length||!d.types.every(t=>TYPE_NAMES.includes(t)))return false;
 return d.law===null||!!(d.law&&Object.hasOwn(DIVINE_LAWS,d.law.kind)&&Number.isInteger(d.law.until)&&d.law.until>=turns&&d.law.until<=turns+1);
}
