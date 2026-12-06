'use strict';
let friendSession=null,friendBusy=false,friendSelection=-1;
function friendElement(id){return document.getElementById(id);}
function friendEscape(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function friendLocalDeck(){const d=activeDeck();if(!d||validateDeck(d.cards,true))throw Error('使用デッキに20〜40枚の所持カードを設定してください');return d.cards;}
function friendLocalDivine(){const cfg=typeof divineConfig==='function'?divineConfig():null;return cfg?.player||null;}
function friendRender(){
 const root=friendElement('view-friend');if(!root)return;
 const session=friendSession,state=session?.state,local=state&&(session.seat?state.e:state.p),foe=state&&(session.seat?state.p:state.e);
 const live=!!session&&!session.closed,connected=live&&session.active&&session.pc.connectionState==='connected',myTurn=connected&&friendTurn(state)===session.seat;
 friendElement('friend-deck-name').textContent=activeDeck()?.name||'未設定';
 friendElement('friend-deck-size').textContent=(activeDeck()?.cards?.length||0)+'枚';
 friendElement('friend-divine-name').textContent=friendLocalDivine()?'神域あり（双方が有効な場合のみ）':'神域なし';
 friendElement('friend-status').textContent=session?.status||'未接続';
 friendElement('friend-create').disabled=friendBusy||live;friendElement('friend-join').disabled=friendBusy||live;
 friendElement('friend-accept').disabled=friendBusy||!live||session.seat!==0||session.pc.signalingState!=='have-local-offer';
 friendElement('friend-close').disabled=!live;
 friendElement('friend-copy').disabled=!friendElement('friend-outgoing').value;
 friendElement('friend-lobby').hidden=!!state&&connected;
 friendElement('friend-board').hidden=!state;
 if(!state)return;
 if(friendSelection>=local.hand.length)friendSelection=-1;
 const finished=state.phase==='done',won=finished&&state.winner===(session.seat?'enemy':'player');
 friendElement('friend-phase').textContent=finished?(state.winner==='draw'?'引き分け':won?'勝利':'敗北'):myTurn?'あなたのターン':connected?'フレンドのターン':'接続中断';
 friendElement('friend-round').textContent='ROUND '+String(state.round).padStart(2,'0');
 for(const [id,a] of [['friend-me',local],['friend-foe',foe]]){
  const values=[['盾',a.shield],['攻撃',a.power],['装甲',a.armor],['軽減%',a.resist],['毒',a.poison],['借金',a.debt],['罪',a.sin],['再生',a.regen],['熱',a.heat],['凍結',a.frost],['蓄電',a.charge],['予兆',a.omen],['裂隙',a.rift],['眷属',a.minions],['爆弾',a.bomb],['衰弱',a.weak],['脆弱',a.vuln],['集中',a.focus],['反射',a.reflect],['次魔力',a.boost],['貯蔵魔力',a.manaStored],['魔力減',a.tax],['法則',a.rules.length]].filter(v=>v[1]);
  friendElement(id).innerHTML='<div class="friend-health"><strong>'+a.hp+' / '+a.max+' HP</strong><span>魔力 '+a.energy+' / '+a.cap+(a.manaVault?' · 貯蔵庫':'')+'</span></div><div class="hp-track"><div class="hp-fill player-hp" style="width:'+Math.max(0,Math.min(100,a.hp/a.max*100))+'%"></div></div><p class="muted">手札 '+a.hand.length+' · 山札 '+a.deck.length+' · 捨て札 '+a.discard.length+' · 除外 '+a.exile.length+'</p><div class="friend-status-chips">'+values.map(v=>'<span>'+v[0]+' '+v[1]+'</span>').join('')+'</div>'+(a.divine?'<div class="friend-divine-info">神域：恩寵 '+a.divine.grace+' / 4 ・残り '+a.divine.deck.length+'枚<br>法則：'+friendEscape(divineLaw(a)?DIVINE_LAWS[divineLaw(a)]:'なし')+'<br>直近の降臨：'+friendEscape(divineCard(a.divine.used.at(-1))?.name||'なし')+'</div>':'');
 }
 friendElement('friend-hand').innerHTML=local.hand.map((id,i)=>{const c=cards[id];const disabled=!myTurn||!canUse(local,id);return '<button type="button" data-friend-hand="'+i+'" class="friend-card rarity-'+c.rarity+(i===friendSelection?' friend-selected':'')+(disabled?' friend-unavailable':'')+'" aria-pressed="'+String(i===friendSelection)+'"><span>'+friendEscape(c.type)+' · 魔力 '+cardPlayCost(local,c)+'</span><strong>'+friendEscape(c.icon+' '+c.name)+'</strong><small>'+friendEscape(c.desc)+'</small>'+(local.held.includes(i)?'<b>キープ中</b>':'')+'</button>';}).join('')||'<p class="muted">手札がありません</p>';
 const card=cards[local.hand[friendSelection]],canSelect=!!card;
 friendElement('friend-play').disabled=!myTurn||!canSelect||!canUse(local,card.id);friendElement('friend-play').textContent=card?.variableMana?'消費する魔力を選ぶ':'カード使用';
 friendElement('friend-hold').disabled=!myTurn||!canSelect||(!local.held.includes(friendSelection)&&local.held.length>=HOLD_LIMIT);
 friendElement('friend-hold').textContent=local.held.includes(friendSelection)?'キープ解除':'キープ';
 const canDraw=friendContext(state,()=>canTacticalDraw(local)),canSwap=friendContext(state,()=>canCycle(local,friendSelection)),cost=tacticalDrawCost(local);
 friendElement('friend-draw').disabled=!myTurn||!canDraw;friendElement('friend-draw').textContent='手札補充'+(cost===null?'済み':' '+cost+'✦');
 friendElement('friend-cycle').disabled=!myTurn||!canSwap;friendElement('friend-cycle').textContent='入替'+(cost===null?'済み':' '+cost+'✦');
 friendElement('friend-dispel').hidden=!local.divine||!divineLaw(local);friendElement('friend-dispel').disabled=!myTurn||!local.divine||local.divine.grace<2;
 friendElement('friend-priority').value=local.sacrificePriority;friendElement('friend-priority').disabled=!myTurn;
 friendElement('friend-end').disabled=!myTurn;friendElement('friend-resign').disabled=!myTurn;
 friendElement('friend-history').innerHTML=session.history.slice().reverse().map(s=>'<li>'+friendEscape(s)+'</li>').join('');
 friendElement('friend-sync').textContent='同期 #'+state.seq+' · '+friendHash(state);
}
function friendStatus(msg){friendElement('friend-status').textContent=msg;}
async function friendJob(job){
 if(friendBusy)return;friendBusy=true;friendRender();
 try{await job();}catch(err){friendStatus(err.message||'接続に失敗しました');if(friendSession&&!friendSession.closed&&!friendSession.active&&friendSession.pc.signalingState==='stable'&&!friendSession.state){friendSession.fail(err.message||'接続に失敗しました');}}
 finally{friendBusy=false;const status=friendElement('friend-status').textContent;friendRender();if(status!==friendSession?.status)friendStatus(status);}
}
function friendNew(seat,room=null){friendSession?.close();friendSelection=-1;const session=new FriendConnection({seat,room,deck:friendLocalDeck(),divine:friendLocalDivine(),onUpdate:s=>{if(friendSession===s)friendRender();}});friendSession=session;friendElement('friend-outgoing').value='';return session;}
function bindFriendUI(){
 if(!friendElement('view-friend'))return;
 friendElement('friend-create').addEventListener('click',()=>friendJob(async()=>{const s=friendNew(0);friendRender();try{const code=await s.offer();if(friendSession===s)friendElement('friend-outgoing').value=code;}catch(e){s.fail(e.message);throw e;}}));
 friendElement('friend-join').addEventListener('click',()=>friendJob(async()=>{const offer=friendSignalDecode(friendElement('friend-incoming').value,'offer'),s=friendNew(1,offer.room);friendRender();try{const code=await s.answer(offer);if(friendSession===s)friendElement('friend-outgoing').value=code;}catch(e){s.fail(e.message);throw e;}}));
 friendElement('friend-accept').addEventListener('click',()=>friendJob(async()=>{await friendSession.accept(friendElement('friend-incoming').value);}));
 friendElement('friend-copy').addEventListener('click',async()=>{const out=friendElement('friend-outgoing');try{await navigator.clipboard.writeText(out.value);toast('接続コードをコピーしました');}catch{out.focus();out.select();toast('選択したコードをコピーしてください');}});
 friendElement('friend-close').addEventListener('click',()=>{if(friendSession?.active&&friendSession.state?.phase!=='done'&&!confirm('フレンド対戦を切断しますか？ 結果は保存されません。'))return;friendSession?.close();friendElement('friend-outgoing').value='';friendElement('friend-incoming').value='';friendRender();});
 friendElement('friend-hand').addEventListener('click',ev=>{const b=ev.target.closest('[data-friend-hand]');if(!b)return;friendSelection=Number(b.dataset.friendHand);friendRender();});
 const act=a=>{try{friendSession.act(a);if(['play','cycle','end'].includes(a.kind)){friendSelection=-1;friendRender();}return true;}catch(err){friendStatus(err.message);return false;}};
 for(const kind of ['hold','cycle'])friendElement('friend-'+kind).addEventListener('click',()=>act({kind,index:friendSelection}));
 friendElement('friend-play').addEventListener('click',()=>{const s=friendSession,state=s?.state;if(!state||friendTurn(state)!==s.seat)return;const a=s.seat?state.e:state.p,index=friendSelection,c=cards[a.hand[index]];if(!c||!canUse(a,c.id))return;
  if(c.variableMana)chooseManaSpend(a,c,extraMana=>{if(friendSession!==s||s.state!==state){friendStatus('状態が変わりました。選び直してください');return false;}return act({kind:'play',index,extraMana});});
  else act({kind:'play',index});
 });
 for(const kind of ['draw','end','dispel'])friendElement('friend-'+kind).addEventListener('click',()=>act({kind}));
 friendElement('friend-resign').addEventListener('click',()=>{if(confirm('降参しますか？'))act({kind:'resign'});});
 friendElement('friend-priority').addEventListener('change',ev=>act({kind:'priority',race:ev.target.value}));
 window.addEventListener('pagehide',()=>friendSession?.close());
}
