// Persistent goals use one fixed calendar (Japan time), including offline play.
// A claim is committed together with its currency and unlocks in a single save.
const JOURNEY_DAY_MS = 86400000, JOURNEY_JST_MS = 9 * 3600000;
const JOURNEY_PERIODS = Object.freeze(['daily', 'weekly', 'monthly']);
const JOURNEY_METRICS = Object.freeze(['battles', 'wins', 'cardsPlayed', 'tacticalDraws', 'retainedPlayed', 'summoned', 'sacrificed', 'logins']);
const JOURNEY_BATTLE_METRICS = Object.freeze(['cardsPlayed', 'tacticalDraws', 'retainedPlayed', 'summoned', 'sacrificed']);
const JOURNEY_MISSIONS = Object.freeze({
 daily: Object.freeze([
  {id:'daily-login', title:'今日の星を受け取る', metric:'logins', target:1, gems:100, dust:0},
  {id:'daily-battle', title:'通常決闘を1回終える', metric:'battles', target:1, gems:150, dust:10},
  {id:'daily-cards', title:'カードを12枚使う', metric:'cardsPlayed', target:12, gems:150, dust:10},
  {id:'daily-refill', title:'魔力で手札を2枚補充する', metric:'tacticalDraws', target:2, gems:100, dust:10},
  {id:'daily-retain', title:'キープしたカードを2枚使う', metric:'retainedPlayed', target:2, gems:150, dust:10}
 ].map(Object.freeze)),
 weekly: Object.freeze([
  {id:'weekly-battles', title:'通常決闘を10回終える', metric:'battles', target:10, gems:600, dust:40},
  {id:'weekly-wins', title:'通常決闘で5勝する', metric:'wins', target:5, gems:800, dust:60},
  {id:'weekly-cards', title:'カードを120枚使う', metric:'cardsPlayed', target:120, gems:600, dust:40},
  {id:'weekly-summons', title:'仲間を25体召喚する', metric:'summoned', target:25, gems:700, dust:60},
  {id:'weekly-sacrifices', title:'仲間を10体生贄にする', metric:'sacrificed', target:10, gems:900, dust:70}
 ].map(Object.freeze)),
 monthly: Object.freeze([
  {id:'monthly-battles', title:'通常決闘を40回終える', metric:'battles', target:40, gems:2000, dust:150},
  {id:'monthly-wins', title:'通常決闘で25勝する', metric:'wins', target:25, gems:2500, dust:200},
  {id:'monthly-cards', title:'カードを500枚使う', metric:'cardsPlayed', target:500, gems:1500, dust:150},
  {id:'monthly-summons', title:'仲間を150体召喚する', metric:'summoned', target:150, gems:2000, dust:150},
  {id:'monthly-logins', title:'ログイン報酬を15日分受け取る', metric:'logins', target:15, gems:3000, dust:200}
 ].map(Object.freeze))
});
const JOURNEY_BLESSINGS = Object.freeze([
 {id:'vitality', name:'生命の灯', description:'最大HP +6', mods:{maxHp:6}},
 {id:'bulwark', name:'守護の紋章', description:'決闘開始時に盾 +8', mods:{shield:8}},
 {id:'focus', name:'研ぎ澄ます眼', description:'決闘開始時に集中 +1', mods:{focus:1}},
 {id:'energy', name:'暁の魔力', description:'最初のターンだけ魔力 +1', mods:{energy:1}},
 {id:'omen', name:'星読みの栞', description:'決闘開始時に予兆 +4', mods:{omen:4}},
 {id:'spirit', name:'精霊の友', description:'決闘開始時に精霊を1体召喚', mods:{summonRace:'spirit', summonCount:1}},
 {id:'machine', name:'小さな守衛', description:'決闘開始時に機械兵を1体召喚', mods:{summonRace:'machine', summonCount:1}},
 {id:'ember', name:'代償の火種', description:'初期攻撃 +1、決闘開始時に自分の熱 +2', mods:{power:1, heat:2}}
].map(item=>Object.freeze({...item,mods:Object.freeze(item.mods)})));
const JOURNEY_ACHIEVEMENTS = Object.freeze([
 {id:'win-1', title:'はじまりの勝利', description:'通常決闘で初めて勝利する', metric:'wins', target:1, gems:300, dust:20, titleName:'第一星の決闘者', blessingId:'vitality'},
 {id:'win-10', title:'十の勝ち筋', description:'通常決闘で通算10勝する', metric:'wins', target:10, gems:500, dust:50, titleName:'勝ち筋を知る者', blessingId:'bulwark'},
 {id:'win-50', title:'幾多の決闘を越えて', description:'通常決闘で通算50勝する', metric:'wins', target:50, gems:1000, dust:100, titleName:'熟練の決闘者', blessingId:'focus'},
 {id:'win-100', title:'百戦の証', description:'通常決闘で通算100勝する', metric:'wins', target:100, gems:2000, dust:200, titleName:'百戦の覇者'},
 {id:'stage-6', title:'最初の関門', description:'第5層を突破する', metric:'stage', target:6, gems:500, dust:40, titleName:'門を開く者', blessingId:'energy'},
 {id:'stage-26', title:'深淵への道', description:'第25層を突破する', metric:'stage', target:26, gems:1200, dust:100, titleName:'深淵を歩む者'},
 {id:'stage-51', title:'深き世界の先へ', description:'第50層を突破する', metric:'stage', target:51, gems:2000, dust:200, titleName:'深層の踏破者'},
 {id:'owned-200', title:'増えていく選択肢', description:'カードを200種類所持する', metric:'owned', target:200, gems:500, dust:50, titleName:'カードの探求者'},
 {id:'owned-500', title:'五百の可能性', description:'カードを500種類所持する', metric:'owned', target:500, gems:1000, dust:100, titleName:'可能性の蒐集家'},
 {id:'owned-1000', title:'千の物語', description:'カードを1,000種類所持する', metric:'owned', target:1000, gems:1800, dust:200, titleName:'千篇の編纂者'},
 {id:'owned-4000', title:'すべてのアルカナ', description:'カードを4,000種類所持する', metric:'owned', target:4000, gems:5000, dust:500, titleName:'万象のアルカナ'},
 {id:'pulls-10', title:'星を呼ぶ', description:'ガチャを通算10回引く', metric:'pulls', target:10, gems:300, dust:20, titleName:'星を呼ぶ者'},
 {id:'pulls-100', title:'星の往来', description:'ガチャを通算100回引く', metric:'pulls', target:100, gems:800, dust:80, titleName:'星路の旅人'},
 {id:'pulls-500', title:'星海の向こう', description:'ガチャを通算500回引く', metric:'pulls', target:500, gems:2000, dust:200, titleName:'星海の観測者'},
 {id:'login-7', title:'七つの灯', description:'ログイン報酬を累計7日分受け取る', metric:'logins', target:7, gems:700, dust:50, titleName:'灯をつなぐ者', blessingId:'omen'},
 {id:'login-30', title:'長い旅の足跡', description:'ログイン報酬を累計30日分受け取る', metric:'logins', target:30, gems:2000, dust:150, titleName:'巡る季節の旅人'},
 {id:'cards-100', title:'指先の百手', description:'通常決闘でカードを累計100枚使う', metric:'cardsPlayed', target:100, gems:500, dust:40, titleName:'連なる術の使い手'},
 {id:'cards-1000', title:'千手の術師', description:'通常決闘でカードを累計1,000枚使う', metric:'cardsPlayed', target:1000, gems:2000, dust:150, titleName:'千手の術師'},
 {id:'summons-30', title:'はじまりの召喚陣', description:'通常決闘で仲間を累計30体召喚する', metric:'summoned', target:30, gems:600, dust:50, titleName:'召喚陣の描き手', blessingId:'spirit'},
 {id:'summons-300', title:'種族をつなぐ者', description:'通常決闘で仲間を累計300体召喚する', metric:'summoned', target:300, gems:1800, dust:150, titleName:'万軍の召喚師', blessingId:'machine'},
 {id:'sacrifices-20', title:'契約の代償', description:'通常決闘で仲間を累計20体生贄にする', metric:'sacrificed', target:20, gems:600, dust:50, titleName:'契約の執行者', blessingId:'ember'},
 {id:'sacrifices-200', title:'深淵との取り引き', description:'通常決闘で仲間を累計200体生贄にする', metric:'sacrificed', target:200, gems:1800, dust:150, titleName:'深淵の契約者'},
 {id:'retained-20', title:'温存した切り札', description:'通常決闘でキープしたカードを累計20枚使う', metric:'retainedPlayed', target:20, gems:500, dust:40, titleName:'時を待つ策士'},
 {id:'refill-50', title:'尽きない一手', description:'通常決闘で魔力による補充を累計50回使う', metric:'tacticalDraws', target:50, gems:500, dust:40, titleName:'次の一手を紡ぐ者'},
 {id:'trial-1', title:'試練の扉', description:'深淵の試練でLv.1をクリアする', metric:'challenge', target:1, gems:800, dust:60, titleName:'試練に挑む者'},
 {id:'trial-5', title:'五つの試練', description:'深淵の試練でLv.5をクリアする', metric:'challenge', target:5, gems:1500, dust:120, titleName:'試練を越える者'},
 {id:'trial-10', title:'十の試練', description:'深淵の試練でLv.10をクリアする', metric:'challenge', target:10, gems:3000, dust:250, titleName:'深淵の試練者'},
 {id:'trial-25', title:'試練の果て', description:'深淵の試練でLv.25をクリアする', metric:'challenge', target:25, gems:6000, dust:500, titleName:'試練の覇者'},
 {id:'trial-vow3', title:'三つの誓い', description:'誓約を3つ以上受けて深淵の試練に勝利する', metric:'challengeVows', target:3, gems:1500, dust:120, titleName:'誓いを背負う者'},
 {id:'trial-vow6', title:'六つの誓い', description:'誓約を6つ以上受けて深淵の試練に勝利する', metric:'challengeVows', target:6, gems:4000, dust:300, titleName:'誓約の求道者'}
].map(item=>Object.freeze({...item,titleId:item.id,blessingId:item.blessingId||''})));
const JOURNEY_TITLES = Object.freeze(JOURNEY_ACHIEVEMENTS.map(item=>Object.freeze({id:item.titleId,name:item.titleName,achievementId:item.id})));

