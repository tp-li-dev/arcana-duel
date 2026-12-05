/* Deck analysis: which prerequisites each card needs, which cards can create them,
 * and how likely a deck is to have the starter when the dependent card arrives.
 *
 * Everything above the UI section is pure and deterministic (no Math.random, no DOM):
 * cardPrereqs / prereqMet / cardStuck / analyzeDeck / recommendDeckFixes / repairDeckPrereqs
 * may be reused by draw-assist and by tests.
 *
 * Card effects are functions, so prerequisites are inferred from the Japanese effect text,
 * which is generated from regular templates ("自分の毒を最大6消費", "自分に借金6", ...).
 * Only HARD requirements count: consuming, repaying, scaling by or sacrificing the resource.
 * Optional bonus clauses ("使用前の盾が10以上なら1枚引く") are deliberately ignored.
 * The discard pile is not a prerequisite: every used card lands there.
 */
const PREREQ_KINDS=Object.freeze([
 {id:'minion',label:'眷属・召喚体',icon:'🐾',source:'召喚する札'},
 {id:'debt',label:'借金',icon:'⚖️',source:'借金を負う札'},
 {id:'poison',label:'毒',icon:'🧪',source:'自分に毒を付ける札'},
 {id:'heat',label:'熱',icon:'🔥',source:'熱を得る札'},
 {id:'frost',label:'凍結',icon:'❄️',source:'自分に凍結を付ける札'},
 {id:'charge',label:'蓄電',icon:'⚡',source:'蓄電する札'},
 {id:'omen',label:'予兆',icon:'🔮',source:'予兆を積む札'},
 {id:'rift',label:'裂隙',icon:'🌀',source:'裂隙を作る札'},
 {id:'shield',label:'盾',icon:'🛡️',source:'盾を張る札'},
 {id:'pile',label:'除外札',icon:'🪦',source:'札を除外する札'},
 {id:'hp',label:'HP損失',icon:'🩸',source:'自傷する札'}
]);
const PREREQ_RACES=Object.freeze([{id:'spirit',name:'精霊'},{id:'beast',name:'幻獣'},{id:'undead',name:'不死者'},{id:'machine',name:'機械兵'},{id:'dragon',name:'竜'}]);
const PREREQ_NOUN=Object.freeze({debt:'借金',poison:'毒',heat:'熱',frost:'凍結',charge:'(?:蓄電|充電)',omen:'予兆',rift:'裂隙',shield:'盾'});
const PREREQ_DRAWS=7;            // opening 5 + two draws: the window in which a starter must arrive
const PREREQ_LIVE_TARGET=.7;     // wanted chance that at least one starter is inside that window
const PREREQ_SAMPLES=1200;       // deterministic Monte Carlo sample count
const PREREQ_DESTRUCTIVE=Object.freeze(['世界の再起動','反転世界','全財産ベット','最後の保険金','共倒れ条約']);

function prereqLabel(kind){
 const direct=PREREQ_KINDS.find(k=>k.id===kind);if(direct)return direct;
 const race=String(kind).startsWith('minion:')?PREREQ_RACES.find(r=>r.id===kind.slice(7)):null;
 return race?{id:kind,label:race.name,icon:'🐾',source:race.name+'を召喚する札'}:{id:kind,label:String(kind),icon:'•',source:''};
}

