const BASE_CATALOG_SIZE=4000;
const CONFLUENCE_END=BASE_CATALOG_SIZE+(typeof CONFLUENCE_CARD_COUNT!=='undefined'?CONFLUENCE_CARD_COUNT:0);
const MANA_END=CONFLUENCE_END+(typeof MANA_CARD_COUNT!=='undefined'?MANA_CARD_COUNT:0);
const ENABLER_END=MANA_END+(typeof ENABLER_CARD_COUNT!=='undefined'?ENABLER_CARD_COUNT:0);
const HP_END=ENABLER_END+(typeof HP_CARD_COUNT!=='undefined'?HP_CARD_COUNT:0);
const SLAYER_END=HP_END+(typeof SLAYER_A_COUNT!=='undefined'?SLAYER_A_COUNT+SLAYER_B_COUNT:0);
const FIEND_END=SLAYER_END+(typeof FIEND_A_COUNT!=='undefined'?FIEND_A_COUNT+FIEND_B_COUNT:0);
const ENABLER2_END=FIEND_END+(typeof ENABLER2_CARD_COUNT!=='undefined'?ENABLER2_CARD_COUNT:0);
const APEX_END=ENABLER2_END+(typeof APEX_CARD_COUNT!=='undefined'?APEX_CARD_COUNT:0);
const AIO_END=APEX_END+(typeof AIO_CARD_COUNT!=='undefined'?AIO_CARD_COUNT:0);
const LR_END=AIO_END+(typeof LR_CARD_COUNT!=='undefined'?LR_CARD_COUNT:0);
const WAVE_END=Math.max(LR_END,typeof cards!=='undefined'?cards.length:LR_END);
const CATALOG_SIZE=WAVE_END;
// Gacha-able late editions (the starter-kit "enabler" cards stay outside the gacha).
const LATE_EDITIONS=Object.freeze([{key:'hp',name:'HPコンボ篇',from:ENABLER_END,to:HP_END},{key:'slayer',name:'神殺し篇',from:HP_END,to:SLAYER_END},{key:'fiend',name:'邪神篇',from:SLAYER_END,to:FIEND_END},{key:'apex',name:'極致篇',from:ENABLER2_END,to:APEX_END},{key:'aio',name:'一体型篇',from:APEX_END,to:AIO_END},{key:'lr',name:'神級篇（LR）',from:AIO_END,to:LR_END},{key:'wave',name:'百花繚乱篇',from:LR_END,to:WAVE_END}]);