function journeyNumber(value){return typeof value==='number'&&Number.isFinite(value)?Math.min(1e9,Math.max(0,Math.floor(value))):0;}
function journeyCounts(raw){const out={};for(const metric of JOURNEY_METRICS)out[metric]=journeyNumber(raw?.[metric]);return out;}
function journeyNow(now){const n=now instanceof Date?now.getTime():typeof now==='number'?now:typeof now==='string'?Date.parse(now):NaN;return Number.isFinite(n)&&n>=0&&n<253402268400000?n:Date.now();}
function journeyDay(now){return new Date(journeyNow(now)+JOURNEY_JST_MS).toISOString().slice(0,10);}
function validJourneyDay(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return '';const n=Date.parse(value+'T00:00:00.000Z');return Number.isFinite(n)&&n>=0&&new Date(n).toISOString().slice(0,10)===value?value:'';}
function journeyCalendar(day){const date=new Date(day+'T00:00:00.000Z'),monday=new Date(date.getTime()-((date.getUTCDay()+6)%7)*JOURNEY_DAY_MS);return {daily:day,weekly:monday.toISOString().slice(0,10),monthly:day.slice(0,7)};}
function validJourneyPeriod(value,period){if(period==='monthly')return typeof value==='string'&&/^\d{4}-\d{2}$/.test(value)&&validJourneyDay(value+'-01')?value:'';const day=validJourneyDay(value);return day&&(period!=='weekly'||new Date(day+'T00:00:00.000Z').getUTCDay()===1)?day:'';}
function journeyNextReset(period,key){const stamp=Date.parse((period==='monthly'?key+'-01':key)+'T00:00:00.000+09:00');if(period==='monthly'){const [year,month]=key.split('-').map(Number);return new Date(Date.UTC(year,month,1)-JOURNEY_JST_MS).toISOString();}return new Date(stamp+(period==='weekly'?7:1)*JOURNEY_DAY_MS).toISOString();}
function normalizeJourney(raw,owner,now=Date.now()){
 const src=raw&&typeof raw==='object'&&!Array.isArray(raw)&&raw.version===1?raw:{};
 const today=journeyDay(now),lastClaim=validJourneyDay(src.login?.lastClaim),periodDates=JOURNEY_PERIODS.map(period=>{const key=validJourneyPeriod(src.periods?.[period]?.key,period);return key?(period==='monthly'?key+'-01':key):'';});
 const clockDay=[today,validJourneyDay(src.clockDay),lastClaim,...periodDates].sort().at(-1),calendar=journeyCalendar(clockDay);
 const claimedAchievements=Array.isArray(src.claimedAchievements)?[...new Set(src.claimedAchievements.filter(id=>JOURNEY_ACHIEVEMENTS.some(a=>a.id===id)))]:[];
 const out={version:1,revision:journeyNumber(src.revision),clockDay,login:{lastClaim,days:journeyNumber(src.login?.days)},totals:journeyCounts(src.totals),periods:{},claimedAchievements,title:'',blessing:''};
 if(!lastClaim)out.login.days=0;
 for(const period of JOURNEY_PERIODS){const previous=src.periods?.[period],same=validJourneyPeriod(previous?.key,period)===calendar[period];out.periods[period]={key:calendar[period],counters:same?journeyCounts(previous.counters):journeyCounts(null),claimed:same&&Array.isArray(previous.claimed)?[...new Set(previous.claimed.filter(id=>JOURNEY_MISSIONS[period].some(m=>m.id===id)))]:[]};}
 out.totals.logins=out.login.days;
 if(JOURNEY_TITLES.some(t=>t.id===src.title&&claimedAchievements.includes(t.achievementId)))out.title=src.title;
 if(JOURNEY_BLESSINGS.some(b=>b.id===src.blessing)&&JOURNEY_ACHIEVEMENTS.some(a=>a.blessingId===src.blessing&&claimedAchievements.includes(a.id)))out.blessing=src.blessing;
 return out;
}
function ensureJourney(now=Date.now()){if(!profile)throw Error('セーブデータを読み込んでください');profile.journey=normalizeJourney(profile.journey,profile,now);return profile.journey;}
function journeyMetric(metric,owner=profile,journey=owner.journey){if(metric==='wins')return journeyNumber(owner.wins);if(metric==='stage')return journeyNumber(owner.stage);if(metric==='owned')return new Set(owner.owned||[]).size;if(metric==='pulls')return journeyNumber(owner.totalPulls);if(metric==='logins')return journeyNumber(journey.login.days);if(metric==='challenge')return journeyNumber(owner.challenge?.best);if(metric==='challengeVows')return journeyNumber(owner.challenge?.bestVows);return journeyNumber(journey.totals[metric]);}
function journeyLoadout(journey){const title=JOURNEY_TITLES.find(t=>t.id===journey.title),blessing=JOURNEY_BLESSINGS.find(b=>b.id===journey.blessing);return {title:title?.name||'',titleId:title?.id||'',blessingId:blessing?.id||'',blessingName:blessing?.name||'',mods:blessing?{...blessing.mods}:{}};}
function getJourneyLoadout(){return journeyLoadout(ensureJourney());}
function getJourneyView(now=Date.now()){
 const journey=ensureJourney(now),claimedToday=journey.login.lastClaim===journey.clockDay,cycleDay=claimedToday?((Math.max(1,journey.login.days)-1)%7)+1:(journey.login.days%7)+1;
 const periods=JOURNEY_PERIODS.map(id=>({id,label:{daily:'デイリー',weekly:'ウィークリー',monthly:'マンスリー'}[id],key:journey.periods[id].key,nextResetAt:journeyNextReset(id,journey.periods[id].key),missions:JOURNEY_MISSIONS[id].map(m=>{const progress=journey.periods[id].counters[m.metric],claimed=journey.periods[id].claimed.includes(m.id);return {...m,progress,claimed,claimable:!claimed&&progress>=m.target};})}));
 const achievements=JOURNEY_ACHIEVEMENTS.map(a=>{const progress=journeyMetric(a.metric),claimed=journey.claimedAchievements.includes(a.id);return {...a,progress,claimed,claimable:!claimed&&progress>=a.target};});
 const titles=JOURNEY_TITLES.map(t=>({...t,unlocked:journey.claimedAchievements.includes(t.achievementId),equipped:journey.title===t.id}));
 const blessings=JOURNEY_BLESSINGS.map(b=>({...b,mods:{...b.mods},unlocked:JOURNEY_ACHIEVEMENTS.some(a=>a.blessingId===b.id&&journey.claimedAchievements.includes(a.id)),equipped:journey.blessing===b.id}));
 const login={claimable:!claimedToday,claimedToday,days:journey.login.days,cycleDay,gems:300,bonusGems:cycleDay===7?700:0,nextResetAt:journeyNextReset('daily',journey.clockDay)};
 return {login,periods,achievements,titles,blessings,equipped:journeyLoadout(journey),readyCount:Number(login.claimable)+periods.reduce((n,p)=>n+p.missions.filter(m=>m.claimable).length,0)+achievements.filter(a=>a.claimable).length,clockHeld:journey.clockDay>journeyDay(now)};
}
function journeyResult(){return {gems:0,dust:0,claimedCount:0,titles:[],blessings:[]};}
function assertJourneyFresh(now){
 // Refuse a stale tab rather than overwriting rewards or an edited deck saved elsewhere.
 let saved;try{saved=localStorage.getItem(SAVE_KEY);}catch{throw Error('保存を利用できないため受け取れません。セーブを書き出してください');}
 if(!saved)return;
 let raw;try{raw=JSON.parse(saved);}catch{throw Error('保存データを確認できません。セーブを書き出してから再読み込みしてください');}
 if(raw?.format!=='arcana4000'||![2,3,4,5].includes(raw.version))return;
 let disk;try{disk=validateProfile(raw);}catch{throw Error('保存データを確認できません。セーブを書き出してから再読み込みしてください');}
 disk.journey=normalizeJourney(raw.journey,disk,now);
 const current=validateProfile(profile);current.journey=normalizeJourney(profile.journey,profile,now);
 if(JSON.stringify(disk)!==JSON.stringify(current))throw Error('別の画面でセーブが更新されています。この画面を再読み込みしてから受け取ってください');
}
function journeyTransaction(operation,now=Date.now()){
 const journey=ensureJourney(now);assertJourneyFresh(now);
 const before={journey:JSON.parse(JSON.stringify(journey)),gems:profile.gems,dust:profile.dust},result=journeyResult();
 try{operation(journey,result);journey.revision=Math.min(1e9,journey.revision+1);if(!saveProfile())throw Error('保存できなかったため受け取っていません。保存先を確認してもう一度お試しください');return result;}
 catch(error){profile.journey=before.journey;profile.gems=before.gems;profile.dust=before.dust;throw error;}
}
function journeyGrant(result,gems,dust=0){const gainGems=Math.min(journeyNumber(gems),Math.max(0,1e9-profile.gems)),gainDust=Math.min(journeyNumber(dust),Math.max(0,1e9-profile.dust));profile.gems+=gainGems;profile.dust+=gainDust;result.gems+=gainGems;result.dust+=gainDust;result.claimedCount++;}
function journeyClaimLogin(journey,result){if(journey.login.lastClaim===journey.clockDay)throw Error('今日のログイン報酬は受取済みです');journey.login.days=Math.min(1e9,journey.login.days+1);journey.login.lastClaim=journey.clockDay;journey.totals.logins=journey.login.days;for(const period of JOURNEY_PERIODS)journey.periods[period].counters.logins=Math.min(1e9,journey.periods[period].counters.logins+1);journeyGrant(result,300+(journey.login.days%7===0?700:0));}
function journeyClaimMission(journey,result,period,id){if(!JOURNEY_PERIODS.includes(period))throw Error('ミッションが見つかりません');const mission=JOURNEY_MISSIONS[period].find(m=>m.id===id);if(!mission)throw Error('ミッションが見つかりません');const state=journey.periods[period];if(state.claimed.includes(id))throw Error('このミッションは受取済みです');if(state.counters[mission.metric]<mission.target)throw Error('ミッションを達成すると受け取れます');state.claimed.push(id);journeyGrant(result,mission.gems,mission.dust);}
function journeyClaimAchievement(journey,result,id){const achievement=JOURNEY_ACHIEVEMENTS.find(a=>a.id===id);if(!achievement)throw Error('実績が見つかりません');if(journey.claimedAchievements.includes(id))throw Error('この実績は受取済みです');if(journeyMetric(achievement.metric,profile,journey)<achievement.target)throw Error('実績を達成すると受け取れます');journey.claimedAchievements.push(id);journeyGrant(result,achievement.gems,achievement.dust);result.titles.push(achievement.titleId);if(achievement.blessingId)result.blessings.push(achievement.blessingId);}
function claimDailyLogin(now=Date.now()){return journeyTransaction((journey,result)=>journeyClaimLogin(journey,result),now);}
function claimMission(period,id,now=Date.now()){return journeyTransaction((journey,result)=>journeyClaimMission(journey,result,period,id),now);}
function claimAchievement(id,now=Date.now()){return journeyTransaction((journey,result)=>journeyClaimAchievement(journey,result,id),now);}
function claimAllJourney(now=Date.now()){return journeyTransaction((journey,result)=>{if(journey.login.lastClaim!==journey.clockDay)journeyClaimLogin(journey,result);for(const period of JOURNEY_PERIODS)for(const mission of JOURNEY_MISSIONS[period])if(!journey.periods[period].claimed.includes(mission.id)&&journey.periods[period].counters[mission.metric]>=mission.target)journeyClaimMission(journey,result,period,mission.id);for(const achievement of JOURNEY_ACHIEVEMENTS)if(!journey.claimedAchievements.includes(achievement.id)&&journeyMetric(achievement.metric,profile,journey)>=achievement.target)journeyClaimAchievement(journey,result,achievement.id);if(!result.claimedCount)throw Error('今受け取れる報酬はありません');},now);}
function equipJourneyTitle(id){journeyTransaction(journey=>{if(id!==''&&!JOURNEY_TITLES.some(t=>t.id===id&&journey.claimedAchievements.includes(t.achievementId)))throw Error('この称号はまだ獲得していません');journey.title=id;});return getJourneyLoadout();}
function equipJourneyBlessing(id){journeyTransaction(journey=>{if(id!==''&&(!JOURNEY_BLESSINGS.some(b=>b.id===id)||!JOURNEY_ACHIEVEMENTS.some(a=>a.blessingId===id&&journey.claimedAchievements.includes(a.id))))throw Error('この加護はまだ獲得していません');journey.blessing=id;});return getJourneyLoadout();}
function recordJourneyBattle(completed,now=Date.now()){
 if(!completed||completed.trial||completed.phase!=='done'||completed.journeyRecorded)return false;
 const journey=ensureJourney(now),counts=journeyCounts(completed.progress);counts.battles=1;counts.wins=completed.winner==='player'?1:0;counts.logins=0;
 for(const metric of JOURNEY_METRICS){journey.totals[metric]=Math.min(1e9,journey.totals[metric]+counts[metric]);for(const period of JOURNEY_PERIODS)journey.periods[period].counters[metric]=Math.min(1e9,journey.periods[period].counters[metric]+counts[metric]);}
 journey.revision=Math.min(1e9,journey.revision+1);completed.journeyRecorded=true;return true;
}
