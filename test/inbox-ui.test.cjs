'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','src/inbox-ui.js'),'utf8');
const copy=value=>JSON.parse(JSON.stringify(value));
const emptyRewards=()=>({gems:0,dust:0,points:0,cards:[]});
function fixtures(){return[
 {id:'received',title:'以前のプレゼント',body:'受取済みです',read:true,claimed:true,claimable:false,rewards:{...emptyRewards(),gems:100}},
 {id:'news',title:'更新のお知らせ',body:'新しい機能が届きました',read:false,claimed:false,claimable:false,rewards:emptyRewards()},
 {id:'gift',title:'お詫びと育成支援',body:'これまで遊んでくれてありがとう\nプレゼントを受け取れます',read:false,claimed:false,claimable:true,rewards:{gems:20000,dust:3000,points:50,cards:[1,2]}},
 {id:'read',title:'操作のヒント',body:'一覧から選択できます',read:true,claimed:false,claimable:false,rewards:emptyRewards()}
]}
function runtime(options={}){
 const nodes=new Map(),events=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{id,open:false,hidden:false,innerHTML:'',textContent:'',scrollTop:0,attrs:{},listeners:{},setAttribute(k,v){this.attrs[k]=String(v)},addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}});return nodes.get(id)};
 for(const id of ['modal','modal-title','modal-body','inbox-open','inbox-badge'])node(id);
 const state={items:copy(options.items||fixtures()),actions:[],toasts:[],reads:[],claims:[],syncCalls:[],refreshes:0,renderedViews:[],failRead:false,failClaim:false,status:'端末内のお知らせ',statusCode:'idle',lastCheckedAt:0,syncResolve:null};
 const view=()=>({items:copy(state.items),unreadCount:state.items.filter(item=>!item.read).length,claimableCount:state.items.filter(item=>item.claimable).length,status:state.status,statusCode:state.statusCode,lastCheckedAt:state.lastCheckedAt});
 let context;
 const claim=ids=>{
  if(state.failClaim)throw Error('保存できません');const selected=ids.map(id=>state.items.find(item=>item.id===id));
  if(!selected.length||selected.some(item=>!item?.claimable))throw Error('受取済みです');
  const result={gems:0,dust:0,points:0,cards:[],claimedCount:selected.length};
  for(const item of selected){for(const key of ['gems','dust','points'])result[key]+=item.rewards[key]||0;result.cards.push(...item.rewards.cards);item.claimable=false;item.claimed=true;item.read=true;state.claims.push(item.id)}
  for(const key of ['gems','dust','points'])context.profile[key]+=result[key];return result;
 };
 context=vm.createContext({
  console,Date,Promise,profile:{gems:10,dust:20,points:0},battle:{phase:'player',round:4},currentView:options.currentView||'battle',draft:[1,2],draftName:'作業中のデッキ',draftDirty:true,cards:[null,{name:'精霊の友'},{name:'竜の契約'}],$:node,
  esc:value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  getInboxView:view,
  markInboxRead(id){state.reads.push(id);if(state.failRead)throw Error('既読を保存できません');state.items.find(item=>item.id===id).read=true},
  claimInboxMessage:id=>claim([id]),claimAllInbox:()=>claim(state.items.filter(item=>item.claimable).map(item=>item.id)),
  syncInbox(params){state.syncCalls.push(params);if(options.throwSync)throw Error('network');if(options.deferSync)return new Promise(resolve=>{state.syncResolve=()=>{state.status='最新のお知らせを確認しました';state.statusCode='updated';state.lastCheckedAt=1796353200000;resolve(view())}});state.status='最新のお知らせを確認しました';state.statusCode='updated';state.lastCheckedAt=1796353200000;return Promise.resolve(view())},
  modal(title,body,actions){node('modal-title').textContent=title;node('modal-body').innerHTML=body;node('modal').open=true;state.actions=actions},
  toast:message=>state.toasts.push(message),refreshAll(){state.refreshes++;vm.runInContext('renderInboxBadge()',context)},renderHeader(){vm.runInContext('renderInboxBadge()',context)},
  renderGacha(){state.renderedViews.push('gacha')},renderGrowth(){state.renderedViews.push('growth')},renderBattle(){throw Error('Sync must not render battle')},renderDecks(){throw Error('Sync must not render an unfinished deck')},
  window:{matchMedia:options.wide?()=>({matches:true}):undefined,addEventListener:(event,callback)=>{if(!events.has(event))events.set(event,[]);events.get(event).push(callback)}}
 });
 vm.runInContext(source,context);
 return{state,nodes,events,view,run:code=>vm.runInContext(code,context),html:()=>node('modal-body').innerHTML,action:label=>state.actions.find(action=>action.label===label||action.label.startsWith(label)),ids:()=>[...node('modal-body').innerHTML.matchAll(/data-inbox-message="([^"]+)"/g)].map(match=>match[1])};
}

