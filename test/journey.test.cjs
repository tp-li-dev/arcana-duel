'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js'].map(name=>fs.readFileSync(path.join(__dirname,'..','src',name),'utf8')).join('\n');
const SAVE='arcana-nexus-4000-v5', PREVIOUS_V4='arcana-nexus-4000-v4', PREVIOUS='arcana-nexus-4000-v2', ORIGINAL='arcana-nexus-400-v1';
function runtime(now='2026-12-04T03:00:00Z',data=new Map()){
 let clock=Date.parse(now),fail=false;
 class ClockDate extends Date {constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
 const localStorage={getItem:key=>data.get(key)??null,setItem(key,value){if(fail)throw Error('quota');data.set(key,String(value));},removeItem:key=>data.delete(key)};
 const context=vm.createContext({console,Date:ClockDate,localStorage});
 vm.runInContext(source+'\ninitializeCatalog();profile=freshProfile();',context);
 return{data,run:code=>vm.runInContext(code,context),json:code=>JSON.parse(vm.runInContext('JSON.stringify(('+code+'))',context)),time:value=>{clock=Date.parse(value);},fail:value=>{fail=value;}};
}
function finish(r,metrics={},winner='player',trial=false){r.run(`battle={phase:'done',winner:${JSON.stringify(winner)},trial:${trial},progress:${JSON.stringify(metrics)}};recordJourneyBattle(battle);saveProfile();`);}

test('journey defines 15 distinct missions, 30 achievements and eight independent blessings',()=>{
 const r=runtime(),v=r.json('getJourneyView()');
 assert.equal(v.periods.length,3);assert.equal(v.periods.flatMap(x=>x.missions).length,15);
 assert.equal(new Set(v.periods.flatMap(x=>x.missions.map(x=>x.id))).size,15);
 assert.equal(v.achievements.length,30);assert.equal(v.titles.length,30);assert.equal(v.blessings.length,8);
 assert.equal(v.login.claimable,true);assert.equal(v.readyCount,1);assert.equal(v.login.days,0);assert.equal(v.login.cycleDay,1);
 assert.deepEqual(v.equipped.mods,{});assert.equal(v.periods[0].key,'2026-12-04');assert.equal(v.periods[1].key,'2026-11-30');
});

test('daily login grants 300 once, survives reload and unlocks the login mission',()=>{
 const r=runtime();const reward=r.json('claimDailyLogin()');
 assert.equal(reward.gems,300);assert.equal(reward.claimedCount,1);assert.equal(r.run('profile.gems'),2700);
 assert.equal(r.run('getJourneyView().periods[0].missions[0].claimable'),true);
 assert.throws(()=>r.run('claimDailyLogin()'),/受取済み/);
 r.run('profile=loadProfile(localStorage)');assert.equal(r.run('getJourneyView().login.claimable'),false);
 assert.throws(()=>r.run('claimDailyLogin()'),/受取済み/);assert.equal(r.run('profile.gems'),2700);
 const mission=r.json('claimMission("daily","daily-login")');assert.equal(mission.gems,100);
 assert.throws(()=>r.run('claimMission("daily","daily-login")'),/受取済み/);
});

test('daily reset is exactly midnight JST, independent of host timezone',()=>{
 const r=runtime('2026-12-04T14:59:59.999Z');r.run('claimDailyLogin()');
 assert.equal(r.run('getJourneyView().login.nextResetAt'),'2026-12-04T15:00:00.000Z');
 r.time('2026-12-04T15:00:00.000Z');assert.equal(r.run('getJourneyView().periods[0].key'),'2026-12-05');
 assert.equal(r.run('getJourneyView().login.claimable'),true);r.run('claimDailyLogin()');assert.equal(r.run('profile.journey.login.days'),2);
});

test('weekly reset is Monday JST and resets only the expired period',()=>{
 const r=runtime('2026-12-06T14:59:59Z');finish(r,{cardsPlayed:12,summoned:8});
 assert.equal(r.run('getJourneyView().periods[1].key'),'2026-11-30');
 r.time('2026-12-06T15:00:00Z');const v=r.json('getJourneyView()');
 assert.equal(v.periods[1].key,'2026-12-07');assert.equal(v.periods[1].missions[0].progress,0);
 assert.equal(v.periods[0].missions[1].progress,0);assert.equal(v.periods[2].missions[0].progress,1);
 assert.equal(r.run('profile.journey.totals.cardsPlayed'),12);
});

test('month and year rollover clear expired counters and preserve lifetime rewards',()=>{
 const r=runtime('2026-12-31T14:59:59Z');r.run('claimDailyLogin()');finish(r,{cardsPlayed:50});
 r.run('profile.wins=1;saveProfile();claimAchievement("win-1")');
 r.time('2026-12-31T15:00:00Z');const v=r.json('getJourneyView()');
 assert.equal(v.periods[2].key,'2027-01');assert.equal(v.periods[2].nextResetAt,'2027-01-31T15:00:00.000Z');
 assert.equal(v.periods[2].missions[0].progress,0);assert.equal(v.periods[1].missions[0].progress,1);
 assert.equal(v.achievements.find(x=>x.id==='win-1').claimed,true);assert.equal(r.run('profile.journey.totals.cardsPlayed'),50);
});

test('February leap day has the correct daily and monthly boundary',()=>{
 const r=runtime('2028-02-28T15:00:00Z'),v=r.json('getJourneyView()');
 assert.equal(v.periods[0].key,'2028-02-29');assert.equal(v.periods[0].nextResetAt,'2028-02-29T15:00:00.000Z');
 assert.equal(v.periods[2].nextResetAt,'2028-02-29T15:00:00.000Z');
 r.run('claimDailyLogin()');r.time('2028-02-29T15:00:00Z');assert.equal(r.run('getJourneyView().periods[2].key'),'2028-03');
});

test('clock rollback cannot recreate login rewards or previous missions',()=>{
 const r=runtime('2026-12-08T03:00:00Z');r.run('claimDailyLogin();claimMission("daily","daily-login")');
 r.time('2026-12-01T03:00:00Z');r.run('profile=loadProfile(localStorage)');const v=r.json('getJourneyView()');
 assert.equal(v.clockHeld,true);assert.equal(v.periods[0].key,'2026-12-08');assert.equal(v.periods[1].key,'2026-12-07');
 assert.equal(v.login.claimable,false);assert.equal(v.periods[0].missions[0].claimed,true);
 assert.throws(()=>r.run('claimDailyLogin()'),/受取済み/);assert.throws(()=>r.run('claimMission("daily","daily-login")'),/受取済み/);
 r.time('2026-12-08T15:00:00Z');assert.equal(r.run('getJourneyView().login.claimable'),true);
});

test('seven cumulative login days grant bonus without a consecutive-day penalty',()=>{
 const r=runtime();let gained=0;
 for(const day of [1,2,5,9,15,20,29]){r.time(`2026-12-${String(day).padStart(2,'0')}T03:00:00Z`);gained+=r.json('claimDailyLogin()').gems;}
 assert.equal(gained,2800);assert.equal(r.run('profile.journey.login.days'),7);
 assert.equal(r.run('getJourneyView().login.cycleDay'),7);assert.equal(r.run('getJourneyView().login.bonusGems'),700);
 r.time('2027-01-04T03:00:00Z');assert.equal(r.run('getJourneyView().login.cycleDay'),1);
 assert.equal(r.json('claimDailyLogin()').gems,300);assert.equal(r.run('profile.journey.login.days'),8);
});

test('completed normal battles credit all three periods once, including losses',()=>{
 const r=runtime();finish(r,{cardsPlayed:12,tacticalDraws:2,retainedPlayed:2,summoned:6,sacrificed:3},'enemy');
 const v=r.json('getJourneyView()');
 assert.equal(v.periods[0].missions.filter(x=>x.claimable).length,4);
 assert.equal(v.periods[1].missions.find(x=>x.metric==='wins').progress,0);
 assert.equal(v.periods[1].missions.find(x=>x.metric==='summoned').progress,6);
 assert.equal(v.periods[2].missions.find(x=>x.metric==='cardsPlayed').progress,12);
 assert.equal(r.run('recordJourneyBattle(battle)'),false);assert.equal(r.run('profile.journey.totals.cardsPlayed'),12);
});

test('trials, unfinished battles and non-finite counts do not generate progress',()=>{
 const r=runtime();finish(r,{cardsPlayed:100},'player',true);
 assert.equal(r.run('profile.journey?.totals.cardsPlayed||0'),0);
 assert.equal(r.run('recordJourneyBattle({phase:"player",progress:{cardsPlayed:50}})'),false);
 finish(r,{cardsPlayed:-5,tacticalDraws:'12',summoned:null});
 assert.equal(r.run('profile.journey.totals.cardsPlayed'),0);assert.equal(r.run('profile.journey.totals.tacticalDraws'),0);
});

test('actual awardBattle commits progress once and trial awards leave it unchanged',()=>{
 const r=runtime();r.run('createBattle(BASE_DECK,1,{},false,BASE_DECK,123);battle.progress={cardsPlayed:12,tacticalDraws:2,retainedPlayed:2,summoned:3,sacrificed:1};e.hp=0;checkWinner();awardBattle(()=>0);awardBattle(()=>0)');
 assert.equal(r.run('profile.journey.totals.battles'),1);assert.equal(r.run('profile.journey.periods.daily.counters.wins'),1);
 assert.equal(r.run('profile.journey.totals.cardsPlayed'),12);assert.equal(r.run('profile.wins'),1);
 const before=r.json('profile.journey');r.run('createBattle(BASE_DECK,1,{},true,BASE_DECK,123);e.hp=0;checkWinner();awardBattle(()=>0)');
 assert.deepEqual(r.json('profile.journey'),before);
});

test('mission claims require completion and reject wrong periods or unknown IDs',()=>{
 const r=runtime();assert.throws(()=>r.run('claimMission("daily","daily-cards")'),/達成/);
 assert.throws(()=>r.run('claimMission("weekly","daily-cards")'),/見つかりません/);
 assert.throws(()=>r.run('claimMission("unknown","x")'),/見つかりません/);
 finish(r,{cardsPlayed:12});const reward=r.json('claimMission("daily","daily-cards")');
 assert.equal(reward.gems,150);assert.equal(reward.dust,10);assert.throws(()=>r.run('claimMission("daily","daily-cards")'),/受取済み/);
});

test('old save wins, stage, pulls and ownership credit lifetime achievements only',()=>{
 const r=runtime();r.run('profile.wins=51;profile.stage=26;profile.totalPulls=110;profile.owned=Array.from({length:510},(_,i)=>i);delete profile.journey;profile=validateProfile(profile);saveProfile()');
 const v=r.json('getJourneyView()');
 for(const id of ['win-1','win-10','win-50','stage-6','stage-26','owned-200','owned-500','pulls-10','pulls-100'])assert.equal(v.achievements.find(a=>a.id===id).claimable,true,id);
 for(const period of v.periods)for(const mission of period.missions)assert.equal(mission.progress,0);
 assert.equal(v.achievements.find(a=>a.id==='cards-100').progress,0);
 const result=r.json('claimAchievement("win-1")');assert.deepEqual(result.titles,['win-1']);assert.deepEqual(result.blessings,['vitality']);
 r.run('profile=loadProfile(localStorage)');assert.equal(r.run('getJourneyView().achievements[0].claimed'),true);
});

test('claim-all atomically includes login, newly unlocked login mission and milestones',()=>{
 const r=runtime();r.run('profile.wins=1;saveProfile()');finish(r,{cardsPlayed:12,tacticalDraws:2,retainedPlayed:2});
 const reward=r.json('claimAllJourney()');assert.equal(reward.claimedCount,7);
 assert.equal(reward.gems,1250);assert.equal(reward.dust,60);assert.deepEqual(reward.blessings,['vitality']);
 assert.equal(r.run('getJourneyView().readyCount'),0);assert.throws(()=>r.run('claimAllJourney()'),/今受け取れる/);
});

test('claim-all catches the seventh-login achievement in the same transaction',()=>{
 const r=runtime();for(let day=1;day<=6;day++){r.time(`2026-12-0${day}T03:00:00Z`);r.run('claimDailyLogin()');}
 r.time('2026-12-07T03:00:00Z');const result=r.json('claimAllJourney()');
 assert.equal(result.gems,1800);assert.deepEqual(result.blessings,['omen']);assert.equal(r.run('profile.journey.claimedAchievements.includes("login-7")'),true);
});

test('save failure rolls back all currencies, stamps and unlocks then allows retry',()=>{
 const r=runtime();r.run('profile.wins=1;ensureJourney();saveProfile()');const before=r.json('profile');
 r.fail(true);assert.throws(()=>r.run('claimAllJourney()'),/保存できなかった/);
 assert.deepEqual(r.json('profile'),before);assert.equal(r.run('storageOK'),false);
 r.fail(false);const result=r.json('claimAllJourney()');assert.equal(result.claimedCount,3);assert.equal(result.gems,700);
 assert.equal(r.run('storageOK'),true);assert.equal(JSON.parse(r.data.get(SAVE)).journey.claimedAchievements[0],'win-1');
});

test('single equipment slots require earned rewards and replacing never stacks blessings',()=>{
 const r=runtime();assert.throws(()=>r.run('equipJourneyTitle("win-1")'),/まだ獲得/);assert.throws(()=>r.run('equipJourneyBlessing("vitality")'),/まだ獲得/);
 r.run('profile.wins=10;saveProfile();claimAchievement("win-1");claimAchievement("win-10")');
 r.run('equipJourneyTitle("win-1");equipJourneyBlessing("vitality")');assert.deepEqual(r.json('getJourneyLoadout().mods'),{maxHp:6});
 r.run('equipJourneyBlessing("bulwark")');assert.deepEqual(r.json('getJourneyLoadout().mods'),{shield:8});
 r.run('profile=loadProfile(localStorage)');assert.equal(r.run('getJourneyLoadout().title'),'第一星の決闘者');assert.equal(r.run('getJourneyLoadout().blessingId'),'bulwark');
 r.run('equipJourneyBlessing("");equipJourneyTitle("")');assert.deepEqual(r.json('getJourneyLoadout().mods'),{});assert.equal(r.run('getJourneyLoadout().title'),'');
});

test('failed equipment persistence restores the previously equipped blessing',()=>{
 const r=runtime();r.run('profile.wins=10;saveProfile();claimAchievement("win-1");claimAchievement("win-10");equipJourneyBlessing("vitality")');
 r.fail(true);assert.throws(()=>r.run('equipJourneyBlessing("bulwark")'),/保存できなかった/);assert.equal(r.run('getJourneyLoadout().blessingId'),'vitality');
});

test('stale tabs cannot overwrite a claim or another tab deck edit',()=>{
 const data=new Map(),a=runtime(undefined,data),b=runtime(undefined,data);
 a.run('ensureJourney();saveProfile()');b.run('profile=loadProfile(localStorage)');a.run('claimDailyLogin()');
 const saved=data.get(SAVE);assert.throws(()=>b.run('claimDailyLogin()'),/別の画面/);assert.equal(data.get(SAVE),saved);
 b.run('profile=loadProfile(localStorage)');a.run('profile.decks[0].name="新しい名前";saveProfile()');
 assert.throws(()=>b.run('claimMission("daily","daily-login")'),/別の画面/);assert.equal(JSON.parse(data.get(SAVE)).decks[0].name,'新しい名前');
});

test('normalization rejects malformed dates, counters and unearned equipment',()=>{
 const r=runtime();const clean=r.json(`normalizeJourney({version:1,clockDay:'nonsense',login:{days:999,lastClaim:'2026-02-30'},totals:{cardsPlayed:-5,summoned:Infinity,sacrificed:'100'},periods:{daily:{key:'2026-12-04',counters:{cardsPlayed:12.9},claimed:['daily-cards','daily-cards','weekly-cards','fake']}},claimedAchievements:['win-1','win-1','fake'],title:'fake',blessing:'machine'},profile)`);
 assert.equal(clean.clockDay,'2026-12-04');assert.equal(clean.login.days,0);assert.equal(clean.totals.cardsPlayed,0);assert.equal(clean.totals.summoned,0);assert.equal(clean.totals.sacrificed,0);
 assert.equal(clean.periods.daily.counters.cardsPlayed,12);assert.deepEqual(clean.periods.daily.claimed,['daily-cards']);
 assert.deepEqual(clean.claimedAchievements,['win-1']);assert.equal(clean.title,'');assert.equal(clean.blessing,'');
 assert.equal(r.run('getJourneyView(NaN).periods[0].key'),'2026-12-04');assert.equal(r.run('getJourneyView("invalid").periods[0].key'),'2026-12-04');
});

test('known reward claims survive schema normalization and export/import round trips',()=>{
 const r=runtime();r.run('profile.wins=10;saveProfile();claimAllJourney();equipJourneyTitle("win-10");equipJourneyBlessing("bulwark")');
 const before=r.json('profile');r.run('profile=validateProfile(JSON.parse(JSON.stringify(profile)))');assert.deepEqual(r.json('profile'),before);
 assert.equal(r.run('getJourneyView().titles.find(t=>t.id==="win-10").equipped'),true);
});

test('expired mission rewards do not remain claimable after their reset',()=>{
 const r=runtime();finish(r,{cardsPlayed:12});assert.equal(r.run('getJourneyView().periods[0].missions[2].claimable'),true);
 r.time('2026-12-05T03:00:00Z');assert.throws(()=>r.run('claimMission("daily","daily-cards")'),/達成/);
 assert.equal(r.run('getJourneyView().periods[1].missions[2].progress'),12);
});

test('reward saturation preserves finite currency and marks the claim once',()=>{
 const r=runtime();r.run('profile.gems=999999900;saveProfile()');const result=r.json('claimDailyLogin()');
 assert.equal(result.gems,100);assert.equal(r.run('profile.gems'),1e9);assert.equal(r.run('getJourneyView().login.claimable'),false);
});

test('v2 with journey claims migrates intact to v5 without granting another migration gift',()=>{
 const r=runtime();r.run('profile.wins=10;profile.settings.theme="light";saveProfile();claimAllJourney();equipJourneyTitle("win-1");equipJourneyBlessing("vitality")');
 const old=r.json('profile');old.version=2;const original=JSON.stringify(old);r.data.set(PREVIOUS,original);r.data.delete(SAVE);
 r.run('profile=loadProfile(localStorage)');
 assert.equal(r.run('profile.version'),5);assert.equal(r.run('profile.gems'),old.gems);assert.equal(r.run('profile.settings.theme'),'light');
 assert.deepEqual(r.json('profile.journey'),old.journey);assert.equal(r.run('getJourneyLoadout().blessingId'),'vitality');
 assert.equal(r.run('getJourneyView().login.claimable'),false);assert.throws(()=>r.run('claimAchievement("win-1")'),/受取済み/);
 r.run('saveProfile()');assert.equal(JSON.parse(r.data.get(SAVE)).version,5);assert.equal(r.data.get(PREVIOUS),original);
});

test('a still-open v2 writer cannot erase v5 login stamps or achievement rewards',()=>{
 const r=runtime(),old=r.json('profile');old.version=2;old.gems=10;old.wins=1;delete old.journey;
 r.data.set(PREVIOUS,JSON.stringify(old));r.run('profile=loadProfile(localStorage);saveProfile();claimAllJourney();equipJourneyBlessing("vitality")');
 const expected=r.json('profile');assert.equal(expected.gems,710);assert.equal(expected.version,5);
 old.gems=999;old.wins=2;old.decks[0].name='古い画面での保存';r.data.set(PREVIOUS,JSON.stringify(old));
 r.run('profile=loadProfile(localStorage)');assert.deepEqual(r.json('profile'),expected);
 assert.equal(r.run('getJourneyView().login.claimable'),false);assert.equal(r.run('getJourneyLoadout().blessingId'),'vitality');
 assert.throws(()=>r.run('claimDailyLogin()'),/受取済み/);
});

test('v5 save takes precedence over v4, v2, v1 and ancient saves',()=>{
 const r=runtime();r.run('profile.gems=321;ensureJourney();saveProfile()');
 const v4={...r.json('profile'),version:4,originVersion:4,gems:444};r.data.set(PREVIOUS_V4,JSON.stringify(v4));
 const older=r.json('profile');older.version=2;older.gems=456;r.data.set(PREVIOUS,JSON.stringify(older));
 older.format='arcana400';older.version=1;older.gems=789;r.data.set(ORIGINAL,JSON.stringify(older));
 r.data.set('arcana-ascension-1',JSON.stringify({xp:20,stage:5,deck:[]}));r.run('profile=loadProfile(localStorage)');
 assert.equal(r.run('profile.gems'),321);assert.equal(r.run('profile.version'),5);
 assert.equal(r.data.get(PREVIOUS_V4),JSON.stringify(v4));assert.equal(r.data.has(PREVIOUS),true);assert.equal(r.data.has(ORIGINAL),true);assert.equal(r.data.has('arcana-ascension-1'),true);
});

test('corrupt v5 is preserved for recovery before fallback to valid v2',()=>{
 const r=runtime(),old=r.json('profile');old.version=2;old.gems=456;delete old.journey;
 r.data.set(SAVE,'{broken');r.data.set(PREVIOUS,JSON.stringify(old));r.run('profile=loadProfile(localStorage)');
 assert.equal(r.run('profile.gems'),456);assert.equal(r.run('profile.version'),5);assert.equal(r.data.get(SAVE+'-recovery'),'{broken');
 assert.equal(r.data.get(PREVIOUS),JSON.stringify(old));assert.equal(r.run('profile.journey.login.days'),0);
});

test('prepaint theme uses v5 then v4 then v3 then v2 then v1, preserving light appearance on migration',()=>{
 const code=fs.readFileSync(path.join(__dirname,'..','src','theme-init.js'),'utf8');
 function theme(values){const element={dataset:{}},meta={setAttribute(key,value){this[key]=value;}},context=vm.createContext({localStorage:{getItem:key=>values[key]??null},window:{matchMedia:()=>({matches:true})},document:{documentElement:element,querySelector:()=>meta}});vm.runInContext(code,context);return {theme:element.dataset.theme,color:meta.content};}
 const light=JSON.stringify({settings:{theme:'light'}}),dark=JSON.stringify({settings:{theme:'dark'}});
 assert.deepEqual(theme({[SAVE]:light,[PREVIOUS_V4]:dark,[PREVIOUS]:dark,[ORIGINAL]:dark}),{theme:'light',color:'#f8f6fa'});
 assert.equal(theme({[PREVIOUS_V4]:light,'arcana-nexus-4000-v3':dark,[PREVIOUS]:dark}).theme,'light');assert.equal(theme({'arcana-nexus-4000-v3':light,[PREVIOUS]:dark}).theme,'light');
 assert.equal(theme({[PREVIOUS]:light,[ORIGINAL]:dark}).theme,'light');assert.equal(theme({[ORIGINAL]:light}).theme,'light');
 assert.equal(theme({[SAVE]:'broken',[PREVIOUS]:light}).theme,'light');assert.equal(theme({[SAVE]:dark,[PREVIOUS]:light}).theme,'dark');
});
