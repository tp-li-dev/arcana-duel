'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=['journey.js','journey-ui.js'].map(name=>fs.readFileSync(path.join(__dirname,'..','src',name),'utf8')).join('\n');

// Use the real calendar, progress, reward and UI code. Persistence failures are
// injected at its boundary; full save-format validation has its own tests.
function runtime(now='2026-12-04T03:00:00Z'){
 let clock=Date.parse(now),fail=false;
 class ClockDate extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
 const nodes=new Map(),data=new Map(),messages=[];
 const element=id=>{
  if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',value:'',hidden:false,disabled:false,attrs:{},scrollCalls:[],setAttribute(key,value){this.attrs[key]=String(value)},focus(){this.focused=true},scrollIntoView(options){this.scrollCalls.push(options)}});
  return nodes.get(id);
 };
 const context=vm.createContext({
  console,Date:ClockDate,SAVE_KEY:'journey-ordering-fixture',
  profile:{format:'arcana4000',version:3,xp:0,stage:1,wins:0,points:0,gems:2000,dust:0,totalPulls:0,owned:Array.from({length:112},(_,i)=>i),journey:null},
  document:{activeElement:null},$:element,
  esc:value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  localStorage:{getItem:key=>data.get(key)??null},
  validateProfile:raw=>JSON.parse(JSON.stringify(raw)),
  saveProfile(){if(fail)return false;data.set('journey-ordering-fixture',JSON.stringify(context.profile));return true},
  renderGrowth(){vm.runInContext('renderJourney()',context)},renderHeader(){},toast:message=>messages.push(message)
 });
 vm.runInContext(source,context);
 return{nodes,messages,run:code=>vm.runInContext(code,context),json:code=>JSON.parse(vm.runInContext('JSON.stringify(('+code+'))',context)),time:value=>{clock=Date.parse(value)},fail:value=>{fail=value},ids:()=>[...element('journey-list').innerHTML.matchAll(/data-journey-(?:achievement|mission)="([^"]+)"/g)].map(match=>match[1])};
}

test('ready achievements from the final catalogue entry move to page one, received rewards to the final pages',()=>{
 const r=runtime();
 r.run('profile.wins=10;saveProfile();claimAchievement("win-1");claimAchievement("win-10");ensureJourney().totals.tacticalDraws=50;saveProfile();selectJourneyTab("achievements")');
 assert.equal(r.ids()[0],'refill-50');
 assert.match(r.nodes.get('journey-panel-progress').textContent,/受取可能 1 · 進行中 21 · 受取済み 2/);
 assert.match(r.nodes.get('journey-list').innerHTML,/journey-group-label is-ready/);
 const all=[...r.ids()];
 for(let page=1;page<5;page++){
  r.run('journeyClick({dataset:{journeyPage:"1"}})');
  all.push(...r.ids());
 }
 assert.equal(all.length,24);assert.equal(new Set(all).size,24);
 assert.deepEqual(all.slice(-2),['win-1','win-10']);
 assert.match(r.nodes.get('journey-list').innerHTML,/journey-group-label is-claimed/);
 assert.match(r.nodes.get('journey-pagination').innerHTML,/data-journey-goto="0"/);
 r.run('journeyClick({dataset:{journeyGoto:"0"}})');
 assert.equal(r.ids()[0],'refill-50');assert.equal(r.run('journeyAchievementPage'),0);
 assert.equal(r.nodes.get('journey-panel').scrollCalls.at(-1).block,'start');
});

test('claiming from page two returns to the remaining available rewards without changing the tab',()=>{
 const r=runtime();r.run('profile.wins=100;profile.stage=26;saveProfile();selectJourneyTab("achievements");journeyClick({dataset:{journeyPage:"1"}})');
 assert.equal(r.ids()[0],'stage-26');
 r.run('journeyClick({dataset:{journeyAchievement:"stage-26"}})');
 assert.equal(r.run('journeyTab'),'achievements');assert.equal(r.run('journeyAchievementPage'),0);
 assert.deepEqual(r.ids(),['win-1','win-10','win-50','win-100','stage-6']);
 assert.equal(r.run('getJourneyView().achievements.find(x=>x.id==="stage-26").claimed'),true);
 r.run('journeyClick({dataset:{journeyGoto:"4"}})');
 assert.equal(r.ids().at(-1),'stage-26');
});

test('a failed claim keeps the same page and available reward, rather than hiding it',()=>{
 const r=runtime();r.run('profile.wins=100;profile.stage=26;saveProfile();selectJourneyTab("achievements");journeyClick({dataset:{journeyPage:"1"}})');
 r.fail(true);r.run('journeyClick({dataset:{journeyAchievement:"stage-26"}})');
 assert.equal(r.run('journeyAchievementPage'),1);assert.equal(r.ids()[0],'stage-26');
 assert.equal(r.run('getJourneyView().achievements.find(x=>x.id==="stage-26").claimable'),true);
 assert.match(r.messages.at(-1),/保存/);
});

test('routine refreshes preserve the page; changing tabs or the imported profile starts at available rewards',()=>{
 const r=runtime();r.run('selectJourneyTab("achievements");journeyClick({dataset:{journeyGoto:"2"}})');
 const previous=r.ids();r.run('renderJourney()');
 assert.equal(r.run('journeyAchievementPage'),2);assert.deepEqual(r.ids(),previous);
 r.run('selectJourneyTab("daily");selectJourneyTab("achievements")');
 assert.equal(r.run('journeyAchievementPage'),0);
 r.run('journeyClick({dataset:{journeyGoto:"3"}});profile=validateProfile(profile);renderJourney()');
 assert.equal(r.run('journeyAchievementPage'),0);assert.equal(r.run('journeyTab'),'achievements');
});

test('daily missions follow the same ordering and return to fresh objectives at midnight JST',()=>{
 const r=runtime('2026-12-04T14:59:59Z');
 r.run('claimDailyLogin();claimMission("daily","daily-login");ensureJourney().periods.daily.counters.cardsPlayed=12;saveProfile();renderJourney()');
 assert.deepEqual(r.ids(),['daily-cards','daily-battle','daily-refill','daily-retain','daily-login']);
 assert.equal(r.nodes.get('journey-pagination').hidden,true);
 r.time('2026-12-04T15:00:00Z');r.run('renderJourney()');
 assert.deepEqual(r.ids(),['daily-login','daily-battle','daily-cards','daily-refill','daily-retain']);
 assert.equal(r.run('getJourneyView().periods[0].key'),'2026-12-05');
 assert.doesNotMatch(r.nodes.get('journey-list').innerHTML,/journey-task is-claimed/);
 assert.match(r.nodes.get('journey-panel-progress').textContent,/進行中 5/);
});

test('claim-all moves received achievements behind remaining goals and keeps the collected section reachable',()=>{
 const r=runtime();r.run('profile.wins=100;profile.stage=51;saveProfile();selectJourneyTab("achievements");journeyClick({dataset:{journeyGoto:"1"}});journeyClick({dataset:{journeyAction:"claim-all"}})');
 assert.equal(r.run('journeyAchievementPage'),0);
 assert.equal(r.ids().includes('win-1'),false);
 const html=r.nodes.get('journey-pagination').innerHTML;
 assert.match(html,/受取済み 7件へ/);
 const receivedPage=Number(html.match(/data-journey-goto="(\d+)"/)[1]);
 r.run(`journeyClick({dataset:{journeyGoto:"${receivedPage}"}})`);
 assert.equal(r.ids().includes('win-1'),true);
 assert.match(r.nodes.get('journey-list').innerHTML,/journey-group-label is-claimed/);
});

test('ordering is stable within each state and never mutates the catalogue view',()=>{
 const r=runtime();const original=[
  {id:'old',claimed:true,claimable:false,progress:10,target:10},
  {id:'start',claimed:false,claimable:false,progress:1,target:10},
  {id:'ready-late',claimed:false,claimable:true,progress:10,target:10},
  {id:'near',claimed:false,claimable:false,progress:9,target:10},
  {id:'ready-last',claimed:false,claimable:true,progress:20,target:10}
 ];
 r.run(`const fixture=${JSON.stringify(original)};const sorted=orderedJourneyTasks(fixture)`);
 assert.deepEqual(r.json('fixture'),original);
 assert.deepEqual(r.json('sorted.map(x=>x.id)'),['ready-late','ready-last','start','near','old']);
 r.run('fixture[1].progress=8;fixture[3].progress=9.5');
 assert.deepEqual(r.json('orderedJourneyTasks(fixture).map(x=>x.id)'),['ready-late','ready-last','start','near','old']);
});

test('all received goals remain paginated and an invalid navigation cannot produce an empty or NaN page',()=>{
 const r=runtime();r.run('ensureJourney().claimedAchievements=JOURNEY_ACHIEVEMENTS.map(x=>x.id);saveProfile();selectJourneyTab("achievements")');
 assert.equal(r.ids().length,5);assert.equal(r.nodes.get('journey-panel-progress').textContent,'受取済み 24');
 r.run('journeyClick({dataset:{journeyGoto:"999"}})');
 assert.equal(r.run('journeyAchievementPage'),4);assert.equal(r.ids().length,4);
 r.run('journeyClick({dataset:{journeyPage:"invalid"}})');
 assert.equal(r.run('journeyAchievementPage'),4);assert.equal(r.ids().length,4);
});
