/* 深淵の試練 (Trial of the Abyss): an endless, opt-in challenge ladder.
 *
 * Design rules (see docs/challenge-design.md):
 *  - The player is never weakened permanently and there is no growth cap. Difficulty is on the
 *    enemy/rule side: every level adds enemy rules, environment hazards and a boss that opens in
 *    its second form. Enemy HP grows only gently (it rides on the existing floor formula).
 *  - Vows are optional self-imposed restrictions. They last for one trial battle only and
 *    raise the reward multiplier (additive, no ceiling).
 *  - Everything stored on the battle is plain JSON, re-derived through sanitizeChallenge(), so a
 *    saved or imported battle can never smuggle in unknown behaviour.
 * Battle math stays in engine.js; it only calls applyChallenge / challengeTurnStart / challengeHas.
 */
// Same technical bound as floor numbers: createBattle() clamps stage to 1..9999.
const CHALLENGE_LEVEL_MAX=9999;
const CHALLENGE_STAGE_BASE=4;
const CHALLENGE_MILESTONE_EVERY=5;
const CHALLENGE_VOWS=Object.freeze([
 {id:'nohold',icon:'✋',name:'手札キープ不可',desc:'「次へキープ」を使えない。',bonus:15},
 {id:'nomull',icon:'🎴',name:'初手交換不可',desc:'最初の手札を引き直せない。',bonus:10},
 {id:'poisoned',icon:'🧪',name:'毒を背負う',desc:'毒4を負って始まる（最初のターン開始時に清算）。',bonus:15},
 {id:'indebted',icon:'⚖️',name:'借金を背負う',desc:'借金6を負って始まる（最初のターン開始時に支払う）。',bonus:15},
 {id:'lowmana',icon:'🌑',name:'魔力の枯渇',desc:'自分のターン開始時、魔力-1。',bonus:25},
 {id:'halfheal',icon:'🥀',name:'癒えぬ傷',desc:'自分の回復量が半分（切り捨て）になる。',bonus:15},
 {id:'fragile',icon:'🕯️',name:'薄氷の身体',desc:'最大HPが半分（切り上げ）で始まる。',bonus:35},
 {id:'elite',icon:'👁️',name:'敵の覚醒',desc:'敵が最初から第二形態のボスとして現れる。',bonus:30}
].map(Object.freeze));
const CHALLENGE_SPECIALS=Object.freeze([
 {id:'marsh',icon:'☣️',name:'毒沼の間',desc:'双方、ターン開始時に毒+1。毒を力に変える構築の腕の見せ所。',bonus:20},
 {id:'vault',icon:'❄️',name:'凍てつく書庫',desc:'双方、ターン開始時に凍結+2。魔力の使い方が試される。',bonus:20},
 {id:'surge',icon:'⚡',name:'魔力の奔流',desc:'双方、ターン開始時に魔力+2。大技の応酬になる。',bonus:20},
 {id:'bastion',icon:'🏰',name:'城塞攻略',desc:'敵が分厚い盾で始まり、毎ターン盾+6。強制ダメージが効く。',bonus:20},
 {id:'hall',icon:'💰',name:'借財の間',desc:'敵は借金の金貸し。敵のターン開始時、あなたに借金+2。',bonus:20}
].map(Object.freeze));
// Environment hazards. The count grows with the level (one per 3 levels, up to all seven)
// and the set rotates with the level, so neighbouring levels feel different.
const CHALLENGE_HAZARDS=Object.freeze([
 {id:'miasma',icon:'☁️',name:'毒霧',text:L=>'あなたのターン開始時、毒+'+Math.ceil(L/3)+'。'},
 {id:'tide',icon:'🌊',name:'魔力の潮汐',text:L=>'偶数ラウンドの開始時、あなたの魔力-'+(1+Math.floor(L/12))+'。'},
 {id:'drought',icon:'🏜️',name:'枯渇の風',text:L=>'3ラウンドごとに、あなたはドロー減+'+(1+Math.floor(L/10))+'。'},
 {id:'levy',icon:'📜',name:'徴税',text:L=>'あなたのターン開始時、借金+'+Math.ceil(L/4)+'。'},
 {id:'scorch',icon:'🔥',name:'灼熱の地',text:L=>'あなたのターン開始時、熱+'+Math.ceil(L/4)+'。'},
 {id:'siege',icon:'🛡️',name:'増援の盾',text:L=>'敵のターン開始時、盾+'+(2+L)+'。'},
 {id:'bloodmoon',icon:'🌙',name:'血月',text:L=>'あなたのターン開始時、'+Math.ceil(L/4)+'の強制ダメージ。'}
].map(Object.freeze));
const CHALLENGE_VOW_IDS=Object.freeze(CHALLENGE_VOWS.map(v=>v.id));
const CHALLENGE_SPECIAL_IDS=Object.freeze(CHALLENGE_SPECIALS.map(s=>s.id));