const GACHA_SET_KEYS=Object.freeze(['all','original','expansion','confluence','mana',...LATE_EDITIONS.filter(ed=>ed.to>ed.from).map(ed=>ed.key)]);
const GACHA_HISTORY_LIMIT=200;
// New catalog IDs and preferences must not be normalized away by an older open tab.
const SAVE_KEY='arcana-nexus-4000-v5', V4_SAVE_KEY='arcana-nexus-4000-v4', PREVIOUS_SAVE_KEY='arcana-nexus-4000-v3', EARLIER_SAVE_KEY='arcana-nexus-4000-v2', ORIGINAL_SAVE_KEY='arcana-nexus-400-v1', LEGACY_KEY='arcana-ascension-1';
const UPGRADE_KEYS=Object.freeze(['hp','power','shield','energy']);
const STARTER_KIT_REVISION=3;
// Revision 4 applies only to the kits whose 24-card list was redesigned with the 起点補完篇II cards (docs/starter-kits.md).
// Every other kit stays at revision 3, so only these kits are offered again and compensated.
const STARTER_KIT_REVISION_4=Object.freeze(['heal','shield','omen','mana-release']);
// Revision 5: kits re-tuned against the 百花繚乱篇 cards (LR/UR). Only kits whose measured strength improved on held-out duels are listed.
const STARTER_KIT_REVISION_5=Object.freeze(['charge','energy','fiend-curse','fiend-sin','grave','mana-fortress','mana-reactor','mana-release','omen','slayer-brand','slayer-strip']);
const STARTER_KIT_REVISION_6=Object.freeze(['slayer-brand']);
// Revision 7: the two 邪神 kits strengthened again (held-out duels vs the fixed deck: fiend-curse 73→87 / 120, fiend-sin 76→84 / 120).
const STARTER_KIT_REVISION_7=Object.freeze(['fiend-curse','fiend-sin']);
function starterKitRevision(id){return STARTER_KIT_REVISION_7.includes(id)?7:STARTER_KIT_REVISION_6.includes(id)?6:STARTER_KIT_REVISION_5.includes(id)?5:STARTER_KIT_REVISION_4.includes(id)?4:STARTER_KIT_REVISION;}
const ECONOMY_DEFAULTS=Object.freeze({singleCost:50,tenCost:400,urPity:20,startingGems:2400,migrationGift:800,rarityRates:Object.freeze({normal:40,rare:30,epic:22,legend:7.5,mythic:0.5}),lrPity:100,winBaseGems:1200,winGemsPerStage:20,winGemsCap:2000,winDust:120,winXP:150,winPoints:5,lossGems:300,lossDust:40,lossXP:50,lossPoints:2,bossEvery:5,bossGems:2400,bossDust:300,bossXP:250,bossPoints:10,startingKits:2,kitEveryWins:2});
const LIVE_ECONOMY_KEYS=Object.freeze(['singleCost','tenCost','winBaseGems','winGemsPerStage','winGemsCap','winDust','winXP','winPoints','lossGems','lossDust','lossXP','lossPoints','bossGems','bossDust','bossXP','bossPoints']);
const ECONOMY=Object.freeze(Object.defineProperties({},Object.fromEntries(Object.entries(ECONOMY_DEFAULTS).map(([key,value])=>[key,{enumerable:true,get:()=>LIVE_ECONOMY_KEYS.includes(key)&&typeof liveEconomyValue==='function'?liveEconomyValue(key,value):value}]))));
function snapshotEconomy(){return Object.fromEntries(Object.keys(ECONOMY_DEFAULTS).map(key=>[key,ECONOMY[key]]));}
let profile=null,storageOK=true,storageMessage='',migrationNotice='',lastSavedProfileText=null;
function secureRandom(){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296;}catch{return Math.random();}}
function freshProfile(){return {format:'arcana4000',version:5,originVersion:5,xp:0,stage:1,wins:0,points:0,hp:0,power:0,shield:0,energy:0,gems:ECONOMY.startingGems,dust:0,pity:0,lrPity:0,totalPulls:0,owned:Array.from({length:112},(_,i)=>i),favorites:[],decks:[{id:'deck-1',name:'引き継ぎの錬金術',cards:[...BASE_DECK]}],activeDeck:'deck-1',history:[],latestPullCount:0,settings:{speed:450,theme:'auto',handLayout:'fan',confirmEndTurn:true,collectionLayout:'cards'},pendingReward:null,claimedKits:[],kitRevisions:{},acquisitionGift:true,journey:null,inbox:null,challenge:null,rebalanceEligible:[],lrRebalanceEligible:[],grandUpdateEligible:false};}
// Only the integer representation has a ceiling; there is no gameplay level limit.
function progressionNumber(value){const number=Number(value);return Number.isFinite(number)?Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Math.floor(number))):0;}
function addProgression(value,amount){return Math.min(Number.MAX_SAFE_INTEGER,progressionNumber(value)+progressionNumber(amount));}
function validIDs(a){return Array.isArray(a)?[...new Set(a.filter(x=>Number.isInteger(x)&&x>=0&&x<cards.length))]:[];}
function cleanName(s,fallback='マイデッキ'){return typeof s==='string'&&s.trim()?s.trim().slice(0,28):fallback;}
function validateProfile(raw,legacy=false){if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('セーブデータの形式が違います');
 if(!legacy&&!['arcana400','arcana4000'].includes(raw.format))throw Error('ARCANA DUELのセーブファイルを選択してください');
 if(!legacy&&!(raw.format==='arcana400'&&raw.version===1||raw.format==='arcana4000'&&[2,3,4,5].includes(raw.version)))throw Error('この版では読み込めないセーブ形式です');
 const out=freshProfile();out.grandUpdateEligible=raw.grandUpdateEligible===undefined||raw.grandUpdateEligible===true;for(const k of ['xp','wins','points',...UPGRADE_KEYS])out[k]=progressionNumber(raw[k]);out.stage=clamp(raw.stage||1,1,9999);
 out.favorites=validIDs(raw.favorites);
 out.originVersion=legacy||raw.format==='arcana400'?1:raw.version<4?raw.version:Number.isInteger(raw.originVersion)&&raw.originVersion>=1&&raw.originVersion<=raw.version?raw.originVersion:raw.version;
 if(legacy){const ids=validIDs(raw.deck).filter(x=>x<112);if(ids.length>=20&&ids.length<=40)out.decks[0].cards=ids;out.inbox=typeof normalizeInbox==='function'?normalizeInbox(raw.inbox,out):null;return out;}
 if(!Array.isArray(raw.owned)||!Array.isArray(raw.decks))throw Error('所持カードまたはデッキの情報がありません');
 const migrationGift=raw.format==='arcana400'&&raw.acquisitionGift!==true?ECONOMY.migrationGift:0;
 out.gems=clamp(clamp(raw.gems,0,1e9)+migrationGift,0,1e9);out.dust=clamp(raw.dust,0,1e9);out.pity=clamp(raw.pity,0,ECONOMY.urPity-1);out.lrPity=clamp(raw.lrPity,0,ECONOMY.lrPity-1);out.totalPulls=clamp(raw.totalPulls,0,1e9);out.owned=validIDs([...Array.from({length:112},(_,i)=>i),...raw.owned]);
 out.rebalanceEligible=validIDs(Array.isArray(raw.rebalanceEligible)?raw.rebalanceEligible:out.owned).filter(id=>out.owned.includes(id)&&isRebalancedCard(cards[id]));
 out.lrRebalanceEligible=validIDs(Array.isArray(raw.lrRebalanceEligible)?raw.lrRebalanceEligible:out.owned).filter(id=>out.owned.includes(id)&&isLRRebalancedCard(cards[id]));
 const seen=new Set();out.decks=raw.decks.slice(0,12).map((d,i)=>{if(!d||typeof d!=='object')return null;let id=typeof d.id==='string'&&/^deck-[a-zA-Z0-9-]{1,40}$/.test(d.id)?d.id:'deck-'+(i+1);let suffix=i;while(seen.has(id))id='deck-import-'+(suffix++);seen.add(id);return {id,name:cleanName(d.name,'デッキ '+(i+1)),cards:validIDs(d.cards).slice(0,40)};}).filter(Boolean);
 if(!out.decks.length)out.decks=freshProfile().decks;
 out.activeDeck=out.decks.some(d=>d.id===raw.activeDeck)?raw.activeDeck:out.decks[0].id;
 out.history=Array.isArray(raw.history)?raw.history.slice(-GACHA_HISTORY_LIMIT).filter(v=>v&&Number.isInteger(v.id)&&cards[v.id]).map(v=>({id:v.id,isNew:!!v.isNew,dust:clamp(v.dust),rarity:cards[v.id].rarity})):[];
 out.latestPullCount=Number.isSafeInteger(raw.latestPullCount)&&raw.latestPullCount>=1&&raw.latestPullCount<=GACHA_HISTORY_LIMIT&&raw.latestPullCount<=out.history.length?raw.latestPullCount:0;
 out.settings={speed:raw.settings&&[180,450,750].includes(raw.settings.speed)?raw.settings.speed:450,theme:['auto','light','dark'].includes(raw.settings?.theme)?raw.settings.theme:'auto',handLayout:['fan','grid'].includes(raw.settings?.handLayout)?raw.settings.handLayout:'fan',confirmEndTurn:typeof raw.settings?.confirmEndTurn==='boolean'?raw.settings.confirmEndTurn:true,collectionLayout:['cards','compact'].includes(raw.settings?.collectionLayout)?raw.settings.collectionLayout:'cards'};
 const kits=starterKitPresets();out.claimedKits=Array.isArray(raw.claimedKits)?[...new Set(raw.claimedKits.filter(id=>kits.some(preset=>starterKitId(preset)===id)))].slice(0,kits.length):[];
 out.kitRevisions=Object.fromEntries(out.claimedKits.filter(id=>raw.kitRevisions?.[id]===starterKitRevision(id)).map(id=>[id,starterKitRevision(id)]));
 out.pendingReward=validatePendingReward(raw.pendingReward);
 out.journey=typeof normalizeJourney==='function'?normalizeJourney(raw.journey,out):null;
 out.inbox=typeof normalizeInbox==='function'?normalizeInbox(raw.inbox,out):null;
 out.challenge=raw.challenge&&typeof raw.challenge==='object'&&typeof normalizeChallengeState==='function'?normalizeChallengeState(raw.challenge):null;
 return out;
}
function validatePendingReward(raw){if(!raw||typeof raw!=='object'||!Array.isArray(raw.offers))return null;const stage=clamp(raw.stage,1,9999),boss=stage%ECONOMY.bossEvery===0;if(raw.boss!==boss)return null;const offers=validIDs(raw.offers).filter(id=>id>=112&&(boss?cards[id].rarity==='legend':['rare','epic'].includes(cards[id].rarity))).slice(0,3);return offers.length?{offers,boss,stage}:null;}
function loadProfile(storage){lastSavedProfileText=null;try{
 for(const key of [SAVE_KEY,V4_SAVE_KEY,PREVIOUS_SAVE_KEY,EARLIER_SAVE_KEY,ORIGINAL_SAVE_KEY]){const current=storage.getItem(key);if(key===SAVE_KEY)lastSavedProfileText=current??null;if(!current)continue;try{const raw=JSON.parse(current),result=validateProfile(raw);if(key===SAVE_KEY){lastSavedProfileText=current;if(raw.grandUpdateEligible===undefined) migrationNotice='大型更新：これまでの所持カード・育成・デッキを引き継ぎました';}else migrationNotice=raw.format==='arcana400'?'所持カード・育成・デッキを'+CATALOG_SIZE.toLocaleString()+'種類版へ引き継ぎました'+(raw.acquisitionGift!==true?' · 更新支援の星石+'+ECONOMY.migrationGift:''):raw.version>=4?'所持カード・育成・受取記録を引き継ぎました。新カードと100連召喚に対応しました':'これまでの進行を引き継ぎました。育成の上限を解放し、受取済みの構築セットも強化版を受け取れます';return result;}catch(err){storageMessage='保存データを読み込めません。元データを退避しました';migrationNotice='保存データを読み込めなかったため、復旧用のコピーを残しました';try{storage.setItem(key+'-recovery',current);}catch{}}}
 const legacy=storage.getItem(LEGACY_KEY);if(legacy){const data=validateProfile(JSON.parse(legacy),true);migrationNotice='前の版の育成・デッキを引き継ぎました';return data;}return freshProfile();
 }catch{storageOK=false;storageMessage='ブラウザ保存を利用できません。セーブを書き出してください';return freshProfile();}}