test('opening the inbox keeps notices unread and puts claimable gifts first, received items last',()=>{
 const r=runtime();r.run('showInbox()');
 assert.deepEqual(r.ids(),['gift','news','read','received']);assert.deepEqual(r.state.reads,[]);
 assert.equal(r.nodes.get('inbox-badge').textContent,'2');assert.equal(r.nodes.get('inbox-badge').hidden,false);
 assert.equal(r.action('まとめて受取').disabled,false);assert.doesNotMatch(r.html(),/これまで遊んでくれてありがとう/);
});

test('opening a message marks just that message read and keeps an unclaimed gift badge',()=>{
 const r=runtime();r.run('showInbox();inboxClick({dataset:{inboxMessage:"gift"}})');
 assert.deepEqual(r.state.reads,['gift']);assert.equal(r.state.items.find(item=>item.id==='news').read,false);
 assert.match(r.html(),/これまで遊んでくれてありがとう\nプレゼント/);assert.equal(r.nodes.get('inbox-badge').textContent,'2');
 assert.equal(r.action('プレゼントを受け取る').disabled,false);
 assert.match(r.html(),/対象カード 2種類を確認/);assert.match(r.html(),/精霊の友/);
});

test('claiming updates currency and receipt state without replacing the live battle',()=>{
 const r=runtime();r.run('showInboxMessage("gift")');const before=r.run('JSON.stringify(battle)');
 r.action('プレゼントを受け取る').run();
 assert.equal(r.run('profile.gems'),20010);assert.equal(r.run('profile.dust'),3020);assert.equal(r.run('profile.points'),50);
 assert.equal(r.run('JSON.stringify(battle)'),before);assert.equal(r.action('受取済み').disabled,true);
 assert.equal(r.nodes.get('inbox-badge').textContent,'1');assert.match(r.state.toasts.at(-1),/星石 \+20,000/);
 r.run('receiveInboxReward("gift")');assert.deepEqual(r.state.claims,['gift']);assert.equal(r.run('profile.gems'),20010);
});

test('claim and read save failures retain the pending badge and remain readable',()=>{
 const r=runtime();r.state.failRead=true;r.run('showInboxMessage("gift")');
 assert.match(r.html(),/これまで遊んでくれてありがとう/);assert.equal(r.state.items.find(item=>item.id==='gift').read,false);
 assert.match(r.html(),/role="alert">既読を保存できません/);
 r.nodes.get('modal').scrollTop=500;
 r.state.failClaim=true;r.action('プレゼントを受け取る').run();
 assert.equal(r.action('プレゼントを受け取る').disabled,false);assert.equal(r.run('profile.gems'),10);
 assert.deepEqual(r.state.claims,[]);assert.match(r.state.toasts.at(-1),/保存/);
 assert.match(r.html(),/role="alert">保存できません/);assert.equal(r.nodes.get('modal').scrollTop,0);
 r.state.failClaim=false;r.action('プレゼントを受け取る').run();
 assert.doesNotMatch(r.html(),/role="alert"/);assert.equal(r.action('受取済み').disabled,true);
});

test('opening a different inbox view clears a previous save error',()=>{
 const r=runtime();r.run('showInboxMessage("gift")');r.state.failClaim=true;r.action('プレゼントを受け取る').run();
 assert.match(r.html(),/role="alert"/);r.action('一覧へ').run();assert.doesNotMatch(r.html(),/role="alert"/);
 r.run('showInboxMessage("gift");receiveInboxReward("gift");showInboxMessage("news")');assert.doesNotMatch(r.html(),/role="alert"/);
 r.run('showInboxMessage("gift");receiveInboxReward("gift");showInbox()');assert.doesNotMatch(r.html(),/role="alert"/);
});