function challengeInt(value,lo,hi){const n=Number(value);return Number.isFinite(n)?Math.min(hi,Math.max(lo,Math.floor(n))):lo;}
function challengeLevelNumber(value){return challengeInt(value,1,CHALLENGE_LEVEL_MAX);}
function challengeMult100(cfg){
 let total=100;
 for(const id of cfg?.vows||[])total+=CHALLENGE_VOWS.find(v=>v.id===id)?.bonus||0;
 if(cfg?.special)total+=CHALLENGE_SPECIALS.find(s=>s.id===cfg.special)?.bonus||0;
 return total;
}
// The only challenge object stored on a battle. The multiplier is always recomputed.
function sanitizeChallenge(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
 const level=challengeLevelNumber(raw.level);
 const vows=CHALLENGE_VOW_IDS.filter(id=>Array.isArray(raw.vows)&&raw.vows.includes(id));
 const special=CHALLENGE_SPECIAL_IDS.includes(raw.special)?raw.special:'';
 return{level,vows,special,mult:challengeMult100({vows,special})};
}
function challengeHas(id){const c=typeof battle!=='undefined'?battle?.challenge:null;return !!(c&&Array.isArray(c.vows)&&c.vows.includes(id));}
// Enemy HP percent: gentle at the start (Lv.10 = 122%), steeper later (Lv.100 = 500%), no ceiling.
function challengeHPPercent(level){const L=challengeLevelNumber(level);return 100+2*L+Math.floor(L*L/50);}
function challengePowerBonus(level){return Math.floor(challengeLevelNumber(level)/5);}
function challengeStage(level){return Math.min(9999,CHALLENGE_STAGE_BASE+challengeLevelNumber(level));}
function challengeHazardIds(level){
 const L=challengeLevelNumber(level),count=Math.min(CHALLENGE_HAZARDS.length,Math.floor(L/3));
 return Array.from({length:count},(_,i)=>CHALLENGE_HAZARDS[(L-1+i)%CHALLENGE_HAZARDS.length].id);
}
// Who the player meets: a rotating archetype, and from level 3 (or with the 'elite' vow) a boss.
// From level 8 the boss starts in its second form.
function challengeEnemyKit(cfg){
 const c=sanitizeChallenge(cfg);if(!c)return null;
 const L=c.level,elite=c.vows.includes('elite'),withBoss=L>=3||elite;
 const id=c.special==='hall'?'usurer':ENEMY_ARCHETYPE_IDS[(L-1)%ENEMY_ARCHETYPE_IDS.length];
 const boss=withBoss?ENEMY_BOSS_IDS[(L-1)%ENEMY_BOSS_IDS.length]:'';
 return sanitizeEnemyProfile({id,boss,phase:boss&&(L>=8||elite)?2:1,traits:true});
}

/* ---- saved progress: profile.challenge (older saves simply get the defaults) ---- */
function normalizeChallengeState(raw){
 const src=raw&&typeof raw==='object'&&!Array.isArray(raw)&&raw.version===1?raw:{};
 const best=challengeInt(src.best,0,CHALLENGE_LEVEL_MAX);
 const level=Math.min(Math.min(CHALLENGE_LEVEL_MAX,best+1),Math.max(1,challengeInt(src.level,1,CHALLENGE_LEVEL_MAX)));
 const pick=sanitizeChallenge({level,vows:src.vows,special:src.special});
 return{version:1,level,best,wins:challengeInt(src.wins,0,Number.MAX_SAFE_INTEGER),bestVows:challengeInt(src.bestVows,0,CHALLENGE_VOWS.length),vows:pick.vows,special:pick.special};
}
function ensureChallenge(){if(!profile)throw Error('セーブデータを読み込んでください');profile.challenge=normalizeChallengeState(profile.challenge);return profile.challenge;}

