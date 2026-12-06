'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = path.join(__dirname, '..', 'src');
const modules = ['legacy-cards.js', 'engine.js', 'summons.js', 'cards-a.js', 'cards-b.js', 'cards-expansion.js', 'cards-confluence.js','cards-mana.js', 'cards-enabler.js','cards-enabler2.js', 'starter-kit-recipes.js','deck-building.js', 'persistence.js','journey.js'];
const sourceText = modules.map(name => fs.readFileSync(path.join(source, name), 'utf8')).join('\n');
function runtime(initial = {}) {
  const data = new Map(Object.entries(initial));
  const storage = {getItem(key) {return data.get(key) ?? null;}, setItem(key, value) {data.set(key, String(value));}, removeItem(key) {data.delete(key);}};
  const context = vm.createContext({console, localStorage: storage});
  vm.runInContext(sourceText + '\ninitializeCatalog(); profile=freshProfile();', context);
  return {
    data, context,
    run(code) {return vm.runInContext(code, context);},
    json(code) {return JSON.parse(vm.runInContext('JSON.stringify((' + code + '))', context));}
  };
}

test('catalog: exactly 4,163 distinct cards, old 112 initially owned', () => {
  const r = runtime();
  assert.equal(r.run('cards.length'), 4163);
  assert.equal(r.run('new Set(cards.map(c=>c.name)).size'), 4163);
  assert.deepEqual(r.json('profile.owned'), Array.from({length: 112}, (_, i) => i));
  assert.equal(r.run('profile.gems'), 2400);
  assert.equal(r.run('validateDeck(activeDeck().cards)'), '');
});

test('single pulls cost 50 and keep adding unowned cards before duplicates', () => {
  const r = runtime();
  const first = r.json('gachaDraw(1,"all",()=>0)');
  const second = r.json('gachaDraw(1,"all",()=>0)');
  assert.equal(first[0].rarity, 'normal');
  assert.equal(first[0].isNew, true);
  assert.notEqual(second[0].id, first[0].id);
  assert.equal(second[0].isNew, true);
  assert.equal(r.run('profile.gems'), 2300);
  assert.equal(r.run('profile.owned.length'), 114);
  assert.equal(r.run('profile.dust'), 0);
  assert.equal(r.run('profile.totalPulls'), 2);
  assert.ok(r.data.has('arcana-nexus-4000-v5'));
  r.run('profile.owned=cards.map(c=>c.id);');
  const duplicate=r.json('gachaDraw(1,"all",()=>0)[0]');
  assert.equal(duplicate.isNew,false);assert.equal(duplicate.dust,r.run('RARITIES.normal.dust'));
});

test('ten pulls: 400 gems and at least one SR or higher, even with low rolls', () => {
  const r = runtime();
  const pulls = r.json('gachaDraw(10,"all",()=>0)');
  assert.equal(pulls.length, 10);
  assert.equal(r.run('profile.gems'), 2000);
  assert.equal(pulls[9].rarity, 'epic');
  assert.ok(pulls.some(p => ['epic', 'legend'].includes(p.rarity)));
  assert.equal(r.run('profile.totalPulls'), 10);
  assert.equal(r.run('profile.pity'), 10);
});

test('the top 0.5% of rolls is LR once LR cards exist (otherwise UR), UR or better stays 8%', () => {
  const r = runtime();
  const expected = r.run("cards.some(c=>c.rarity==='mythic')") ? 'mythic' : 'legend';
  assert.equal(r.run('gachaDraw(1,"all",()=>.99999)[0].rarity'), expected);
});
test('natural rarity boundaries follow N40%, R30%, SR22%, UR8%', () => {
  for (const [roll, expected] of [[0,'normal'],[.39999,'normal'],[.40,'rare'],[.69999,'rare'],[.70,'epic'],[.91999,'epic'],[.92,'legend'],[.99499,'legend']]) {
    const r = runtime();
    assert.equal(r.run(`gachaDraw(1,"all",()=>${roll})[0].rarity`), expected, 'roll=' + roll);
  }
});

test('20th consecutive non-UR pull is UR; counter resets on UR', () => {
  const r = runtime();
  r.run('profile.gems=10000;for(let i=0;i<19;i++)gachaDraw(1,"all",()=>0);');
  assert.equal(r.run('profile.pity'), 19);
  const twentieth = r.json('gachaDraw(1,"all",()=>0)[0]');
  assert.equal(twentieth.rarity, 'legend');
  assert.equal(r.run('profile.pity'), 0);
  assert.equal(r.run('profile.totalPulls'), 20);
  r.run('gachaDraw(1,"all",()=>0);');
  assert.equal(r.run('profile.pity'), 1);
});

