/* Enemy archetypes, boss rules and AI preferences.
 * Battle math stays in engine.js. This file only (a) decides who you meet,
 * (b) gives each enemy a small identity and AI taste, and (c) implements boss
 * rules through hooks the engine calls. Everything stored on the battle is
 * plain JSON: battle.enemyProfile = {id, boss, phase, traits, n}.
 */
const ENEMY_BOSS_EVERY=5;
// weights: extra AI value per point of a resource (self = enemy's own, foe = yours).
const ENEMY_ARCHETYPES=[
 {id:'alchemist',name:'毒の錬金師',icon:'🧪',theme:'poison',themes:['poison','heal'],hint:'毒を撒き、受けた毒は盾に変える',trait:'ターン開始時、自分の毒を盾に変える',
  weights:{foe:{poison:1.1,weak:.5},self:{toxicArmor:2}},apply:a=>{a.toxicArmor=1;},counter:d=>1-Math.min(1,d.heal*6)},
 {id:'usurer',name:'借金の金貸し',icon:'⚖️',theme:'debt',themes:['debt','energy'],hint:'借金を押し付け、返済で力を得る',trait:'借金の返済で攻撃が上がる',
  weights:{foe:{debt:1.3,tax:.8},self:{interest:2}},apply:a=>{a.interest=1;},counter:d=>Math.min(1,d.cost/3)},
 {id:'fortress',name:'要塞の番人',icon:'🛡️',theme:'shield',themes:['shield','heal'],hint:'毎ターン盾を積み、固い守りから反撃',trait:'自分のターン開始時に盾4',
  weights:{self:{shield:.32,armor:1}},apply:a=>{rule(a,'start','shield',4);},counter:d=>Math.min(1,d.attack*2)},
 {id:'summoner',name:'幻獣使い',icon:'🦊',theme:'summon',themes:['summon','chain'],hint:'眷属を育て、数で押し切る',trait:'幻獣1体を連れて開始',
  weights:{self:{minions:2.2}},apply:a=>{summon(a,'beast',1);},counter:d=>1-Math.min(1,d.defense*4)},
 {id:'bomber',name:'時限爆弾屋',icon:'💣',theme:'bomb',themes:['bomb','heat'],hint:'爆弾と熱を仕込み、時間差で削る',trait:'HPを失うと盾4',
  weights:{foe:{bomb:4,heat:.6},self:{insurance:2}},apply:a=>{a.insurance=1;},counter:d=>1-Math.min(1,d.defense*4)},
 {id:'vampire',name:'魔力の吸血鬼',icon:'🩸',theme:'blood',themes:['blood','energy'],hint:'傷を力に変え、魔力を食らう',trait:'HPを失うと攻撃+1',
  weights:{self:{masochism:2,energy:1,regen:.8},foe:{frost:.6}},apply:a=>{a.masochism=1;},counter:d=>Math.min(1,d.cost/3)},
 {id:'glacier',name:'氷結の演算者',icon:'❄️',theme:'frost',themes:['frost','charge'],hint:'凍結を重ね、魔力と手札を奪う',trait:'攻撃するたび、あなたは凍結+1',
  weights:{foe:{frost:1.1,freeze:1,tax:.8}},apply:a=>{rule(a,'attack','frost',1,'enemy');},counter:d=>Math.min(1,d.cost/3)},
 {id:'seer',name:'予言の司書',icon:'🔮',theme:'omen',themes:['omen','chain'],hint:'予兆を積み、未来の手を読み切る',trait:'自分のターン開始時に予兆+1',
  weights:{self:{omen:.9,charge:.5}},apply:a=>{rule(a,'start','omen',1);},counter:d=>1-Math.min(1,d.draw*5)}
];
const ENEMY_BOSSES=[
 {id:'warden',name:'銀の審判者',icon:'⚔️',hint:'同じ種類の札は通さない',
  rule1:'同じタイプのカードを続けて使うたび、ボスは盾6。',rule2:'第二形態：自分のターン開始時に反射8。最初の攻撃を跳ね返す。'},
 {id:'debtking',name:'借財の王',icon:'👑',hint:'偶数ラウンドに借金を課す',
  rule1:'偶数ラウンドの開始時、あなたに借金3。',rule2:'第二形態：毎ラウンド借金+4。ボスの開始時、あなたの借金×2のHPを回収（最大12）。'},
 {id:'chronicler',name:'時の傍観者',icon:'⏳',hint:'重い札は時間を奪う',
  rule1:'コスト3以上のカードを使うたび、あなたの次ターンの魔力-1。',rule2:'第二形態：3ラウンドごとにあなたはドロー減1。'},
 {id:'marshal',name:'骨の指揮官',icon:'💀',hint:'不死者を従え、号令で砕く',
  rule1:'不死者2体を連れて開始。',rule2:'第二形態：竜1体を召喚し盾10。ボスの開始時に不死者を1体生贄にして5の強制ダメージ。'},
 {id:'devourer',name:'星喰らい',icon:'🌑',hint:'使わず余らせた魔力を喰う',
  rule1:'あなたが魔力3以上を残してターンを終えると、ボスの攻撃+2（上限+10）。',rule2:'第二形態：ボスの開始時、あなたの次ターンの魔力-1。'},
 {id:'voidking',name:'虚無の王',icon:'🕳️',hint:'共鳴を許さず、一度だけ倒れない',
  rule1:'あなたが共鳴するたび、ボスはHP4回復。',rule2:'第二形態：盾12。通常の致死ダメージを一度だけ耐える。'}
];
const ENEMY_ARCHETYPE_IDS=ENEMY_ARCHETYPES.map(x=>x.id),ENEMY_BOSS_IDS=ENEMY_BOSSES.map(x=>x.id);
function enemyArchetype(id){return ENEMY_ARCHETYPES.find(x=>x.id===id)||null;}
function enemyBoss(id){return ENEMY_BOSSES.find(x=>x.id===id)||null;}
function isBossStage(stage){return Number.isInteger(stage)&&stage>0&&stage%ENEMY_BOSS_EVERY===0;}
function bossForStage(stage){return isBossStage(stage)?ENEMY_BOSSES[(stage/ENEMY_BOSS_EVERY-1)%ENEMY_BOSSES.length]:null;}
// Fractions (0..1) of the player's deck, used only to bias who shows up.
function enemyDeckProfile(ids){
 const list=(Array.isArray(ids)?ids:[]).map(id=>cards[id]).filter(Boolean),n=Math.max(1,list.length),frac=f=>list.filter(f).length/n;
 return{size:list.length,attack:frac(c=>c.type===A),defense:frac(c=>c.type===D||/盾/.test(c.desc)),heal:frac(c=>/回復|再生/.test(c.desc)),draw:frac(c=>/ドロー|引く/.test(c.desc)),cost:list.reduce((s,c)=>s+c.cost,0)/n};
}
// Counter-picks are likelier, never certain: weight is 1..3, plus a bonus for a matching theme.
function enemyArchetypeWeights(stage,playerDeck,theme){
 const d=enemyDeckProfile(playerDeck);
 return ENEMY_ARCHETYPES.map(a=>{let counter=0;try{counter=Math.max(0,Math.min(1,a.counter(d)));}catch{}return{id:a.id,weight:1+2*counter+(a.theme===theme?2:0)};});
}
function pickEnemyArchetype(stage,playerDeck,theme,random=Math.random){
 if(stage<=1)return 'alchemist';
 const list=enemyArchetypeWeights(stage,playerDeck,theme),total=list.reduce((s,x)=>s+x.weight,0);let roll=random()*total;
 for(const x of list){roll-=x.weight;if(roll<0)return x.id;}return list[list.length-1].id;
}
// The only object stored on the battle. Unknown ids are dropped, so saved data can't smuggle in new behaviour.
function sanitizeEnemyProfile(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
 const id=ENEMY_ARCHETYPE_IDS.includes(raw.id)?raw.id:'',boss=ENEMY_BOSS_IDS.includes(raw.boss)?raw.boss:'';
 if(!id&&!boss)return null;
 return{id:id||'fortress',boss,phase:raw.phase===2&&boss?2:1,traits:raw.traits!==false,n:Number.isFinite(raw.n)?Math.max(0,Math.min(999,Math.floor(raw.n))):0};
}
function chooseEnemyProfile(stage,playerDeck,theme,random=Math.random){
 const boss=bossForStage(stage);
 return sanitizeEnemyProfile({id:pickEnemyArchetype(stage,playerDeck,theme,random),boss:boss?boss.id:'',traits:stage>=3});
}
function enemyProfileInfo(profile=battle?.enemyProfile){
 const pr=sanitizeEnemyProfile(profile);if(!pr)return null;
 const arch=enemyArchetype(pr.id),boss=enemyBoss(pr.boss);
 return{archetype:arch,boss,phase:pr.phase,name:boss?boss.name:arch.name,icon:boss?boss.icon:arch.icon,hint:boss?boss.hint:arch.hint};
}
// Replace a few non-defensive cards with the archetype's themes so each enemy plays like itself.
function tiltEnemyDeck(ids,profile,stage,random=Math.random){
 const pr=sanitizeEnemyProfile(profile),arch=pr&&enemyArchetype(pr.id);if(!arch||stage<3)return ids;
 const cap=stage<4?400:cards.length,out=[...ids],have=new Set(out),pool=cards.filter(c=>c.id<cap&&arch.themes.includes(c.theme)&&!have.has(c.id));
 const swappable=[];out.forEach((id,i)=>{const c=cards[id];if(c&&c.type!==D&&c.cost>0)swappable.push(i);});
 const swaps=Math.min(6,swappable.length,pool.length);
 for(let k=0;k<swaps;k++){
  const slot=swappable.splice(Math.floor(random()*swappable.length),1)[0],pick=pool.splice(Math.floor(random()*pool.length),1)[0];
  out[slot]=pick.id;
 }
 return out;
}
function applyEnemyProfile(raw,stage){
 const pr=sanitizeEnemyProfile(raw);if(!pr||!battle||!e)return null;
 battle.enemyProfile=pr;
 const arch=enemyArchetype(pr.id),boss=enemyBoss(pr.boss);
 if(pr.traits&&arch)arch.apply(e);
 if(boss){
  e.max=e.hp=clamp(Math.floor(e.max*1.15),1,COMBAT_INTEGER_MAX);
  if(boss.id==='marshal')summon(e,'undead',2);
  normalize(e);
 }
 return pr;
}
function enemyAIDepth(){const pr=battle?.enemyProfile;return pr&&(battle.stage>=4||battle.difficulty>=2)?2:1;}
// Extra, archetype-flavoured value on top of valueState. Also a shared "stay alive" urge.
function enemyAIBias(me,foe){
 const pr=battle?.enemyProfile;if(!pr||me!==e)return 0;
 const arch=enemyArchetype(pr.id);let s=0;
 if(arch){for(const [k,w] of Object.entries(arch.weights.self||{}))s+=w*(me[k]||0);for(const [k,w] of Object.entries(arch.weights.foe||{}))s+=w*(foe[k]||0);}
 if(me.hp<=Math.max(18,Math.min(40,(foe.power+foe.focus)*2+14)))s+=.8*me.hp+.2*Math.min(me.shield,35);
 return s;
}