/* ---- battle hooks (engine.js calls these only when a trial is active) ---- */
function applyChallenge(raw){
 const c=sanitizeChallenge(raw);if(!c||typeof battle==='undefined'||!battle||!p||!e)return null;
 battle.challenge=c;const L=c.level;
 e.max=e.hp=clamp(Math.floor(e.max*challengeHPPercent(L)/100),1,COMBAT_INTEGER_MAX);
 const bonus=challengePowerBonus(L);if(bonus){e.power=clamp(e.power+bonus,0,COMBAT_INTEGER_MAX);if(e.permanent)e.permanent.power=(e.permanent.power||0)+bonus;}
 gain(e,'shield',4+2*L);
 if(c.special==='bastion')gain(e,'shield',20+4*L);
 if(c.vows.includes('poisoned'))gain(p,'poison',4);
 if(c.vows.includes('indebted'))gain(p,'debt',6);
 if(c.vows.includes('fragile')){p.max=Math.max(1,Math.ceil(p.max/2));p.hp=Math.min(p.hp,p.max);}
 const pr=battle.enemyProfile;
 if(pr&&pr.boss&&pr.phase===2){bossPhase2Effects(pr.boss);log('【'+enemyBoss(pr.boss).name+'】第二形態で現れた：'+enemyBoss(pr.boss).rule2);}
 log('深淵の試練 Lv.'+L+(c.vows.length?'（誓約'+c.vows.length+'）':'')+(c.special?'・'+CHALLENGE_SPECIALS.find(s=>s.id===c.special).name:''));
 normalize(e);normalize(p);return c;
}
function challengeTurnStart(a){
 const c=battle?.challenge;if(!c||!p||!e||(a!==p&&a!==e))return;
 const L=c.level,notes=[];
 if(a===p){
  for(const id of challengeHazardIds(L)){
   if(id==='miasma'){const n=Math.ceil(L/3);gain(p,'poison',n);notes.push('毒+'+n);}
   else if(id==='tide'&&battle.round%2===0){const n=1+Math.floor(L/12);mana(p,-n);notes.push('魔力-'+n);}
   else if(id==='drought'&&battle.round%3===0){const n=1+Math.floor(L/10);gain(p,'freeze',n);notes.push('ドロー減'+n);}
   else if(id==='levy'){const n=Math.ceil(L/4);gain(p,'debt',n);notes.push('借金+'+n);}
   else if(id==='scorch'){const n=Math.ceil(L/4);gain(p,'heat',n);notes.push('熱+'+n);}
   else if(id==='bloodmoon'){const n=Math.ceil(L/4);force(p,n);notes.push('強制'+n);}
  }
  if(c.vows.includes('lowmana')){mana(p,-1);notes.push('魔力-1');}
 }else{
  if(challengeHazardIds(L).includes('siege')){gain(e,'shield',2+L);notes.push('敵の盾+'+(2+L));}
  if(L>=2){const n=1+Math.floor(L/10);mana(e,n);notes.push('敵の魔力+'+n);}
  if(c.special==='bastion')gain(e,'shield',6);
  if(c.special==='hall'){gain(p,'debt',2);notes.push('借金+2');}
 }
 if(c.special==='marsh')gain(a,'poison',1);
 else if(c.special==='vault')gain(a,'frost',2);
 else if(c.special==='surge')mana(a,2);
 if(notes.length)log('【試練】'+notes.join('、'));
}