// ---- classification -------------------------------------------------------------------
function prereqClauses(desc){
 const out=[],soft=/なければ|それ以外|いなければ|できなければ|ない場合/.test(String(desc||''));
 for(const sentence of String(desc||'').split('。')){
  let subject='self';
  for(const raw of sentence.split('、')){
   const text=raw.trim();if(!text)continue;
   if(/双方/.test(text))subject='both';
   else if(/敵(?:に|へ|の)/.test(text)&&!/自分/.test(text))subject='enemy';
   else if(/自分/.test(text))subject='self';
   out.push({text,subject,soft});
  }
 }
 return out;
}
const prereqCache=new Map();
function cardPrereqs(card){
 if(!card)return{needs:[],makes:[],dependent:[],mana:false};
 if(prereqCache.has(card.id))return prereqCache.get(card.id);
 const needs=new Set(),makes=new Set(),desc=String(card.desc||''),clauses=prereqClauses(desc);
 for(const {text,subject,soft} of clauses){
  if(subject==='enemy')continue;
  for(const [kind,noun] of Object.entries(PREREQ_NOUN)){
   if(!new RegExp(noun).test(text))continue;
   if(new RegExp(noun+'は?消費しない').test(text))continue;
   const spend=new RegExp(noun+'[^、。]{0,12}?(?:消費|減らす|減らし|移す)').test(text),
    scale=new RegExp('(?:^|[^＋+0-9])自分の'+noun+'(?:の半分|量|×)|'+noun+'×').test(text);
   if(spend||scale){if(!soft)needs.add(kind);continue;}
   if(new RegExp(noun+'[0-9]|同量の'+noun+'|[0-9]の'+noun+'|(?:消費量|合計量|その量|減少量|削った量)[^、。]{0,8}'+noun+'|自分に[^、。]{0,6}'+noun+'|'+noun+'を[0-9]*得').test(text))makes.add(kind);
  }
  if(/生贄|[0-9]体につき|召喚体の|眷属の|眷属×|眷属を/.test(text)){if(!soft)needs.add('minion');}
  else if(/眷属(?:[0-9]|$|（)|[0-9]体を?召喚|(?:精霊|幻獣|不死者|機械兵|竜)[0-9]*体?を召喚|召喚[0-9]体/.test(text))makes.add('minion');
  for(const race of PREREQ_RACES){
   if(!soft&&new RegExp(race.name+'[^、。]{0,8}(?:生贄|体につき)').test(text))needs.add('minion:'+race.id);
   if(new RegExp(race.name+'[0-9]*体?を召喚').test(text))makes.add('minion:'+race.id);
  }
  if(!soft&&/除外の最後の|除外枚数|除外の枚数|除外した枚数×/.test(text))needs.add('pile');
  if(/(?:手札|山札の上)[^、。]{0,10}除外|除外できたら|[0-9]+枚を除外/.test(text))makes.add('pile');
  if(!soft&&/(?:失った|減った|減少)HP|HPを失うたび/.test(text)&&!/[0-9][＋+][^、。]*(?:失った|減った)HP/.test(text))needs.add('hp');
  if(/強制[0-9]+自傷|自傷|自分に強制[0-9]|自分のHPを[^、。]*(?:変更|切り下げ|1に)/.test(text))makes.add('hp');
 }
 if(typeof X!=='undefined'&&card.type===X)makes.add('pile'); // exhaust cards exile themselves when used
 for(const race of card.summonRaces||[])if(PREREQ_RACES.some(r=>r.id===race)&&makes.has('minion'))makes.add('minion:'+race);
 const dependent=[...needs].filter(kind=>!makes.has(kind)&&!(kind.startsWith('minion:')&&makes.has('minion')));
 const mana=/(?:最後に|その後、)?魔力[+＋]?[0-9]+/.test(desc)&&!/魔力[-−－]|魔力[0-9]+(?:を)?(?:支払|消費)|魔力減/.test(desc);
 const result={needs:[...needs],makes:[...makes],dependent,mana};
 prereqCache.set(card.id,result);return result;
}

// Live-state check, shared with the in-battle draw logic. `a` is a fighter object.
function prereqMet(a,kind){
 if(!a)return false;
 if(kind.startsWith('minion:'))return (a.tribes?.[kind.slice(7)]||0)>0;
 switch(kind){
  case'minion':return (a.minions||0)>0;
  case'shield':return (a.shield||0)>0||(a.armor||0)>0;
  case'pile':return Array.isArray(a.exile)&&a.exile.length>0;
  case'hp':return (a.damageTaken||0)>0||(a.loss||0)>0||(a.hp||0)<(a.max||0);
  default:return (a[kind]||0)>0;
 }
}
// Kinds a card needs that are currently missing and that the card cannot create itself.
function cardStuck(a,cardOrId){
 const card=typeof cardOrId==='number'?cards[cardOrId]:cardOrId,info=cardPrereqs(card);
 return info.dependent.filter(kind=>!prereqMet(a,kind));
}

