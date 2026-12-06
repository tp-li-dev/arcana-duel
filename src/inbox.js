/* Plain-data announcements, one-time compensation and a small live economy feed. */
const INBOX_FEED_URL='./live/updates.json';
const INBOX_MAX_FEED_BYTES=128*1024,INBOX_SYNC_INTERVAL=5*60*1000,INBOX_SYNC_TIMEOUT=5000;
const INBOX_APOLOGY_ID='builtin:v4-apology',INBOX_KIT_ID='builtin:v4-kit-replenishment',INBOX_KIT_V3_ID='builtin:kit-revision-3',INBOX_ENABLER_ID='builtin:enabler-pack',INBOX_KIT_V4_ID='builtin:kit-revision-4',INBOX_ENABLER2_ID='builtin:enabler-pack-2',INBOX_UPDATE_ID='builtin:update-2026-12',INBOX_UPDATE_BONUS_ID='builtin:update-2026-12-bonus',INBOX_KIT_V5_ID='builtin:kit-revision-5',INBOX_KIT_V6_ID='builtin:kit-revision-6',INBOX_KIT_V7_ID='builtin:kit-revision-7',INBOX_REBALANCE_ID='builtin:card-rebalance-1',INBOX_LR_REBALANCE_ID='builtin:lr-mana-rebalance-1',INBOX_GRAND_UPDATE_ID='builtin:divine-grand-update-1';
const LIVE_ECONOMY_BOUNDS=Object.freeze({singleCost:[1,100000],tenCost:[1,1000000],winBaseGems:[0,1000000],winGemsPerStage:[0,10000],winGemsCap:[0,1000000],winDust:[0,100000],winXP:[0,1000000],winPoints:[0,10000],lossGems:[0,1000000],lossDust:[0,100000],lossXP:[0,1000000],lossPoints:[0,10000],bossGems:[0,1000000],bossDust:[0,100000],bossXP:[0,1000000],bossPoints:[0,10000]});
let inboxSyncPromise=null,inboxLastAttemptAt=0,inboxSyncCode='idle',inboxSyncStatus='端末内のお知らせ';
const inboxKitRecipeCache=new Map();let grandUpdateCardCache=null;