/* ---- rewards (committed with the usual single profile transaction) ---- */
function challengeRewardPreview(cfg,best=0){
 const c=sanitizeChallenge(cfg);if(!c)return null;
 const L=c.level,scale=n=>Math.floor(n*c.mult/100),first=L>best,milestone=first&&L%CHALLENGE_MILESTONE_EVERY===0;
 let gems=scale(800+60*L),dust=scale(100+8*L),points=scale(4+Math.ceil(L/2));
 if(first){gems+=1500+100*L;dust+=100+10*L;points+=5+Math.ceil(L/5);}
 if(milestone){gems+=3000;points+=10;}
 return{gems,dust,points,first,milestone,mult:c.mult};
}
// Same contract as awardBattle(): throws (battle stays unrewarded) when the save fails,
// and a battle can only ever be rewarded once.
function awardChallengeBattle(){
 if(!battle||!battle.challenge||battle.phase!=='done'||battle.rewarded)return null;
 const c=sanitizeChallenge(battle.challenge),economy=battle.economy||snapshotEconomy(),win=battle.winner==='player';
 const best=normalizeChallengeState(profile.challenge).best,plan=challengeRewardPreview(c,best);
 const xp=win?economy.winXP:economy.lossXP,points=win?plan.points:economy.lossPoints,gems=win?plan.gems:economy.lossGems,dust=win?plan.dust:economy.lossDust;
 profileTransaction(()=>{
  profile.xp=addProgression(profile.xp,xp);profile.points=addProgression(profile.points,points);
  profile.gems=clamp(profile.gems+gems,0,1e9);profile.dust=clamp(profile.dust+dust,0,1e9);
  const next=normalizeChallengeState(profile.challenge);
  if(win){next.wins=addProgression(next.wins,1);next.best=Math.max(next.best,c.level);next.bestVows=Math.max(next.bestVows,c.vows.length);next.level=Math.min(CHALLENGE_LEVEL_MAX,next.best+1);}
  profile.challenge=normalizeChallengeState(next);
 });
 battle.rewarded=true;
 battle.reward={xp,points,gems,dust,trial:false,boss:false,offers:[],challenge:{level:c.level,mult:c.mult,win,first:win&&plan.first,milestone:win&&plan.milestone}};
 return battle.reward;
}

/* ---- display helpers (no battle math) ---- */
function challengeLabel(){const c=battle?.challenge;return c?' · 試練 Lv.'+c.level:'';}
function challengeRuleLines(cfg){
 const c=sanitizeChallenge(cfg);if(!c)return[];
 const L=c.level,lines=['敵のHPは'+challengeHPPercent(L)+'%、攻撃+'+challengePowerBonus(L)+'、盾'+(4+2*L)+'で始まる。'];
 if(L>=2)lines.push('敵のターン開始時、魔力+'+(1+Math.floor(L/10))+'。');
 const kit=challengeEnemyKit(c);
 if(kit?.boss){const boss=enemyBoss(kit.boss);lines.push(boss.name+'が現れる'+(kit.phase===2?'（最初から第二形態）':'（HP半分で第二形態）')+'。');}
 for(const id of challengeHazardIds(L)){const h=CHALLENGE_HAZARDS.find(x=>x.id===id);lines.push(h.icon+' '+h.name+'：'+h.text(L));}
 return lines;
}
function challengeResultText(r){
 const c=r?.challenge;if(!c)return '';
 const win=c.win?'試練 Lv.'+c.level+' クリア':'試練 Lv.'+c.level+' 敗北';
 return ' · '+win+(c.win&&c.mult>100?'（報酬 ×'+(c.mult/100).toFixed(2)+'）':'')+(c.first?' · 初クリア':'')+(c.milestone?' · 節目ボーナス':'');
}
function challengeInfoHTML(){
 const c=battle?.challenge;if(!c)return '';
 const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const vows=c.vows.map(id=>CHALLENGE_VOWS.find(v=>v.id===id)),special=CHALLENGE_SPECIALS.find(s=>s.id===c.special);
 let html='<section class="enemy-profile challenge-profile"><h3>🌀 深淵の試練 Lv.'+c.level+'</h3><ul class="rule-list">'+challengeRuleLines(c).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
 if(special)html+='<p><strong>'+esc(special.icon+' '+special.name)+'</strong>　'+esc(special.desc)+'</p>';
 if(vows.length)html+='<p><strong>受けた誓約</strong>　'+vows.map(v=>esc(v.icon+' '+v.name)).join('、')+'</p>';
 return html+'<p class="muted">報酬倍率 ×'+(c.mult/100).toFixed(2)+'</p></section>';
}