test('UR pity and ten-pull guarantee cooperate without replacing UR', () => {
  const r = runtime();
  r.run('profile.pity=19;');
  const pulls = r.json('gachaDraw(10,"all",()=>0)');
  assert.equal(pulls[0].rarity, 'legend');
  assert.equal(pulls.filter(p=>p.rarity==='legend').length, 1);
  assert.equal(pulls[9].rarity, 'normal');
  assert.equal(r.run('profile.pity'), 9);
});

test('pity prefers an unowned UR when the chosen pool has one', () => {
  const r = runtime();
  r.run('profile.owned.push(cards.find(c=>c.id>=112&&c.rarity==="legend").id);profile.pity=19;');
  assert.equal(r.run('gachaDraw(1,"all",()=>0)[0].isNew'), true);
});

test('theme banner selects focus pool on <70% branch and global on >=70%', () => {
  const focused = runtime();
  assert.equal(focused.run('(()=>{let q=[0,.6,0];return cards[gachaDraw(1,"shield",()=>q.shift())[0].id].theme})()'), 'shield');
  const global = runtime();
  assert.notEqual(global.run('(()=>{let q=[0,.8,0];return cards[gachaDraw(1,"shield",()=>q.shift())[0].id].theme})()'), 'shield');
});

test('insufficient currency and malformed draw requests never mutate the profile', () => {
  const r = runtime();
  r.run('profile.gems=49;');
  const before = r.json('profile');
  assert.throws(()=>r.run('gachaDraw(1,"all",()=>0)'), /足りません/);
  assert.throws(()=>r.run('gachaDraw(10,"all",()=>0)'), /足りません/);
  assert.throws(()=>r.run('gachaDraw(7,"all",()=>0)'), /足りません/); assert.throws(()=>r.run('gachaDraw(0,"all",()=>0)'), /回数/);
  assert.throws(()=>r.run('gachaDraw(1,"fake",()=>0)'), /テーマ/);
  assert.deepEqual(r.json('profile'), before);
});

test('gacha history is capped to the latest 200 outcomes', () => {
  const r = runtime();
  r.run('profile.gems=100000;for(let i=0;i<24;i++)gachaDraw(10,"all",()=>0);');
  assert.equal(r.run('profile.history.length'), 200);
  assert.equal(r.run('profile.totalPulls'), 240);
  assert.ok(r.json('profile.history').every(p=>Number.isInteger(p.id)&&p.id>=112&&p.id<4163));
});

test('crafting spends exactly the rarity cost and cannot duplicate an owned card', () => {
  const r = runtime();
  r.run('profile.dust=1000;');
  const crafted = r.json('craftCard(112)');
  assert.equal(crafted.id, 112);
  assert.equal(r.run('profile.dust'), 970);
  assert.equal(r.run('isOwned(112)'), true);
  const after = r.json('profile');
  assert.throws(()=>r.run('craftCard(112)'), /所持/);
  assert.throws(()=>r.run('craftCard(-1)'));
  assert.deepEqual(r.json('profile'), after);
});

test('insufficient crafting fragments preserve both balance and ownership', () => {
  const r = runtime();
  r.run('profile.dust=29;');
  const before = r.json('profile');
  assert.throws(()=>r.run('craftCard(112)'), /足りません/);
  assert.deepEqual(r.json('profile'), before);
});

test('legacy migration retains progression and the existing deck without consuming welcome resources', () => {
  const deck = Array.from({length: 30}, (_, i) => i);
  const legacy = {xp:1520,stage:16,wins:15,points:4,hp:8,power:5,shield:3,energy:2,deck};
  const r = runtime({'arcana-ascension-1': JSON.stringify(legacy)});
  r.run('profile=loadProfile(localStorage);');
  const loaded = r.json('profile');
  for (const k of ['xp','stage','wins','points','hp','power','shield','energy']) assert.equal(loaded[k], legacy[k]);
  assert.deepEqual(loaded.decks[0].cards, deck);
  assert.equal(loaded.owned.length, 112);
  assert.equal(loaded.gems, 2400);
  assert.match(r.run('migrationNotice'), /引き継ぎ/);
  assert.equal(r.data.get('arcana-ascension-1'), JSON.stringify(legacy));
});

test('current-format data takes priority over legacy, without reissuing welcome gems', () => {
  const r = runtime();
  r.run('profile.gems=23;profile.dust=81;profile.owned.push(112);saveProfile();');
  r.data.set('arcana-ascension-1',JSON.stringify({xp:9999,stage:99,deck:Array.from({length:20},(_,i)=>i)}));
  r.run('profile=loadProfile(localStorage);');
  assert.equal(r.run('profile.gems'), 23);
  assert.equal(r.run('profile.dust'), 81);
  assert.equal(r.run('profile.stage'), 1);
  assert.equal(r.run('isOwned(112)'), true);
});