function inboxRecord(value){return !!value&&typeof value==='object'&&!Array.isArray(value);}
function inboxError(message,code='invalid'){const error=new Error(message);error.inboxCode=code;return error;}
function inboxOnlyKeys(value,keys){return inboxRecord(value)&&Object.keys(value).every(key=>keys.includes(key));}
function inboxId(value){return typeof value==='string'&&/^(?:builtin:[a-z0-9-]+|campaign:[A-Za-z0-9][A-Za-z0-9._-]{0,79})$/.test(value);}
function inboxIds(value){return Array.isArray(value)?[...new Set(value.filter(inboxId))]:[];}
function inboxTimestamp(value){return typeof value==='number'&&Number.isSafeInteger(value)&&value>=0?value:0;}
function inboxByteLength(text){return typeof TextEncoder==='function'?new TextEncoder().encode(text).length:unescape(encodeURIComponent(text)).length;}
function inboxDate(value){
 if(value===undefined)return undefined;
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value))throw inboxError('お知らせの日時が不正です');
 const stamp=Date.parse(value);if(!Number.isFinite(stamp))throw inboxError('お知らせの日時が不正です');const normalized=new Date(stamp).toISOString();
 if(value!==normalized&&value!==normalized.replace('.000Z','Z'))throw inboxError('お知らせの日時が不正です');return normalized;
}
function validateInboxRewards(raw={}){
 if(!inboxOnlyKeys(raw,['gems','dust','points']))throw inboxError('報酬の形式が不正です');const rewards={};
 for(const [key,max]of [['gems',1000000],['dust',100000],['points',10000]]){const value=raw[key]===undefined?0:raw[key];if(!Number.isSafeInteger(value)||value<0||value>max)throw inboxError('報酬の数値が範囲外です');rewards[key]=value;}
 return rewards;
}
function validateLiveEconomy(raw={}){
 if(!inboxOnlyKeys(raw,Object.keys(LIVE_ECONOMY_BOUNDS)))throw inboxError('変更できないゲーム設定が含まれています');const result={};
 for(const [key,value]of Object.entries(raw)){const [min,max]=LIVE_ECONOMY_BOUNDS[key];if(!Number.isSafeInteger(value)||value<min||value>max)throw inboxError('ゲーム設定の数値が範囲外です');result[key]=value;}
 const single=result.singleCost??ECONOMY_DEFAULTS.singleCost,ten=result.tenCost??ECONOMY_DEFAULTS.tenCost;if(ten>single*10)throw inboxError('召喚の価格設定を確認してください');return result;
}
function validateInboxCampaign(raw){
 if(!inboxOnlyKeys(raw,['id','title','body','audience','rewards','startsAt','endsAt']))throw inboxError('お知らせに対応していない項目があります');
 if(typeof raw.id!=='string'||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(raw.id))throw inboxError('お知らせの識別子が不正です');
 if(typeof raw.title!=='string'||!raw.title.trim()||raw.title.length>120||typeof raw.body!=='string'||raw.body.length>4000)throw inboxError('お知らせの文章を確認してください');
 if(!['all','pre-v4'].includes(raw.audience))throw inboxError('お知らせの対象が不正です');
 const startsAt=inboxDate(raw.startsAt),endsAt=inboxDate(raw.endsAt);if(startsAt&&endsAt&&Date.parse(endsAt)<=Date.parse(startsAt))throw inboxError('お知らせの期間が不正です');
 return {id:raw.id,title:raw.title.trim(),body:raw.body,audience:raw.audience,rewards:validateInboxRewards(raw.rewards),...(startsAt?{startsAt}:{}),...(endsAt?{endsAt}:{})};
}
function validateInboxFeed(raw){
 if(!inboxOnlyKeys(raw,['version','revision','messages','economy'])||raw.version!==1||!Number.isSafeInteger(raw.revision)||raw.revision<1||raw.revision>1e9||!Array.isArray(raw.messages)||raw.messages.length>50)throw inboxError('お知らせデータの形式が不正です');
 const messages=raw.messages.map(validateInboxCampaign);if(new Set(messages.map(item=>item.id)).size!==messages.length)throw inboxError('お知らせの識別子が重複しています');
 const feed={version:1,revision:raw.revision,messages,economy:validateLiveEconomy(raw.economy)};if(inboxByteLength(JSON.stringify(feed))>INBOX_MAX_FEED_BYTES)throw inboxError('お知らせデータが大きすぎます');return feed;
}
function normalizeInbox(raw,owner){
 const source=inboxRecord(raw)?raw:{},readIds=inboxIds(source.readIds),claimedIds=inboxIds(source.claimedIds),receipts={};let feed=null;
 try{if(source.feed)feed=validateInboxFeed(source.feed);}catch{}
 if(inboxRecord(source.receipts))for(const [id,receipt]of Object.entries(source.receipts)){if(!inboxId(id)||!inboxRecord(receipt))continue;try{const rewards=validateInboxRewards({gems:receipt.gems,dust:receipt.dust,points:receipt.points});receipts[id]={...rewards,cards:validIDs(receipt.cards),claimedAt:inboxTimestamp(receipt.claimedAt)};if(!claimedIds.includes(id))claimedIds.push(id);}catch{}}
 const previousKits=Array.isArray(source.legacyKitIds)?source.legacyKitIds:(owner?.originVersion<4?(owner.claimedKits||[]).filter(id=>owner.kitRevisions?.[id]!==starterKitRevision(id)):[]);
 const legacyKitIds=owner?.originVersion<4?[...new Set(previousKits.filter(id=>(owner.claimedKits||[]).includes(id)&&starterKitPresets().some(p=>starterKitId(p)===id)))]:[];
 return {version:1,readIds,claimedIds,receipts,legacyKitIds,feed,lastCheckedAt:inboxTimestamp(source.lastCheckedAt)};
}
function liveEconomyValue(key,fallback){const value=profile?.inbox?.feed?.economy?.[key],bounds=LIVE_ECONOMY_BOUNDS[key];return bounds&&Number.isSafeInteger(value)&&value>=bounds[0]&&value<=bounds[1]?value:fallback;}
function inboxOutdatedKits(revision){return (profile.claimedKits||[]).filter(id=>profile.kitRevisions?.[id]!==starterKitRevision(id)&&(revision===undefined||starterKitRevision(id)===revision)&&starterKitPresets().some(p=>starterKitId(p)===id));}
function inboxKitReplenishment(state,sourceIds=state.legacyKitIds){
 const kitIds=sourceIds.filter(id=>profile.kitRevisions?.[id]!==starterKitRevision(id)),allCards=[];
 for(const id of kitIds){let recipe=inboxKitRecipeCache.get(id);if(!recipe){const preset=starterKitPreset(id);if(!preset)continue;const core=preset.core.map(name=>cards.find(card=>card.name===name)?.id);recipe=buildStarterKitRecipe(core,preset.theme,id);if(recipe.length!==24||new Set(recipe).size!==24||recipe.some(card=>!Number.isInteger(card)||!cards[card]))throw Error('構築セットの補填内容を確認できません');inboxKitRecipeCache.set(id,Object.freeze([...recipe]));}allCards.push(...recipe);}
 return {kitIds,cards:[...new Set(allCards)].filter(id=>!isOwned(id))};
}
function inboxMessages(state,now=Date.now()){
 const items=[];
 if(profile.originVersion<4){
  items.push({id:INBOX_APOLOGY_ID,title:'お詫びとゲームバランス改善のお知らせ',body:'プリセットの組み合わせや、カード収集・育成の進みやすさが十分でなく、遊びにくい状態になっていました。申し訳ありません。\n\n今回、コンボがつながる構築へ見直し、召喚・作成・決闘報酬を改善し、育成の上限を解放しました。これまで遊んでくださった方へ、お詫びとして星石20,000・欠片3,000・強化ポイント50をお送りします。\n\n「受け取る」からお受け取りください。以前の構築セットは別のお知らせから補填できます。',rewards:{gems:20000,dust:3000,points:50,cards:[]},kind:'apology'});
  if(state.legacyKitIds.length){const grant=inboxKitReplenishment(state,state.legacyKitIds.filter(id=>starterKitRevision(id)!==6));items.push({id:INBOX_KIT_ID,title:'受取済み構築セットの強化版をお届けします',body:'以前受け取った構築セットについて、強化版の24枚構成に必要な未所持カードをまとめて補填します。\n\n所持済みのカードは重ねて付与せず、構築セットの受取回数も消費しません。保存したデッキは変更しませんので、受取後にプリセットを読み込んでお試しください。\n\n召喚画面ですでに強化版を受け取ったセットは補填済みとして扱います。',rewards:{gems:0,dust:0,points:0,cards:grant.cards},kind:'kits',kitIds:grant.kitIds,alreadyCompleted:grant.kitIds.length===0});}
 }
 if(profile.originVersion>=4){const outdated=inboxOutdatedKits(STARTER_KIT_REVISION);if(outdated.length||state.claimedIds.includes(INBOX_KIT_V3_ID)){const grant=inboxKitReplenishment(state,outdated);items.push({id:INBOX_KIT_V3_ID,title:'構築セットを作り直しました（お詫びと強化版のお届け）',body:'これまでの構築セットは、眷属や下準備が必要なカードに対して、それを用意するカードが手札に来にくい構成になっていました。遊びにくく、申し訳ありません。\n\n各セットの24枚を見直し、前提を作るカードとそれを使うカードが揃いやすい構成にしました。決闘での強さは落とさないことを確認した上で入れ替えています。\n\nすでに受け取った構築セットの強化版に必要な未所持カードを、まとめて補填します。所持済みカードは重ねて付与せず、セットの受取回数も消費しません。保存したデッキは変更しないので、受取後にプリセットを読み込んでお試しください。',rewards:{gems:0,dust:0,points:0,cards:grant.cards},kind:'kits',kitIds:grant.kitIds,alreadyCompleted:grant.kitIds.length===0});}}
 if(profile.originVersion>=4&&STARTER_KIT_REVISION_4.length){const outdated=inboxOutdatedKits(4);if(outdated.length||state.claimedIds.includes(INBOX_KIT_V4_ID)){const grant=inboxKitReplenishment(state,outdated);items.push({id:INBOX_KIT_V4_ID,title:'一部の構築セットを改訂しました（序盤の魔力・前提札を追加）',body:'一部の構築セットで、前提を作る札や序盤の魔力を補う札が足りず、手札が噛み合わない場面がありました。申し訳ありません。\n\n該当するセットだけ、新カード「起点補完篇II」を加えた24枚構成へ改訂しました。コアの6枚は変えていません。決闘での強さが落ちないことを確認した上で入れ替えています。\n\nすでに受け取った該当セットの改訂版に必要な未所持カードをまとめて補填します。所持済みカードは重ねて付与せず、セットの受取回数も消費しません。ほかのセットは変更していないため、補填はありません。保存したデッキは変更しないので、受取後にプリセットを読み込んでお試しください。',rewards:{gems:0,dust:0,points:0,cards:grant.cards},kind:'kits',kitIds:grant.kitIds,alreadyCompleted:grant.kitIds.length===0});}}
 if(profile.originVersion>=4&&STARTER_KIT_REVISION_5.length){const outdated=inboxOutdatedKits(5);if(outdated.length||state.claimedIds.includes(INBOX_KIT_V5_ID)){const grant=inboxKitReplenishment(state,outdated);items.push({id:INBOX_KIT_V5_ID,title:'一部の構築セットを強化しました（百花繚乱篇のカードで再構築）',body:'新カード「百花繚乱篇」（6,400枚）を使い、一部の構築セットを24枚構成へ作り直しました。コアの6枚は変えていません。基本デッキとの独立した検証決闘で、元の構成より勝てることを確認した構築セットだけを入れ替えています。\n\nすでに受け取った該当セットの新しい構成に必要な未所持カードをまとめて補填します。所持済みカードは重ねて付与せず、セットの受取回数も消費しません。ほかのセットは変更していないため、補填はありません。保存したデッキは変更しないので、受取後にプリセットを読み込んでお試しください。',rewards:{gems:0,dust:0,points:0,cards:grant.cards},kind:'kits',kitIds:grant.kitIds,alreadyCompleted:grant.kitIds.length===0});}}
 const upgraded6=inboxOutdatedKits(6);if(upgraded6.length||state.claimedIds.includes(INBOX_KIT_V6_ID)){const grant=inboxKitReplenishment(state,upgraded6);items.push({id:INBOX_KIT_V6_ID,title:'神殺しの構築セットを改訂しました',body:'罪と神罰の連携を改善した24枚構成です。コア6枚と既存デッキはそのままです。必要な未所持カードを補填します。',rewards:{gems:0,dust:0,points:0,cards:grant.cards},kind:'kits',kitIds:grant.kitIds,alreadyCompleted:grant.kitIds.length===0});}
 const upgraded7=inboxOutdatedKits(7);if(upgraded7.length||state.claimedIds.includes(INBOX_KIT_V7_ID)){const grant=inboxKitReplenishment(state,upgraded7);items.push({id:INBOX_KIT_V7_ID,title:'邪神の構築セットをさらに強化しました',body:'邪神の構築セットが他のセットより勝ちにくい状態でした。申し訳ありません。24枚の構成を見直し、基本デッキとの独立した検証決闘で勝率が上がることを確認して入れ替えました。コア6枚と既存デッキはそのままです。必要な未所持カードを補填します（所持済みは重ねて付与せず、受取回数も消費しません）。',rewards:{gems:0,dust:0,points:0,cards:grant.cards},kind:'kits',kitIds:grant.kitIds,alreadyCompleted:grant.kitIds.length===0});}
 const compensation=rebalanceCompensation(profile);if(compensation.count||state.claimedIds.includes(INBOX_REBALANCE_ID))items.push({id:INBOX_REBALANCE_ID,title:'カード効果の再設計に伴う補填',body:'変更前にお持ちだった対象カード'+compensation.count+'枚について、作成費用と同額の欠片をお送りします。カード・育成・保存したデッキは失われません。数学系は変更していません。',rewards:{gems:0,dust:compensation.dust,points:0,cards:[]},kind:'update',alreadyCompleted:false});
 const lrComp=lrRebalanceCompensation(profile);if(lrComp.count||state.claimedIds.includes(INBOX_LR_REBALANCE_ID))items.push({id:INBOX_LR_REBALANCE_ID,title:'LR・魔力カード改訂の補填',body:'改訂前に所持していた対象カード'+lrComp.count+'枚の作成費用相当の欠片をお届けします。所持カードや既存デッキはそのままです。',rewards:{gems:0,dust:lrComp.dust,points:0,cards:[]},kind:'update',alreadyCompleted:false});
 if(typeof ENABLER_CARD_COUNT!=='undefined'){
  // Built into the app, never fed remotely: remote messages cannot grant cards. One copy of each starter card, for every player.
  const missing=cards.filter(card=>card.edition==='enabler'&&!isOwned(card.id)).map(card=>card.id);
  items.push({id:INBOX_ENABLER_ID,title:'起点補完パックをお届けします',body:'「眷属が必要なのに、眷属を出す札が来ない」「熱や蓄電、予兆を使う札だけが手札に残る」といった、コンボの起点札が足りない問題を解消するため、新カード「起点補完篇」41種類を追加しました。\n\n熱・凍結・蓄電・予兆・裂隙・各種族の眷属・借金・毒・自傷などの起点になりつつ、単体でも盾やドロー、小さな攻撃として使えるカードです。すべて軽いコストです。\n\n全員に各1枚をお送りします。所持済みのカードは重ねて付与しません。受取後は図鑑の「起点補完篇」から確認でき、デッキ画面の診断で足りない起点を補えます。保存したデッキは変更しません。',rewards:{gems:0,dust:0,points:0,cards:missing},kind:'enabler',alreadyCompleted:missing.length===0});
 }
 if(typeof ENABLER2_CARD_COUNT!=='undefined'){
  // Built into the app, never fed remotely. One copy of each card for every player; owned cards are never granted twice.
  const missing=cards.filter(card=>card.edition==='enabler2'&&!isOwned(card.id)).map(card=>card.id);
  items.push({id:INBOX_ENABLER2_ID,title:'起点補完パックIIをお届けします',body:'「機械兵・竜・不死者を出す札が足りない」「序盤の魔力が足りず、魔力で強くなる札が動き出さない」という問題を解消するため、新カード「起点補完篇II」'+ENABLER2_CARD_COUNT+'種類を追加しました。\n\n機械兵・竜・不死者を召喚しつつ、捨て札・除外・熱・借金・自傷などを燃料に変える12枚と、1〜2ターン目の魔力を増やす14枚です。魔力補給札は、借金・自傷・捨て札・熱・凍結・除外といったデメリットを魔力に換えたり、次のターンの魔力を増やしたりします。すべて軽いコストで、単体でも使えます。\n\n全員に各1枚をお送りします。所持済みのカードは重ねて付与しません。受取後は図鑑の「起点補完篇II」から確認できます。保存したデッキは変更しません。',rewards:{gems:0,dust:0,points:0,cards:missing},kind:'enabler',alreadyCompleted:missing.length===0});
 }
 // Built into the app, never fed remotely. One gift for each player who has already played (wins or progress), so a brand-new profile starts with an empty inbox; the id keeps it single-claim.
 if((profile.wins||0)>0||(profile.stage||1)>1||state.claimedIds.includes(INBOX_UPDATE_ID))items.push({id:INBOX_UPDATE_ID,title:'大型アップデート記念：召喚の石と欠片をお届けします',body:'神殺し・邪神の2つの新しい系統（各100種類）、HPと最大HPを操る「HPコンボ篇」、コスト9以上の最上位カード、起点補完篇II、軽減%・罪・神罰といった新しい戦いのルール、そして難易度選択を追加しました。\n\nお祝いとして、召喚の石4,000と欠片500をお送りします。新しい系統の召喚は「召喚」画面でセットを選べます。\n\n受取は一度きりで、二重には付与されません。保存したデッキは変更しません。',rewards:{gems:4000,dust:500,points:0,cards:[]},kind:'update',alreadyCompleted:false});
 if((profile.wins||0)>0||(profile.stage||1)>1||state.claimedIds.includes(INBOX_UPDATE_BONUS_ID)){
  // Built into the app, never fed remotely. 神殺し・邪神の上位カード（エピック以上）を未所持分だけ付与する。
  const godCards=cards.filter(card=>(card.edition==='slayer'||card.edition==='fiend')&&(card.rarity==='epic'||card.rarity==='legend')&&!isOwned(card.id)).map(card=>card.id);
  items.push({id:INBOX_UPDATE_BONUS_ID,title:'【増量】大型アップデートのお詫びと記念：石3万・欠片3,000・神域の上位カード',body:'神殺し・邪神は思ったほど強くない、というご指摘を受け、お詫びと記念の増量分をお送りします。\n\n召喚の石30,000、欠片3,000、ポイント100に加え、神殺し・邪神のエピック以上のカードを、所持していないものすべて1枚ずつ付与します（所持済みは重ねません）。\n\n受取は一度きりで、二重には付与されません。保存したデッキは変更しません。',rewards:{gems:30000,dust:3000,points:100,cards:godCards},kind:'update',alreadyCompleted:false});
 }
 // A one-time migration gift, not a remote campaign and not a recurring new-player reward.
 if(typeof LR_CARD_COUNT!=='undefined'&&LR_CARD_COUNT>0&&(profile.grandUpdateEligible||state.claimedIds.includes(INBOX_GRAND_UPDATE_ID))){
  if(!grandUpdateCardCache)grandUpdateCardCache=Object.freeze([...new Set(LR_DECK_PRESETS.flatMap(preset=>lrDeckRecipe(preset.id)))]);const owned=ownedSet(),missing=grandUpdateCardCache.filter(id=>!owned.has(id));
  items.unshift({id:INBOX_GRAND_UPDATE_ID,title:'【大型補填】神域・LR・フレンド決闘の更新記念',body:'これまで遊んでくださり、ありがとうございます。構築セットやカード間の組み合わせが十分に機能しない場面があり、申し訳ありませんでした。\n\n神域の降臨・法則、フレンド限定P2P対戦、LRの大型構築と任意量の魔力消費を追加しました。既存のセーブ・数学系カード・保存済みデッキは維持しています。\n\nお詫びと更新記念として星石100,000・欠片30,000・強化ポイント200に加え、LR専用4構築で使用する57種類（うちLR8種類）のうち未所持のカードを1枚ずつお届けします。星石は標準価格で2,500連分です。個別カードと構築セットの補填も別途受け取れます。\n\n受取は一度だけです。デッキ工房でLRプリセットを読み込んでお試しください。フレンド決闘は接続可能な回線のみ対応します。',rewards:{gems:100000,dust:30000,points:200,cards:missing},kind:'update',alreadyCompleted:false});
 }
 for(const message of state.feed?.messages||[]){if(message.audience==='pre-v4'&&profile.originVersion>=4)continue;items.push({...message,id:'campaign:'+message.id,rewards:{...message.rewards,cards:[]},kind:'campaign'});}
 return items.map((item,index)=>{const receipt=state.receipts[item.id],claimed=state.claimedIds.includes(item.id)||!!item.alreadyCompleted,read=state.readIds.includes(item.id),upcoming=!!item.startsAt&&now<Date.parse(item.startsAt),expired=!!item.endsAt&&now>=Date.parse(item.endsAt),active=!upcoming&&!expired,rewards=receipt?{gems:receipt.gems,dust:receipt.dust,points:receipt.points,cards:[...receipt.cards]}:item.rewards,hasReward=!!(rewards.gems||rewards.dust||rewards.points||rewards.cards.length||item.kitIds?.length);return {...item,rewards,claimed,read,upcoming,expired,active,claimable:!claimed&&active&&hasReward,claimedAt:receipt?.claimedAt||0,index};}).sort((a,b)=>{const rank=item=>item.claimable?0:item.claimed?3:item.active?1:2;return rank(a)-rank(b)||Number(a.read)-Number(b.read)||a.index-b.index;});
}
function getInboxView(now=Date.now()){
 if(!profile)return {items:[],unreadCount:0,claimableCount:0,lastCheckedAt:0,status:inboxSyncStatus,statusCode:inboxSyncCode,revision:0};
 const state=normalizeInbox(profile.inbox,profile),items=inboxMessages(state,now);return {items,unreadCount:items.filter(item=>!item.read).length,claimableCount:items.filter(item=>item.claimable).length,lastCheckedAt:state.lastCheckedAt,status:inboxSyncCode==='idle'&&state.feed?'保存済みのお知らせを表示しています':inboxSyncStatus,statusCode:inboxSyncCode,revision:state.feed?.revision||0};
}
function inboxTransaction(operation){return profileTransaction(()=>{profile.inbox=normalizeInbox(profile.inbox,profile);return operation(profile.inbox);});}
function markInboxRead(id){return inboxTransaction(state=>{if(!inboxMessages(state).some(item=>item.id===id))throw Error('お知らせが見つかりません');if(!state.readIds.includes(id))state.readIds.push(id);return {id,read:true};});}
function inboxClaimResult(){return {gems:0,dust:0,points:0,cards:[],claimedCount:0};}
function grantInboxMessage(state,id,result,now){
 const item=inboxMessages(state,now).find(message=>message.id===id);if(!item)throw Error('お知らせが見つかりません');if(item.claimed)throw Error('この報酬は受取済みです');if(item.upcoming)throw Error('この報酬はまだ受け取れません');if(item.expired)throw Error('この報酬の受取期間は終了しました');if(!item.claimable)throw Error('このお知らせに受け取る報酬はありません');
 const reward=item.rewards;if(profile.gems+reward.gems>1e9||profile.dust+reward.dust>1e9||!Number.isSafeInteger(profile.points+reward.points))throw Error('報酬が所持上限を超えるため、通貨やポイントを使ってから受け取ってください');
 const newCards=reward.cards.filter(card=>!isOwned(card));profile.gems+=reward.gems;profile.dust+=reward.dust;profile.points+=reward.points;profile.owned.push(...newCards);
 if(item.kind==='kits'){profile.kitRevisions={...(profile.kitRevisions||{})};for(const kitId of item.kitIds)profile.kitRevisions[kitId]=starterKitRevision(kitId);}
 state.claimedIds.push(id);if(!state.readIds.includes(id))state.readIds.push(id);state.receipts[id]={gems:reward.gems,dust:reward.dust,points:reward.points,cards:[...newCards],claimedAt:inboxTimestamp(now)};
 result.gems+=reward.gems;result.dust+=reward.dust;result.points+=reward.points;result.cards.push(...newCards);result.claimedCount++;
}
function claimInboxMessage(id,now=Date.now()){return inboxTransaction(state=>{const result=inboxClaimResult();grantInboxMessage(state,id,result,now);return result;});}
function claimAllInbox(now=Date.now()){return inboxTransaction(state=>{const ids=inboxMessages(state,now).filter(item=>item.claimable).map(item=>item.id);if(!ids.length)throw Error('今受け取れる報酬はありません');const result=inboxClaimResult();for(const id of ids){const current=inboxMessages(state,now).find(item=>item.id===id);if(current?.claimable)grantInboxMessage(state,id,result,now);}return result;});}

