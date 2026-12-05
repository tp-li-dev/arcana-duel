'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=path.join(__dirname,'..','src');
const sourceText=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js'].map(name=>fs.readFileSync(path.join(source,name),'utf8')).join('\n');
const CURRENT='arcana-nexus-4000-v5',PREVIOUS='arcana-nexus-400-v1',LEGACY='arcana-ascension-1';
function runtime(initial={}){
 const data=new Map(Object.entries(initial));
 const localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)};
 const context=vm.createContext({console,localStorage});
 vm.runInContext(sourceText+'\ninitializeCatalog();profile=freshProfile();',context);
 return{data,run:code=>vm.runInContext(code,context),json:code=>JSON.parse(vm.runInContext('JSON.stringify(('+code+'))',context))};
}
function oldProfile(){return{format:'arcana400',version:1,xp:1234,stage:14,wins:13,points:7,hp:8,power:5,shield:3,energy:2,gems:456,dust:789,pity:37,totalPulls:137,owned:[...Array.from({length:112},(_,i)=>i),112,180,255,399],decks:[{id:'deck-keep-one',name:'毒と記憶',cards:[...Array.from({length:19},(_,i)=>i),112,399]},{id:'deck-keep-two',name:'保存した血の契約',cards:[...Array.from({length:20},(_,i)=>i+20),180,255]}],activeDeck:'deck-keep-two',history:[{id:399,isNew:false,dust:150,rarity:'legend'}],settings:{speed:750}};}

test('400-card save migrates progress and deck identities, grants 800 once and brings old pity to the next guaranteed UR',()=>{
 const before=oldProfile(),raw=JSON.stringify(before),r=runtime({[PREVIOUS]:raw});
 r.run('profile=loadProfile(localStorage);');const after=r.json('profile');
 for(const key of ['xp','stage','wins','points','hp','power','shield','energy','dust','totalPulls'])assert.equal(after[key],before[key],key);
 assert.equal(after.gems,before.gems+800);assert.equal(after.pity,19);assert.equal(after.acquisitionGift,true);
 assert.deepEqual(after.owned,before.owned);assert.deepEqual(after.decks,before.decks);assert.equal(after.activeDeck,before.activeDeck);
 assert.equal(after.settings.speed,750);assert.equal(after.settings.theme,'auto');assert.equal(after.history[0].id,399);
 assert.equal(after.format,'arcana4000');assert.equal(after.version,5);assert.match(r.run('migrationNotice'),/引き継ぎ/);
 assert.equal(r.data.get(PREVIOUS),raw);assert.equal(r.run('saveProfile()'),true);assert.equal(r.data.get(PREVIOUS),raw);
 assert.deepEqual(JSON.parse(r.data.get(CURRENT)),after);
});

test('v1 JSON import preserves the same owned cards and deck slot order',()=>{
 const r=runtime(),old=oldProfile();const actual=r.json('validateProfile('+JSON.stringify(old)+')');
 assert.deepEqual(actual.owned,old.owned);assert.deepEqual(actual.decks,old.decks);assert.equal(actual.activeDeck,old.activeDeck);assert.equal(actual.gems,1256);
 assert.equal(actual.format,'arcana4000');assert.equal(actual.version,5);
});

test('current save takes precedence over both previous generations',()=>{
 const r=runtime({[PREVIOUS]:JSON.stringify(oldProfile()),[LEGACY]:JSON.stringify({xp:9000,stage:90,deck:Array.from({length:20},(_,i)=>i)})});
 r.run('profile.stage=3;profile.gems=23;profile.owned.push(3999);profile.settings.theme="light";saveProfile();profile=loadProfile(localStorage);');
 assert.equal(r.run('profile.stage'),3);assert.equal(r.run('profile.gems'),23);assert.equal(r.run('isOwned(3999)'),true);assert.equal(r.run('profile.settings.theme'),'light');
});

test('corrupt current save falls back to intact old save and preserves both recovery sources',()=>{
 const before=oldProfile(),raw=JSON.stringify(before),r=runtime({[CURRENT]:'{broken-new',[PREVIOUS]:raw});
 r.run('profile=loadProfile(localStorage);');assert.equal(r.data.get(CURRENT+'-recovery'),'{broken-new');
 assert.deepEqual(r.json('profile.decks'),before.decks);assert.equal(r.run('profile.gems'),1256);assert.equal(r.data.get(PREVIOUS),raw);
 r.run('saveProfile();');assert.equal(JSON.parse(r.data.get(CURRENT)).format,'arcana4000');assert.equal(r.data.get(PREVIOUS),raw);
});