// ---- probability helpers -----------------------------------------------------------------
function chanceAtLeastOne(total,special,draws){
 total=Math.max(0,Math.floor(total));special=Math.max(0,Math.min(total,Math.floor(special)));draws=Math.max(0,Math.min(total,Math.floor(draws)));
 if(!special||!draws)return 0;if(total-special<draws)return 1;
 let none=1;for(let i=0;i<draws;i++)none*=(total-special-i)/(total-i);
 return Math.max(0,Math.min(1,1-none));
}
function startersWanted(total,dependents){
 if(!dependents)return 0;
 const draws=Math.min(PREREQ_DRAWS,total);
 if(dependents<=2)return 1;
 let k=1;while(k<total&&chanceAtLeastOne(total,k,draws)<PREREQ_LIVE_TARGET)k++;
 return Math.max(k,Math.ceil(dependents/3));
}
function prereqSeed(ids){let h=2166136261;for(const id of ids){h^=id+1;h=Math.imul(h,16777619)>>>0;}return h||1;}
function prereqRandom(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}

// ---- analysis ----------------------------------------------------------------------------
function analyzeDeck(ids,options={}){
 const list=(Array.isArray(ids)?ids:[]).filter(id=>Number.isInteger(id)&&cards[id]),n=list.length;
 const stats={size:n,avgCost:0,curve:[0,0,0,0,0,0],types:{},roles:{setup:0,payoff:0,support:0},themes:{},kinds:[],issues:[],manaSources:0,openPlayable:0,openStarter:0,resonance:0,stuck:0,scores:{stability:0,power:0,total:0},unavailable:[]};
 if(!n)return stats;
 const infos=list.map(id=>cardPrereqs(cards[id]));let costSum=0;
 for(let i=0;i<n;i++){
  const c=cards[list[i]];costSum+=c.cost;stats.curve[Math.min(5,c.cost)]++;
  stats.types[c.type]=(stats.types[c.type]||0)+1;stats.roles[c.role||'support']=(stats.roles[c.role||'support']||0)+1;
  stats.themes[c.theme]=(stats.themes[c.theme]||0)+1;if(infos[i].mana)stats.manaSources++;
 }
 stats.avgCost=+(costSum/n).toFixed(2);
 const kindIds=new Set();for(const info of infos){info.needs.forEach(k=>kindIds.add(k));}
 const order=[...PREREQ_KINDS.map(k=>k.id),...PREREQ_RACES.map(r=>'minion:'+r.id)];
 for(const kind of order){
  if(!kindIds.has(kind))continue;
  let producers=0,dependents=0,selfFed=0;
  for(const info of infos){
   const makes=info.makes.includes(kind),needs=info.needs.includes(kind);
   if(makes)producers++;
   if(needs&&makes)selfFed++;
   else if(needs&&info.dependent.includes(kind))dependents++;
  }
  if(!dependents)continue;
  const wanted=startersWanted(n,dependents),live=chanceAtLeastOne(n,producers,Math.min(PREREQ_DRAWS,n)),label=prereqLabel(kind);
  stats.kinds.push({kind,label:label.label,icon:label.icon,source:label.source,producers,dependents,selfFed,wanted,missing:Math.max(0,wanted-producers),live:+live.toFixed(3),status:producers===0?'none':producers<wanted?'low':'ok'});
 }
 const rand=prereqRandom(prereqSeed(list)),hand=Math.min(5,n),window=Math.min(PREREQ_DRAWS,n);
 let playable=0,starter=0,reso=0,stuckSum=0;
 const pool=list.map((_,i)=>i);
 for(let s=0;s<PREREQ_SAMPLES;s++){
  for(let i=0;i<window;i++){const j=i+Math.floor(rand()*(n-i));const t=pool[i];pool[i]=pool[j];pool[j]=t;}
  let ok=false,st=false;const typesSeen=new Set(),made=new Set();
  for(let i=0;i<window;i++){const info=infos[pool[i]],c=cards[list[pool[i]]];typesSeen.add(c.type);for(const k of info.makes)made.add(k);if(i<hand){if(c.cost<=3)ok=true;if(info.makes.length||c.role==='setup')st=true;}}
  let stuck=0;
  for(let i=0;i<window;i++){const info=infos[pool[i]];if(info.dependent.some(k=>!made.has(k)&&!(k.startsWith('minion:')&&made.has('minion'))))stuck++;}
  if(ok)playable++;if(st)starter++;if(typesSeen.size>=3)reso++;stuckSum+=stuck/window;
 }
 stats.openPlayable=+(playable/PREREQ_SAMPLES).toFixed(3);stats.openStarter=+(starter/PREREQ_SAMPLES).toFixed(3);stats.resonance=+(reso/PREREQ_SAMPLES).toFixed(3);stats.stuck=+(stuckSum/PREREQ_SAMPLES).toFixed(3);
 // Scores are transparent heuristics, not win predictions (see docs/deck-analysis.md).
 const curveScore=Math.max(0,Math.min(1,1-(stats.avgCost-1.6)/1.6));
 stats.scores.stability=Math.round(100*(.3*stats.openPlayable+.3*(1-Math.min(1,stats.stuck*4))+.2*stats.openStarter+.1*stats.resonance+.1*curveScore));
 const setupShare=stats.roles.setup/n,payoffShare=stats.roles.payoff/n,balance=1-Math.min(1,(Math.abs(setupShare-.33)+Math.abs(payoffShare-.37))/.5);
 const finishers=list.filter(id=>cards[id].role==='payoff'&&cards[id].cost>=2).length,topTheme=Math.max(...Object.values(stats.themes))/n;
 stats.scores.power=Math.round(100*(.35*balance+.3*Math.min(1,finishers/3)+.35*Math.max(0,Math.min(1,(topTheme-.2)/.4))));
 stats.scores.total=Math.round(stats.scores.stability*.6+stats.scores.power*.4);
 // advice
 for(const k of stats.kinds){
  if(k.status==='none')stats.issues.push({severity:'high',kind:k.kind,text:k.icon+k.label+'を使う札が'+k.dependents+'枚あるのに、'+k.label+'を作れる札が0枚です。'});
  else if(k.status==='low')stats.issues.push({severity:'mid',kind:k.kind,text:k.icon+k.label+'を使う札'+k.dependents+'枚に対して、起点の札が'+k.producers+'枚（目安'+k.wanted+'枚）。序盤に使えない札が出やすくなります。'});
 }
 const manaHungry=list.filter(id=>/魔力を(?:全て|すべて)(?:支払|消費)|支払った魔力|残り魔力|余った魔力|魔力[0-9]+(?:を)?(?:支払|消費)/.test(cards[id].desc||'')).length;
 if(manaHungry>=3&&stats.manaSources<3)stats.issues.push({severity:'info',kind:'mana',text:'魔力を使って強くなる札が'+manaHungry+'枚ありますが、魔力を増やす札は'+stats.manaSources+'枚です。序盤は魔力上限が低いので、「起点補完篇II」の魔力補給札（魔力を得る・次の自ターン魔力+）が助けになります。'});
 if(stats.avgCost>2.4)stats.issues.push({severity:'mid',kind:'curve',text:'平均コスト'+stats.avgCost+'は重めです。魔力が少ない序盤に動けない恐れがあります。'});
 if(stats.openPlayable<.9)stats.issues.push({severity:'mid',kind:'curve',text:'初手に魔力3以下で使える札がない確率が'+Math.round((1-stats.openPlayable)*100)+'%あります。'});
 if(Object.keys(stats.types).length<3)stats.issues.push({severity:'info',kind:'resonance',text:'カードタイプが少なく、共鳴（異なる3タイプ）を狙いにくい構成です。'});
 if(n<20)stats.issues.push({severity:'info',kind:'size',text:'20枚未満です。対戦には20〜40枚が必要です。'});
 stats.issues.sort((a,b)=>({high:0,mid:1,info:2}[a.severity]-{high:0,mid:1,info:2}[b.severity]));
 return stats;
}