async function readInboxResponse(response){
 const declared=Number(response.headers?.get?.('content-length'));if(Number.isFinite(declared)&&declared>INBOX_MAX_FEED_BYTES)throw inboxError('お知らせデータが大きすぎます');
 if(response.body?.getReader&&typeof TextDecoder==='function'){const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let bytes=0,text='';try{while(true){const part=await reader.read();if(part.done)break;bytes+=part.value.byteLength;if(bytes>INBOX_MAX_FEED_BYTES){await reader.cancel();throw inboxError('お知らせデータが大きすぎます');}text+=decoder.decode(part.value,{stream:true});}text+=decoder.decode();return text;}finally{reader.releaseLock?.();}}
 const text=await response.text();if(inboxByteLength(text)>INBOX_MAX_FEED_BYTES)throw inboxError('お知らせデータが大きすぎます');return text;
}
async function syncInbox({force=false}={}){
 if(inboxSyncPromise)return inboxSyncPromise;const now=Date.now();if(!force&&inboxLastAttemptAt&&now-inboxLastAttemptAt<INBOX_SYNC_INTERVAL)return getInboxView(now);inboxLastAttemptAt=now;
 if(typeof fetch!=='function'||typeof AbortController!=='function'||typeof location!=='undefined'&&!['http:','https:'].includes(location.protocol)){inboxSyncCode='offline';inboxSyncStatus='通信できません。保存済みのお知らせを表示しています';return getInboxView(now);}
 inboxSyncCode='checking';inboxSyncStatus='お知らせを確認中…';
 inboxSyncPromise=(async()=>{const controller=new AbortController();let timer;
  try{const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(inboxError('お知らせの確認が時間切れになりました','offline'));},INBOX_SYNC_TIMEOUT);});
   const fetchFeed=(async()=>{const response=await fetch(INBOX_FEED_URL,{cache:'no-store',credentials:'same-origin',redirect:'error',headers:{Accept:'application/json'},signal:controller.signal});if(!response.ok)throw inboxError('お知らせを取得できません','offline');const text=await readInboxResponse(response);let raw;try{raw=JSON.parse(text);}catch{throw inboxError('お知らせデータを読み取れません');}return validateInboxFeed(raw);})();
   const feed=await Promise.race([fetchFeed,timeout]);let changed=false;
   inboxTransaction(state=>{if(!state.feed||feed.revision>state.feed.revision){state.feed=feed;changed=true;}state.lastCheckedAt=Date.now();});
   inboxSyncCode='updated';inboxSyncStatus=changed?'新しいお知らせと配信設定を受け取りました':'最新のお知らせを確認しました';
  }catch(error){inboxSyncCode=error?.inboxCode==='invalid'?'invalid':'offline';inboxSyncStatus=error?.inboxCode==='invalid'?'お知らせの形式を確認できません。保存済みの内容を表示しています':String(error?.message||'').includes('保存')||String(error?.message||'').includes('別の画面')?error.message:'通信できません。保存済みのお知らせを表示しています';}
  finally{clearTimeout(timer);inboxSyncPromise=null;}
  return getInboxView();
 })();return inboxSyncPromise;
}