test('claim-all leaves informational notices unread and moves received messages to the end',()=>{
 const r=runtime();r.run('showInbox()');r.action('まとめて受取').run();
 assert.equal(r.ids()[0],'news');assert.equal(r.ids().at(-1),'gift');
 assert.equal(r.action('まとめて受け取る').disabled,true);assert.equal(r.state.items.find(item=>item.id==='news').read,false);
 assert.equal(r.nodes.get('inbox-badge').textContent,'1');
});

test('a kit completion with all cards already owned still exposes its valid individual claim',()=>{
 const items=fixtures();items[2].rewards=emptyRewards();
 const r=runtime({items});r.run('showInboxMessage("gift")');
 assert.equal(r.action('プレゼントを受け取る').disabled,false);r.action('プレゼントを受け取る').run();
 assert.deepEqual(r.state.claims,['gift']);assert.equal(r.run('profile.gems'),10);
 assert.equal(r.state.toasts.at(-1),'受取を完了しました');
});

test('titles, body, status and card names render as escaped plain text',()=>{
 const items=fixtures();items[2].title='<img src=x onerror=alert(1)>';items[2].body='<script>alert(2)</script>\n<a href="javascript:alert(3)">text</a>';
 const r=runtime({items});r.state.status='<svg onload=alert(4)>';r.run('cards[1].name="<iframe src=x>";showInbox();showInboxMessage("gift")');
 assert.match(r.html(),/&lt;img/);assert.match(r.html(),/&lt;script&gt;/);assert.match(r.html(),/&lt;svg/);assert.match(r.html(),/&lt;iframe/);
 assert.doesNotMatch(r.html(),/<(?:img|script|svg|iframe|a)\b/);assert.match(r.html(),/\n&lt;a/);
});

test('expired and future gifts cannot be claimed and display their availability',()=>{
 const items=fixtures();items[2].claimable=false;items[2].upcoming=true;items[2].startsAt='2027-01-01T00:00:00+09:00';
 const r=runtime({items});r.run('showInboxMessage("gift")');assert.equal(r.action('配布前').disabled,true);assert.match(r.html(),/配布開始 1\/1 00:00/);
 const gift=r.state.items.find(item=>item.id==='gift');gift.upcoming=false;gift.expired=true;r.run('renderInboxModal()');assert.equal(r.action('受取期限終了').disabled,true);
});

test('pagination limits previews to five and clamps a shortened inbox without marking messages read',()=>{
 const items=Array.from({length:12},(_,i)=>({...fixtures()[1],id:'notice-'+i,title:'お知らせ '+i}));
 const r=runtime({items});r.run('showInbox()');assert.equal(r.ids().length,5);
 r.run('inboxClick({dataset:{inboxPage:"1"}})');assert.deepEqual(r.ids(),['notice-5','notice-6','notice-7','notice-8','notice-9']);
 r.run('inboxClick({dataset:{inboxPage:"1"}})');assert.equal(r.ids().length,2);assert.deepEqual(r.state.reads,[]);
 r.state.items=r.state.items.slice(0,3);r.run('renderInboxModal()');assert.equal(r.ids().length,3);assert.equal(r.run('inboxPage'),0);
});

test('background synchronization neither opens the inbox nor overwrites a different modal',async()=>{
 const r=runtime({deferSync:true});const first=r.run('refreshInboxFromServer(false)');const second=r.run('refreshInboxFromServer(true)');assert.equal(first,second);
 await Promise.resolve();assert.equal(r.state.syncCalls.length,1);assert.equal(r.nodes.get('modal').open,false);
 r.nodes.get('modal').open=true;r.nodes.get('modal-body').innerHTML='<p>別のカード詳細</p>';
 r.state.syncResolve();await first;
 assert.equal(r.html(),'<p>別のカード詳細</p>');assert.equal(r.run('inboxSyncBusy'),false);assert.equal(r.run('inboxUISyncPromise'),null);
});

