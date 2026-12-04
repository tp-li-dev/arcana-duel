const CATALOG_SIZE=4000;
const SAVE_KEY='arcana-nexus-4000-v3', PREVIOUS_SAVE_KEY='arcana-nexus-4000-v2', ORIGINAL_SAVE_KEY='arcana-nexus-400-v1', LEGACY_KEY='arcana-ascension-1';
const UPGRADE_LIMITS={hp:20,power:12,shield:10,energy:4};
const ECONOMY=Object.freeze({singleCost:100,tenCost:500,urPity:30,startingGems:2000,migrationGift:800,rarityRates:Object.freeze({normal:50,rare:30,epic:15,legend:5}),winBaseGems:600,winGemsPerStage:10,winGemsCap:900,winDust:60,lossGems:150,lossDust:20,bossEvery:5,bossGems:1200,bossDust:150,kitEveryWins:3});
let profile=null,storageOK=true,storageMessage='',migrationNotice='';
function secureRandom(){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296;}catch{return Math.random();}}
function freshProfile(){return {format:'arcana4000',version:3,xp:0,stage:1,wins:0,points:0,hp:0,power:0,shield:0,energy:0,gems:ECONOMY.startingGems,dust:0,pity:0,totalPulls:0,owned:Array.from({length:112},(_,i)=>i),decks:[{id:'deck-1',name:'引き継ぎの錬金術',cards:[...BASE_DECK]}],activeDeck:'deck-1',history:[],settings:{speed:450,theme:'auto'},pendingReward:null,claimedKits:[],acquisitionGift:true,journey:null};}
function validIDs(a){return Array.isArray(a)?[...new Set(a.filter(x=>Number.isInteger(x)&&x>=0&&x<cards.length))]:[];}
function cleanName(s,fallback='マイデッキ'){return typeof s==='string'&&s.trim()?s.trim().slice(0,28):fallback;}
function validateProfile(raw,legacy=false){if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('セーブデータの形式が違います');
 if(!legacy&&!['arcana400','arcana4000'].includes(raw.format))throw Error('ARCANA DUELのセーブファイルを選択してください');
 if(!legacy&&!(raw.format==='arcana400'&&raw.version===1||raw.format==='arcana4000'&&[2,3].includes(raw.version)))throw Error('この版では読み込めないセーブ形式です');
 const out=freshProfile();for(const k of ['xp','wins','points'])out[k]=clamp(raw[k],0,1e9);out.stage=clamp(raw.stage||1,1,9999);for(const k of Object.keys(UPGRADE_LIMITS))out[k]=clamp(raw[k],0,UPGRADE_LIMITS[k]);
 if(legacy){const ids=validIDs(raw.deck).filter(x=>x<112);if(ids.length>=20&&ids.length<=40)out.decks[0].cards=ids;return out;}
 if(!Array.isArray(raw.owned)||!Array.isArray(raw.decks))throw Error('所持カードまたはデッキの情報がありません');
 const migrationGift=raw.format==='arcana400'&&raw.acquisitionGift!==true?ECONOMY.migrationGift:0;
 out.gems=clamp(clamp(raw.gems,0,1e9)+migrationGift,0,1e9);out.dust=clamp(raw.dust,0,1e9);out.pity=clamp(raw.pity,0,ECONOMY.urPity-1);out.totalPulls=clamp(raw.totalPulls,0,1e9);out.owned=validIDs([...Array.from({length:112},(_,i)=>i),...raw.owned]);
 const seen=new Set();out.decks=raw.decks.slice(0,12).map((d,i)=>{if(!d||typeof d!=='object')return null;let id=typeof d.id==='string'&&/^deck-[a-zA-Z0-9-]{1,40}$/.test(d.id)?d.id:'deck-'+(i+1);let suffix=i;while(seen.has(id))id='deck-import-'+(suffix++);seen.add(id);return {id,name:cleanName(d.name,'デッキ '+(i+1)),cards:validIDs(d.cards).slice(0,40)};}).filter(Boolean);
 if(!out.decks.length)out.decks=freshProfile().decks;
 out.activeDeck=out.decks.some(d=>d.id===raw.activeDeck)?raw.activeDeck:out.decks[0].id;
 out.history=Array.isArray(raw.history)?raw.history.slice(-60).filter(v=>v&&Number.isInteger(v.id)&&cards[v.id]).map(v=>({id:v.id,isNew:!!v.isNew,dust:clamp(v.dust),rarity:cards[v.id].rarity})):[];
 out.settings={speed:raw.settings&&[180,450,750].includes(raw.settings.speed)?raw.settings.speed:450,theme:['auto','light','dark'].includes(raw.settings?.theme)?raw.settings.theme:'auto'};
 out.claimedKits=Array.isArray(raw.claimedKits)?[...new Set(raw.claimedKits.filter(id=>EXPANSION_PRESETS.some(preset=>starterKitId(preset)===id)))].slice(0,EXPANSION_PRESETS.length):[];
 out.pendingReward=validatePendingReward(raw.pendingReward);
 out.journey=typeof normalizeJourney==='function'?normalizeJourney(raw.journey,out):null;
 return out;
}
function validatePendingReward(raw){if(!raw||typeof raw!=='object'||!Array.isArray(raw.offers))return null;const stage=clamp(raw.stage,1,9999),boss=stage%ECONOMY.bossEvery===0;if(raw.boss!==boss)return null;const offers=validIDs(raw.offers).filter(id=>id>=112&&(boss?cards[id].rarity==='legend':['rare','epic'].includes(cards[id].rarity))).slice(0,3);return offers.length?{offers,boss,stage}:null;}
function loadProfile(storage){try{
 for(const key of [SAVE_KEY,PREVIOUS_SAVE_KEY,ORIGINAL_SAVE_KEY]){const current=storage.getItem(key);if(!current)continue;try{const raw=JSON.parse(current),result=validateProfile(raw);if(key!==SAVE_KEY)migrationNotice=raw.format==='arcana400'?'所持カード・育成・デッキを4,000種類版へ引き継ぎました'+(raw.acquisitionGift!==true?' · 更新支援の星石+'+ECONOMY.migrationGift:''):'これまでの進行を引き継ぎました。ミッションと実績が利用できます';return result;}catch(err){storageMessage='保存データを読み込めません。元データを退避しました';migrationNotice='保存データを読み込めなかったため、復旧用のコピーを残しました';try{storage.setItem(key+'-recovery',current);}catch{}}}
 const legacy=storage.getItem(LEGACY_KEY);if(legacy){const data=validateProfile(JSON.parse(legacy),true);migrationNotice='前の版の育成・デッキを引き継ぎました';return data;}return freshProfile();
 }catch{storageOK=false;storageMessage='ブラウザ保存を利用できません。セーブを書き出してください';return freshProfile();}}