test('damaged current save is backed up before falling back; storage denial is exposed', () => {
  const r = runtime({'arcana-nexus-400-v1': '{damaged'});
  r.run('profile=loadProfile(localStorage);');
  assert.equal(r.data.get('arcana-nexus-400-v1-recovery'), '{damaged');
  assert.match(r.run('storageMessage'), /退避/);
  assert.equal(r.run('profile.owned.length'), 112);
  r.run('profile=loadProfile({getItem(){throw Error("blocked")}});');
  assert.equal(r.run('storageOK'), false);
  r.run('localStorage.setItem=()=>{throw Error("full")};');
  assert.equal(r.run('saveProfile()'), false);
  assert.match(r.run('storageMessage'), /保存できません/);
});

test('profile validation preserves high upgrades while sanitizing balances and invalid card references', () => {
  const r = runtime();
  const loaded = r.json('(()=>{const x=freshProfile();x.stage=Infinity;x.hp=999;x.power=-1;x.gems=-55;x.dust="bad";x.pity=120;x.owned=[112,112,-1,400,1.5,"113",399,3999,4000,4047,4048,4095,4096,4136,4163];x.decks[0].cards=[0,0,112,399,400,3999,4000,4047,4048,4163,-1,"2"];return validateProfile(x)})()');
  assert.equal(loaded.hp, 999);
  assert.equal(loaded.power, 0);
  assert.equal(loaded.gems, 0);
  assert.equal(loaded.dust, 0);
  assert.equal(loaded.pity, 19);
  assert.deepEqual(loaded.decks[0].cards, [0,112,399,400,3999,4000,4047,4048]);
  assert.equal(new Set(loaded.owned).size, loaded.owned.length);
  assert.ok(loaded.owned.includes(112)&&loaded.owned.includes(399)&&loaded.owned.includes(3999));
  assert.ok(loaded.owned.includes(4000)&&loaded.owned.includes(4047));assert.ok(loaded.owned.includes(4048)&&loaded.owned.includes(4095));assert.ok(loaded.owned.includes(4096)&&loaded.owned.includes(4136));assert.ok(!loaded.owned.includes(4163));
  assert.throws(()=>r.run('validateProfile({format:"arcana400",version:99})'), /形式/);
});

test('saved decks are capped at 12 and duplicate generated IDs are fully disambiguated', () => {
  const r = runtime();
  const loaded = r.json('(()=>{const x=freshProfile();x.decks=Array.from({length:20},(_,i)=>({id:i<3?"deck-import-1":"deck-"+i,name:"保存 "+i,cards:[0,1,2]}));x.activeDeck="missing";return validateProfile(x)})()');
  assert.equal(loaded.decks.length, 12);
  assert.equal(new Set(loaded.decks.map(d=>d.id)).size, 12);
  assert.ok(loaded.decks.some(d=>d.id===loaded.activeDeck));
  assert.ok(loaded.decks.every(d=>d.cards.length<=40));
});

test('draft decks containing unowned cards are preserved, but cannot enter rewarded battles', () => {
  const r = runtime();
  const ids = [...Array.from({length:19},(_,i)=>i),112];
  r.run('profile.decks[0].cards='+JSON.stringify(ids)+';saveProfile();profile=loadProfile(localStorage);');
  assert.deepEqual(r.json('activeDeck().cards'), ids);
  assert.match(r.run('validateDeck(activeDeck().cards,true)'), /未所持/);
  assert.equal(r.run('validateDeck(activeDeck().cards,false)'), '');
  assert.match(r.run('validateDeck([0,1],false)'), /20〜40/);
  assert.match(r.run('validateDeck(Array(20).fill(0),false)'), /同名/);
});

test('all themed/random decks respect 20–40 size, uniqueness and ownership', () => {
  const r = runtime();
  const results = r.json('(()=>{let out=[];for(const theme of Object.keys(THEMES).slice(0,CLASSIC_THEME_COUNT))for(const n of [20,30,40])for(const owned of [true,false]){let seed=9;const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);let core=[...PRESETS_A,...PRESETS_B].find(p=>p.theme===theme)?.core||[];const ids=buildDeck(theme,core,n,owned,rng);out.push({theme,n,owned,ids,error:validateDeck(ids,owned)});}return out})()');
  assert.equal(results.length, 96);
  for (const result of results) {
    assert.equal(result.ids.length, result.n, result.theme);
    assert.equal(new Set(result.ids).size, result.n, result.theme);
    assert.equal(result.error, '', result.theme);
    if(result.owned)assert.ok(result.ids.every(id=>id<112));
  }
});