test('manual sync uses force, displays its status, and can retry after a synchronous network failure',async()=>{
 const r=runtime({throwSync:true});r.run('showInbox()');await r.run('refreshInboxFromServer(true,true)');
 assert.equal(r.state.syncCalls[0].force,true);assert.match(r.html(),/通信できません/);assert.match(r.state.toasts.at(-1),/保存済み/);
 assert.equal(r.run('inboxUISyncPromise'),null);await r.run('refreshInboxFromServer(true,true)');assert.equal(r.state.syncCalls.length,2);
});

test('startup synchronizes once, adds one online listener, and never polls',async()=>{
 const r=runtime();assert.equal(r.state.syncCalls.length,0);
 const first=r.run('initInboxSync()');r.run('initInboxSync();bindInboxUI();bindInboxUI()');await first;
 assert.equal(r.state.syncCalls.length,1);assert.equal(r.state.syncCalls[0].force,false);
 assert.equal(r.events.get('online').length,1);assert.equal(r.nodes.get('inbox-open').listeners.click.length,1);
 r.events.get('online')[0]();await r.run('inboxUISyncPromise');assert.equal(r.state.syncCalls.length,2);
 r.run('showInbox()');assert.match(r.html(),/最終確認/);assert.match(r.html(),/日本時間/);
});

test('successful feed sync refreshes visible prices and reward rates while preserving other dialogs, drafts and battle',async()=>{
 for(const currentView of ['gacha','growth','decks','battle']){
  const r=runtime({currentView});r.nodes.get('modal').open=true;r.nodes.get('modal-body').innerHTML='<p>確認中のカード</p>';
  const before=r.run('JSON.stringify({battle,draft,draftName,draftDirty})');
  await r.run('refreshInboxFromServer(true)');
  assert.deepEqual(r.state.renderedViews,['gacha','growth'].includes(currentView)?[currentView]:[]);
  assert.equal(r.html(),'<p>確認中のカード</p>');assert.equal(r.run('JSON.stringify({battle,draft,draftName,draftDirty})'),before);
  assert.equal(r.state.refreshes,0);
 }
});

test('wide screens show list and detail together, previewing the first row without marking it read',()=>{
 const r=runtime({wide:true});r.run('showInbox()');
 assert.deepEqual(r.ids(),['gift','news','read','received']);assert.match(r.html(),/class="inbox-split"/);
 assert.match(r.html(),/これまで遊んでくれてありがとう/);assert.deepEqual(r.state.reads,[]);
 assert.match(r.html(),/inbox-item is-ready is-active/);assert.equal(r.action('プレゼントを受け取る').disabled,false);
 assert.equal(r.html().split('新着を確認').length<=3,true);
});

test('wide screens keep the list on selection, mark only that notice read and claim from the detail pane once',()=>{
 const r=runtime({wide:true});r.run('showInbox();inboxClick({dataset:{inboxMessage:"news"}})');
 assert.deepEqual(r.state.reads,['news']);assert.deepEqual(r.ids(),['gift','news','read','received']);
 assert.match(r.html(),/新しい機能が届きました/);assert.equal(r.action('プレゼントを受け取る'),undefined);
 assert.equal(r.action('まとめて受取').disabled,false);
 r.run('inboxClick({dataset:{inboxMessage:"gift"}})');r.action('プレゼントを受け取る').run();
 assert.deepEqual(r.state.claims,['gift']);assert.equal(r.action('受取済み').disabled,true);
 r.run('receiveInboxReward("gift")');assert.deepEqual(r.state.claims,['gift']);assert.equal(r.run('profile.gems'),20010);
});

test('wide screens still surface read-save failures and escape content',()=>{
 const items=fixtures();items[2].title='<img src=x>';
 const r=runtime({wide:true,items});r.state.failRead=true;r.run('showInboxMessage("gift")');
 assert.match(r.html(),/role="alert">既読を保存できません/);assert.match(r.html(),/&lt;img/);assert.doesNotMatch(r.html(),/<img/);
 const empty=runtime({wide:true,items:[]});empty.run('showInbox()');assert.match(empty.html(),/お知らせを選ぶと/);assert.equal(empty.action('まとめて受取'),undefined);
});