function saveProfile(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(profile));storageOK=true;storageMessage='自動保存済み';return true;}catch{storageOK=false;storageMessage='保存できません。セーブの書き出しをご利用ください';return false;}}
function ownedSet(){return new Set(profile.owned);}
function isOwned(id){return profile.owned.includes(id);}
function activeDeck(){return profile.decks.find(d=>d.id===profile.activeDeck)||profile.decks[0];}
function validateDeck(ids,requireOwned=true){if(ids.length<20||ids.length>40)return 'デッキは20〜40枚にしてください';if(new Set(ids).size!==ids.length)return '同名カードは1枚までです';if(ids.some(id=>!Number.isInteger(id)||!cards[id]))return '不明なカードが含まれています';if(requireOwned&&ids.some(id=>!isOwned(id)))return '未所持カードが含まれています。試運転で試せます';return '';}
function acquisitionRandom(random){if(typeof random!=='function')throw Error('抽選の設定が不正です');const n=random();if(!Number.isFinite(n)||n<0||n>=1)throw Error('抽選の値が不正です');return n;}
function gachaDraw(count,banner='all',random=secureRandom,set='all'){if(![1,10].includes(count))throw Error('引く回数が不正です');if(banner!=='all'&&!THEMES[banner])throw Error('召喚テーマが不正です');if(!['all','original','expansion'].includes(set))throw Error('召喚セットが不正です');const price=count===10?ECONOMY.tenCost:ECONOMY.singleCost;if(profile.gems<price)throw Error('星石が足りません。決闘で集められます');const result=[],owned=new Set(profile.owned);let high=false,pity=profile.pity,dustGain=0;
 for(let i=0;i<count;i++){pity++;const pityGuarantee=pity>=ECONOMY.urPity;let rarity;if(pityGuarantee)rarity='legend';else{const roll=acquisitionRandom(random)*100;let ceiling=0;rarity='legend';for(const [key,rate]of Object.entries(ECONOMY.rarityRates)){ceiling+=rate;if(roll<ceiling){rarity=key;break;}}}const tenGuarantee=count===10&&i===9&&!high;if(tenGuarantee&&['normal','rare'].includes(rarity))rarity='epic';
 const eligible=cards.filter(c=>c.id>=112&&c.rarity===rarity&&(set==='all'||set==='original'&&c.id<400||set==='expansion'&&c.id>=400));const focused=eligible.filter(c=>c.theme===banner);let pool=banner!=='all'&&focused.length&&acquisitionRandom(random)<.7?focused:eligible;
 if(pityGuarantee||tenGuarantee){const unowned=pool.filter(c=>!owned.has(c.id));const fallback=eligible.filter(c=>!owned.has(c.id));if(unowned.length)pool=unowned;else if(fallback.length)pool=fallback;}
 if(!pool.length)throw Error('召喚候補が見つかりません');const selected=pool[Math.floor(acquisitionRandom(random)*pool.length)],isNew=!owned.has(selected.id),dust=isNew?0:RARITIES[rarity].dust;owned.add(selected.id);dustGain+=dust;
 if(rarity==='legend')pity=0;if(['epic','legend'].includes(rarity))high=true;result.push({id:selected.id,isNew,dust,rarity});}
 profile.gems-=price;profile.owned=[...owned];profile.dust+=dustGain;profile.pity=pity;profile.totalPulls+=count;profile.history=[...profile.history,...result].slice(-60);saveProfile();return result;
}
function craftCard(id){const c=cards[id];if(!c||isOwned(id))throw Error('このカードはすでに所持しています');const price=RARITIES[c.rarity].craft;if(profile.dust<price)throw Error('創造の欠片が足りません');profile.dust-=price;profile.owned.push(id);saveProfile();return c;}
function getPendingReward(){return profile?.pendingReward?copy(profile.pendingReward):null;}
function buildBattleOffers(stage,theme,random=secureRandom){const boss=stage%ECONOMY.bossEvery===0,eligible=cards.filter(c=>c.id>=112&&(boss?c.rarity==='legend':['rare','epic'].includes(c.rarity))),owned=ownedSet(),offers=[];
 for(let slot=0;slot<3;slot++){const pool=eligible.filter(c=>!offers.includes(c.id)),missing=pool.filter(c=>!owned.has(c.id));const desired=c=>slot<2?c.theme===theme&&(boss||c.rarity===(slot===0?'rare':'epic')):c.theme!==theme;let choices=missing.filter(desired);if(!choices.length&&slot<2)choices=missing.filter(c=>c.theme===theme);if(!choices.length)choices=missing;if(!choices.length)choices=pool.filter(desired);if(!choices.length)choices=pool;if(!choices.length)break;offers.push(choices[Math.floor(acquisitionRandom(random)*choices.length)].id);}
 return {offers,boss,stage};}