// ---- recommendations and automatic repair --------------------------------------------------
let prereqIndexCache=null;
function prereqIndex(){
 if(prereqIndexCache&&prereqIndexCache.size===cards.length)return prereqIndexCache.map;
 const map=new Map();
 for(const c of cards){const info=cardPrereqs(c);for(const k of info.makes){if(!map.has(k))map.set(k,[]);map.get(k).push(c.id);}}
 prereqIndexCache={size:cards.length,map};return map;
}
function prereqSafeStarter(card){
 if(!card||card.cost>2||card.type===(typeof U!=='undefined'?U:'呪い'))return false;
 return !PREREQ_DESTRUCTIVE.includes(card.name)&&!/HPを[0-9]+にする|敗北|全財産/.test(card.desc||'');
}
function prereqCandidates(kind,ids,allowed,themes=[]){
 const have=new Set(ids),pool=(prereqIndex().get(kind)||[]).map(id=>cards[id]).filter(c=>c&&!have.has(c.id)&&prereqSafeStarter(c)&&(!allowed||allowed(c)));
 const themeRank=c=>{const i=themes.indexOf(c.theme);return i<0?9:i;},selfNeeds=c=>cardPrereqs(c).dependent.length;
 return pool.sort((a,b)=>themeRank(a)-themeRank(b)||selfNeeds(a)-selfNeeds(b)||(a.role==='setup'?0:1)-(b.role==='setup'?0:1)||a.cost-b.cost||a.id-b.id);
}
function deckThemeOrder(stats){return Object.entries(stats.themes).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1)).map(([theme])=>theme);}