test('corrupt 400-card save still falls back to Ascension and retains its recovery copy',()=>{
 const old={xp:420,stage:5,wins:4,points:2,hp:3,power:1,shield:1,energy:0,deck:Array.from({length:25},(_,i)=>i)};
 const r=runtime({[PREVIOUS]:'{broken-old',[LEGACY]:JSON.stringify(old)});r.run('profile=loadProfile(localStorage);');
 assert.equal(r.data.get(PREVIOUS+'-recovery'),'{broken-old');assert.equal(r.run('profile.xp'),420);assert.deepEqual(r.json('activeDeck().cards'),old.deck);
 assert.equal(r.data.get(LEGACY),JSON.stringify(old));
});

test('last card 3999 remains valid through crafting, deck saving and export-import roundtrip',()=>{
 const r=runtime();r.run('profile.dust=10000;craftCard(3999);activeDeck().cards=[...BASE_DECK.slice(0,19),3999];saveProfile();profile=validateProfile(JSON.parse(localStorage.getItem(SAVE_KEY)));');
 assert.equal(r.run('isOwned(3999)'),true);assert.ok(r.json('activeDeck().cards').includes(3999));assert.equal(r.run('validateDeck(activeDeck().cards)'), '');
 assert.equal(r.run('profile.dust'),10000-r.run('RARITIES[cards[3999].rarity].craft'));
 assert.equal(r.run('validIDs([399,400,3999,4000]).join(",")'),'399,400,3999');
});

test('auto, dark and light preferences survive actual saved JSON roundtrips',()=>{
 const r=runtime();for(const theme of ['auto','dark','light']){r.run('profile.settings={speed:180,theme:'+JSON.stringify(theme)+'};saveProfile();profile=loadProfile(localStorage);');assert.deepEqual(r.json('profile.settings'),{speed:180,theme,handLayout:"fan",confirmEndTurn:true,collectionLayout:"cards"});}
 assert.deepEqual(r.json('(()=>{const raw=freshProfile();raw.settings={speed:500,theme:"pink"};return validateProfile(raw).settings})()'),{speed:450,theme:'auto',handLayout:'fan',confirmEndTurn:true,collectionLayout:'cards'});
});

test('unsupported format-version pairs are rejected without discarding an existing profile',()=>{
 const r=runtime(),before=r.json('profile');for(const [format,version] of [['arcana400',2],['arcana4000',1],['arcana4000',99],['another-game',2]])assert.throws(()=>r.run('validateProfile({...freshProfile(),format:'+JSON.stringify(format)+',version:'+version+'})'));
 assert.deepEqual(r.json('profile'),before);
});

test('every banner-set pair supplies every advertised rarity',()=>{
 const r=runtime();const missing=r.json('(()=>{const missing=[];for(const set of ["all","original","expansion"])for(const theme of Object.keys(THEMES).slice(0,CLASSIC_THEME_COUNT))for(const rarity of Object.keys(RARITIES).filter(k=>k!=='mythic')){if(!cards.some(c=>c.id>=112&&c.theme===theme&&c.rarity===rarity&&(set==="all"||set==="original"&&c.id<400||set==="expansion"&&c.id>=400)))missing.push({set,theme,rarity});}return missing})()');
 assert.deepEqual(missing,[]);
});

test('all advertised rarity ranges work in original, expansion and combined gacha sets',()=>{
 const r=runtime();for(const set of ['all','original','expansion'])for(const [roll,rarity] of [[0,'normal'],[.6,'rare'],[.8,'epic'],[.99,'legend']]){
  r.run('profile=freshProfile();');const draw=r.json('gachaDraw(1,"all",()=>'+roll+','+JSON.stringify(set)+')[0]');
  assert.equal(draw.rarity,rarity);assert.equal(r.run('profile.gems'),2350);assert.ok(draw.id>=112&&draw.id<4000);
  if(set==='original')assert.ok(draw.id<400);if(set==='expansion')assert.ok(draw.id>=400);
 }
});

test('ten-pull SR guarantee stays in the focused theme while completed N pools fall back to other unowned cards in the selected set',()=>{
 const r=runtime();for(const set of ['all','original','expansion']){
  r.run('profile=freshProfile();');const draws=r.json('gachaDraw(10,"shield",()=>0,'+JSON.stringify(set)+')');
  assert.equal(draws.length,10);assert.equal(draws.at(-1).rarity,'epic');assert.equal(r.run('profile.gems'),2000);
  const focusCount=r.run('cards.filter(c=>c.id>=112&&c.theme==="shield"&&c.rarity==="normal"&&('+JSON.stringify(set)+'==="all"||'+JSON.stringify(set)+'==="original"&&c.id<400||'+JSON.stringify(set)+'==="expansion"&&c.id>=400)).length');
  for(const [index,draw]of draws.entries()){assert.equal(draw.isNew,true);if(index<focusCount||index===9)assert.equal(r.run('cards['+draw.id+'].theme'),'shield');else assert.notEqual(r.run('cards['+draw.id+'].theme'),'shield');if(set==='original')assert.ok(draw.id<400);if(set==='expansion')assert.ok(draw.id>=400);}
 }
});