function claimBattleCard(id){const pending=getPendingReward();if(!pending||!Number.isInteger(id)||!pending.offers.includes(id)||!cards[id])throw Error('獲得する候補のカードを選んでください');const c=cards[id],isNew=!isOwned(id),dust=isNew?0:RARITIES[c.rarity].dust;if(isNew)profile.owned.push(id);else profile.dust+=dust;profile.pendingReward=null;saveProfile();return {id,isNew,dust,card:c};}
function awardBattle(random=secureRandom){if(!battle||battle.phase!=='done'||battle.rewarded)return null;if(battle.trial){battle.rewarded=true;battle.reward={xp:0,points:0,gems:0,dust:0,trial:true,boss:false,offers:[]};return battle.reward;}
 const win=battle.winner==='player',boss=win&&battle.stage%ECONOMY.bossEvery===0,xp=win?100:20,oldLevel=Math.floor(profile.xp/100),points=win?2:Math.floor((profile.xp+xp)/100)-oldLevel;
 const gems=win?(boss?ECONOMY.bossGems:Math.min(ECONOMY.winGemsCap,ECONOMY.winBaseGems+battle.stage*ECONOMY.winGemsPerStage)):ECONOMY.lossGems,dust=win?(boss?ECONOMY.bossDust:ECONOMY.winDust):ECONOMY.lossDust;
 const pending=win&&!profile.pendingReward?buildBattleOffers(battle.stage,battle.enemyTheme,random):null;
 profile.xp+=xp;profile.points+=points;profile.gems+=gems;profile.dust+=dust;if(win){profile.wins++;profile.stage=Math.min(9999,Math.max(profile.stage,battle.stage+1));if(pending)profile.pendingReward=pending;}
 if(typeof recordJourneyBattle==='function')recordJourneyBattle(battle);
 battle.rewarded=true;battle.reward={xp,points,gems,dust,trial:false,boss,offers:pending?[...pending.offers]:[]};saveProfile();return battle.reward;}
