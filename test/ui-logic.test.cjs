// DOM contract tests. Deliberately not a substitute for browser layout tests.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),shell=fs.readFileSync(path.join(root,'src/shell.html'),'utf8');
class Element {
 constructor(tag='div',id='',attrs=''){this.tagName=tag.toUpperCase();this.id=id;this.attrs={};this.listeners={};this.children=[];this.value='';this.style={};this.scrollLeft=0;this.hidden=/\bhidden\b/.test(attrs);this.open=false;this.textContent='';this._html='';this.disabled=/\bdisabled\b/.test(attrs);this.dataset={};this.scrollCalls=[];const classes=new Set();this.classList={add:(...a)=>a.forEach(x=>classes.add(x)),remove:(...a)=>a.forEach(x=>classes.delete(x)),toggle:(x,on)=>{if(on??!classes.has(x))classes.add(x);else classes.delete(x)},contains:x=>classes.has(x)};for(const [,key,val] of attrs.matchAll(/([\w-]+)="([^"]*)"/g)){this.attrs[key]=val;if(key.startsWith('data-'))this.dataset[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=val;}}
 set innerHTML(x){this._html=String(x);if(this.tagName==='SELECT'){const opts=[...this._html.matchAll(/<option\b([^>]*)>(.*?)<\/option>/gs)];const selected=opts.find(o=>/\bselected\b/.test(o[1]))||opts[0];if(selected)this.value=(selected[1].match(/value="([^"]*)"/)||[])[1]??selected[2];}if(!x)this.children=[];}
 get innerHTML(){return this._html;}
 setAttribute(k,v){this.attrs[k]=String(v)}
 addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}
 append(x){this.children.push(x)}prepend(x){this.children.unshift(x)}remove(){}scrollIntoView(options){this.scrollCalls.push(options)}
 closest(selector){return selector==='button'&&this.tagName==='BUTTON'?this:null}
 focus(){this.focused=true;if(this.ownerDocument)this.ownerDocument.activeElement=this;}
 showModal(){this.open=true}close(){this.open=false}
 click(){if(this.disabled)return;for(const fn of this.listeners.click||[])fn({target:this,preventDefault(){}})}
 getBoundingClientRect(){return {left:0,right:800,top:0,bottom:600}}
}
function env(options={}){
 const ids=new Map(),nav=[];for(const [,tag,attrs] of shell.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*)>/g)){const id=(attrs.match(/\bid="([^"]*)"/)||[])[1];const el=new Element(tag,id||'',attrs);if(id)ids.set(id,el);if(el.dataset.view)nav.push(el);}
 ids.get('deck-size').value='24';
 const document={documentElement:new Element('html'),body:new Element('body'),listeners:{},getElementById:id=>{if(!ids.has(id))throw Error('Missing ID '+id);return ids.get(id)},createElement:tag=>new Element(tag),querySelector:s=>s==='main'?ids.get('main-content'):null,querySelectorAll:s=>s==='[data-view]'?nav:s==='[id^="view-"]'?[...ids.values()].filter(el=>el.id.startsWith('view-')):[],addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}};
 for(const element of ids.values())element.ownerDocument=document;
 const storage=new Map(Object.entries(options.storage||{}));const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(options.deny)throw Error('Storage denied');storage.set(k,v)}};
 const errs=[];const context=vm.createContext({console:{log(){},warn(){},error:e=>errs.push(e.message)},document,localStorage,crypto:require('node:crypto').webcrypto,Blob,URL:{createObjectURL:()=> 'blob:fixture',revokeObjectURL(){}},setTimeout:(fn,delay)=>delay>1000?0:setTimeout(fn,0),clearTimeout,Math,Date,window:{localStorage,scrollCalls:[],scrollTo(...args){this.scrollCalls.push(args)},innerHeight:options.height,matchMedia:q=>({matches:q.includes('prefers-color-scheme')?options.dark!==false:q.includes('max-width')?!!options.mobile:false,addEventListener(){}}),addEventListener(){}}});
 if(options.deny)Object.defineProperty(context.window,'localStorage',{get(){throw Error('Storage denied')}});
 const source=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-hp.js','cards-slayer-a.js','cards-slayer-b.js','cards-fiend-a.js','cards-fiend-b.js','cards-enabler2.js','cards-apex.js','cards-allinone.js','cards-lr.js','cards-w-blood-1.js','cards-w-blood-2.js','cards-w-blood-3.js','cards-w-bomb-1.js','cards-w-bomb-2.js','cards-w-bomb-3.js','cards-w-chain-1.js','cards-w-chain-2.js','cards-w-chain-3.js','cards-w-charge-1.js','cards-w-charge-2.js','cards-w-charge-3.js','cards-w-debt-1.js','cards-w-debt-2.js','cards-w-debt-3.js','cards-w-energy-1.js','cards-w-energy-2.js','cards-w-energy-3.js','cards-w-fiend-1.js','cards-w-fiend-2.js','cards-w-fiend-3.js','cards-w-frost-1.js','cards-w-frost-2.js','cards-w-frost-3.js','cards-w-gen-1.js','cards-w-gen-10.js','cards-w-gen-2.js','cards-w-gen-3.js','cards-w-gen-4.js','cards-w-gen-5.js','cards-w-gen-6.js','cards-w-gen-7.js','cards-w-gen-8.js','cards-w-gen-9.js','cards-w-grave-1.js','cards-w-grave-2.js','cards-w-grave-3.js','cards-w-heal-1.js','cards-w-heal-2.js','cards-w-heal-3.js','cards-w-heat-1.js','cards-w-heat-2.js','cards-w-heat-3.js','cards-w-numeric-1.js','cards-w-numeric-2.js','cards-w-numeric-3.js','cards-w-omen-1.js','cards-w-omen-2.js','cards-w-omen-3.js','cards-w-poison-1.js','cards-w-poison-2.js','cards-w-poison-3.js','cards-w-rift-1.js','cards-w-rift-2.js','cards-w-rift-3.js','cards-w-shield-1.js','cards-w-shield-2.js','cards-w-shield-3.js','cards-w-slayer-1.js','cards-w-slayer-2.js','cards-w-slayer-3.js','cards-w-summon-1.js','cards-w-summon-2.js','cards-w-summon-3.js','faction-kits.js','starter-kit-recipes.js','deck-building.js','deck-analysis.js','persistence.js','enemies.js','difficulty.js','draw-assist-data.js','draw-assist.js','battle-save.js','journey.js','inbox.js','strategy-ui.js','journey-ui.js','inbox-ui.js','tactics-ui.js','summon-ui.js','collection-ui.js','glossary.js','app.js'].map(f=>fs.readFileSync(path.join(root,'src',f),'utf8')).join('\n');vm.runInContext(source,context);if(!options.idle)vm.runInContext('if(!battle)startGame()',context);return {context,ids,errs,storage,run:s=>vm.runInContext(s,context),clickDynamic(host,attribute,value){const match=[...ids.get(host).innerHTML.matchAll(/<button\b([^>]*)>/g)].map(m=>new Element('button','',m[1])).find(el=>el.attrs[attribute]===String(value));assert.ok(match,'Missing button '+attribute+'='+value+' in '+host);if(!match.disabled)for(const fn of document.listeners.click||[])fn({target:match,preventDefault(){}});return match;}};
}
(async()=>{const results=[];const test=async(name,fn)=>{await fn();results.push(name);console.log('PASS',name)};
 await test('app launch waits in an idle READY state; start begins a battle; end returns to idle without a resume prompt',()=>{
  const x=env({idle:true});assert.deepEqual(x.errs,[]);assert.equal(x.run('battle'),null);
  assert.equal(x.ids.get('round-label').textContent,'READY');assert.equal(x.ids.get('battle-start').textContent,'対戦開始');assert.equal(x.ids.get('battle-end').hidden,true);
  x.run('startGame()');assert.ok(x.run('!!battle&&battle.phase==="player"'));assert.equal(x.ids.get('battle-end').hidden,false);
  x.run('enterIdle()');assert.equal(x.run('battle'),null);assert.equal(x.run('battleSaveStorage().getItem(BATTLE_SAVE_KEY)'),null);assert.equal(x.ids.get('battle-end').hidden,true);
  assert.equal(x.run('(()=>{return typeof battleHasProgress==="function"})()'),true);
 })
 await test('app boot initializes the full catalog, one view and fixed nine hand slots',()=>{const x=env();assert.deepEqual(x.errs,[]);assert.equal(x.run('cards.length'),x.run('CATALOG_SIZE'));assert.equal((x.ids.get('hand').innerHTML.match(/data-hand-index/g)||[]).length,5);assert.equal((x.ids.get('hand').innerHTML.match(/hand-placeholder/g)||[]).length,4);assert.equal(x.ids.get('hand-count').textContent,'5 / 9枚')});
 await test('storage denied still boots a playable battle and exposes save limitation',()=>{const x=env({deny:true});assert.deepEqual(x.errs,[]);assert.equal(x.run('storageOK'),false);assert.equal(x.run('battle.phase'),'player');assert.equal(x.ids.get('save-status').textContent,'保存不可')});
 await test('every navigation view renders its content without DOM errors',()=>{const x=env();for(const v of ['collection','gacha','decks','growth','battle'])x.run(`showView('${v}')`);assert.deepEqual(x.errs,[]);assert.equal([...x.ids.values()].filter(el=>el.id.startsWith('view-')&&!el.hidden).length,1);assert.ok(x.ids.get('growth-upgrades').innerHTML.includes('data-upgrade'))});
 await test('select then play executes one card; inspection is not immediate use',()=>{const x=env();x.run('p.hand=[0,7];p.energy=3;selectedHand=0;renderBattle()');assert.equal(x.ids.get('selected-name').textContent,'炎の斬撃');assert.equal(x.run('e.hp'),60);x.ids.get('play-card').click();assert.equal(x.run('e.hp'),54);assert.equal(x.run('p.energy'),2);assert.equal(x.run('p.hand.length'),1);assert.equal(x.run('selectedHand'),-1);x.ids.get('play-card').click();assert.equal(x.run('p.hand.length'),1);assert.equal((x.ids.get('hand').innerHTML.match(/hand-placeholder/g)||[]).length,8)});
 await test('every card can open detail dialogs, including crafting and guide matches',()=>{const x=env();x.run("for(let i=0;i<cards.length;i++)cardDetail(i)");assert.equal(x.ids.get('modal').open,true);assert.ok(x.ids.get('modal-body').innerHTML.includes('NO.'+x.run('cards.length')+''))});
 await test('collection search, ownership/theme filters and pagination execute',()=>{const x=env();x.run("showView('collection')");assert.equal((x.ids.get('collection-grid').innerHTML.match(/data-inspect/g)||[]).length,24);x.ids.get('owned-filter').value='new';x.run('renderCollection()');assert.ok(x.ids.get('collection-pager').innerHTML.includes('3600枚'));x.ids.get('theme-filter').value='heat';x.run('renderCollection()');assert.equal((x.ids.get('collection-grid').innerHTML.match(/data-inspect/g)||[]).length,24);assert.ok(x.ids.get('collection-pager').innerHTML.includes('225枚'));x.ids.get('owned-filter').value='all';x.ids.get('collection-search').value='炉心点火';x.run('renderCollection()');assert.equal((x.ids.get('collection-grid').innerHTML.match(/data-inspect/g)||[]).length,1)});
 await test('deck editor creates slot, applies preset, saves name and trial uses unowned cards',()=>{const x=env();x.run("showView('decks');newDeck();applyPreset()");assert.equal(x.run('profile.decks.length'),2);assert.equal(x.run('draft.length'),24);x.ids.get('deck-name').value='毒コンボ <test>';x.run('saveDraft()');assert.ok(x.ids.get('deck-slot-select').innerHTML.includes('&lt;test&gt;'));assert.equal(x.run('draftDirty'),false);x.run('startGame([...draft],true)');assert.equal(x.run('battle.trial'),true);assert.equal(x.run('battle.phase'),'player')});
 await test('random decks contain only owned cards and activate for next battle',()=>{const x=env();x.run("showView('decks');newDeck();randomDeck();saveDraft(true)");assert.equal(x.run('draft.some(id=>!isOwned(id))'),false);assert.equal(x.run('profile.activeDeck===editingSlot'),true);x.run('startGame()');assert.equal(x.run('p.deck.length+p.hand.length'),24)});
 await test('switching slots preserves cached unsaved work',()=>{const x=env();x.run("showView('decks');newDeck();draft=[0,1,2];draftName='未保存の案';draftDirty=true;const second=editingSlot;loadDraft('deck-1');loadDraft(second)");assert.equal(x.run('draftName'),'未保存の案');assert.equal(x.run('draft.length'),3);assert.equal(x.run('draftDirty'),true)});
 await test('single and ten summons update UI currency and render all results',async()=>{const x=env();x.run("showView('gacha')");await x.run('pull(10)');assert.equal(x.run('profile.gems'),2000);assert.equal((x.ids.get('gacha-results').innerHTML.match(/class="pull-result/g)||[]).length,10);await x.run('pull(1)');assert.equal(x.run('profile.gems'),1950);assert.equal(x.run('pullBusy'),false)});
 await test('in-flight enemy turn is cancelled safely when starting a new battle',async()=>{const x=env();const pending=x.run('endPlayerTurn()');x.run('startGame();const fresh=JSON.stringify(battle)');await pending;assert.equal(x.run('JSON.stringify(battle)===fresh'),true);assert.equal(x.run('battle.phase'),'player')});
 await test('battle finish awards once and a trial finish awards nothing',()=>{const x=env();x.run("e.hp=0;checkWinner();renderBattle();renderBattle()");assert.equal(x.run('profile.wins'),1);assert.equal(x.run('profile.points'),5);x.run('startGame([...BASE_DECK],true);e.hp=0;checkWinner();renderBattle()');assert.equal(x.run('profile.wins'),1);assert.ok(x.ids.get('battle-result').innerHTML.includes('報酬なし'))});
 await test('legacy browser data migration survives full UI initialization',()=>{const x=env({storage:{'arcana-ascension-1':JSON.stringify({xp:900,stage:5,wins:4,points:7,hp:3,power:2,shield:1,energy:1,deck:Array.from({length:20},(_,i)=>i)})}});assert.deepEqual(x.errs,[]);assert.equal(x.run('profile.stage'),5);assert.equal(x.run('p.max'),69);assert.equal(x.run('profile.owned.length'),112);assert.equal(x.run('activeDeck().cards.length'),20)});

 await test('failed deck save keeps dirty warning and never announces success',()=>{const x=env({deny:true});x.run("showView('decks');draftDirty=true;saveDraft()");assert.equal(x.run('draftDirty'),true);assert.ok(x.ids.get('toast').textContent.includes('保存できませんでした'))});
 await test('legacy save import accepts a null default deck',async()=>{const x=env();await x.context.importSave({size:120,text:async()=>JSON.stringify({xp:200,stage:3,deck:null,hp:2})});assert.equal(x.ids.get('modal-title').textContent,'セーブを読み込みますか？');x.ids.get('modal-actions').children.at(-1).click();assert.equal(x.run('profile.stage'),3);assert.equal(x.run('p.max'),66)});
 await test('empty battle renders a neutral disabled state after switching saves',()=>{const x=env();x.run("battle=null;p=null;e=null;refreshAll();showView('battle')");assert.equal(x.ids.get('php').textContent,'—');assert.equal(x.ids.get('end-turn').disabled,true);assert.equal(x.ids.get('play-card').disabled,true);assert.ok(x.ids.get('selected-desc').textContent.includes('デッキ工房'))});
 await test('offscreen rewards refresh current summon controls and balance',()=>{const x=env();x.run("profile.gems=0;showView('gacha')");assert.equal(x.ids.get('pull-one').disabled,true);x.run('e.hp=0;checkWinner();renderBattle()');assert.equal(x.ids.get('pull-one').disabled,false);assert.equal(x.ids.get('gems').textContent,'1,220')});
 await test('hold controls reflect exact selected occurrence and enforce two-card cap',()=>{const x=env();x.run('p.hand=[0,7,9];p.energy=3;selectedHand=0;renderBattle()');x.ids.get('hold-card').click();assert.equal(x.run('heldCount(p)'),1);assert.equal(x.ids.get('hold-card').attrs['aria-pressed'],'true');assert.ok(x.ids.get('hand').innerHTML.includes('is-held'));x.run('selectedHand=1;holdSelected();selectedHand=2;renderBattle()');assert.equal(x.ids.get('hold-card').disabled,true);assert.equal(x.ids.get('retain-count').textContent,'キープ 2 / 2');x.run('selectedHand=0;holdSelected()');assert.equal(x.run('heldCount(p)'),1);});
 await test('light preference persists and overrides dark device setting',()=>{const x=env();x.ids.get('theme-mode').listeners.change[0]({target:{value:'light'}});assert.equal(x.run('profile.settings.theme'),'light');assert.equal(x.context.document.documentElement.dataset.theme,'light');const y=env({storage:Object.fromEntries(x.storage)});assert.equal(y.context.document.documentElement.dataset.theme,'light');assert.equal(y.ids.get('theme-mode').value,'light');});
 await test('auto theme follows system preference on first launch',()=>{const x=env({dark:false});assert.equal(x.context.document.documentElement.dataset.theme,'light');assert.equal(x.run('profile.settings.theme'),'auto');});
 await test('aspect filter finds 240 expanded cards per contract and original filter finds400',()=>{const x=env();x.run("showView('collection')");x.ids.get('aspect-filter').value=x.run('EXPANSION_ASPECTS[0].id');x.run('renderCollection()');assert.ok(x.ids.get('collection-pager').innerHTML.includes('240枚'));x.ids.get('aspect-filter').value='original';x.run('renderCollection()');assert.ok(x.ids.get('collection-pager').innerHTML.includes('400枚'));});
 await test('gacha UI honors selected original and expansion sets',async()=>{const x=env();x.run('profile.gems=10000');x.ids.get('gacha-set').value='original';await x.run('pull(10)');assert.equal(x.run('lastPulls.every(r=>r.id>=112&&r.id<400)'),true);x.ids.get('gacha-set').value='expansion';await x.run('pull(10)');assert.equal(x.run('lastPulls.every(r=>r.id>=400&&r.id<4000)'),true);});

 // Integration of the strategic controls uses rendered data attributes and delegated clicks.
 await test('hand overview selects the exact card occurrence and never spends or plays it',()=>{
  const x=env({mobile:true,height:640});
  x.run('p.hand=[0,0,7];p.energy=3;selectedHand=-1;renderBattle();const beforeOverview=JSON.stringify(battle)');
  x.ids.get('hand-overview').click();
  assert.equal(x.ids.get('modal-title').textContent,'手札を一覧から選ぶ');
  assert.equal((x.ids.get('modal-body').innerHTML.match(/data-overview-index=/g)||[]).length,3);
  assert.ok(x.ids.get('modal-body').innerHTML.includes('data-card-id="0"'));
  x.clickDynamic('modal-body','data-overview-index',1);
  assert.equal(x.run('selectedHand'),1);
  assert.equal(x.ids.get('modal').open,false);
  assert.equal(x.ids.get('selected-name').textContent,'炎の斬撃');
  assert.equal(x.run('JSON.stringify(battle)===beforeOverview'),true);
  assert.equal(x.ids.get('selection').scrollCalls.length,0,'the selection bar itself is no longer scrolled');
  assert.equal(x.ids.get('play-card').scrollCalls.length,1,'an off-screen use button is revealed once');
  assert.equal(x.ids.get('play-card').scrollCalls[0].block,'nearest');
 });
 await test('stale overview selection refreshes the list instead of selecting a changed card',()=>{
  const x=env();x.run('p.hand=[0,7];selectedHand=-1;renderBattle();showHandOverview();p.hand[0]=9');
  x.clickDynamic('modal-body','data-overview-index',0);
  assert.equal(x.run('selectedHand'),-1);
  assert.equal(x.ids.get('modal').open,true);
  assert.ok(x.ids.get('modal-body').innerHTML.includes('data-card-id="9"'));
  assert.match(x.ids.get('toast').textContent,/手札が変わりました/);
  assert.equal(x.run('p.played'),0);
 });
 await test('mulligan modal limits selection to two and exchanges only the confirmed positions',()=>{
  const x=env();x.run('p.hand=[0,1,7,9,18];p.deck=[24,25,26];renderBattle()');
  assert.equal(x.ids.get('mulligan').hidden,false);x.ids.get('mulligan').click();
  assert.equal(x.ids.get('modal-actions').children.at(-1).disabled,true);
  x.clickDynamic('modal-body','data-mulligan-index',0);
  x.clickDynamic('modal-body','data-mulligan-index',1);
  x.clickDynamic('modal-body','data-mulligan-index',2);
  assert.equal(x.run('mulliganSelection.size'),2);
  assert.equal(x.run('mulliganSelection.has(2)'),false);
  assert.match(x.ids.get('toast').textContent,/2枚まで/);
  x.clickDynamic('modal-body','data-mulligan-index',1);
  x.clickDynamic('modal-body','data-mulligan-index',2);
  assert.equal(x.ids.get('modal-actions').children.at(-1).disabled,false);
  x.ids.get('modal-actions').children.at(-1).click();
  assert.deepEqual(JSON.parse(x.run('JSON.stringify(p.hand)')),[1,9,18,26,25]);
  assert.deepEqual(JSON.parse(x.run('JSON.stringify(p.deck)')),[0,7,24]);
  assert.equal(x.run('p.energy'),3);assert.equal(x.run('p.played'),0);
  assert.equal(x.run('battle.mulliganUsed'),true);assert.equal(x.run('selectedHand'),-1);
  assert.equal(x.ids.get('mulligan').hidden,true);
 });
 await test('cancelling mulligan leaves the opening hand and opportunity intact',()=>{
  const x=env();x.run('const beforeMulligan=JSON.stringify(battle)');
  x.ids.get('mulligan').click();x.clickDynamic('modal-body','data-mulligan-index',0);
  x.ids.get('modal-actions').children[0].click();
  assert.equal(x.ids.get('modal').open,false);
  assert.equal(x.run('JSON.stringify(battle)===beforeMulligan'),true);
  assert.equal(x.run('canMulligan()'),true);
 });
 await test('empty hands can refill at costs one, two and three and stop after the third refill',()=>{
  const x=env();x.run('p.hand=[];p.deck=[7,1,0];p.discard=[];p.energy=6;p.refills=0;renderBattle()');
  assert.equal(x.ids.get('tactical-draw').disabled,false);
  assert.equal(x.ids.get('tactical-draw').textContent,'補充 1✦');
  for(const [spent,count,label] of [[1,1,'補充 2✦'],[3,2,'補充 3✦'],[6,3,'補充済み']]){
   x.ids.get('tactical-draw').click();
   assert.equal(x.run('p.energy'),6-spent);assert.equal(x.run('p.hand.length'),count);
   assert.equal(x.ids.get('tactical-draw').textContent,label);
  }
  assert.deepEqual(JSON.parse(x.run('JSON.stringify(p.hand)')),[0,1,7]);
  assert.equal(x.ids.get('tactical-draw').disabled,true);
  x.ids.get('tactical-draw').click();assert.equal(x.run('p.hand.length'),3);
 });
 await test('enemy forecast display and inspection do not mutate either combatant or the RNG',()=>{
  const x=env();x.run("summon(p,'dragon',2);p.poison=2;p.heat=3;renderBattle();const beforeIntent=JSON.stringify(battle),beforeProfileIntent=JSON.stringify(profile)");
  assert.equal(x.ids.get('enemy-intent-detail').disabled,false);
  assert.notEqual(x.ids.get('enemy-preview').textContent,'—');
  x.ids.get('enemy-intent-detail').click();
  assert.equal(x.ids.get('modal-title').textContent,'次の一手の予測');
  assert.ok(x.ids.get('modal-body').innerHTML.includes('あなたの行動で予測も変わります'));
  x.run('renderBattle();showEnemyIntent()');
  assert.equal(x.run('JSON.stringify(battle)===beforeIntent'),true);
  assert.equal(x.run('JSON.stringify(profile)===beforeProfileIntent'),true);
 });
 await test('victory offers persist before choice and the confirmed card can be claimed only once',()=>{
  const x=env();x.run('e.hp=0;checkWinner();awardBattle(()=>0);renderBattle()');
  const offers=JSON.parse(x.run('JSON.stringify(getPendingReward().offers)'));
  assert.equal(offers.length,3);assert.equal(new Set(offers).size,3);
  assert.deepEqual(JSON.parse(x.storage.get(x.run('SAVE_KEY'))).pendingReward.offers,offers);
  x.clickDynamic('battle-result','data-action','claim-reward');
  assert.equal(x.ids.get('modal-actions').children.at(-1).disabled,true);
  assert.equal((x.ids.get('modal-body').innerHTML.match(/data-reward-choice=/g)||[]).length,3);
  x.clickDynamic('modal-body','data-reward-choice',offers[1]);
  assert.equal(x.run('isOwned('+offers[1]+')'),false);
  assert.deepEqual(JSON.parse(x.run('JSON.stringify(getPendingReward().offers)')),offers);
  const confirm=x.ids.get('modal-actions').children.at(-1);assert.equal(confirm.disabled,false);confirm.click();
  assert.equal(x.run('isOwned('+offers[1]+')'),true);assert.equal(x.run('getPendingReward()'),null);
  assert.equal(JSON.parse(x.storage.get(x.run('SAVE_KEY'))).pendingReward,null);
  assert.equal(x.ids.get('claim-reward').hidden,true);
  const owned=x.run('profile.owned.length'),dust=x.run('profile.dust');confirm.click();
  assert.equal(x.run('profile.owned.length'),owned);assert.equal(x.run('profile.dust'),dust);
  assert.equal(x.run('profile.wins'),1);
 });
 await test('next rewarded battle waits for a pending choice and continues exactly after claiming it',()=>{
  const x=env();x.run('e.hp=0;checkWinner();awardBattle(()=>0);renderBattle();const finishedBattle=battle;startGame()');
  assert.equal(x.run('battle===finishedBattle'),true);assert.equal(x.run('battle.phase'),'done');
  assert.equal(x.ids.get('modal-title').textContent,'勝利のカード報酬');
  const offer=x.run('getPendingReward().offers[0]');x.clickDynamic('modal-body','data-reward-choice',offer);
  x.ids.get('modal-actions').children.at(-1).click();
  assert.equal(x.run('getPendingReward()'),null);assert.equal(x.run('battle===finishedBattle'),false);
  assert.equal(x.run('battle.phase'),'player');assert.equal(x.run('battle.stage'),2);
  assert.equal(x.run('profile.wins'),1);
 });
 await test('trial battles remain available without consuming or replacing a pending victory choice',()=>{
  const x=env();x.run('e.hp=0;checkWinner();awardBattle(()=>0);renderBattle();const pendingBeforeTrial=JSON.stringify(getPendingReward());startGame([...BASE_DECK],true)');
  assert.equal(x.run('battle.trial'),true);assert.equal(x.run('battle.phase'),'player');
  x.run('e.hp=0;checkWinner();renderBattle()');
  assert.equal(x.run('JSON.stringify(getPendingReward())===pendingBeforeTrial'),true);
  assert.equal(x.run('profile.wins'),1);
 });
 await test('a saved pending choice restores through full app boot before a new battle starts',()=>{
  const x=env();x.run('e.hp=0;checkWinner();awardBattle(()=>0);renderBattle()');
  const offers=JSON.parse(x.run('JSON.stringify(getPendingReward().offers)'));
  const y=env({storage:Object.fromEntries(x.storage)});
  assert.deepEqual(y.errs,[]);assert.equal(y.run('battle'),null);
  assert.equal(y.ids.get('modal').open,true);
  assert.deepEqual(JSON.parse(y.run('JSON.stringify(getPendingReward().offers)')),offers);
  y.clickDynamic('modal-body','data-reward-choice',offers[2]);y.ids.get('modal-actions').children.at(-1).click();
  assert.equal(y.run('getPendingReward()'),null);assert.equal(y.run('isOwned('+offers[2]+')'),true);
  assert.equal(y.run('battle.phase'),'player');assert.equal(y.run('battle.stage'),2);assert.equal(y.run('profile.wins'),1);
 });
 await test('initial kit grants a coherent24-card recipe and optionally creates a new 24-card deck without overwriting an existing draft',()=>{
  const x=env();x.run("draftName='作業中の案';draft=[0,1,7];draftDirty=true;const originalDeck=JSON.stringify(profile.decks[0]);showView('gacha')");
  assert.equal(x.ids.get('claim-kit').disabled,false);assert.match(x.ids.get('kit-available').textContent,/2セット/);
  x.ids.get('claim-kit').click();
  assert.ok(x.run('profile.owned.length')>118);assert.equal(x.run('profile.claimedKits.length'),1);
  assert.equal(x.run('profile.decks.length'),1);assert.equal(x.run('JSON.stringify(profile.decks[0])===originalDeck'),true);
  assert.equal(x.ids.get('modal-title').textContent,'24枚の構築セットを獲得');
  assert.equal(x.ids.get('modal-body').innerHTML.includes('data-inspect='),false,'kit preview must not replace the save result dialog');
  const saveDeck=x.ids.get('modal-actions').children.find(b=>b.textContent.includes('24枚'));assert.ok(saveDeck);saveDeck.click();
  assert.equal(x.run('profile.decks.length'),2);assert.equal(x.run('activeDeck().cards.length'),24);
  assert.equal(x.run('new Set(activeDeck().cards).size'),24);assert.equal(x.run('activeDeck().cards.every(isOwned)'),true);
  assert.equal(x.run('JSON.stringify(profile.decks[0])===originalDeck'),true);
  assert.equal(x.run("draftCache.get('deck-1').dirty"),true);assert.equal(x.run("draftCache.get('deck-1').name"),'作業中の案');
  assert.equal(JSON.parse(x.storage.get(x.run('SAVE_KEY'))).decks.length,2);
 });
 await test('a full twelve-slot collection receives kit cards without changing any saved deck',()=>{
  const x=env();x.run("profile.decks=Array.from({length:12},(_,i)=>({id:'deck-'+(i+1),name:'保存枠 '+(i+1),cards:[...BASE_DECK]}));profile.activeDeck='deck-1';const fullDecks=JSON.stringify(profile.decks);showView('gacha')");
  x.ids.get('claim-kit').click();
  assert.ok(x.run('profile.owned.length')>118);assert.equal(x.run('profile.decks.length'),12);
  assert.equal(x.run('JSON.stringify(profile.decks)===fullDecks'),true);
  assert.equal(x.ids.get('modal-actions').children.length,1);assert.equal(x.ids.get('modal-actions').children[0].textContent,'閉じる');
  assert.match(x.ids.get('modal-body').innerHTML,/保存枠は12個/);
  assert.equal(x.ids.get('claim-kit').disabled,false);
 });
 await test('summon chips inspect races and priority selection does not sacrifice a creature',()=>{
  const x=env();x.run("summon(p,'spirit',2);summon(p,'undead',2);summon(e,'dragon',1);renderBattle();const rosterBefore=JSON.stringify(p.tribes),riftBefore=p.rift,shieldBefore=p.shield");
  assert.equal((x.ids.get('player-summons').innerHTML.match(/data-summon-race=/g)||[]).length,2);
  assert.ok(x.ids.get('enemy-summons').innerHTML.includes('🐉'));
  assert.equal(x.ids.get('enemy-summons').innerHTML.includes('data-summon-race='),false);
  x.clickDynamic('player-summons','data-summon-race','undead');
  assert.match(x.ids.get('modal-title').textContent,/不死者/);
  assert.match(x.ids.get('modal-body').innerHTML,/生贄/);
  assert.equal(x.run('JSON.stringify(p.tribes)===rosterBefore'),true);
  x.ids.get('modal-actions').children.at(-1).click();
  assert.equal(x.run('p.sacrificePriority'),'undead');assert.equal(x.run('p.minions'),4);
  assert.equal(x.run('JSON.stringify(p.tribes)===rosterBefore'),true);
  assert.equal(x.run('p.rift===riftBefore&&p.shield===shieldBefore'),true);
  assert.match(x.ids.get('player-summons').innerHTML,/is-priority[^>]*data-summon-race="undead"/);
 });


 await test('daily login and its mission claim once, save and update visible currency without touching the battle',()=>{
  const x=env();x.run("showView('growth');const untouchedBattle=JSON.stringify(battle)");
  assert.equal(x.run('getJourneyView().readyCount'),1);
  x.clickDynamic('journey-login','data-journey-action','login');
  assert.equal(x.run('profile.gems'),2700);assert.equal(x.ids.get('gems').textContent,'2,700');
  assert.equal(x.run('JSON.stringify(battle)===untouchedBattle'),true);
  assert.equal(x.run('getJourneyView().login.claimedToday'),true);
  x.clickDynamic('journey-list','data-journey-mission','daily-login');
  assert.equal(x.run('profile.gems'),2800);assert.equal(x.run('getJourneyView().readyCount'),0);
  x.run("journeyClick({dataset:{journeyAction:'login'},disabled:false});journeyClick({dataset:{journeyMission:'daily-login',journeyPeriod:'daily'},disabled:false})");
  assert.equal(x.run('profile.gems'),2800);
  const restored=env({storage:Object.fromEntries(x.storage)});
  assert.equal(restored.run('profile.gems'),2800);assert.equal(restored.run('getJourneyView().login.claimedToday'),true);
  assert.equal(restored.run("getJourneyView().periods[0].missions.find(m=>m.id==='daily-login').claimed"),true);
 });
 await test('claim all includes the login milestone and keeps an unsaved deck draft',()=>{
  const x=env();x.run("draftName='召喚術の作業中';draft=[0,1,7];draftDirty=true;showView('growth');journeyClick($('journey-claim-all'))");
  assert.equal(x.run('profile.gems'),2800);assert.equal(x.run('draftName'),'召喚術の作業中');
  assert.equal(x.run('draftDirty'),true);assert.equal(x.run('draft.length'),3);
  assert.equal(x.ids.get('journey-claim-all').disabled,true);assert.equal(x.ids.get('journey-ready-badge').hidden,true);
 });
 await test('period tabs show five objectives; achievements use five-item pages and accessible tab state',()=>{
  const x=env();x.run("showView('growth')");
  for(const period of ['daily','weekly','monthly']){
   x.run(`journeyClick($('journey-tab-${period}'))`);
   assert.equal(x.ids.get('journey-tab-'+period).attrs['aria-selected'],'true');
   assert.equal((x.ids.get('journey-list').innerHTML.match(/data-journey-mission=/g)||[]).length,5);
   assert.match(x.ids.get('journey-reset').textContent,/日本時間/);
  }
  x.run("journeyClick($('journey-tab-achievements'))");
  const first=x.ids.get('journey-list').innerHTML;
  assert.equal((first.match(/data-journey-achievement=/g)||[]).length,5);
  x.clickDynamic('journey-pagination','data-journey-page','1');
  assert.notEqual(x.ids.get('journey-list').innerHTML,first);assert.equal(x.ids.get('journey-panel').focused,true);
  assert.equal(x.ids.get('journey-panel').attrs['aria-labelledby'],'journey-tab-achievements');
 });
 await test('claimed achievements unlock selectable title and one blessing for the next battle only',()=>{
  const x=env();x.run("profile.wins=1;saveProfile();showView('growth');const beforeEquipBattle=JSON.stringify(battle);journeyClick({dataset:{journeyAchievement:'win-1'},disabled:false})");
  assert.equal(x.run("getJourneyView().blessings.find(b=>b.id==='vitality').unlocked"),true);
  x.ids.get('journey-title-select').value='win-1';x.ids.get('journey-blessing-select').value='vitality';
  x.run("renderJourneyEquipmentPreview();journeyClick($('journey-equip-title'));journeyClick($('journey-equip-blessing'))");
  assert.equal(x.run('JSON.stringify(battle)===beforeEquipBattle'),true);
  assert.equal(x.run('getJourneyLoadout().blessingId'),'vitality');
  x.run('startGame()');assert.equal(x.run('p.max'),66);
  assert.equal(x.ids.get('player-title').textContent,'第一星の決闘者');assert.equal(x.ids.get('player-title').hidden,false);
  x.run("showView('growth')");x.ids.get('journey-blessing-select').value='';
  x.run("renderJourneyEquipmentPreview();journeyClick($('journey-equip-blessing'))");
  assert.equal(x.run('p.max'),66);x.run('startGame()');assert.equal(x.run('p.max'),60);
 });
 await test('failed daily save rolls currency back and keeps the claim available with an error',()=>{
  const x=env({deny:true});x.run("showView('growth')");
  x.clickDynamic('journey-login','data-journey-action','login');
  assert.equal(x.run('profile.gems'),2400);assert.equal(x.run('getJourneyView().login.claimable'),true);
  assert.match(x.ids.get('toast').textContent,/保存/);
 });
 await test('equipment selection survives refreshing and resets when a different save is imported',()=>{
  const x=env();x.run("profile.wins=10;saveProfile();claimAchievement('win-1');claimAchievement('win-10');equipJourneyBlessing('vitality');showView('growth')");
  x.ids.get('journey-blessing-select').value='bulwark';
  x.run("document.activeElement=$('journey-blessing-select');renderJourney()");
  assert.equal(x.ids.get('journey-blessing-select').value,'bulwark');
  x.run("document.activeElement=null;renderJourney()");assert.equal(x.ids.get('journey-blessing-select').value,'bulwark');
  x.run("profile=freshProfile();saveProfile();renderJourney()");
  assert.equal(x.ids.get('journey-blessing-select').value,'');
 });
 await test('growth controls buy ten and all remaining levels beyond the old cap without altering the active battle',()=>{
  const x=env();x.run("profile.hp=20;profile.points=50;saveProfile();showView('growth');const beforeUpgradeBattle=JSON.stringify(battle)");
  assert.match(x.ids.get('growth-upgrades').innerHTML,/上限なし/);
  x.clickDynamic('growth-upgrades','data-upgrade-amount','10');
  assert.equal(x.run('profile.hp'),30);assert.equal(x.run('profile.points'),40);
  x.clickDynamic('growth-upgrades','data-upgrade-amount','max');
  assert.equal(x.run('profile.hp'),70);assert.equal(x.run('profile.points'),0);
  assert.equal(x.run('JSON.stringify(battle)===beforeUpgradeBattle'),true);
  x.run('startGame()');assert.equal(x.run('p.max'),270);
 });
 await test('workshop bulk crafting makes a preset playable and charges only its missing cards',()=>{
  const x=env();x.run("profile.dust=5000;saveProfile();showView('decks');applyPreset();const missingDraft=draft.filter(id=>!isOwned(id)),missingCost=missingDraft.reduce((sum,id)=>sum+RARITIES[cards[id].rarity].craft,0)");
  assert.equal(x.ids.get('deck-craft-row').hidden,false);assert.equal(x.ids.get('deck-craft-missing').disabled,false);
  x.ids.get('deck-craft-missing').click();assert.equal(x.ids.get('modal-title').textContent,'デッキの不足カードを作成');
  x.ids.get('modal-actions').children.at(-1).click();
  assert.equal(x.run('draft.every(isOwned)'),true);assert.equal(x.run('profile.dust===5000-missingCost'),true);
  assert.equal(x.ids.get('deck-craft-row').hidden,true);assert.equal(x.ids.get('deck-activate').disabled,false);
 });
 await test('a failed battle reward save exposes retry and cannot be lost by starting another battle',()=>{
  const options={deny:true},x=env(options);x.run('e.hp=0;checkWinner();renderBattle()');
  assert.equal(x.run('battle.rewarded'),false);assert.match(x.ids.get('battle-result').innerHTML,/報酬の保存を再試行/);
  x.run('startGame()');assert.equal(x.run('battle.phase'),'done');assert.equal(x.run('profile.points'),0);
  options.deny=false;x.clickDynamic('battle-result','data-action','retry-reward');
  assert.equal(x.run('battle.rewarded'),true);assert.equal(x.run('profile.points'),5);
  x.run('renderBattle()');assert.equal(x.run('profile.wins'),1);assert.equal(x.run('profile.points'),5);
 });
 await test('a migrated player receives apology in the actual inbox only after claiming, and reload cannot repeat it',()=>{
  const seed=env(),old=JSON.parse(seed.run('JSON.stringify(profile)'));old.version=3;delete old.originVersion;delete old.inbox;
  const x=env({storage:{'arcana-nexus-4000-v3':JSON.stringify(old)}});assert.deepEqual(x.errs,[]);
  assert.equal(x.run('profile.originVersion'),3);assert.equal(x.run('profile.gems'),2400);
  x.ids.get('inbox-open').click();assert.equal(x.ids.get('modal-title').textContent,'受信箱');
  x.clickDynamic('modal-body','data-inbox-message','builtin:v4-apology');
  assert.match(x.ids.get('modal-body').innerHTML,/20,000/);assert.equal(x.run('profile.gems'),2400);
  x.ids.get('modal-actions').children.at(-1).click();assert.equal(x.run('profile.gems'),22400);assert.equal(x.run('profile.points'),50);
  const restored=env({storage:Object.fromEntries(x.storage)});assert.equal(restored.run('profile.gems'),22400);
  assert.equal(restored.run("getInboxView().items.find(m=>m.id==='builtin:v4-apology').claimable"),false);
 });
 await test('long deck names remain fully available below the slot selector',()=>{
  const x=env();const name='精霊と不死者を組み合わせた生贄召喚術デッキ';
  x.run("showView('decks')");x.ids.get('deck-name').value=name;x.run('saveDraft()');
  assert.equal(x.ids.get('deck-slot-name').textContent,'保存名：'+name);
  assert.equal(x.ids.get('deck-slot-select').attrs.title,name);assert.equal(x.ids.get('deck-name').value,name);
 });

 await test('switching views resets scroll but refreshing a mission keeps its reading position',()=>{
  const x=env();x.run("showView('decks');showView('growth');const scrollCount=window.scrollCalls.length;renderGrowth();showView('growth')");
  assert.equal(x.run('window.scrollCalls.length'),2);
  assert.equal(x.run('window.scrollCalls.length===scrollCount'),true);
 });

 await test('100 summon confirmation shows cost, cancellation spends nothing and results page by 20',async()=>{
  const x=env();x.run("profile.gems=12000;showView('gacha')");
  x.ids.get('pull-hundred').click();assert.equal(x.ids.get('modal-title').textContent,'100回まとめて召喚');assert.match(x.ids.get('modal-body').innerHTML,/4,000 星石/);assert.equal(x.run('profile.gems'),12000);
  x.ids.get('modal-actions').children[0].click();assert.equal(x.run('profile.gems'),12000);
  x.ids.get('pull-hundred').click();x.ids.get('modal-actions').children.at(-1).click();
  assert.equal(x.run('profile.gems'),8000);assert.equal(x.run('lastPulls.length'),100);assert.equal(x.run('pullBusy'),true);
  assert.equal((x.ids.get('gacha-results').innerHTML.match(/data-inspect=/g)||[]).length,20);assert.match(x.ids.get('gacha-result-pager').innerHTML,/1 \/ 5/);
  x.clickDynamic('gacha-result-pager','data-pull-page',1);assert.equal(x.run('pullResultPage'),1);
  x.clickDynamic('gacha-result-tools','data-pull-filter','legend');assert.equal(x.run('pullResultPage'),0);assert.equal((x.ids.get('gacha-results').innerHTML.match(/data-inspect=/g)||[]).length,Math.min(20,x.run('lastPulls.filter(r=>r.rarity==="legend").length')));
  await new Promise(resolve=>setTimeout(resolve,5));assert.equal(x.run('pullBusy'),false);
  const y=env({storage:Object.fromEntries(x.storage)});y.run("showView('gacha')");assert.equal(y.run('lastPulls.length'),100);assert.equal(y.run('profile.gems'),8000);
 });
 await test('100 summon duplicate click and failed storage never spend extra gems',async()=>{
  const x=env();x.run('profile.gems=10000');const one=x.run('pull(100)'),two=x.run('pull(100)');await Promise.all([one,two]);assert.equal(x.run('profile.totalPulls'),100);assert.equal(x.run('profile.gems'),6000);
  const y=env({deny:true});y.run('profile.gems=10000');await y.run('pull(100)');assert.equal(y.run('profile.gems'),10000);assert.equal(y.run('profile.totalPulls'),0);assert.equal(y.run('lastPulls.length'),0);assert.match(y.ids.get('toast').textContent,/保存/);
 });
 await test('favorites and compact collection survive reload and favorites filter works in deck editor',()=>{
  const x=env();x.run("showView('collection');toggleFavorite(4000);toggleFavorite(7)");x.ids.get('modal').close();
  x.clickDynamic('collection-tools','data-collection-layout','compact');assert.equal(x.ids.get('collection-grid').classList.contains('compact-catalog'),true);
  x.ids.get('owned-filter').value='favorites';x.run('renderCollection()');assert.equal((x.ids.get('collection-grid').innerHTML.match(/data-inspect=/g)||[]).length,2);
  x.run("showView('decks')");x.ids.get('deck-owned').value='favorites';assert.equal(x.run("filteredCatalog('deck').length"),2);
  const y=env({storage:Object.fromEntries(x.storage)});y.run("showView('collection')");assert.equal(y.run('profile.favorites.join()'),'4000,7');assert.equal(y.ids.get('collection-grid').classList.contains('compact-catalog'),true);
  y.run('toggleFavorite(4000)');assert.equal(y.run('profile.favorites.join()'),'7');
 });
 await test('confluence filters expose exactly 48 cards and 6 complete preset plans',async()=>{
  const x=env();x.run("showView('collection')");x.ids.get('owned-filter').value='confluence';assert.equal(x.run("filteredCatalog('collection').length"),48);
  assert.equal(x.run('PRESETS.length'),53);assert.equal(x.run('COMBOS.length'),116);assert.equal(x.run('starterKitPresets().length'),37);
  x.run('profile.gems=10000');x.ids.get('gacha-set').value='confluence';await x.run('pull(100)');assert.equal(x.run('lastPulls.every(result=>result.id>=4000&&result.id<4048)'),true);
 });
 await test('mana filters expose exactly 48 cards, 6 preset plans and pull only from the mana set',async()=>{
  const x=env();x.run("showView('collection')");x.ids.get('owned-filter').value='mana';assert.equal(x.run("filteredCatalog('collection').length"),48);
  x.ids.get('owned-filter').value='all';x.ids.get('aspect-filter').value='mana';assert.equal(x.run("filteredCatalog('collection').length"),48);
  assert.equal(x.run('MANA_PRESETS.length'),6);assert.equal(x.run('MANA_COMBOS.length'),12);
  x.ids.get('aspect-filter').value='all';x.ids.get('owned-filter').value='enabler';assert.equal(x.run("filteredCatalog('collection').length"),41);x.ids.get('owned-filter').value='all';x.ids.get('aspect-filter').value='enabler';assert.equal(x.run("filteredCatalog('collection').length"),41);x.ids.get('aspect-filter').value='mana';assert.equal(x.run("filteredCatalog('collection').length"),48);assert.equal(x.run('ENABLER_COMBOS.length'),10);x.ids.get('aspect-filter').value='all';x.ids.get('owned-filter').value='enabler2';assert.equal(x.run("filteredCatalog('collection').length"),26);x.ids.get('owned-filter').value='all';x.ids.get('aspect-filter').value='enabler2';assert.equal(x.run("filteredCatalog('collection').length"),26);assert.equal(x.run('ENABLER2_COMBOS.length'),5);
  x.run('profile.gems=10000');x.ids.get('gacha-set').value='mana';await x.run('pull(100)');assert.equal(x.run('lastPulls.every(result=>result.id>=4048&&result.id<4096)'),true);
 });
 await test('set changes disable empty themes and return to a valid summon focus',()=>{
  const x=env();x.run("showView('gacha')");x.ids.get('gacha-banner').value='heat';x.ids.get('gacha-set').value='confluence';x.ids.get('gacha-set').listeners.change[0]();
  assert.equal(x.ids.get('gacha-banner').value,'all');assert.match(x.ids.get('gacha-banner').innerHTML,/<option value="heat" disabled>/);
  x.ids.get('gacha-banner').value='summon';x.run('renderGacha()');assert.equal(x.ids.get('gacha-banner').value,'summon');
 });
 await test('favorite storage failures stay visible inside the card dialog',()=>{
  const x=env({deny:true});x.run('cardDetail(4000);toggleFavorite(4000)');assert.equal(x.run('profile.favorites.length'),0);assert.equal(x.ids.get('modal').open,true);assert.match(x.ids.get('modal-body').innerHTML,/role="alert"/);assert.match(x.ids.get('modal-body').innerHTML,/保存/);
 });
 await test('import failure keeps current profile, battle and dirty deck intact',async()=>{
  const x=env({deny:true});x.run("draftName='保存前の案';draftDirty=true;const beforeImportBattle=JSON.stringify(battle);const beforeImportProfile=JSON.stringify(profile);const beforeImportToken=cpuToken");
  await x.context.importSave({size:100,text:async()=>JSON.stringify({format:'arcana4000',version:4,xp:777,stage:9,owned:[0,1],decks:[]})});x.ids.get('modal-actions').children.at(-1).click();
  assert.equal(x.run('JSON.stringify(battle)===beforeImportBattle'),true);assert.equal(x.run('JSON.stringify(profile)===beforeImportProfile'),true);assert.equal(x.run('cpuToken===beforeImportToken'),true);assert.equal(x.run('draftDirty'),true);assert.equal(x.run('draftName'),'保存前の案');assert.equal(x.ids.get('modal').open,true);assert.match(x.ids.get('modal-body').innerHTML,/role="alert"/);assert.match(x.ids.get('modal-body').innerHTML,/保存/);
 });
 await test('successful import resets summon result filters without mixing old history',async()=>{
  const x=env();x.run("pullResultFilter='legend';pullResultPage=3;lastPulls=[{id:4000,rarity:'normal',isNew:true,dust:0}]");
  const raw=JSON.parse(x.run('JSON.stringify(freshProfile())'));raw.history=[{id:112,rarity:'normal',isNew:true,dust:0}];raw.latestPullCount=1;
  await x.context.importSave({size:100,text:async()=>JSON.stringify(raw)});x.ids.get('modal-actions').children.at(-1).click();x.run("showView('gacha')");
  assert.equal(x.run('pullResultFilter'),'all');assert.equal(x.run('pullResultPage'),0);assert.equal(x.run('lastPulls.length'),1);assert.equal(x.run('lastPulls[0].id'),112);
 });
 console.log(JSON.stringify({passed:results.length,failed:0,scope:'UI logic with DOM fixture; no browser rendering'}));
})().catch(e=>{console.error(e);process.exitCode=1});