function saveProfile(){try{assertAcquisitionFresh();const text=JSON.stringify(profile);localStorage.setItem(SAVE_KEY,text);lastSavedProfileText=text;storageOK=true;storageMessage='自動保存済み';return true;}catch(error){storageOK=false;storageMessage=String(error?.message||'').includes('別の画面')?error.message:'保存できません。セーブの書き出しをご利用ください';return false;}}
function assertAcquisitionFresh(){let disk;try{disk=localStorage.getItem(SAVE_KEY);}catch{throw Error('保存を利用できません。セーブを書き出してください');}if((disk??null)!==lastSavedProfileText)throw Error('別の画面でセーブが更新されています。この画面を再読み込みしてください');}
function profileTransaction(operation){assertAcquisitionFresh();const before=copy(profile);try{const result=operation();if(!saveProfile())throw Error('保存できなかったため変更していません。保存先を確認してもう一度お試しください');return result;}catch(error){profile=before;throw error;}}
function ownedSet(){return new Set(profile.owned);}
function isOwned(id){return profile.owned.includes(id);}
function activeDeck(){return profile.decks.find(d=>d.id===profile.activeDeck)||profile.decks[0];}
function validateDeck(ids,requireOwned=true){if(ids.length<20||ids.length>40)return 'デッキは20〜40枚にしてください';if(new Set(ids).size!==ids.length)return '同名カードは1枚までです';if(ids.some(id=>!Number.isInteger(id)||!cards[id]))return '不明なカードが含まれています';if(requireOwned&&ids.some(id=>!isOwned(id)))return '未所持カードが含まれています。試運転で試せます';return '';}
function acquisitionRandom(random){if(typeof random!=='function')throw Error('抽選の設定が不正です');const n=random();if(!Number.isFinite(n)||n<0||n>=1)throw Error('抽選の値が不正です');return n;}
// 任意回数: 10回ごとに10連価格、端数は1回価格（1/10/100回の価格は従来どおり）。1回の操作は最大 GACHA_MAX_COUNT 回
// （処理時間と結果表示の上限。長期的な所持数の上限ではなく、何度でも続けて引ける）。
const GACHA_MAX_COUNT=10000;
function gachaPrice(count){if(!Number.isSafeInteger(count)||count<1||count>GACHA_MAX_COUNT)throw Error('引く回数が不正です（1〜'+GACHA_MAX_COUNT.toLocaleString()+'回）');return Math.floor(count/10)*ECONOMY.tenCost+(count%10)*ECONOMY.singleCost;}
// いまの星石で引ける最大回数（上限 GACHA_MAX_COUNT）。0 なら1回も引けない。
function gachaMaxAffordable(gems){const g=Math.max(0,Math.floor(Number(gems)||0));let n=Math.min(GACHA_MAX_COUNT,ECONOMY.tenCost>0?Math.floor(g/ECONOMY.tenCost)*10+9:GACHA_MAX_COUNT);while(n>0&&gachaPrice(n)>g)n--;return n;}
function gachaSetIncludes(card,set){const id=card?.id;if(!Number.isInteger(id)||id<112||id>=cards.length)return false;return set==='all'||set==='original'&&id<400||set==='expansion'&&id>=400&&id<BASE_CATALOG_SIZE||set==='confluence'&&id>=BASE_CATALOG_SIZE&&id<CONFLUENCE_END||set==='mana'&&id>=CONFLUENCE_END&&id<MANA_END||LATE_EDITIONS.some(ed=>set===ed.key&&id>=ed.from&&id<ed.to);}
function gachaSetOptions(){const counts={all:0,original:0,expansion:0,confluence:0,mana:0};for(const ed of LATE_EDITIONS)counts[ed.key]=0;for(const card of cards){if(card.id<112)continue;counts.all++;if(card.id>=MANA_END&&card.id<ENABLER_END)continue;if(card.id<MANA_END){counts[card.id<400?'original':card.id<BASE_CATALOG_SIZE?'expansion':card.id<CONFLUENCE_END?'confluence':'mana']++;continue;}const ed=LATE_EDITIONS.find(x=>card.id>=x.from&&card.id<x.to);if(ed)counts[ed.key]++;}const names={all:'すべて',original:'旧作',expansion:'拡張',confluence:'共鳴篇',mana:'魔力解放篇'};for(const ed of LATE_EDITIONS)names[ed.key]=ed.name;return GACHA_SET_KEYS.map(id=>({id,name:names[id]+' '+counts[id].toLocaleString()+'種類',count:counts[id],available:counts[id]>0}));}
function createGachaPools(set,banner,owned){
 const pools=Object.fromEntries(Object.keys(RARITIES).map(rarity=>[rarity,{all:[],focus:[],missing:[],focusMissing:[]}]));
 // Index the catalog once per purchase, then update only the affected rarity pools.
 for(const card of cards){if(!gachaSetIncludes(card,set))continue;const pool=pools[card.rarity],missing=!owned.has(card.id);pool.all.push(card);if(missing)pool.missing.push(card);if(card.theme===banner){pool.focus.push(card);if(missing)pool.focusMissing.push(card);}}
 if(Object.entries(pools).some(([key,pool])=>key!=='mythic'&&!pool.all.length))throw Error('この収録セットの召喚候補が見つかりません');return pools;
}
function removeGachaCandidate(pool,id){let low=0,high=pool.length;while(low<high){const middle=(low+high)>>>1;if(pool[middle].id<id)low=middle+1;else high=middle;}if(pool[low]?.id===id)pool.splice(low,1);}
function gachaDraw(count,banner='all',random=secureRandom,set='all'){
 const price=gachaPrice(count);if(banner!=='all'&&!THEMES[banner])throw Error('召喚テーマが不正です');if(!GACHA_SET_KEYS.includes(set))throw Error('召喚セットが不正です');if(profile.gems<price)throw Error('星石が足りません。決闘で集められます');assertAcquisitionFresh();
 const result=[],owned=new Set(profile.owned),pools=createGachaPools(set,banner,owned);let high=false,pity=profile.pity,lrPity=profile.lrPity||0,dustGain=0;
 for(let i=0;i<count;i++){if(i%10===0)high=false;pity++;if(pools.mythic.all.length)lrPity++;const pityGuarantee=pity>=ECONOMY.urPity,lrGuarantee=pools.mythic.all.length>0&&lrPity>=ECONOMY.lrPity;let rarity;if(lrGuarantee)rarity='mythic';else if(pityGuarantee)rarity='legend';else{const roll=acquisitionRandom(random)*100;let ceiling=0;rarity='legend';for(const [key,rate]of Object.entries(ECONOMY.rarityRates)){ceiling+=rate;if(roll<ceiling){rarity=key;break;}}}if(rarity==='mythic'&&!pools.mythic.all.length)rarity='legend';const tenGuarantee=count>=10&&(i+1)%10===0&&!high;if(tenGuarantee&&['normal','rare'].includes(rarity))rarity='epic';
 const candidates=pools[rarity],focused=banner!=='all'&&candidates.focus.length&&acquisitionRandom(random)<.7;
 const pool=focused?(candidates.focusMissing.length?candidates.focusMissing:candidates.missing.length?candidates.missing:candidates.focus):(candidates.missing.length?candidates.missing:candidates.all);
 const selected=pool[Math.floor(acquisitionRandom(random)*pool.length)],isNew=!owned.has(selected.id),dust=isNew?0:RARITIES[rarity].dust;
 if(isNew){owned.add(selected.id);removeGachaCandidate(candidates.missing,selected.id);removeGachaCandidate(candidates.focusMissing,selected.id);}dustGain+=dust;
 if(rarity==='legend'||rarity==='mythic')pity=0;if(rarity==='mythic')lrPity=0;if(['epic','legend','mythic'].includes(rarity))high=true;result.push({id:selected.id,isNew,dust,rarity});}
 return profileTransaction(()=>{profile.gems-=price;profile.owned=[...owned];profile.dust=clamp(profile.dust+dustGain,0,1e9);profile.pity=pity;profile.lrPity=lrPity;profile.totalPulls=clamp(profile.totalPulls+count,0,1e9);profile.history=[...profile.history,...result].slice(-GACHA_HISTORY_LIMIT);profile.latestPullCount=Math.min(count,GACHA_HISTORY_LIMIT);return result;});
}
function craftCard(id){const c=cards[id];if(!Number.isInteger(id)||!c||isOwned(id))throw Error('このカードはすでに所持しているか、見つかりません');const price=RARITIES[c.rarity].craft;if(profile.dust<price)throw Error('創造の欠片が足りません');return profileTransaction(()=>{profile.dust-=price;profile.owned.push(id);return c;});}
function craftDeckCards(ids){if(!Array.isArray(ids)||ids.length<1||ids.length>40||new Set(ids).size!==ids.length||ids.some(id=>!Number.isInteger(id)||!cards[id]))throw Error('作成するデッキのカードを確認してください');const missing=ids.filter(id=>!isOwned(id));if(!missing.length)throw Error('このデッキのカードはすべて所持しています');const dustSpent=missing.reduce((sum,id)=>sum+RARITIES[cards[id].rarity].craft,0);if(profile.dust<dustSpent)throw Error('創造の欠片が足りません。必要 '+dustSpent+' 欠片');return profileTransaction(()=>{profile.dust-=dustSpent;profile.owned.push(...missing);return {ids:missing,count:missing.length,dustSpent};});}
function getPendingReward(){return profile?.pendingReward?copy(profile.pendingReward):null;}
function buildBattleOffers(stage,theme,random=secureRandom){const boss=stage%ECONOMY.bossEvery===0,eligible=cards.filter(c=>c.id>=112&&(boss?c.rarity==='legend':['rare','epic'].includes(c.rarity))),owned=ownedSet(),offers=[];
 for(let slot=0;slot<3;slot++){const pool=eligible.filter(c=>!offers.includes(c.id)),missing=pool.filter(c=>!owned.has(c.id));const desired=c=>slot<2?c.theme===theme&&(boss||c.rarity===(slot===0?'rare':'epic')):c.theme!==theme;let choices=missing.filter(desired);if(!choices.length&&slot<2)choices=missing.filter(c=>c.theme===theme);if(!choices.length)choices=missing;if(!choices.length)choices=pool.filter(desired);if(!choices.length)choices=pool;if(!choices.length)break;offers.push(choices[Math.floor(acquisitionRandom(random)*choices.length)].id);}
 return {offers,boss,stage};}
