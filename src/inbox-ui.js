/* A compact inbox: previews stay short; full notices open only when selected. */
let inboxSelectedId='',inboxPage=0,inboxUIBound=false,inboxSyncStarted=false,inboxSyncBusy=false,inboxUISyncPromise=null,inboxSyncError='',inboxActionError='';
const INBOX_PAGE_SIZE=5;

function inboxAmount(value){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.floor(n)):0;}
function inboxDateLabel(value){
 const timestamp=typeof value==='number'?value:Date.parse(value);if(!Number.isFinite(timestamp)||timestamp<=0)return '';
 const date=new Date(timestamp+9*60*60*1000),pad=n=>String(n).padStart(2,'0');
 return (date.getUTCMonth()+1)+'/'+date.getUTCDate()+' '+pad(date.getUTCHours())+':'+pad(date.getUTCMinutes());
}
function orderedInboxItems(items){
 const rank=item=>item.claimed?3:item.claimable?0:!item.read?1:2;
 return [...items].sort((a,b)=>rank(a)-rank(b));
}
function inboxItemState(item){return item.claimed?'受取済み':item.expired?'受取期限終了':item.upcoming?'配布前':item.claimable?'受取可能':item.read?'既読':'未読';}
function inboxRewardChips(rewards={}){
 const values=[['gems','◇','星石'],['dust','✧','欠片'],['points','↑','強化Pt']],chips=[];
 for(const [key,icon,label]of values){const amount=inboxAmount(rewards[key]);if(amount)chips.push('<span class="inbox-reward inbox-reward-'+key+'">'+icon+' '+amount.toLocaleString()+' <small>'+label+'</small></span>');}
 const count=Array.isArray(rewards.cards)?new Set(rewards.cards).size:0;
 if(count)chips.push('<span class="inbox-reward">▣ '+count.toLocaleString()+' <small>カード</small></span>');
 return chips.join('');
}
function renderInboxBadge(view){
 const button=$('inbox-open'),badge=$('inbox-badge');if(!button||!badge||!profile||typeof getInboxView!=='function')return;
 view=view||getInboxView();
 const count=view.items.filter(item=>item.claimable||!item.read).length;
 badge.hidden=count===0;badge.textContent=count>99?'99+':String(count);
 const label=['受信箱',view.claimableCount?'受取可能 '+view.claimableCount+'件':'',view.unreadCount?'未読 '+view.unreadCount+'件':''].filter(Boolean).join('、');
 button.setAttribute('aria-label',label);button.title=label;
}
function inboxModalActive(){return !!$('modal')?.open&&$('modal-body')?.innerHTML.includes('<div class="inbox-view" data-inbox-root="');}
function inboxActionErrorHTML(){return inboxActionError?'<p class="inbox-action-error" role="alert">'+esc(inboxActionError)+'</p>':'';}
function inboxStatusHTML(view){
 const status=inboxSyncBusy?'新着を確認しています…':inboxSyncError||view.status||'端末内のお知らせ';
 const checked=inboxDateLabel(view.lastCheckedAt);
 return '<div class="inbox-sync"><div class="inbox-sync-copy" role="status"><span>'+esc(status)+'</span>'+(checked?'<small>最終確認 '+checked+'（日本時間）</small>':'')+'</div><button type="button" class="btn-secondary" data-inbox-action="sync" '+(inboxSyncBusy?'disabled':'')+'>'+(inboxSyncBusy?'確認中…':'新着を確認')+'</button></div>';
}
function inboxWide(){try{return !!(typeof window!=='undefined'&&window.matchMedia?.('(min-width: 900px)').matches);}catch{return false;}}
function inboxListHTML(view,activeId=''){
 const items=orderedInboxItems(view.items),pages=Math.max(1,Math.ceil(items.length/INBOX_PAGE_SIZE));
 inboxPage=Number.isFinite(inboxPage)?Math.max(0,Math.min(pages-1,Math.floor(inboxPage))):0;
 const shown=items.slice(inboxPage*INBOX_PAGE_SIZE,(inboxPage+1)*INBOX_PAGE_SIZE);
 const summary=[view.claimableCount?'受取可能 '+view.claimableCount+'件':'',view.unreadCount?'未読 '+view.unreadCount+'件':''].filter(Boolean).join(' · ')||'新しいお知らせはありません';
 const rows=shown.map(item=>{
  const state=inboxItemState(item),reward=inboxRewardChips(item.rewards);
  return '<button type="button" class="inbox-item '+(item.claimable?'is-ready':item.claimed?'is-claimed':!item.read?'is-unread':'')+(item.id===activeId?' is-active':'')+'" '+(item.id===activeId?'aria-current="true" ':'')+'data-inbox-message="'+esc(item.id)+'" aria-label="'+esc(item.title)+'、'+state+'"><span class="inbox-item-heading"><span class="inbox-item-state">'+state+'</span><strong>'+esc(item.title)+'</strong></span>'+(reward?'<span class="inbox-rewards">'+reward+'</span>':'')+'<span class="inbox-item-arrow" aria-hidden="true">›</span></button>';
 }).join('');
 const pagination=pages>1?'<div class="inbox-pagination"><button type="button" class="btn-secondary" data-inbox-page="-1" '+(inboxPage===0?'disabled':'')+'>前へ</button><span>'+(inboxPage+1)+' / '+pages+'</span><button type="button" class="btn-secondary" data-inbox-page="1" '+(inboxPage>=pages-1?'disabled':'')+'>次へ</button></div>':'';
 return '<div class="inbox-view" data-inbox-root="list">'+inboxActionErrorHTML()+'<p class="inbox-summary">'+summary+'</p>'+inboxStatusHTML(view)+'<div class="inbox-list">'+(rows||'<p class="inbox-empty">今はお知らせがありません。<br>届いたプレゼントもここで受け取れます。</p>')+'</div>'+pagination+'</div>';
}
function inboxDetailHTML(item,view,withStatus=true){
 const rewards=inboxRewardChips(item.rewards),cardIds=Array.isArray(item.rewards?.cards)?[...new Set(item.rewards.cards)]:[];
 const rewardCards=cardIds.length?'<details class="inbox-card-details"><summary>対象カード '+cardIds.length.toLocaleString()+'種類を確認</summary><div class="inbox-card-names">'+cardIds.map(id=>'<span>'+esc(typeof cards!=='undefined'&&cards[id]?cards[id].name:'カード '+id)+'</span>').join('')+'</div></details>':'';
 const date=item.expired?'受取期限は終了しました':item.upcoming?'配布開始 '+inboxDateLabel(item.startsAt):item.endsAt&&!item.claimed?'受取期限 '+inboxDateLabel(item.endsAt)+'（日本時間）':'';
 return '<div class="inbox-view" data-inbox-root="detail">'+inboxActionErrorHTML()+'<p class="inbox-detail-state '+(item.claimable?'is-ready':'')+'">'+inboxItemState(item)+'</p><h3 class="inbox-detail-title">'+esc(item.title)+'</h3><p class="inbox-message-body">'+esc(item.body)+'</p>'+(rewards?'<section class="inbox-gifts" aria-label="プレゼント"><span class="inbox-gifts-title">'+(item.claimed?'受け取ったプレゼント':'プレゼント')+'</span><div class="inbox-rewards">'+rewards+'</div>'+rewardCards+'</section>':'')+(date?'<p class="inbox-expiry">'+esc(date)+'</p>':'')+(withStatus?inboxStatusHTML(view):'')+'</div>';
}
function inboxSplitHTML(view,item){
 const detail=item?inboxDetailHTML(item,view,false):'<div class="inbox-view" data-inbox-root="detail"><p class="inbox-empty">お知らせを選ぶと、ここに内容が表示されます。</p></div>';
 return '<div class="inbox-split"><div class="inbox-pane inbox-pane-list">'+inboxListHTML(view,item?.id||'')+'</div><div class="inbox-pane inbox-pane-detail">'+detail+'</div></div>';
}
function inboxClaimAction(item){return {label:item.claimed?'受取済み':item.expired?'受取期限終了':item.upcoming?'配布前':'プレゼントを受け取る',primary:true,disabled:!item.claimable,close:false,run:()=>receiveInboxReward(item.id)};}
function renderInboxModal(){
 const view=getInboxView();renderInboxBadge(view);
 const selected=view.items.find(item=>item.id===inboxSelectedId);
 if(inboxSelectedId&&!selected)inboxSelectedId='';
 if(inboxWide()){
  // Two panes: the list stays visible. Without a selection the first row is only previewed (never marked read).
  const ordered=orderedInboxItems(view.items),pages=Math.max(1,Math.ceil(ordered.length/INBOX_PAGE_SIZE));
  inboxPage=Number.isFinite(inboxPage)?Math.max(0,Math.min(pages-1,Math.floor(inboxPage))):0;
  const shown=selected||ordered[inboxPage*INBOX_PAGE_SIZE]||null;
  const actions=[{label:'閉じる'}];
  if(shown&&(shown.claimable||inboxRewardChips(shown.rewards)))actions.push(inboxClaimAction(shown));
  if(view.claimableCount>0&&!(view.claimableCount===1&&shown?.claimable))actions.push({label:'まとめて受取 · '+view.claimableCount+'件',primary:!shown||!shown.claimable,disabled:!view.claimableCount,close:false,run:()=>receiveInboxReward()});
  modal('受信箱',inboxSplitHTML(view,shown),actions);return;
 }
 if(selected){
  const actions=[{label:'一覧へ',close:false,run:()=>{inboxSelectedId='';inboxActionError='';renderInboxModal();$('modal').scrollTop=0;}}];
  if(selected.claimable||inboxRewardChips(selected.rewards))actions.push({label:selected.claimed?'受取済み':selected.expired?'受取期限終了':selected.upcoming?'配布前':'プレゼントを受け取る',primary:true,disabled:!selected.claimable,close:false,run:()=>receiveInboxReward(selected.id)});
  modal('受信箱',inboxDetailHTML(selected,view),actions);
 }else modal('受信箱',inboxListHTML(view),[{label:'閉じる'},{label:view.claimableCount?'まとめて受取 · '+view.claimableCount+'件':'まとめて受け取る',primary:true,disabled:!view.claimableCount,close:false,run:()=>receiveInboxReward()}]);
}
function showInbox(){inboxSelectedId='';inboxPage=0;inboxActionError='';renderInboxModal();$('modal').scrollTop=0;}
function showInboxMessage(id){
 const item=getInboxView().items.find(item=>item.id===id);if(!item)return;
 inboxSelectedId=id;inboxActionError='';
 try{if(!item.read)markInboxRead(id);}catch(error){inboxActionError=error.message||'既読の保存に失敗しました';toast(inboxActionError);}
 renderInboxModal();$('modal').scrollTop=0;
}
function inboxReceiptMessage(result){
 const parts=[];if(result.gems)parts.push('星石 +'+result.gems.toLocaleString());if(result.dust)parts.push('欠片 +'+result.dust.toLocaleString());if(result.points)parts.push('強化 +'+result.points.toLocaleString()+' Pt');
 if(result.cards?.length)parts.push('新カード '+result.cards.length.toLocaleString()+'種類');
 return parts.length?parts.join(' · '):'受取を完了しました';
}
function receiveInboxReward(id){
 inboxActionError='';
 try{
  const result=id?claimInboxMessage(id):claimAllInbox();inboxPage=0;
  if(typeof refreshAll==='function')refreshAll();else renderHeader();
  renderInboxModal();toast(inboxReceiptMessage(result));
 }catch(error){inboxActionError=error.message||'プレゼントを受け取れませんでした';renderInboxBadge();if(inboxModalActive()){renderInboxModal();$('modal').scrollTop=0;}toast(inboxActionError);}
}
function refreshInboxEconomyView(){
 // Prices and reward rates may change with the feed. Refresh only the views
 // that show them; battle snapshots and a deck being edited stay untouched.
 if(typeof currentView==='undefined')return;
 if(currentView==='gacha'&&typeof renderGacha==='function')renderGacha();
 else if(currentView==='growth'&&typeof renderGrowth==='function')renderGrowth();
}
function refreshInboxFromServer(force=false,announce=false){
 if(inboxUISyncPromise)return inboxUISyncPromise;
 inboxSyncBusy=true;inboxSyncError='';if(inboxModalActive())renderInboxModal();
 inboxUISyncPromise=(async()=>{
  try{await Promise.resolve().then(()=>syncInbox({force}));}
  catch(error){inboxSyncError='通信できません。保存済みのお知らせを表示しています';}
  finally{
   inboxSyncBusy=false;inboxUISyncPromise=null;const view=getInboxView();if(view.statusCode==='updated')refreshInboxEconomyView();renderInboxBadge(view);if(inboxModalActive())renderInboxModal();if(announce)toast(inboxSyncError||view.status||'新着を確認しました');
  }
 })();
 return inboxUISyncPromise;
}
function inboxClick(el){
 if(el.dataset.inboxMessage!==undefined){if(!el.disabled)showInboxMessage(el.dataset.inboxMessage);return true;}
 if(el.dataset.inboxPage!==undefined){const delta=Number(el.dataset.inboxPage);if(!el.disabled&&[-1,1].includes(delta)){inboxPage+=delta;inboxActionError='';renderInboxModal();$('modal').scrollTop=0;}return true;}
 if(el.dataset.inboxAction==='sync'){if(!el.disabled)void refreshInboxFromServer(true,true);return true;}
 return false;
}
function bindInboxUI(){if(inboxUIBound)return;inboxUIBound=true;$('inbox-open')?.addEventListener('click',showInbox);}
function initInboxSync(){
 if(inboxSyncStarted||typeof syncInbox!=='function')return inboxUISyncPromise;inboxSyncStarted=true;
 window.addEventListener?.('online',()=>{void refreshInboxFromServer(false);});
 return refreshInboxFromServer(false);
}