test('20-pull UR pity remains in the selected pool and carries between set switches',()=>{
 const r=runtime();for(const set of ['all','original','expansion']){
  r.run('profile=freshProfile();profile.pity=19;');const draw=r.json('gachaDraw(1,"charge",()=>0,'+JSON.stringify(set)+')[0]');
  assert.equal(draw.rarity,'legend');assert.equal(r.run('profile.pity'),0);assert.equal(r.run('cards['+draw.id+'].theme'),'charge');
  if(set==='original')assert.ok(draw.id<400);if(set==='expansion')assert.ok(draw.id>=400);
 }
 r.run('profile=freshProfile();profile.pity=18;gachaDraw(1,"all",()=>0,"original");');assert.equal(r.run('profile.pity'),19);
 const switched=r.json('gachaDraw(1,"all",()=>0,"expansion")[0]');assert.equal(switched.rarity,'legend');assert.ok(switched.id>=400);assert.equal(r.run('profile.pity'),0);
});

test('invalid set names reject before spending gems or touching pity',()=>{
 const r=runtime(),before=r.json('profile');assert.throws(()=>r.run('gachaDraw(10,"all",()=>0,"typo")'),/セット/);assert.deepEqual(r.json('profile'),before);
});

test('expanded random deck generation can be capped to old cards and respects ownership',()=>{
 const r=runtime();const oldOnly=r.json('buildDeck("charge",[],30,false,()=>.25,400)');assert.equal(oldOnly.length,30);assert.ok(oldOnly.every(id=>id<400));assert.equal(new Set(oldOnly).size,30);
 r.run('profile.owned.push(3999);');const owned=r.json('buildDeck("energy",[cards[3999].name],30,true,()=>.25)');assert.ok(owned.includes(3999));assert.equal(r.run('validateDeck('+JSON.stringify(owned)+')'),'');
});

test('v5 preserves old v3 and v2 keys, all existing progress and large upgrade levels',()=>{
 const r=runtime();r.run('const previous={...freshProfile(),version:3,gems:17,points:500,hp:120,power:250,shield:1000,energy:100,claimedKits:["poison"]};delete previous.kitRevisions;localStorage.setItem(PREVIOUS_SAVE_KEY,JSON.stringify(previous));localStorage.setItem(EARLIER_SAVE_KEY,JSON.stringify({...previous,version:2,gems:9999}));profile=loadProfile(localStorage);');
 const oldV3=r.data.get('arcana-nexus-4000-v3'),oldV2=r.data.get('arcana-nexus-4000-v2');
 assert.deepEqual(r.json('[profile.version,profile.gems,profile.points,profile.hp,profile.power,profile.shield,profile.energy]'),[5,17,500,120,250,1000,100]);
 assert.equal(r.run('getStarterKitStatus().upgradeAvailable'),1);
 r.run('saveProfile();upgradeStat("hp","max");profile=loadProfile(localStorage);');assert.equal(r.run('profile.hp'),620);assert.equal(r.run('profile.points'),0);
 assert.equal(r.data.get('arcana-nexus-4000-v3'),oldV3);assert.equal(r.data.get('arcana-nexus-4000-v2'),oldV2);
 r.data.set('arcana-nexus-4000-v3',JSON.stringify({...JSON.parse(oldV3),hp:20,gems:8888}));r.run('profile=loadProfile(localStorage);');assert.equal(r.run('profile.hp'),620);assert.equal(r.run('profile.gems'),17);
});

test('v2 imports and fallback loads continue to work without an intermediate v3 save',()=>{
 const r=runtime();r.run('const older={...freshProfile(),version:2,gems:6,points:9};delete older.journey;delete older.kitRevisions;localStorage.setItem(EARLIER_SAVE_KEY,JSON.stringify(older));profile=loadProfile(localStorage);');
 assert.equal(r.run('profile.version'),5);assert.equal(r.run('profile.gems'),6);assert.equal(r.run('profile.points'),9);assert.equal(r.run('saveProfile()'),true);assert.ok(r.data.has(CURRENT));assert.ok(r.data.has('arcana-nexus-4000-v2'));
});
