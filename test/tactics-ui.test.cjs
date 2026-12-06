// Focused interaction contracts; root's browser checks cover actual mobile geometry.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');

function runtime(){
 const ids=new Map(),state={saves:0,failSave:false,toasts:[],ended:0,renders:0,forecasts:0,forecast:null,actions:[],headerRenders:0};
 const document={activeElement:null,getElementById:id=>ids.get(id)||null};
 class Node{
  constructor(tag='div',attrs=''){
   this.tagName=tag.toUpperCase();this.dataset={};this.attrs={};this.children=[];this.listeners={};this._html='';this.textContent='';this.scrollLeft=0;this.scrollTop=0;this.scrollCalls=[];this.focusCalls=[];this.open=false;this.disabled=/\bdisabled\b/.test(attrs);this.hidden=/\bhidden\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.value='';
   const classes=new Set();this.classList={add:(...v)=>v.forEach(x=>classes.add(x)),remove:(...v)=>v.forEach(x=>classes.delete(x)),contains:x=>classes.has(x),toggle:(x,on)=>{if(on??!classes.has(x))classes.add(x);else classes.delete(x);}};
   for(const[,key,value]of attrs.matchAll(/([\w-]+)="([^"]*)"/g)){this.attrs[key]=value;if(key==='id'){this.id=value;ids.set(value,this);}if(key==='class')value.split(/\s+/).forEach(c=>classes.add(c));if(key==='value')this.value=value;if(key.startsWith('data-'))this.dataset[key.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=value;}
  }
  set innerHTML(html){this._html=String(html);this.children=[];for(const[,tag,attrs]of this._html.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi))this.children.push(new Node(tag,attrs));for(const match of this._html.matchAll(/<select\b[^>]*id="([^"]*)"[^>]*>([\s\S]*?)<\/select>/g)){const options=[...match[2].matchAll(/<option\b([^>]*)>/g)],chosen=options.find(o=>/\bselected\b/.test(o[1]))||options[0];if(chosen)ids.get(match[1]).value=(chosen[1].match(/value="([^"]*)"/)||[])[1]||'';}}
  get innerHTML(){return this._html;}
  setAttribute(k,v){this.attrs[k]=String(v);}
  addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
  focus(options){this.focusCalls.push(options);document.activeElement=this;}
  scrollIntoView(options){this.scrollCalls.push(options);}
  getBoundingClientRect(){return {top:280,bottom:650,left:0,right:350};}
  closest(selector){if(selector==='button')return this.tagName==='BUTTON'?this:null;if(selector==='[data-hand-index]')return this.dataset.handIndex!==undefined?this:null;return null;}
  close(){this.open=false;}
 }
 for(const id of ['hand','tactics-tools','selected-preview','selection','play-card','hold-card','end-turn','selected-desc','selected-name','tactical-draw','modal','modal-body','modal-title','kit-select','kit-available','kit-note','claim-kit'])new Node(['play-card','hold-card','end-turn','selected-name','tactical-draw','claim-kit'].includes(id)?'button':id==='kit-select'?'select':'div',`id="${id}"`);
 const hint=new Node();document.querySelector=selector=>{
  if(selector==='.hand-scroll-hint')return hint;
  const hand=selector.match(/^#hand \[data-hand-index="(\d+)"\]$/);if(hand)return ids.get('hand').children.find(n=>n.dataset.handIndex===hand[1])||null;
  const layout=selector.match(/^\[data-hand-layout="(fan|grid)"\]$/);if(layout)return ids.get('tactics-tools').children.find(n=>n.dataset.handLayout===layout[1])||null;
  if(selector.startsWith('#'))return ids.get(selector.slice(1))||null;return null;
 };
 const card=(id,name,cost,type='攻撃')=>({id,name,cost,type,desc:name+'の効果',icon:'✦',theme:'poison',rarity:'normal'}),cards=[card(0,'炎',1),card(1,'大魔法',5,'スペル'),card(2,'準備',0,'防御')];cards[42]=card(42,'血の契約',0,'特殊');
 const p={name:'あなた',hp:60,max:60,shield:0,energy:3,hand:[0,1,2],held:[],deck:[0,2],discard:[],turnTypes:[],resonated:false,refills:0,played:0},e={hp:60,max:60,shield:0,energy:3};
 const context=vm.createContext({document,window:{innerHeight:640,matchMedia:()=>({matches:true})},cards,p,e,battle:{phase:'player',round:1,p,e},profile:{settings:{handLayout:'fan',confirmEndTurn:true,theme:'light'},claimedKits:[]},selectedHand:-1,console,Number,Object,Set,Math,
  $:id=>document.getElementById(id),esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  cardPlayCost:(a,c)=>c.cost+(a.divineTax||0),cardBlockedByDivineLaw:(a,c)=>!!a.divineBlocked,
  canUse:(a,id)=>!!cards[id]&&a.hp>0&&a.energy>=cards[id].cost&&!(id===42&&a.hp<9),isHeld:(a,index)=>a?.held.includes(index)||false,
  tacticalDrawCost:a=>a.refills<3?a.refills+1:null,canTacticalDraw:a=>context.battle?.phase==='player'&&a.refills<3&&a.energy>=a.refills+1&&a.hand.length<9&&!!(a.deck.length||a.discard.length),
  profileTransaction(fn){const before=JSON.parse(JSON.stringify(context.profile));try{const out=fn();if(state.failSave)throw Error('保存先が使用できません');state.saves++;return out;}catch(error){context.profile=before;throw error;}},
  toast:m=>state.toasts.push(m),renderHeader:()=>state.headerRenders++,endPlayerTurn:()=>{state.ended++;context.battle.phase='cpu';},
  modal(title,body,actions){ids.get('modal-title').textContent=title;ids.get('modal-body').innerHTML=body;state.actions=actions;ids.get('modal').open=true;},
  predictCardOutcome(index){state.forecasts++;if(state.forecast)return JSON.parse(JSON.stringify(state.forecast));const me=context.p,c=me&&cards[me.hand[index]];if(!c||!context.battle)return null;const before={hp:me.hp,shield:me.shield,energy:me.energy},playable=context.battle.phase==='player'&&context.canUse(me,c.id);return {index,cardId:c.id,playable,reason:playable?'':context.handUseReason(index),player:{before,after:{...before,energy:playable?before.energy-c.cost:before.energy},delta:{hp:0,shield:0,energy:playable?-c.cost:0}},enemy:{before:{hp:60},after:{hp:60},delta:{hp:0}},drawn:0,randomEffect:false,playerDied:false,enemyDied:false};},
  cardHTML(c,which,options){const attr=which==='hand'?'hand-index':'overview-index';return `<button type="button" data-${attr}="${options.index}" data-card-id="${c.id}" aria-pressed="${options.selected?'true':'false'}" aria-label="${context.esc(c.name)}" class="game-card${options.selected?' is-selected':''}"><span>${context.esc(c.desc)}</span>${context.handChoiceHintHTML(options.index)}</button>`;},
  renderBattle(){state.renders++;const hand=ids.get('hand');hand.innerHTML=context.p.hand.map((id,index)=>context.cardHTML(cards[id],'hand',{index,selected:index===context.selectedHand})).join('');const c=cards[context.p.hand[context.selectedHand]];ids.get('selected-name').textContent=c?.name||'カードを選択';ids.get('play-card').disabled=!c||context.battle?.phase!=='player'||!context.canUse(context.p,c.id);context.renderTacticsUI();},
  starterKitPresets:()=>[{name:'従来セット',theme:'poison',core:['a']},{name:'共鳴セット',theme:'heat',core:['b']}],canClaimStarterKit:()=>true,starterKitId:p=>p.name,getStarterKitStatus:()=>({available:2,claimed:0,total:2}),deckPlanFor:theme=>({focus:theme+'のコンボ'}),ECONOMY:{kitEveryWins:2}
 });
 context.profile.wins=0;
 const source=['strategy-ui.js','tactics-ui.js'].map(file=>fs.readFileSync(path.join(root,'src',file),'utf8')).join('\n');vm.runInContext(source,context);
 const run=s=>vm.runInContext(s,context);context.renderBattle();
 return {context,state,ids,hint,run,action(label){const a=state.actions.find(a=>a.label===label);assert.ok(a,'Missing modal action: '+label);if(a.close!==false)ids.get('modal').close();return a.run?.();},button(host,key,value){const node=ids.get(host).children.find(n=>n.dataset[key]===String(value));assert.ok(node,`${key}=${value} in ${host}`);return node;}};
}