// For the deck screen: concrete swaps/additions using owned cards, plus honest "you have no source" notes.
function recommendDeckFixes(ids,options={}){
 const stats=analyzeDeck(ids),owned=options.owned instanceof Set?options.owned:null,limit=options.limit||40,themes=deckThemeOrder(stats);
 const fixes=[],unavailable=[],list=ids.filter(id=>cards[id]);
 const removable=id=>cardPrereqs(cards[id]).makes.length===0,taken=new Set();
 const stuckRank=(id,kind)=>{const dep=cardPrereqs(cards[id]).dependent;return dep.includes(kind)?0:dep.length?1:2;};
 for(const k of stats.kinds.filter(k=>k.missing>0)){
  const own=prereqCandidates(k.kind,list,card=>!owned||owned.has(card.id),themes).filter(c=>!taken.has(c.id));
  if(!own.length){
   const craftable=prereqCandidates(k.kind,list,card=>!!owned&&!owned.has(card.id),themes).slice(0,2).map(c=>c.id);
   unavailable.push({kind:k.kind,label:k.label,icon:k.icon,craftable});continue;
  }
  for(const card of own.slice(0,Math.min(2,k.missing))){
   taken.add(card.id);
   // Keep the player's size and chosen payoffs: swap out the most neutral card, never a payoff of this kind.
   const victims=list.filter(id=>!taken.has(id)&&removable(id)&&stuckRank(id,k.kind)>0).sort((x,y)=>stuckRank(y,k.kind)-stuckRank(x,k.kind)||(cards[y].role==='support'?1:0)-(cards[x].role==='support'?1:0)||cards[y].cost-cards[x].cost||y-x);
   const victim=victims.length&&list.length>=Math.max(20,Math.min(limit,list.length))?victims[0]:null;
   if(victim!==null)taken.add(victim);
   fixes.push({kind:k.kind,label:k.label,icon:k.icon,add:card.id,remove:victim,reason:k.icon+k.label+'の起点を補う'});
  }
 }
 return {stats,fixes,unavailable};
}