function getStarterKitStatus(){const total=EXPANSION_PRESETS.length,entitled=Math.min(total,1+Math.floor(profile.wins/ECONOMY.kitEveryWins)),claimed=(profile.claimedKits||[]).length;return {entitled,claimed,available:Math.max(0,entitled-claimed),total};}
function starterKitId(preset){return preset.id||preset.theme;}
function buildStarterKitDeck(coreIds,theme){const permitted=new Set([...profile.owned,...coreIds]),ids=[],add=id=>{if(permitted.has(id)&&cards[id]&&!ids.includes(id)&&ids.length<24)ids.push(id);};for(const id of coreIds)add(id);for(const id of [7,9,18,15,8,0,1,3,13,20,24,25])add(id);for(const c of cards.slice(0,112).filter(c=>c.theme===theme))add(c.id);for(const id of BASE_DECK)add(id);for(let id=0;id<112;id++)add(id);if(ids.length!==24)throw Error('構築済みデッキに必要なカードがありません');return ids;}
function claimStarterKit(selection){const preset=Number.isInteger(selection)?EXPANSION_PRESETS[selection]:EXPANSION_PRESETS.find(p=>starterKitId(p)===selection);if(!preset)throw Error('受け取る構築セットを選んでください');const kitId=starterKitId(preset);if((profile.claimedKits||[]).includes(kitId))throw Error('この構築セットは受取済みです');if(getStarterKitStatus().available<1)throw Error('構築セットは3勝ごとに追加で受け取れます');const ids=preset.core.map(name=>cards.find(c=>c.name===name)?.id);if(ids.length!==6||ids.some(id=>!Number.isInteger(id)))throw Error('構築セットのカードを確認してください');const deck=buildStarterKitDeck(ids,preset.theme),grantedIDs=ids.filter(id=>!isOwned(id)),dust=ids.filter(id=>isOwned(id)).reduce((sum,id)=>sum+RARITIES[cards[id].rarity].dust,0);profile.owned.push(...grantedIDs);profile.dust+=dust;profile.claimedKits=[...(profile.claimedKits||[]),kitId];saveProfile();return {id:kitId,theme:preset.theme,name:preset.name,cards:ids,grantedIDs,dust,deck,remaining:getStarterKitStatus().available};}
function upgradeStat(key){if(!(key in UPGRADE_LIMITS)||profile.points<1||profile[key]>=UPGRADE_LIMITS[key])return false;profile.points--;profile[key]++;saveProfile();return true;}
function randomize(a,random=secureRandom){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function buildDeck(theme,coreNames=[],count=30,ownedOnly=false,random=secureRandom,maxId=cards.length){count=clamp(count,20,40);const owned=ownedSet(),pool=cards.filter(c=>c.id<maxId&&(!ownedOnly||owned.has(c.id)));const ids=[],add=c=>{if(c&&!ids.includes(c.id)&&ids.length<count)ids.push(c.id);};
 for(const name of coreNames)add(pool.find(c=>c.name===name));
 // Keep basic defense, healing, draw and cheap playables in every generated deck.
 for(const wanted of [c=>c.type===D&&c.cost<=2,c=>c.type===D,c=>/回復/.test(c.desc)&&c.cost<=2,c=>c.type===S&&/ドロー/.test(c.desc),c=>c.type===A&&c.cost<=1,c=>c.type===A,c=>c.cost===0])add(randomize(pool.filter(wanted),random).find(c=>!ids.includes(c.id)));
 const themed=randomize(pool.filter(c=>c.theme===theme),random);for(const c of themed)add(c);
 const compatible=randomize(pool.filter(c=>c.tags&&c.tags.includes(theme)),random);for(const c of compatible)add(c);
 for(const c of randomize(pool,random))add(c);return ids;
}
function initializeCatalog(){const legacyThemes={poison:[19,48,49,50,51,77,84,85,90,91],debt:[34,56,57,58,59,82,83],blood:[4,29,30,39,42,44,52,53,54,55,78,79,80,81,86,110,111],bomb:[100,101,102,103],shield:[7,8,12,14,23,35,64,65,66,68,104],grave:[37,69,70,71,93,94,95],chain:[3,18,46,47,60,72,73,96,97,98,99],heal:[9,10,11,17,26,74,76,87,88,105,106,107],numeric:[6,27,28,31,32,33,36,40,41,45,75,89],energy:[15,16,22,25,38,43,61,62,63,67,108,109],heat:[0,2,24],charge:[1],omen:[20,21]};
 for(const [id,c] of cards.entries()){c.id=id;if(c.id<112){c.theme=Object.keys(legacyThemes).find(k=>legacyThemes[k].includes(c.id))||'chain';c.tags=[c.theme];c.role=c.type===A?'payoff':[R,B,U].includes(c.type)?'setup':'support';}c.tags=[...new Set([c.theme,...(c.tags||[])])];c.searchText=(c.name+' '+c.desc+' '+(THEMES[c.theme]?.name||'')+' '+c.type+' '+(c.aspectLabel||'')).toLowerCase();}
 if(cards.length!==CATALOG_SIZE)throw Error('カード登録数が4,000枚ではありません: '+cards.length);if(new Set(cards.map(c=>c.name)).size!==CATALOG_SIZE)throw Error('カード名が重複しています');
 for(const c of cards){if(!THEMES[c.theme]||!RARITIES[c.rarity]||typeof c.fx!=='function')throw Error('カード定義を確認してください: '+c.name);}
}