test('battle controls render a neutral state without a live battle',()=>{
 const r=runtime();r.run('battle=null;p=null;e=null;renderTacticsUI()');
 assert.match(r.ids.get('selected-preview').innerHTML,/使用後の HP/);assert.equal(r.ids.get('selected-name').disabled,true);assert.match(r.ids.get('tactics-tools').innerHTML,/data-hand-layout="grid"/);
});
test('layout toggles persist without replacing selection, scrolling, or live duel',()=>{
 const r=runtime();r.run('selectedHand=1;renderBattle()');r.ids.get('hand').scrollTop=151;r.ids.get('hand').scrollLeft=170;const before=JSON.stringify(r.context.battle),renders=r.state.renders;
 r.run("setHandLayout('grid')");assert.equal(r.context.profile.settings.handLayout,'grid');assert.equal(r.context.selectedHand,1);assert.equal(JSON.stringify(r.context.battle),before);assert.equal(r.ids.get('hand').scrollTop,151);assert.equal(r.ids.get('hand').scrollLeft,170);assert.equal(r.state.renders,renders);assert.equal(r.ids.get('hand').classList.contains('hand-grid'),true);assert.match(r.hint.textContent,/上下/);
 r.state.failSave=true;r.run("setHandLayout('fan')");assert.equal(r.context.profile.settings.handLayout,'grid');assert.equal(r.ids.get('hand').classList.contains('hand-grid'),true);assert.match(r.state.toasts.at(-1),/保存先/);
});
test('forecast shows self-damage, shield, remaining mana, resonance, and lethal chance clearly',()=>{
 const r=runtime();r.state.forecast={index:0,playable:true,randomEffect:true,playerDied:true,enemyDied:true,resonanceTriggered:true,drawn:1,player:{before:{hp:30,energy:3},after:{hp:0,energy:4},delta:{hp:-30,shield:8}},enemy:{delta:{hp:-60}}};
 r.run('selectedHand=0;renderTacticsUI()');const html=r.ids.get('selected-preview').innerHTML;
 for(const text of ['確率効果を含む試算','この試算では相討ち','自分HP','−30','盾','+8','3→4','共鳴 +1✦・1ドロー'])assert.ok(html.includes(text),text);
 assert.equal(r.context.p.hp,60);assert.equal(r.context.p.energy,3);assert.equal(r.context.p.played,0);
 r.state.forecast={index:0,playable:false,reason:'<img src=x> は使用不可'};r.run('renderTacticsUI()');assert.match(r.ids.get('selected-preview').innerHTML,/&lt;img src=x&gt;/);assert.doesNotMatch(r.ids.get('selected-preview').innerHTML,/<img/);
});
test('hand overview retains the selected occurrence and exposes unaffordable reasons without playing',()=>{
 const r=runtime();r.context.p.hand=[0,0,1];r.run('selectedHand=1;renderBattle();showHandOverview()');
 assert.equal(r.button('modal-body','overviewIndex',1).attrs['aria-pressed'],'true');assert.match(r.ids.get('modal-body').innerHTML,/魔力 2不足/);assert.match(r.button('modal-body','overviewIndex',2).attrs['aria-label'],/魔力があと2必要/);
 const before=JSON.stringify(r.context.battle);r.context.strategicClick(r.button('modal-body','overviewIndex',0));
 assert.equal(r.context.selectedHand,0);assert.equal(JSON.stringify(r.context.battle),before);assert.equal(r.ids.get('modal').open,false);assert.equal(r.context.document.activeElement,r.ids.get('selected-name'));
 r.run('showHandOverview()');assert.equal(r.button('modal-body','overviewIndex',0).attrs['aria-pressed'],'true');
});
test('a stale overview selection refreshes with an inline explanation and preserves the duel',()=>{
 const r=runtime();r.run('showHandOverview()');const button=r.button('modal-body','overviewIndex',0);r.context.p.hand[0]=2;r.context.strategicClick(button);
 assert.equal(r.context.selectedHand,-1);assert.equal(r.ids.get('modal').open,true);assert.match(r.ids.get('modal-body').innerHTML,/role="alert">手札が変わりました/);assert.equal(r.context.p.played,0);
 assert.doesNotMatch(r.run("overviewCard(cards[1],1,false,'mulliganIndex')"),/hand-use-state/);
});
test('resonance display counts distinct card types and does not claim a full-hand draw',()=>{
 const r=runtime();r.run("p.turnTypes=['攻撃','攻撃','防御'];renderTacticsUI();showResonanceRule()");assert.match(r.ids.get('tactics-tools').innerHTML,/2\/3/);assert.match(r.ids.get('modal-body').innerHTML,/あと1種類/);assert.match(r.ids.get('modal-body').innerHTML,/手札が9枚の時は追加で引けません/);
 r.run('p.resonated=true;renderTacticsUI();showResonanceRule()');assert.match(r.ids.get('tactics-tools').innerHTML,/>済</);assert.match(r.ids.get('modal-body').innerHTML,/発動済み/);
});
test('ending a turn with useful choices requires one deliberate confirmation and never changes selection on cancel',()=>{
 const r=runtime();r.run('selectedHand=2;requestEndPlayerTurn()');assert.equal(r.state.ended,0);assert.match(r.ids.get('modal-body').innerHTML,/使える札 2枚/);r.action('続ける');assert.equal(r.context.selectedHand,2);assert.equal(r.state.ended,0);
 r.run('requestEndPlayerTurn()');const confirm=r.state.actions.find(a=>a.label==='ターンを終了');confirm.run();confirm.run();assert.equal(r.state.ended,1);assert.equal(r.ids.get('modal').open,false);
});
test('turn confirmation respects keep choices, zero-cost cards, replenish-only moves, and disabled preference',()=>{
 const r=runtime();r.context.p.hand=[0];r.context.p.held=[0];r.context.p.energy=0;r.run('requestEndPlayerTurn()');assert.equal(r.state.ended,1);
 r.context.battle.phase='player';r.context.p.hand=[2];r.context.p.held=[];r.run('requestEndPlayerTurn()');assert.equal(r.state.ended,1);assert.match(r.ids.get('modal-body').innerHTML,/使える札 1枚/);r.action('続ける');
 r.context.p.hand=[];r.context.p.energy=1;r.run('requestEndPlayerTurn()');assert.match(r.ids.get('modal-body').innerHTML,/補充することも/);assert.equal(r.state.ended,1);r.action('続ける');
 r.context.profile.settings.confirmEndTurn=false;r.run('requestEndPlayerTurn()');assert.equal(r.state.ended,2);
});
test('confirmation never replaces another dialog or ends a newly started battle',()=>{
 const r=runtime();r.ids.get('modal').open=true;r.ids.get('modal-body').innerHTML='報酬選択';r.run('requestEndPlayerTurn()');assert.equal(r.ids.get('modal-body').innerHTML,'報酬選択');assert.equal(r.state.ended,0);
 r.ids.get('modal').close();r.run('requestEndPlayerTurn()');r.context.battle={...r.context.battle};r.action('ターンを終了');assert.equal(r.state.ended,0);assert.equal(r.ids.get('modal').open,false);
});
test('turn confirmation preference saves once, with inline recovery if saving is blocked',()=>{
 const r=runtime();r.run('requestEndPlayerTurn()');r.ids.get('tactics-skip-end-confirm').checked=true;r.state.failSave=true;r.action('ターンを終了');
 assert.equal(r.ids.get('modal').open,true);assert.equal(r.state.ended,0);assert.equal(r.context.profile.settings.confirmEndTurn,true);assert.equal(r.ids.get('tactics-settings-error').hidden,false);assert.match(r.ids.get('tactics-settings-error').textContent,/チェックを外すと今回だけ/);
 r.ids.get('tactics-skip-end-confirm').checked=false;r.action('ターンを終了');assert.equal(r.state.ended,1);assert.equal(r.context.profile.settings.confirmEndTurn,true);
 r.state.failSave=false;r.context.battle.phase='player';r.run('requestEndPlayerTurn()');r.ids.get('tactics-skip-end-confirm').checked=true;r.action('ターンを終了');assert.equal(r.context.profile.settings.confirmEndTurn,false);assert.equal(r.state.saves,1);assert.equal(r.state.ended,2);
});
test('settings can restore confirmation without resetting unrelated preferences',()=>{
 const r=runtime();r.context.profile.settings.confirmEndTurn=false;r.run('showTacticsSettings()');r.ids.get('tactics-layout-select').value='grid';r.ids.get('tactics-confirm-end').checked=true;r.action('保存');
 assert.equal(r.context.profile.settings.confirmEndTurn,true);assert.equal(r.context.profile.settings.handLayout,'grid');assert.equal(r.context.profile.settings.theme,'light');assert.equal(r.ids.get('modal').open,false);
 r.run('showTacticsSettings()');r.state.failSave=true;r.ids.get('tactics-confirm-end').checked=false;r.action('保存');assert.equal(r.context.profile.settings.confirmEndTurn,true);assert.equal(r.ids.get('modal').open,true);assert.match(r.ids.get('tactics-settings-error').textContent,/保存先/);
});
test('keyboard movement follows two-column rows without selecting or using a card, and binding is idempotent',()=>{
 const r=runtime();r.run("profile.settings.handLayout='grid';bindTacticsUI();bindTacticsUI();renderBattle()");assert.equal(r.ids.get('hand').listeners.keydown.length,1);
 const first=r.button('hand','handIndex',0);first.focus();let prevented=0;r.context.tacticsHandKeydown({target:first,key:'ArrowDown',preventDefault(){prevented++;}});
 assert.equal(r.context.document.activeElement.dataset.handIndex,'2');assert.equal(r.context.selectedHand,-1);assert.equal(r.context.p.played,0);assert.equal(prevented,1);
 r.context.tacticsHandKeydown({target:first,key:'Enter',preventDefault(){prevented++;}});assert.equal(prevented,1);assert.equal(r.context.selectedHand,-1);
});
test('construction selector includes additional starter preset families through the shared provider',()=>{
 const r=runtime();r.ids.get('kit-select').value='1';r.run('renderConstructionKits()');assert.match(r.ids.get('kit-select').innerHTML,/共鳴セット/);assert.equal(r.ids.get('kit-select').value,'1');assert.match(r.ids.get('kit-note').textContent,/heatのコンボ/);
});
