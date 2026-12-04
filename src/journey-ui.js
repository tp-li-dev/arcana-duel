/* Daily rewards, visible milestones and one-slot loadouts. */
let journeyTab='daily',journeyAchievementPage=0,journeyUIBound=false,journeyEquipmentProfile=null,journeyListProfile=null,journeyListPeriod='';
const JOURNEY_TAB_LABELS={daily:'毎日',weekly:'毎週',monthly:'毎月',achievements:'実績'},JOURNEY_PAGE_SIZE=5;
const JOURNEY_TASK_STATES={ready:'受取可能',active:'進行中',claimed:'受取済み'};

function journeyTaskState(item){return item.claimed?'claimed':item.claimable?'ready':'active';}
function orderedJourneyTasks(items){
 // Sort before pagination. Keep the catalogue order within each group so a
 // progress refresh never shuffles unfinished tasks around the reader.
 const rank={ready:0,active:1,claimed:2};
 return items.map((item,index)=>({item,index})).sort((a,b)=>rank[journeyTaskState(a.item)]-rank[journeyTaskState(b.item)]||a.index-b.index).map(entry=>entry.item);
}

function journeyDateLabel(value){
 const timestamp=Date.parse(value);if(!Number.isFinite(timestamp))return '—';
 const date=new Date(timestamp+9*60*60*1000),pad=n=>String(n).padStart(2,'0');
 return (date.getUTCMonth()+1)+'/'+date.getUTCDate()+' '+pad(date.getUTCHours())+':'+pad(date.getUTCMinutes());
}
function journeyRewardChips(item,view){
 const chips=[];
 if(item.gems)chips.push('<span class="journey-reward-gems">◇ '+Number(item.gems).toLocaleString()+' 星石</span>');
 if(item.dust)chips.push('<span>✧ '+Number(item.dust).toLocaleString()+' 欠片</span>');
 const title=view.titles.find(x=>x.id===item.titleId),blessing=view.blessings.find(x=>x.id===item.blessingId);
 if(title)chips.push('<span class="journey-unlock">称号「'+esc(title.name)+'」</span>');
 if(blessing)chips.push('<span class="journey-unlock" title="'+esc(blessing.description)+'">加護「'+esc(blessing.name)+'」</span>');
 return chips.join('');
}
function renderJourneyBadge(view){
 const badge=$('journey-ready-badge');if(!badge||typeof getJourneyView!=='function'||!profile)return;
 view=view||getJourneyView();const count=view.readyCount;
 badge.hidden=count===0;badge.textContent=count>99?'99+':String(count);
 $('growth-nav')?.setAttribute('aria-label',count?'育成、受け取れる報酬'+count+'件':'育成');
}
function renderDeckNamePreview(){
 const node=$('deck-slot-name');if(!node||!profile)return;
 const deck=profile.decks.find(item=>item.id===editingSlot)||profile.decks[0];
 node.textContent=deck?'保存名：'+deck.name:'';
 $('deck-slot-select')?.setAttribute('title',deck?.name||'保存先');
}
function renderJourneyLogin(view){
 const login=view.login,finished=login.claimedToday?login.cycleDay:login.cycleDay-1;
 const stamps=Array.from({length:7},(_,index)=>{
  const day=index+1,done=day<=finished,current=day===login.cycleDay&&login.claimable;
  return '<li class="journey-stamp '+(done?'is-done ':'')+(current?'is-current':'')+'"'+(current?' aria-current="step"':'')+'><span>'+day+'日</span><b aria-hidden="true">'+(done?'✓':day===7?'✦':'◇')+'</b><small>'+(day===7?'+700':'300')+'</small><span class="sr-only">'+(done?'受取済み':current?'本日受取可能':'未受取')+'</span></li>';
 }).join('');
 $('journey-login').innerHTML='<div class="journey-login-top"><div><span class="journey-kicker">今日のログインボーナス</span><strong>+'+(login.gems+login.bonusGems).toLocaleString()+' <small>星石</small></strong></div><button class="btn-primary" type="button" data-journey-action="login" '+(!login.claimable?'disabled':'')+'>'+(login.claimedToday?'受取済み':login.claimable?'受け取る':'本日は受取済み')+'</button></div><ol class="journey-stamps" aria-label="7日間の累計ログイン報酬">'+stamps+'</ol><p class="journey-login-note">累計 '+login.days+'日 · 7回受け取るたびに星石＋700<br><span>日が空いても、スタンプはそのまま。</span></p>';
}
function journeyTaskHTML(item,view,period){
 const target=Math.max(1,Number(item.target)||1),progress=Math.max(0,Math.min(target,Number(item.progress)||0)),percent=Math.floor(progress/target*100);
 const isAchievement=period==='achievements',description=isAchievement&&item.description?'<p class="journey-task-description">'+esc(item.description)+'</p>':'';
 const attribute=isAchievement?'data-journey-achievement="'+esc(item.id)+'"':'data-journey-mission="'+esc(item.id)+'" data-journey-period="'+esc(period)+'"';
 const state=item.claimed?'受取済み':item.claimable?'受け取る':'挑戦中';
 return '<article class="journey-task '+(item.claimed?'is-claimed':item.claimable?'is-ready':'')+'"><div class="journey-task-copy"><h3>'+esc(item.title)+'</h3>'+description+'<div class="journey-rewards">'+journeyRewardChips(item,view)+'</div><div class="journey-progress"><div class="journey-progress-track" role="progressbar" aria-label="'+esc(item.title)+'の進捗" aria-valuemin="0" aria-valuemax="'+target+'" aria-valuenow="'+progress+'"><span style="width:'+percent+'%"></span></div><span>'+progress.toLocaleString()+' / '+target.toLocaleString()+'</span></div></div><button type="button" '+attribute+' class="'+(item.claimable?'btn-primary':'btn-secondary')+' journey-task-claim" '+(!item.claimable?'disabled':'')+' aria-label="'+esc(item.title)+'：'+state+'">'+state+'</button></article>';
}
function renderJourneyTasks(view){
 const achievements=journeyTab==='achievements',period=view.periods.find(item=>item.id===journeyTab),items=orderedJourneyTasks(achievements?view.achievements:period?.missions||[]);
 const periodKey=journeyTab+':'+(period?.key||'all');
 if(journeyListProfile!==profile||journeyListPeriod!==periodKey)journeyAchievementPage=0;
 journeyListProfile=profile;journeyListPeriod=periodKey;
 const counts={ready:0,active:0,claimed:0};for(const item of items)counts[journeyTaskState(item)]++;
 for(const [id,label]of Object.entries(JOURNEY_TAB_LABELS)){
  const tab=$('journey-tab-'+id),source=id==='achievements'?view.achievements:view.periods.find(item=>item.id===id)?.missions||[],ready=source.filter(item=>item.claimable).length;
  tab.textContent=label+(ready?' · '+ready:'');tab.setAttribute('aria-selected',String(id===journeyTab));tab.setAttribute('tabindex',id===journeyTab?'0':'-1');
 }
 $('journey-panel').setAttribute('aria-labelledby','journey-tab-'+journeyTab);
 $('journey-panel-title').textContent=achievements?'積み重ねの実績':period?.label||'ミッション';
 $('journey-panel-progress').textContent=Object.entries(counts).filter(([,count])=>count).map(([state,count])=>JOURNEY_TASK_STATES[state]+' '+count).join(' · ')||'0 件';
 $('journey-reset').textContent=achievements?'期限なし · 以前の勝利数・所持枚数も対象':(journeyTab==='daily'?'毎日':journeyTab==='weekly'?'毎週月曜':'毎月1日')+' 0:00 更新 · 次回 '+journeyDateLabel(period?.nextResetAt)+'（日本時間）';
 const pages=Math.max(1,Math.ceil(items.length/JOURNEY_PAGE_SIZE));journeyAchievementPage=Number.isFinite(journeyAchievementPage)?Math.max(0,Math.min(pages-1,Math.floor(journeyAchievementPage))):0;
 const shown=items.slice(journeyAchievementPage*JOURNEY_PAGE_SIZE,(journeyAchievementPage+1)*JOURNEY_PAGE_SIZE);
 let previousState='';
 $('journey-list').innerHTML=shown.map(item=>{
  const state=journeyTaskState(item),heading=previousState===state?'':'<h3 class="journey-group-label is-'+state+'">'+JOURNEY_TASK_STATES[state]+'<span>'+counts[state]+'件</span></h3>';
  previousState=state;return heading+journeyTaskHTML(item,view,journeyTab);
 }).join('')||'<p class="journey-empty">新しい挑戦を準備中です。</p>';
 const pager=$('journey-pagination');pager.hidden=pages<2;
 const claimedPage=Math.floor((counts.ready+counts.active)/JOURNEY_PAGE_SIZE),shortcuts=[];
 if(journeyAchievementPage>0&&counts.ready)shortcuts.push('<button type="button" class="btn-secondary" data-journey-goto="0">受取可能 '+counts.ready+'件へ</button>');
 if(counts.claimed&&journeyAchievementPage!==claimedPage)shortcuts.push('<button type="button" class="btn-secondary" data-journey-goto="'+claimedPage+'">受取済み '+counts.claimed+'件へ</button>');
 pager.innerHTML=pages>1?'<button type="button" class="btn-secondary" data-journey-page="-1" '+(journeyAchievementPage===0?'disabled':'')+' aria-label="前の'+JOURNEY_TAB_LABELS[journeyTab]+'ページ">前へ</button><span>'+(journeyAchievementPage+1)+' / '+pages+'</span><button type="button" class="btn-secondary" data-journey-page="1" '+(journeyAchievementPage>=pages-1?'disabled':'')+' aria-label="次の'+JOURNEY_TAB_LABELS[journeyTab]+'ページ">次へ</button>'+(shortcuts.length?'<div class="journey-page-shortcuts">'+shortcuts.join('')+'</div>':''):'';
 $('journey-note').textContent=view.clockHeld?'端末の日付が前回の記録より前です。前回の期間を継続しています。':'戦闘の進捗は通常決闘の終了時に反映。試運転は対象外です。';
}
function renderJourneyEquipmentPreview(view){
 view=view||getJourneyView();
 const titleId=$('journey-title-select').value,blessingId=$('journey-blessing-select').value,title=view.titles.find(item=>item.id===titleId),blessing=view.blessings.find(item=>item.id===blessingId);
 $('journey-title-preview').textContent=title?'対戦画面に「'+title.name+'」を表示します。':'称号は実績報酬から解放されます。';
 $('journey-blessing-preview').textContent=blessing?blessing.description:'加護は実績報酬から解放されます。';
 const titleButton=$('journey-equip-title'),blessingButton=$('journey-equip-blessing');
 titleButton.disabled=titleId===view.equipped.titleId||!!title&&!title.unlocked;titleButton.textContent=titleId===view.equipped.titleId?'設定済み':titleId?'称号を装備':'称号を外す';
 blessingButton.disabled=blessingId===view.equipped.blessingId||!!blessing&&!blessing.unlocked;blessingButton.textContent=blessingId===view.equipped.blessingId?'設定済み':blessingId?'加護を装備':'加護を外す';
}
function renderJourneyEquipment(view){
 const reset=journeyEquipmentProfile!==profile;journeyEquipmentProfile=profile;
 for(const [kind,items]of [['title',view.titles],['blessing',view.blessings]]){
  const select=$('journey-'+kind+'-select');if(document.activeElement===select)continue;
  const previous=select.value,equipped=view.equipped[kind+'Id']||'',chosen=previous===''||items.some(item=>item.id===previous&&item.unlocked)?previous:equipped;
  const none=kind==='title'?'称号なし':'加護なし';
  select.innerHTML='<option value="">'+none+'</option>'+items.map(item=>'<option value="'+esc(item.id)+'" '+(!item.unlocked?'disabled':'')+'>'+esc(item.name)+(item.unlocked?'':'（未解放）')+'</option>').join('');
  select.value=reset?equipped:chosen;
 }
 $('journey-loadout-summary').textContent=[view.equipped.title,view.equipped.blessingName].filter(Boolean).join(' · ')||'未装備';
 renderJourneyEquipmentPreview(view);
}
function renderJourney(){
 if(!$('journey-login')||typeof getJourneyView!=='function')return;
 const view=getJourneyView();renderJourneyLogin(view);renderJourneyTasks(view);renderJourneyEquipment(view);renderJourneyBadge(view);
 const all=$('journey-claim-all');all.disabled=view.readyCount===0;all.textContent=view.readyCount?'まとめて受取 · '+view.readyCount+'件':'まとめて受け取る';
}
function selectJourneyTab(tab,focus=false){
 if(!(tab in JOURNEY_TAB_LABELS))return;if(journeyTab!==tab)journeyAchievementPage=0;journeyTab=tab;renderJourney();if(focus)$('journey-tab-'+tab).focus();
}
function journeyRewardMessage(result){
 if(!result?.claimedCount)return '受け取れる報酬はありません';
 const rewards=[];if(result.gems)rewards.push('星石 +'+result.gems.toLocaleString());if(result.dust)rewards.push('欠片 +'+result.dust.toLocaleString());
 if(result.titles?.length)rewards.push('称号 '+result.titles.length+'種');if(result.blessings?.length)rewards.push('加護 '+result.blessings.length+'種');
 return result.claimedCount+'件受取 · '+rewards.join(' · ');
}
function journeyClick(el){
 if(el.dataset.journeyTab){selectJourneyTab(el.dataset.journeyTab);return true;}
 if(el.dataset.journeyPage!==undefined||el.dataset.journeyGoto!==undefined){
  if(!el.disabled){const delta=Number(el.dataset.journeyPage),page=Number(el.dataset.journeyGoto);if(el.dataset.journeyGoto!==undefined?Number.isInteger(page)&&page>=0:[-1,1].includes(delta)){journeyAchievementPage=el.dataset.journeyGoto!==undefined?page:journeyAchievementPage+delta;renderJourney();$('journey-panel').focus({preventScroll:true});$('journey-panel').scrollIntoView?.({block:'start',behavior:'auto'});}}
  return true;
 }
 const action=el.dataset.journeyAction,mission=el.dataset.journeyMission,achievement=el.dataset.journeyAchievement;
 if(!action&&!mission&&!achievement)return false;if(el.disabled)return true;
 try{
  let result,message;
  if(mission)result=claimMission(el.dataset.journeyPeriod,mission);
  else if(achievement)result=claimAchievement(achievement);
  else if(action==='login')result=claimDailyLogin();
  else if(action==='claim-all')result=claimAllJourney();
  else if(action==='equip-title'){const loadout=equipJourneyTitle($('journey-title-select').value);message=loadout.title?'称号「'+loadout.title+'」を設定。次の対戦から表示します':'称号を外しました。次の対戦から反映します';}
  else if(action==='equip-blessing'){const loadout=equipJourneyBlessing($('journey-blessing-select').value);message=loadout.blessingName?'加護「'+loadout.blessingName+'」を装備。次の対戦から有効です':'加護を外しました。次の対戦から反映します';}
  else return false;
  if(result?.claimedCount)journeyAchievementPage=0;
  renderGrowth();toast(message||journeyRewardMessage(result));
 }catch(error){renderHeader();renderJourney();toast(error.message||'報酬を受け取れませんでした');}
 return true;
}
function bindJourneyUI(){
 if(journeyUIBound)return;journeyUIBound=true;
 $('journey-title-select')?.addEventListener('change',()=>renderJourneyEquipmentPreview());$('journey-blessing-select')?.addEventListener('change',()=>renderJourneyEquipmentPreview());
 $('journey-tabs')?.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const tab=event.target.closest('button')?.dataset.journeyTab;if(!tab)return;event.preventDefault();const ids=Object.keys(JOURNEY_TAB_LABELS),index=ids.indexOf(tab),next=event.key==='Home'?0:event.key==='End'?ids.length-1:(index+(event.key==='ArrowRight'?1:-1)+ids.length)%ids.length;
  selectJourneyTab(ids[next],true);
 });
 const refresh=()=>{if(document.visibilityState==='hidden'||!profile)return;if(currentView==='growth')renderJourney();else renderJourneyBadge();};
 document.addEventListener('visibilitychange',refresh);window.addEventListener('focus',refresh);
 if(typeof window.setInterval==='function')window.setInterval(refresh,60000);
}