// Used by automatic deck building. Locked ids (core combo, essentials, engine) are never removed.
function repairDeckPrereqs(ids,options={}){
 const allowed=options.allowed||(()=>true),locked=new Set(options.locked||[]),random=typeof options.random==='function'?options.random:null;
 let out=[...ids];const unfixable=new Set(),report={added:[],removed:[],unfixable:[]};
 for(let guard=0;guard<10;guard++){
  const stats=analyzeDeck(out),themes=deckThemeOrder(stats);
  const need=stats.kinds.filter(k=>k.missing>0&&!unfixable.has(k.kind)).sort((a,b)=>(a.producers===0?0:1)-(b.producers===0?0:1)||b.missing-a.missing||(a.kind<b.kind?-1:1))[0];
  if(!need)break;
  const candidates=prereqCandidates(need.kind,out,allowed,themes);
  if(!candidates.length){unfixable.add(need.kind);report.unfixable.push(need.kind);continue;}
  const pick=random&&candidates.length>1?candidates[Math.floor(random()*Math.min(3,candidates.length))]:candidates[0];
  const kindsNeeded=new Set(stats.kinds.map(k=>k.kind)),sole=id=>{const m=cardPrereqs(cards[id]).makes.filter(k=>kindsNeeded.has(k));return m.some(k=>stats.kinds.find(s=>s.kind===k).producers<=1);};
  const victims=out.filter(id=>!locked.has(id)&&!sole(id)&&!cardPrereqs(cards[id]).makes.includes(need.kind)).sort((a,b)=>{
   const rank=id=>{const info=cardPrereqs(cards[id]);const stuck=info.dependent.some(k=>stats.kinds.some(s=>s.kind===k&&s.status!=='ok'));return stuck?0:info.dependent.length?1:cards[id].role==='support'?2:3;};
   return rank(a)-rank(b)||cards[b].cost-cards[a].cost||b-a;});
  if(!victims.length){unfixable.add(need.kind);report.unfixable.push(need.kind);continue;}
  const victim=victims[0];out=out.map(id=>id===victim?pick.id:id);report.added.push(pick.id);report.removed.push(victim);
 }
 out.report=report;return out;
}