/* ---- boss hooks (called by engine.js only when battle.enemyProfile.boss is set) ---- */
function bossLog(text){log('【'+bossName()+'】'+text);}
function bossName(){return enemyBoss(battle?.enemyProfile?.boss)?.name||'';}
function bossActive(){const pr=battle?.enemyProfile;return !!(pr&&pr.boss&&e&&e.hp>0&&p&&p.hp>0);}
// One-time effects of entering the second form (also used by trials that start in it).
function bossPhase2Effects(id){
 if(id==='marshal'){summon(e,'dragon',1);gain(e,'shield',10);}
 else if(id==='voidking'){gain(e,'shield',12);e.guard=1;}
}
function bossCheckPhase(){
 const pr=battle?.enemyProfile;if(!pr||!pr.boss||pr.phase!==1||!e||e.hp<=0||e.hp>e.max/2)return;
 pr.phase=2;const boss=enemyBoss(pr.boss);log('【'+boss.name+'】第二形態：'+boss.rule2);
 bossPhase2Effects(pr.boss);
}
// After a card the player used (a===p).
function bossAfterCard(a,b,c){
 if(!bossActive()||a!==p)return;
 const id=battle.enemyProfile.boss;
 if(id==='warden'&&a.combo>=2){gain(e,'shield',6);bossLog('同種の連打を弾く。盾+6');}
 else if(id==='chronicler'&&c.cost>=3){gain(a,'tax',1);bossLog('重い札が時間を奪う。次の魔力-1');}
}
function bossAfterResonance(a){
 if(!bossActive()||a!==p||battle.enemyProfile.boss!=='voidking')return;
 const healed=heal(e,4);if(healed)bossLog('共鳴を吸い取る。HP+'+healed);
}
function bossTurnEnd(a){
 if(!bossActive()||a!==p||battle.enemyProfile.boss!=='devourer')return;
 const base=e.permanent?.power||0;
 if(a.energy>=3&&e.power<base+10){gain(e,'power',2);bossLog('余った魔力を喰らう。攻撃+2');}
}
// End of begin(a): a's turn setup is done.
function bossTurnStart(a){
 if(!bossActive())return;
 const pr=battle.enemyProfile,id=pr.boss,phase2=pr.phase===2;
 if(a===p){
  if(id==='debtking'){const add=phase2?4:(battle.round%2===0?3:0);if(add){gain(p,'debt',add);bossLog('借金+'+add);}}
  else if(id==='chronicler'&&phase2&&battle.round%3===0){gain(p,'freeze',1);bossLog('時が淀む。ドロー減1');}
  return;
 }
 if(a!==e||!phase2)return;
 if(id==='warden'){e.reflect=8;bossLog('反射8');}
 else if(id==='debtking'){const n=Math.min(12,p.debt*2);if(n){const healed=heal(e,n);if(healed)bossLog('借金を回収。HP+'+healed);}}
 else if(id==='marshal'&&summonCount(e,'undead')>0){sacrifice(e,1,'undead');force(p,5);bossLog('号令。不死者を砕き5の強制ダメージ');}
 else if(id==='devourer'){gain(p,'tax',1);bossLog('星を喰らう。あなたの魔力-1');}
}

/* ---- display helpers (no battle math) ---- */
function enemyDisplayName(){
 const info=enemyProfileInfo();if(!info)return '';
 const theme=THEMES[battle.enemyTheme]?.name||'';
 return info.boss?'BOSS · '+info.boss.name:info.archetype.name+(theme?' · '+theme:'');
}
function enemyInfoHTML(){
 const info=enemyProfileInfo();if(!info)return '';
 const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const arch=info.archetype;let html='<section class="enemy-profile"><h3>'+esc(info.icon)+' '+esc(info.name)+'</h3><p>'+esc(info.hint)+'</p>';
 if(info.boss)html+='<p><strong>固有ルール</strong>　'+esc(info.boss.rule1)+'</p><p class="'+(info.phase===2?'':'muted')+'"><strong>'+(info.phase===2?'発動中':'HP半分で')+'</strong>　'+esc(info.boss.rule2)+'</p>';
 if(battle.enemyProfile.traits!==false&&arch)html+='<p class="muted">傾向：'+esc(arch.trait)+'</p>';
 return html+'</section>';
}