function claimBattleCard(id){const pending=getPendingReward();if(!pending||!Number.isInteger(id)||!pending.offers.includes(id)||!cards[id])throw Error('獲得する候補のカードを選んでください');const c=cards[id],isNew=!isOwned(id),dust=isNew?0:Math.min(RARITIES[c.rarity].dust,1e9-profile.dust);return profileTransaction(()=>{if(isNew)profile.owned.push(id);else profile.dust+=dust;profile.pendingReward=null;return {id,isNew,dust,card:c};});}
function awardBattle(random=secureRandom){if(!battle||battle.phase!=='done'||battle.rewarded)return null;if(battle.challenge&&typeof awardChallengeBattle==='function')return awardChallengeBattle();if(battle.trial){battle.rewarded=true;battle.reward={xp:0,points:0,gems:0,dust:0,trial:true,boss:false,offers:[]};return battle.reward;}
 const economy=battle.economy||snapshotEconomy(),win=battle.winner==='player',boss=win&&battle.stage%economy.bossEvery===0,xp=win?(boss?economy.bossXP:economy.winXP):economy.lossXP,points=win?(boss?economy.bossPoints:economy.winPoints):economy.lossPoints;
 const gems=win?(boss?economy.bossGems:Math.min(economy.winGemsCap,economy.winBaseGems+battle.stage*economy.winGemsPerStage)):economy.lossGems,dust=win?(boss?economy.bossDust:economy.winDust):economy.lossDust;
 const pending=win&&!profile.pendingReward?buildBattleOffers(battle.stage,battle.enemyTheme,random):null;
 const previousJourneyRecorded=battle.journeyRecorded;
 try{profileTransaction(()=>{profile.xp=addProgression(profile.xp,xp);profile.points=addProgression(profile.points,points);profile.gems=clamp(profile.gems+gems,0,1e9);profile.dust=clamp(profile.dust+dust,0,1e9);if(win){profile.wins=addProgression(profile.wins,1);profile.stage=Math.min(9999,Math.max(profile.stage,battle.stage+1));if(pending)profile.pendingReward=pending;}if(typeof recordJourneyBattle==='function')recordJourneyBattle(battle);});}
 catch(error){if(previousJourneyRecorded===undefined)delete battle.journeyRecorded;else battle.journeyRecorded=previousJourneyRecorded;throw error;}
 battle.rewarded=true;battle.reward={xp,points,gems,dust,trial:false,boss,offers:pending?[...pending.offers]:[]};return battle.reward;}