// ---- deck screen UI ----------------------------------------------------------------------
function deckAnalysisMeter(value,label,tone){
 const v=Math.max(0,Math.min(100,Math.round(value)));
 return '<div class="da-meter da-'+tone+'"><div class="da-meter-head"><span>'+label+'</span><b>'+v+'</b></div><div class="da-track" role="img" aria-label="'+label+' '+v+'点"><i style="width:'+v+'%"></i></div></div>';
}
function deckAnalysisHTML(ids,owned){
 const rec=recommendDeckFixes(ids,{owned}),s=rec.stats,esc2=typeof esc==='function'?esc:t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 if(!s.size)return '<p class="da-empty">カードを入れると、ここに診断が表示されます。</p>';
 const peak=Math.max(1,...s.curve),curve=s.curve.map((n,i)=>'<span class="da-bar" title="コスト'+(i===5?'5以上':i)+'：'+n+'枚"><i style="height:'+Math.round(100*n/peak)+'%"></i><b>'+(i===5?'5+':i)+'</b></span>').join('');
 const typeChips=Object.entries(s.types).sort((a,b)=>b[1]-a[1]).map(([t,n])=>'<span class="da-chip">'+esc2(t)+' '+n+'</span>').join('');
 const rows=s.kinds.map(k=>'<li class="da-kind da-'+k.status+'"><span class="da-kind-name">'+k.icon+' '+esc2(k.label)+'</span><span class="da-kind-count" title="要求する札 '+k.dependents+'枚／作れる札 '+k.producers+'枚">要求 '+k.dependents+' ／ 起点 '+k.producers+'</span><span class="da-track da-mini" role="img" aria-label="序盤に起点が揃う確率 '+Math.round(k.live*100)+'%"><i style="width:'+Math.round(k.live*100)+'%"></i></span><b>'+Math.round(k.live*100)+'%</b></li>').join('');
 const issues=s.issues.slice(0,4).map(i=>'<li class="da-issue da-'+i.severity+'">'+esc2(i.text)+'</li>').join('')||'<li class="da-issue da-good">大きな弱点は見つかりませんでした。</li>';
 const fixes=rec.fixes.map(f=>{const add=cards[f.add],rem=f.remove!=null?cards[f.remove]:null;return '<li class="da-fix"><span>'+f.icon+' <strong>'+esc2(add.name)+'</strong>'+(rem?' ⇄ '+esc2(rem.name):'')+'<small>'+esc2(add.desc)+'</small></span><button type="button" class="btn-secondary" data-deck-fix="'+f.add+'"'+(rem?' data-deck-fix-remove="'+f.remove+'"':'')+'>'+(rem?'入れ替える':'追加')+'</button></li>';}).join('');
 const none=rec.unavailable.map(u=>{const craft=u.craftable.map(id=>'<button type="button" class="da-link" data-inspect="'+id+'">'+esc2(cards[id].name)+'（欠片'+RARITIES[cards[id].rarity].craft+'）</button>').join('、');return '<li class="da-fix da-warn"><span>'+u.icon+' 所持カードに<strong>'+esc2(u.label)+'</strong>を作れる札がありません。'+(craft?'<small>作成候補：'+craft+'</small>':'')+'</span></li>';}).join('');
 return '<div class="da-grid">'+deckAnalysisMeter(s.scores.stability,'安定性','stab')+deckAnalysisMeter(s.scores.power,'構成の強さ','power')+
  '<div class="da-facts"><span>平均コスト <b>'+s.avgCost+'</b></span><span>初手で動ける <b>'+Math.round(s.openPlayable*100)+'%</b></span><span>前提待ちの手札 <b>'+Math.round(s.stuck*100)+'%</b></span></div></div>'+
  '<ul class="da-issues">'+issues+'</ul>'+(fixes||none?'<ul class="da-fixes">'+fixes+none+'</ul>':'')+
  '<details class="da-details"><summary>詳細な内訳</summary><div class="da-curve" aria-label="魔力コスト分布">'+curve+'</div><div class="da-chips">'+typeChips+'</div>'+(rows?'<ul class="da-kinds">'+rows+'</ul>':'<p class="da-empty">前提を必要とする札はありません。</p>')+
  '<p class="da-note">前提は効果文から推定した目安です。確率は序盤7枚の中に起点が1枚以上ある割合です。</p></details>';
}
function renderDeckAnalysis(){
 if(typeof document==='undefined')return;
 const host=document.getElementById('deck-analysis');if(!host||typeof draft==='undefined')return;
 const owned=typeof profile!=='undefined'&&profile?new Set(profile.owned):null;
 host.innerHTML=deckAnalysisHTML(draft,owned);
}
function deckAnalysisClick(el){
 if(el.dataset.deckFix===undefined||typeof toggleDraft!=='function')return false;
 const add=Number(el.dataset.deckFix),remove=el.dataset.deckFixRemove===undefined?null:Number(el.dataset.deckFixRemove);
 if(remove!==null&&draft.includes(remove))toggleDraft(remove);
 if(!draft.includes(add))toggleDraft(add);
 return true;
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',event=>{const el=event.target.closest?.('[data-deck-fix]');if(el)deckAnalysisClick(el);});
