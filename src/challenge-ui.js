/* 深淵の試練: entry dialog (level, vows, special stage) and the battle start.
 * Selection lives in memory while the dialog is open and is saved with the profile when a trial starts. */
let challengeDraft=null,challengeUIBound=false;

function challengeMaxLevel(){return Math.min(CHALLENGE_LEVEL_MAX,ensureChallenge().best+1);}
function challengeEnsureDraft(){
 const state=ensureChallenge();
 if(!challengeDraft)challengeDraft={level:state.level,vows:[...state.vows],special:state.special};
 challengeDraft.level=Math.min(challengeMaxLevel(),Math.max(1,challengeLevelNumber(challengeDraft.level)));
 return challengeDraft;
}
function challengeEsc(value){return esc(value);}
function challengeChoiceHTML(kind,item,on){
 return '<button type="button" class="challenge-choice'+(on?' is-on':'')+'" data-challenge="'+kind+'" data-id="'+challengeEsc(item.id)+'" aria-pressed="'+(on?'true':'false')+'"><span class="challenge-choice-icon" aria-hidden="true">'+item.icon+'</span><span class="challenge-choice-copy"><strong>'+challengeEsc(item.name)+'</strong><small>'+challengeEsc(item.desc)+'</small></span><span class="challenge-choice-bonus">+'+item.bonus+'%</span></button>';
}
function challengeDialogHTML(){
 const draft=challengeEnsureDraft(),state=ensureChallenge(),cfg=sanitizeChallenge(draft),max=challengeMaxLevel();
 const preview=challengeRewardPreview(cfg,state.best),rules=challengeRuleLines(cfg);
 const deckError=validateDeck(activeDeck().cards,true);
 return '<div class="challenge-view">'
  +'<p class="challenge-lead">深淵の試練は終わりのない挑戦です。レベルが上がるほど敵のルールと環境が増えます。誓約はこの1戦だけの縛りで、受けるほど報酬が増えます。</p>'
  +'<div class="challenge-level" role="group" aria-label="試練レベル"><button type="button" class="btn-secondary" data-challenge="level" data-delta="-1" '+(draft.level<=1?'disabled':'')+' aria-label="レベルを下げる">−</button>'
  +'<label class="challenge-level-box"><span>試練 Lv.</span><input id="challenge-level" type="number" inputmode="numeric" min="1" max="'+max+'" value="'+draft.level+'" data-challenge-input="level"></label>'
  +'<button type="button" class="btn-secondary" data-challenge="level" data-delta="1" '+(draft.level>=max?'disabled':'')+' aria-label="レベルを上げる">＋</button>'
  +'<button type="button" class="btn-secondary" data-challenge="level" data-delta="max" '+(draft.level>=max?'disabled':'')+'>最高へ</button></div>'
  +'<p class="challenge-note">到達済み Lv.'+state.best+' · 挑戦できるのは Lv.'+max+' まで · 勝利 '+state.wins.toLocaleString()+' 回</p>'
  +'<section class="challenge-section"><h3>この試練のルール</h3><ul class="rule-list">'+rules.map(t=>'<li>'+challengeEsc(t)+'</li>').join('')+'</ul></section>'
  +'<section class="challenge-section"><h3>特殊ステージ <small>（任意・1つまで）</small></h3><div class="challenge-grid">'+CHALLENGE_SPECIALS.map(s=>challengeChoiceHTML('special',s,draft.special===s.id)).join('')+'</div></section>'
  +'<section class="challenge-section"><h3>誓約 <small>（任意・複数可 · この1戦限り）</small></h3><div class="challenge-grid">'+CHALLENGE_VOWS.map(v=>challengeChoiceHTML('vow',v,draft.vows.includes(v.id))).join('')+'</div></section>'
  +'<section class="challenge-section challenge-reward"><h3>勝利報酬 <small>×'+(preview.mult/100).toFixed(2)+'</small></h3><div class="inbox-rewards"><span class="inbox-reward inbox-reward-gems">◇ '+preview.gems.toLocaleString()+' <small>星石</small></span><span class="inbox-reward">✧ '+preview.dust.toLocaleString()+' <small>欠片</small></span><span class="inbox-reward inbox-reward-points">↑ '+preview.points.toLocaleString()+' <small>強化Pt</small></span></div>'
  +(preview.first?'<p class="challenge-note">初クリア報酬を含みます'+(preview.milestone?'（節目ボーナス付き）':'')+'。</p>':'<p class="challenge-note">クリア済みのレベルです。初クリア報酬はありません。</p>')+'</section>'
  +(deckError?'<p class="detail-error" role="alert">'+challengeEsc(deckError)+'</p>':'')
  +'</div>';
}
function showChallenge(){
 challengeDraft=null;challengeEnsureDraft();renderChallengeDialog();
}
function renderChallengeDialog(){
 const body=challengeDialogHTML();
 modal('深淵の試練',body,[{label:'閉じる'},{label:'この条件で挑戦',primary:true,disabled:!!validateDeck(activeDeck().cards,true),run:()=>requestChallengeStart()}]);
 const dialog=$('modal');if(dialog)dialog.scrollTop=0;
}
function challengeClick(el){
 const kind=el.dataset.challenge;if(!kind)return false;
 const draft=challengeEnsureDraft();
 if(kind==='level'){
  const max=challengeMaxLevel(),delta=el.dataset.delta;
  draft.level=delta==='max'?max:Math.min(max,Math.max(1,draft.level+(Number(delta)||0)));
 }else if(kind==='vow'){
  if(!CHALLENGE_VOW_IDS.includes(el.dataset.id))return true;
  draft.vows=draft.vows.includes(el.dataset.id)?draft.vows.filter(id=>id!==el.dataset.id):[...draft.vows,el.dataset.id];
 }else if(kind==='special'){
  if(!CHALLENGE_SPECIAL_IDS.includes(el.dataset.id))return true;
  draft.special=draft.special===el.dataset.id?'':el.dataset.id;
 }else return false;
 const keep=$('modal')?.scrollTop||0;renderChallengeDialog();if($('modal'))$('modal').scrollTop=keep;return true;
}
function challengeInput(el){
 if(el.dataset.challengeInput!=='level')return;
 const draft=challengeEnsureDraft();draft.level=Math.min(challengeMaxLevel(),Math.max(1,challengeLevelNumber(el.value)));
 const keep=$('modal')?.scrollTop||0;renderChallengeDialog();if($('modal'))$('modal').scrollTop=keep;
}
function requestChallengeStart(){
 if(battle&&battle.phase!=='done'&&battle.round>1){
  modal('新しい決闘を始めますか？','<p>進行中の決闘は終了します。育成とデッキは保存されています。</p>',[{label:'戻る'},{label:'試練を始める',primary:true,run:()=>startChallengeBattle()}]);
 }else startChallengeBattle();
}
function startChallengeBattle(){
 const draft=challengeEnsureDraft(),cfg=sanitizeChallenge(draft),ids=activeDeck().cards;
 if(battle?.phase==='done'&&!battle.rewarded){try{awardBattle();}catch(err){toast(err.message);renderBattle();return;}}
 if(getPendingReward()){renderBattle();showRewardPicker(()=>startChallengeBattle());return;}
 const err=validateDeck(ids,true);if(err){toast(err);showView('decks');return;}
 const state=ensureChallenge();state.level=cfg.level;state.vows=[...cfg.vows];state.special=cfg.special;
 try{saveProfile();}catch{}
 cpuToken++;selectedHand=-1;
 const stage=challengeStage(cfg.level),kit=challengeEnemyKit(cfg);
 createBattle(ids,stage,{hp:profile.hp,power:profile.power,shield:profile.shield,energy:profile.energy,loadout:getJourneyLoadout()},false,enemyDeckFor(stage,kit),null,kit,cfg);
 showView('battle');renderBattle();
 toast('深淵の試練 Lv.'+cfg.level+' を開始');
}
function bindChallengeUI(){
 if(challengeUIBound)return;challengeUIBound=true;
 $('challenge-open')?.addEventListener('click',showChallenge);
 document.addEventListener('click',event=>{const el=event.target.closest('[data-challenge]');if(el&&!el.disabled&&challengeClick(el))event.stopPropagation();});
 document.addEventListener('change',event=>{const el=event.target.closest?.('[data-challenge-input]');if(el)challengeInput(el);});
}