function starterKitPresets(){return [...EXPANSION_PRESETS,...(typeof CONFLUENCE_PRESETS!=='undefined'?CONFLUENCE_PRESETS:[]),...(typeof MANA_PRESETS!=='undefined'?MANA_PRESETS:[]),...(typeof FACTION_PRESETS!=='undefined'?FACTION_PRESETS:[])];}
function getStarterKitStatus(){const total=starterKitPresets().length,entitled=Math.min(total,ECONOMY.startingKits+Math.floor(profile.wins/ECONOMY.kitEveryWins)),claimed=(profile.claimedKits||[]).length,newAvailable=Math.max(0,entitled-claimed),upgradeAvailable=(profile.claimedKits||[]).filter(id=>profile.kitRevisions?.[id]!==starterKitRevision(id)).length;return {entitled,claimed,newAvailable,upgradeAvailable,available:newAvailable+upgradeAvailable,total};}
function starterKitId(preset){return preset.id||preset.theme;}
function starterKitPreset(selection){const presets=starterKitPresets();if(Number.isInteger(selection))return presets[selection];const id=typeof selection==='object'&&selection?starterKitId(selection):selection;return presets.find(p=>starterKitId(p)===id);}
function canClaimStarterKit(selection){const preset=starterKitPreset(selection);if(!preset)return false;const id=starterKitId(preset),claimed=(profile.claimedKits||[]).includes(id);return claimed?profile.kitRevisions?.[id]!==starterKitRevision(id):getStarterKitStatus().newAvailable>0;}
function buildStarterKitDeck(coreIds,theme){return buildStrategicStarterDeck(coreIds,theme);}
function claimStarterKit(selection){
 const preset=starterKitPreset(selection);if(!preset)throw Error('受け取る構築セットを選んでください');const kitId=starterKitId(preset),upgraded=(profile.claimedKits||[]).includes(kitId);
 if(upgraded&&profile.kitRevisions?.[kitId]===starterKitRevision(kitId))throw Error('この構築セットは受取済みです');if(!upgraded&&getStarterKitStatus().newAvailable<1)throw Error('構築セットは2勝ごとに追加で受け取れます');
 const coreIds=preset.core.map(name=>cards.find(c=>c.name===name)?.id);if(coreIds.length!==6||coreIds.some(id=>!Number.isInteger(id)))throw Error('構築セットのカードを確認してください');
 const deck=buildStarterKitRecipe(coreIds,preset.theme,kitId);if(deck.length!==24||new Set(deck).size!==24||deck.some(id=>!Number.isInteger(id)||!cards[id]))throw Error('構築済みデッキに必要なカードがありません');
 const ids=[...deck],grantedIDs=ids.filter(id=>!isOwned(id)),dust=upgraded?0:Math.min(1e9-profile.dust,ids.filter(id=>isOwned(id)).reduce((sum,id)=>sum+RARITIES[cards[id].rarity].dust,0));
 return profileTransaction(()=>{profile.owned.push(...grantedIDs);profile.dust+=dust;if(!upgraded)profile.claimedKits=[...(profile.claimedKits||[]),kitId];profile.kitRevisions={...(profile.kitRevisions||{}),[kitId]:starterKitRevision(kitId)};return {id:kitId,theme:preset.theme,name:preset.name,cards:ids,grantedIDs,dust,deck,upgraded,remaining:getStarterKitStatus().available};});
}
function upgradeStat(key,amount=1){if(!UPGRADE_KEYS.includes(key)||!(amount==='max'||Number.isSafeInteger(amount)&&amount>0))return 0;const spent=Math.min(progressionNumber(profile.points),amount==='max'?Number.MAX_SAFE_INTEGER:amount,Number.MAX_SAFE_INTEGER-progressionNumber(profile[key]));if(spent<1)return 0;return profileTransaction(()=>{profile.points-=spent;profile[key]=progressionNumber(profile[key])+spent;return spent;});}
function randomize(a,random=secureRandom){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function buildDeck(theme,coreNames=[],count=30,ownedOnly=false,random=secureRandom,maxId=cards.length){return buildStrategicDeck(theme,coreNames,count,ownedOnly,random,maxId);}
function initializeCatalog(){const legacyThemes={poison:[19,48,49,50,51,77,84,85,90,91],debt:[34,56,57,58,59,82,83],blood:[4,29,30,39,42,44,52,53,54,55,78,79,80,81,86,110,111],bomb:[100,101,102,103],shield:[7,8,12,14,23,35,64,65,66,68,104],grave:[37,69,70,71,93,94,95],chain:[3,18,46,47,60,72,73,96,97,98,99],heal:[9,10,11,17,26,74,76,87,88,105,106,107],numeric:[6,27,28,31,32,33,36,40,41,45,75,89],energy:[15,16,22,25,38,43,61,62,63,67,108,109],heat:[0,2,24],charge:[1],omen:[20,21]};
 for(const [id,c] of cards.entries()){c.id=id;if(c.id<112){c.theme=Object.keys(legacyThemes).find(k=>legacyThemes[k].includes(c.id))||'chain';c.tags=[c.theme];c.role=c.type===A?'payoff':[R,B,U].includes(c.type)?'setup':'support';}c.tags=[...new Set([c.theme,...(c.tags||[])])];c.searchText=(c.name+' '+c.desc+' '+(THEMES[c.theme]?.name||'')+' '+c.type+' '+(c.aspectLabel||'')).toLowerCase();}
 if(cards.length!==CATALOG_SIZE)throw Error('カード登録数が'+CATALOG_SIZE.toLocaleString()+'枚ではありません: '+cards.length);if(new Set(cards.map(c=>c.name)).size!==CATALOG_SIZE)throw Error('カード名が重複しています');
 for(const c of cards){if(!THEMES[c.theme]||!RARITIES[c.rarity]||typeof c.fx!=='function')throw Error('カード定義を確認してください: '+c.name);}
}

// Stable changed-card manifest for this revision. Expansion cores have 15 fixed-ID aspects.
const REBALANCE_CORES=new Set(['鎮痛剤の後払い','成長痛の温室','免疫の楽譜','余剰生命の苗床','死を癒す聖杯','電磁吸血']);
const REBALANCE_NAMES=new Set(['罪の刻印','罪の錬成','軽減への変換','罪の回帰','罪人の断罪','深淵の一撃','呪詛の転写','呪詛の共鳴','腐れた杯','冥府の大釜','聖印の槍','神喰いの一撃','神威断ち','天討の矢','軽減の亀裂','神殺しの鉄鎖']);
function isRebalancedCard(c){return !!c&&c.theme!=='numeric'&&!c.tags?.includes('numeric')&&(REBALANCE_NAMES.has(c.name)||REBALANCE_CORES.has(c.coreName));}
function rebalanceCompensation(owner){const ids=validIDs(owner?.rebalanceEligible).filter(id=>isRebalancedCard(cards[id]));return {count:ids.length,dust:ids.reduce((n,id)=>n+RARITIES[cards[id].rarity].craft,0)};}

// Separate receipt/snapshot from the first rebalance so existing claims stay intact.
const LR_REBALANCE_NAMES=new Set(['尽きる魔弾','終端の大放流','魔力要塞','貯魔の定期預金','代償の魔導炉','魔力の質入れ','魔力の終焉','魔力の大爆発','終審の神罰','邪神の顕現','命の大聖樹']);
function isLRRebalancedCard(c){return !!c&&LR_REBALANCE_NAMES.has(c.name)&&c.theme!=='numeric'&&!c.tags?.includes('numeric');}
function lrRebalanceCompensation(owner){const ids=validIDs(owner?.lrRebalanceEligible).filter(id=>isLRRebalancedCard(cards[id]));return {count:ids.length,dust:ids.reduce((n,id)=>n+RARITIES[cards[id].rarity].craft,0)};}
