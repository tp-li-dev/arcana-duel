/* Compact, reversible battle choices. Previewing never changes the live duel. */
let tacticsUIBound=false;

function handLayout(){return profile?.settings?.handLayout==='grid'?'grid':'fan';}
function handUseReason(index){
 const c=p&&cards[p.hand[index]];
 if(!c)return 'カードを選択してください';
 if(!battle||battle.phase==='done')return '決闘は終了しています';
 if(battle.phase!=='player')return '相手のターンです';
 if(p.hp<=0)return 'HPがありません';
 if(c.id===42&&p.hp<9)return '使用にはHP9が必要です';
 if(cardBlockedByDivineLaw(p,c))return '神域法則で使用不可';
 const cost=cardPlayCost(p,c);if(cost>p.energy)return '魔力があと'+(cost-p.energy)+'必要です';
 return canUse(p,c.id)?'':'今は使用できません';
}
function handChoiceHintHTML(index){
 const reason=handUseReason(index),held=p&&isHeld(p,index),selected=index===selectedHand;
 const text=reason?reason.includes('魔力があと')?'魔力 '+Math.max(0,(cards[p.hand[index]]?cardPlayCost(p,cards[p.hand[index]]):0)-p.energy)+'不足':reason.includes('HP9')?'HP9が必要':reason.replace('相手のターンです','相手のターン').replace('決闘は終了しています','決闘終了'):held?'キープ中':selected?'選択中':'使用できます';
 return `<span class="hand-use-state${reason?' is-unavailable':held?' is-held':''}">${esc(text)}</span>`;
}
function tacticsNumber(value){return typeof displayNumber==='function'?displayNumber(value,100000):Number(value).toLocaleString();}
function tacticsDeltaChip(label,value,kind=''){
 if(!Number.isFinite(value)||value===0)return '';
 const signed=(value>0?'+':'−')+tacticsNumber(Math.abs(value));
 return `<span class="tactics-stat ${kind}" title="${esc(label+' '+(value>0?'+':'')+value.toLocaleString())}">${esc(label)} <b>${esc(signed)}</b></span>`;
}
function cardForecastHTML(outcome){
 if(!outcome)return '<span class="tactics-forecast-empty">使用後の HP・盾・魔力をここに表示</span>';
 if(!outcome.playable)return `<p class="tactics-unavailable">${esc(outcome.reason||handUseReason(outcome.index))}</p>`;
 const me=outcome.player,foe=outcome.enemy,random=!!outcome.randomEffect;
 let warning='';
 if(outcome.playerDied)warning=outcome.enemyDied?'相討ちになります':'自分が倒れます';
 else if(outcome.enemyDied)warning='敵を倒せます';
 if(warning&&random)warning='この試算では'+warning;
 const warningHTML=warning?`<span class="tactics-outcome ${outcome.playerDied?'is-danger':'is-victory'}">${esc(warning)}</span>`:'';
 const header=`<div class="tactics-forecast-heading"><span>${random?'確率効果を含む試算':'使用後の変化'}</span>${warningHTML}</div>`;
 const ownHP=tacticsDeltaChip('自分HP',me?.delta?.hp,me?.delta?.hp<0?'is-cost':'is-gain');
 const enemyHP=tacticsDeltaChip('敵HP',foe?.delta?.hp,foe?.delta?.hp<0?'is-gain':'is-cost');
 const shield=tacticsDeltaChip('盾',me?.delta?.shield,me?.delta?.shield>0?'is-gain':'');
 const mana=Number.isFinite(me?.after?.energy)?`<span class="tactics-stat">魔力 <b>${esc(tacticsNumber(me.before.energy))}→${esc(tacticsNumber(me.after.energy))}</b></span>`:'';
 const draws=outcome.drawn>0?`<span class="tactics-stat">ドロー <b>+${esc(tacticsNumber(outcome.drawn))}</b></span>`:'';
 const resonance=outcome.resonanceTriggered?'<span class="tactics-stat is-resonance">共鳴 +1✦・1ドロー</span>':'';
 return header+`<div class="tactics-forecast-stats">${ownHP+enemyHP+shield+mana+draws+resonance}</div>`;
}
function renderTacticsUI(){
 const hand=$('hand'),tools=$('tactics-tools'),preview=$('selected-preview'),layout=handLayout();
 if(hand){hand.classList.add('tactics-hand');hand.classList.toggle('hand-grid',layout==='grid');hand.dataset.layout=layout;}
 $('selection')?.classList.add('tactics-selection');
 const types=Array.isArray(p?.turnTypes)?[...new Set(p.turnTypes)]:[],resonated=!!p?.resonated,progress=Math.min(3,types.length);
 if(tools)tools.innerHTML=`<div class="tactics-layout" role="group" aria-label="手札の表示"><button type="button" data-hand-layout="fan" aria-pressed="${layout==='fan'}" aria-controls="hand">横送り</button><button type="button" data-hand-layout="grid" aria-pressed="${layout==='grid'}" aria-controls="hand">2列</button></div><button type="button" class="tactics-resonance${resonated?' is-ready':''}" data-tactics-action="resonance" aria-haspopup="dialog" aria-label="共鳴 ${resonated?'発動済み':progress+' / 3 種類'}。異なる3種類のカードで魔力1と1ドロー" ${!battle?'disabled':''}><span>共鳴</span><span class="tactics-resonance-pips" aria-hidden="true">${Array.from({length:3},(_,i)=>`<i class="${resonated||i<progress?'is-filled':''}"></i>`).join('')}</span><b>${resonated?'済':progress+'/3'}</b></button><button type="button" class="tactics-settings" data-tactics-action="settings" aria-label="戦闘の操作設定" aria-haspopup="dialog" title="操作設定">⚙</button>`;
 const hint=document.querySelector('.hand-scroll-hint');
 if(hint)hint.textContent=layout==='grid'?'上下にスクロール · 選んだ札の全文は下へ':'横にスワイプ · 選んでから使用';
 if(preview){
  let outcome=null;
  if(p&&Number.isInteger(selectedHand)&&selectedHand>=0&&typeof predictCardOutcome==='function')outcome=predictCardOutcome(selectedHand);
  const variable=!!(p&&cards[p.hand[selectedHand]]?.variableMana);
  preview.innerHTML=(variable?'<p class="muted">全量消費時の試算 · 使用時に調整できます</p>':'')+cardForecastHTML(outcome);
  preview.setAttribute('tabindex','0');preview.setAttribute('aria-label','使用後の変化。長い予測はスクロールできます');
  const reason=outcome&&!outcome.playable?outcome.reason:handUseReason(selectedHand),play=$('play-card');
  if(play){play.title=reason||(variable?'消費する魔力を選択します':'選択したカードを1枚使用します');if(variable&&!reason)play.textContent='消費する魔力を選ぶ';if(reason&&p&&selectedHand>=0)play.textContent=battle?.phase==='cpu'?'相手のターン':battle?.phase==='done'?'決闘終了':reason.includes('魔力')?'魔力が不足':reason.includes('HP')?'HPが不足':'今は使えません';}
 }
 const description=$('selected-desc');
 if(description){description.setAttribute('tabindex','0');description.setAttribute('aria-label','選択カードの効果。長い説明はスクロールできます');}
 const title=$('selected-name');if(title)title.disabled=!p||!cards[p.hand[selectedHand]];
 const hold=$('hold-card');if(hold)hold.title='2枚まで、次のターンへ手札を持ち越します';
 const draw=$('tactical-draw');if(draw){const cost=p?tacticalDrawCost(p):null;draw.setAttribute('aria-label',cost===null?'このターンの手札補充は3回までです':'魔力'+cost+'を使って手札を1枚補充');}
}
function updateTacticsSettings(changes){
 profileTransaction(()=>{Object.assign(profile.settings,changes);});
 renderTacticsUI();
 if(typeof renderHeader==='function')renderHeader();
}
function setHandLayout(layout){
 if(!['fan','grid'].includes(layout))return false;
 try{updateTacticsSettings({handLayout:layout});document.querySelector(`[data-hand-layout="${layout}"]`)?.focus({preventScroll:true});return true;}
 catch(error){toast(error.message||'表示設定を保存できませんでした');return false;}
}
function tacticsDialogError(message){
 const node=document.querySelector('#tactics-settings-error');if(node){node.hidden=false;node.textContent=message;}
 $('modal').scrollTop=0;
}
function showTacticsSettings(){
 modal('戦闘の操作設定',`<div class="tactics-dialog" data-tactics-dialog="settings"><p id="tactics-settings-error" class="tactics-error" role="alert" hidden></p><label class="tactics-setting-row"><span>手札の表示</span><select id="tactics-layout-select"><option value="fan" ${handLayout()==='fan'?'selected':''}>横送り</option><option value="grid" ${handLayout()==='grid'?'selected':''}>2列一覧</option></select></label><label class="tactics-check"><input id="tactics-confirm-end" type="checkbox" ${profile.settings.confirmEndTurn!==false?'checked':''}><span>行動が残っている時は終了前に確認</span></label><p class="tactics-note">使える札や、補充に使える魔力がある時だけ確認します。</p><p class="tactics-note">キーボード：手札の矢印キーで移動、Enterで選択。</p></div>`,[{label:'戻る'},{label:'保存',primary:true,close:false,run:()=>{
  const layout=document.querySelector('#tactics-layout-select')?.value||handLayout(),confirm=document.querySelector('#tactics-confirm-end')?.checked!==false;
  try{updateTacticsSettings({handLayout:layout==='grid'?'grid':'fan',confirmEndTurn:confirm});$('modal').close();toast('操作設定を保存しました');}
  catch(error){tacticsDialogError(error.message||'設定を保存できませんでした');}
 }}]);
}
function showResonanceRule(){
 const types=Array.isArray(p?.turnTypes)?[...new Set(p.turnTypes)]:[],done=!!p?.resonated;
 modal('共鳴 — 3種類でつなぐ',`<div class="tactics-dialog"><p>1ターン中に<strong>異なる3種類</strong>のカードを使うと、<strong>魔力+1・1枚ドロー</strong>。毎ターン1回発動します。</p><p class="tactics-note">「攻撃 → 防御 → スペル」のように、カード左上の種類をつなげます。名前が違っても同じ種類は1つとして数えます。</p><div class="tactics-type-list">${types.map(type=>'<span>'+esc(type)+'</span>').join('')||'<span>まだ使用していません</span>'}</div><p class="tactics-note">${done?'このターンは発動済みです。次のターンにまた狙えます。':'あと'+Math.max(0,3-types.length)+'種類で共鳴します。手札が9枚の時は追加で引けません。'}</p></div>`,[{label:'閉じる'}]);
}
function remainingTurnChoices(){
 if(!battle||battle.phase!=='player'||!p)return {playable:0,refill:false,energy:0};
 const playable=p.hand.reduce((count,id,index)=>count+(!isHeld(p,index)&&canUse(p,id)?1:0),0);
 return {playable,refill:canTacticalDraw(p),energy:Math.max(0,p.energy)};
}
function requestEndPlayerTurn(){
 if(!battle||battle.phase!=='player'||$('modal')?.open)return;
 const choices=remainingTurnChoices();
 if(profile.settings.confirmEndTurn===false||!choices.playable&&!choices.refill)return endPlayerTurn();
 const expectedBattle=battle,expectedRound=battle.round;
 const info=[choices.playable?'使える札 '+choices.playable+'枚':'',choices.energy?'残り魔力 '+tacticsNumber(choices.energy):''].filter(Boolean).join(' · ');
 modal('ターンを終了しますか？',`<div class="tactics-dialog" data-tactics-dialog="end-turn"><p id="tactics-settings-error" class="tactics-error" role="alert" hidden></p><p class="tactics-end-summary">${esc(info)}</p><p class="tactics-note">${choices.refill?'魔力で手札を補充することもできます。':'キープした札は次のターンに残ります。'}</p><label class="tactics-check"><input id="tactics-skip-end-confirm" type="checkbox"><span>次回からこの確認を表示しない</span></label></div>`,[{label:'続ける',run:()=>{$('end-turn')?.focus({preventScroll:true});}},{label:'ターンを終了',primary:true,close:false,run:()=>{
  if(battle!==expectedBattle||battle.round!==expectedRound||battle.phase!=='player'){$('modal').close();return;}
  if(document.querySelector('#tactics-skip-end-confirm')?.checked){
   try{updateTacticsSettings({confirmEndTurn:false});}
   catch(error){tacticsDialogError((error.message||'設定を保存できませんでした')+'。チェックを外すと今回だけ終了できます。');return;}
  }
  $('modal').close();endPlayerTurn();
 }}]);
}
function tacticsClick(el){
 if(el.dataset.handLayout!==undefined){setHandLayout(el.dataset.handLayout);return true;}
 if(el.dataset.tacticsAction==='settings'){showTacticsSettings();return true;}
 if(el.dataset.tacticsAction==='resonance'){showResonanceRule();return true;}
 return false;
}
function tacticsHandKeydown(event){
 const node=event.target?.closest?.('[data-hand-index]');
 if(!node||!p||!p.hand.length||event.altKey||event.ctrlKey||event.metaKey)return;
 const index=Number(node.dataset.handIndex),step=handLayout()==='grid'?2:1;
 const moves={ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index-step,ArrowDown:index+step,Home:0,End:p.hand.length-1};
 if(!Object.hasOwn(moves,event.key))return;
 event.preventDefault();
 const next=Math.max(0,Math.min(p.hand.length-1,moves[event.key])),target=document.querySelector(`#hand [data-hand-index="${next}"]`);
 target?.focus({preventScroll:true});target?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
}
function bindTacticsUI(){if(tacticsUIBound)return;tacticsUIBound=true;$('hand')?.addEventListener('keydown',tacticsHandKeydown);}