test('preset cores and combo guide references all resolve to real cards', () => {
  const r = runtime();
  assert.equal(r.run('[...PRESETS_A,...PRESETS_B].length'), 16);
  assert.equal(r.run('[...COMBOS_A,...COMBOS_B].length'), 32);
  assert.ok(r.run('EXPANSION_PRESETS.length')>=16);
  assert.ok(r.run('EXPANSION_COMBOS.length')>=16);
  assert.deepEqual(r.json('[...PRESETS_A,...PRESETS_B,...COMBOS_A,...COMBOS_B,...EXPANSION_PRESETS,...EXPANSION_COMBOS].flatMap(x=>(x.core||x.cards).filter(name=>!cards.some(c=>c.name===name)))'), []);
});

test('winning rewards are given once and grow stage, gems, XP and points', () => {
  const r = runtime();
  r.run('createBattle(BASE_DECK,1,{},false);battle.phase="done";battle.winner="player";');
  const reward=r.json('awardBattle(()=>0)');
  assert.deepEqual({xp:reward.xp,points:reward.points,gems:reward.gems,dust:reward.dust,trial:reward.trial,boss:reward.boss}, {xp:150,points:5,gems:1220,dust:120,trial:false,boss:false});
  assert.equal(reward.offers.length,3);
  const after = r.json('profile');
  assert.equal(after.stage, 2);
  assert.equal(after.wins, 1);
  assert.equal(after.gems, 3620);
  assert.equal(after.dust,120);
  assert.deepEqual(after.pendingReward.offers,reward.offers);
  assert.equal(r.run('awardBattle()'), null);
  assert.deepEqual(r.json('profile'), after);
});

test('losing still earns limited progression; trial mode awards nothing', () => {
  const r = runtime();
  r.run('profile.xp=80;createBattle(BASE_DECK,1,{},false);battle.phase="done";battle.winner="enemy";');
  assert.deepEqual(r.json('awardBattle()'), {xp:50,points:2,gems:300,dust:40,trial:false,boss:false,offers:[]});
  assert.equal(r.run('profile.stage'), 1);
  const afterLoss = r.json('profile');
  r.run('createBattle(BASE_DECK,1,{},true);battle.phase="done";battle.winner="player";awardBattle();');
  assert.deepEqual(r.json('profile'), afterLoss);
  assert.equal(r.run('battle.reward.trial'), true);
});

test('permanent upgrades pass every former cap and do not change the active battle', () => {
  const r = runtime();
  r.run('profile.points=100;profile.hp=20;profile.power=12;profile.shield=10;profile.energy=4;createBattle(BASE_DECK,1,profile,false);');
  const original=r.json('battle.upgrades');
  for(const key of ['hp','power','shield','energy'])assert.equal(r.run('upgradeStat('+JSON.stringify(key)+',10)'),10);
  assert.deepEqual(r.json('[profile.hp,profile.power,profile.shield,profile.energy,profile.points]'),[30,22,20,14,60]);
  assert.deepEqual(r.json('battle.upgrades'),original);
  assert.equal(r.run('p.max'),120);
  assert.equal(r.run('upgradeStat("unknown")'),0);
  r.run('saveProfile();profile=loadProfile(localStorage);');
  assert.deepEqual(r.json('[profile.hp,profile.power,profile.shield,profile.energy]'),[30,22,20,14]);
});

test('bulk upgrades spend the actual available amount and max is constant-time',()=>{
 const r=runtime();r.run('profile.points=7;');assert.equal(r.run('upgradeStat("hp",10)'),7);assert.equal(r.run('profile.hp'),7);assert.equal(r.run('profile.points'),0);
 assert.equal(r.run('upgradeStat("hp",1)'),0);r.run('profile.points=100000;');assert.equal(r.run('upgradeStat("energy","max")'),100000);assert.equal(r.run('profile.energy'),100000);assert.equal(r.run('profile.points'),0);
 r.run('saveProfile();profile=loadProfile(localStorage);');assert.equal(r.run('profile.energy'),100000);
 for(const value of ['0','-1','NaN','Infinity','1.5','"10"','null','{}'])assert.equal(r.run('upgradeStat("hp",'+value+')'),0);
});

test('unrepresentable imported levels are sanitized and purchases never overflow integer precision',()=>{
 const r=runtime();r.run('profile=validateProfile({...freshProfile(),hp:Infinity,power:-1,shield:NaN,energy:12345.9,points:Number.MAX_SAFE_INTEGER});');
 assert.deepEqual(r.json('[profile.hp,profile.power,profile.shield,profile.energy]'),[0,0,0,12345]);
 r.run('profile.hp=Number.MAX_SAFE_INTEGER-2;');assert.equal(r.run('upgradeStat("hp",10)'),2);assert.equal(r.run('Number.isSafeInteger(profile.hp)'),true);assert.equal(r.run('upgradeStat("hp")'),0);
});
