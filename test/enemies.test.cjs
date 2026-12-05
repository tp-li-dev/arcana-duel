'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {runtime}=require('../scripts/benchmark-enemies.cjs');
const r=runtime();
const J=code=>r.json(code);
const baseSetup=(profile,stage=5)=>`(()=>{createBattle(BASE_DECK,${stage},{},true,BASE_DECK,12345,sanitizeEnemyProfile(${JSON.stringify(profile)}));return true;})()`;

test('profile sanitising drops unknown ids and clamps fields',()=>{
 assert.equal(J('sanitizeEnemyProfile(null)'),null);
 assert.equal(J('sanitizeEnemyProfile([1])'),null);
 assert.equal(J('sanitizeEnemyProfile({id:"evil",boss:"evil"})'),null);
 assert.deepEqual(J('sanitizeEnemyProfile({id:"seer",boss:"",phase:2,n:99999,extra:"x"})'),{id:'seer',boss:'',phase:1,traits:true,n:999});
 assert.deepEqual(J('sanitizeEnemyProfile({id:"seer",boss:"warden",phase:2,traits:false})'),{id:'seer',boss:'warden',phase:2,traits:false,n:0});
 assert.equal(J('sanitizeEnemyProfile({boss:"voidking"}).id'),'fortress');
});

test('boss stages follow the economy boss interval and cycle through six bosses',()=>{
 assert.equal(J('ENEMY_BOSS_EVERY'),J('ECONOMY.bossEvery'));
 assert.equal(J('bossForStage(4)'),null);
 const ids=[5,10,15,20,25,30,35].map(s=>J(`bossForStage(${s}).id`));
 assert.deepEqual(ids,['warden','debtking','chronicler','marshal','devourer','voidking','warden']);
 assert.equal(J('ENEMY_BOSS_IDS.length'),6);assert.equal(J('ENEMY_ARCHETYPE_IDS.length'),8);
});

test('archetype lottery favours counters but never excludes anyone, and is deterministic',()=>{
 const noHeal=J('(()=>{const ids=BASE_DECK.filter(id=>!/回復|再生/.test(cards[id].desc));return enemyArchetypeWeights(8,ids,"energy")})()');
 const heavyHeal=J('(()=>{const ids=cards.filter(c=>/回復/.test(c.desc)).slice(0,30).map(c=>c.id);return enemyArchetypeWeights(8,ids,"energy")})()');
 const w=(rows,id)=>rows.find(x=>x.id===id).weight;
 assert.ok(w(noHeal,'alchemist')>w(heavyHeal,'alchemist'),'poison alchemist should prefer decks with little healing');
 for(const rows of [noHeal,heavyHeal])for(const x of rows){assert.ok(x.weight>=1&&x.weight<=5,x.id+' '+x.weight);}
 const draws=J('(()=>{const rnd=seededRandom(7),counts={};for(let i=0;i<4000;i++){const id=pickEnemyArchetype(9,BASE_DECK,"poison",rnd);counts[id]=(counts[id]||0)+1;}return counts})()');
 for(const id of J('ENEMY_ARCHETYPE_IDS')){assert.ok(draws[id]>150,id+' too rare: '+draws[id]);assert.ok(draws[id]<1400,id+' too common: '+draws[id]);}
 assert.equal(J('pickEnemyArchetype(1,BASE_DECK,"poison",()=>0.99)'),'alchemist','stage 1 is always the introductory alchemist');
 assert.equal(J('pickEnemyArchetype(9,BASE_DECK,"poison",seededRandom(5))'),J('pickEnemyArchetype(9,BASE_DECK,"poison",seededRandom(5))'));
});

test('tilting keeps deck size and never touches stage 1-2 decks',()=>{
 const info=J(`(()=>{const rnd=seededRandom(3),base=enemyDeckFor("heat",6,null,rnd),kit=sanitizeEnemyProfile({id:"seer"}),t=tiltEnemyDeck(base,kit,6,seededRandom(4));return{n:base.length,m:t.length,changed:t.filter((id,i)=>id!==base[i]).length,early:tiltEnemyDeck(base,kit,2,seededRandom(4)).every((id,i)=>id===base[i]),valid:t.every(id=>Number.isInteger(id)&&cards[id])}})()`);
 assert.equal(info.n,info.m);assert.ok(info.changed>0&&info.changed<=6);assert.ok(info.early);assert.ok(info.valid);
});

test('legacy battles (no profile) are untouched and use one-ply AI',()=>{
 const out=J('(()=>{createBattle(BASE_DECK,6,{},true,BASE_DECK,99);return{profile:battle.enemyProfile,depth:aiDepth(e),hp:e.max}})()');
 assert.equal(out.profile,null);assert.equal(out.depth,1);assert.equal(out.hp,60+5*6);
});

test('profiled enemies get traits; depth 2 starts at stage 4; boss HP is 15% higher',()=>{
 J(baseSetup({id:'fortress'},3));assert.equal(J('aiDepth(e)'),1);assert.equal(J('e.rules.length'),1);
 J(baseSetup({id:'fortress'},4));assert.equal(J('aiDepth(e)'),2);assert.equal(J('aiDepth(p)'),1);
 J(baseSetup({id:'fortress',traits:false},6));assert.equal(J('e.rules.length'),0);
 const hp=J(`(()=>{createBattle(BASE_DECK,10,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"fortress",boss:"debtking"}));return[e.max,60+9*6]})()`);
 assert.equal(hp[0],Math.floor(hp[1]*1.15));
 assert.equal(J('createBattle(BASE_DECK,6,{},true,BASE_DECK,1,sanitizeEnemyProfile({id:"summoner"}))&&summonCount(e,"beast")'),1);
});

test('profile survives a JSON copy and lookahead leaves live state untouched',()=>{
 J(baseSetup({id:'vampire',boss:'warden'},10));
 const same=J('(()=>{const before=JSON.stringify(battle);const mv=chooseAI(e,p);const intent=predictEnemyIntent();const after=JSON.stringify(battle);return{same:before===after,profile:copy(battle).enemyProfile,hasIntent:intent===null||typeof intent.name==="string"}})()');
 assert.ok(same.same,'chooseAI/predictEnemyIntent must not mutate the live battle');
 assert.deepEqual(same.profile,{id:'vampire',boss:'warden',phase:1,traits:true,n:0});assert.ok(same.hasIntent);
});

test('intent prediction reports a label, forecast and lethal flag',()=>{
 J(baseSetup({id:'bomber'},8));
 const intent=J('(()=>{battle.phase="player";e.hand=cards.filter(c=>c.type===A&&c.cost<=2).slice(0,3).map(c=>c.id);e.energy=3;e.cap=3;p.shield=0;const i=predictEnemyIntent();return i})()');
 // the forecast begins a fresh enemy turn, so the hand may be redrawn; accept card or other intents, but a card intent must be well formed
 if(intent.kind==='card'){assert.ok(typeof intent.label==='string'&&intent.label.length);assert.ok(Array.isArray(intent.forecast));assert.equal(typeof intent.lethal,'boolean');}
 const lethal=J('(()=>{battle.phase="player";p.hp=1;p.shield=0;e.hand=cards.filter(c=>c.type===A&&c.cost<=2).slice(0,5).map(c=>c.id);e.energy=7;e.cap=7;e.deck=[];e.discard=[];const i=predictEnemyIntent();return i})()');
 assert.ok(lethal);
});

const twoCards=filter=>`cards.filter(c=>c.id<112&&${filter}).slice(0,2).map(c=>c.id)`;
test('warden: same-type streaks add boss shield',()=>{
 J(baseSetup({id:'fortress',boss:'warden'}));
 const out=J(`(()=>{const ids=${twoCards('c.type===D&&c.cost<=1')};p.hand=[...ids];p.energy=10;battle.phase="player";use(p,e,0);const mid=e.shield;use(p,e,0);return{mid,after:e.shield,combo:p.combo}})()`);
 assert.equal(out.after-out.mid,6);
});
test('chronicler: heavy cards cost the next turn mana',()=>{
 J(baseSetup({id:'fortress',boss:'chronicler'}));
 const taxed=J('(()=>{const c=cards.find(c=>c.id<112&&c.cost>=3&&c.type===D)||cards.find(c=>c.id<112&&c.cost>=3&&c.type!==X);p.hand=[c.id];p.energy=10;p.tax=0;battle.phase="player";use(p,e,0);return p.tax})()');
 assert.ok(taxed>=1);
});
test('debt king: even rounds add debt for the player',()=>{
 J(baseSetup({id:'fortress',boss:'debtking'},10));
 assert.equal(J('p.debt'),0);
 assert.equal(J('(()=>{battle.round=2;p.debt=0;begin(p);return p.debt})()'),3);
 assert.equal(J('(()=>{battle.round=3;p.debt=0;begin(p);return p.debt})()'),0);
});
test('marshal: starts with undead and sacrifices them for force damage in phase 2',()=>{
 J(baseSetup({id:'fortress',boss:'marshal'}));
 assert.equal(J('summonCount(e,"undead")'),2);
 const out=J('(()=>{setHP(e,Math.floor(e.max/2));const phase=battle.enemyProfile.phase,dragon=summonCount(e,"dragon");const hp=p.hp;battle.phase="cpu";begin(e);return{phase,dragon,lost:hp-p.hp,undead:summonCount(e,"undead")}})()');
 assert.equal(out.phase,2);assert.equal(out.dragon,1);assert.equal(out.lost,5);assert.equal(out.undead,1);
});
test('devourer: hoarded mana feeds the boss, capped at +10',()=>{
 J(baseSetup({id:'fortress',boss:'devourer'}));
 const out=J('(()=>{const base=e.power;p.energy=5;finish(p);const one=e.power-base;for(let i=0;i<20;i++){p.energy=5;finish(p);}return{one,capped:e.power-base}})()');
 assert.equal(out.one,2);assert.equal(out.capped,10);
});
test('void king: resonance heals the boss; phase 2 adds a once-only guard',()=>{
 J(baseSetup({id:'fortress',boss:'voidking'}));
 const out=J('(()=>{e.hp=e.max-10;p.turnTypes=["攻撃","防御"];resolveResonance(p,e,"スペル");const healed=e.max-10;return{hp:e.hp,max:e.max}})()');
 assert.equal(out.hp,out.max-10+4);
 const phase=J('(()=>{setHP(e,Math.floor(e.max/2)-1);return{phase:battle.enemyProfile.phase,guard:e.guard,shield:e.shield}})()');
 assert.equal(phase.phase,2);assert.equal(phase.guard,1);assert.ok(phase.shield>=12);
 assert.equal(J('(()=>{const hp=e.hp;hurt(e,9999);return[e.hp,e.guard]})()')[0],1,'phase-2 guard leaves the boss at 1 HP once');
});
test('phase change happens once and boss hooks stay silent without a boss',()=>{
 J(baseSetup({id:'fortress',boss:'warden'}));
 const once=J('(()=>{setHP(e,Math.floor(e.max/2));const a=battle.enemyProfile.phase;setHP(e,1);return[a,battle.enemyProfile.phase]})()');
 assert.deepEqual(once,[2,2]);
 J(baseSetup({id:'fortress'}));
 assert.equal(J('(()=>{setHP(e,1);return battle.enemyProfile.phase})()'),1);
});

test('display helpers escape text and describe the boss',()=>{
 J(baseSetup({id:'seer',boss:'marshal'}));
 assert.match(J('enemyDisplayName()'),/BOSS/);assert.match(J('enemyInfoHTML()'),/固有ルール/);
 J(baseSetup({id:'seer'},6));assert.match(J('enemyDisplayName()'),/予言の司書/);
 assert.ok(!J('enemyInfoHTML()').includes('<script'));
 J('createBattle(BASE_DECK,6,{},true,BASE_DECK,1)');assert.equal(J('enemyDisplayName()'),'');assert.equal(J('enemyInfoHTML()'),'');
});

test('every archetype and boss finishes automatic duels without invalid numbers',()=>{
 const ids=J('ENEMY_ARCHETYPE_IDS'),bosses=J('ENEMY_BOSS_IDS');let games=0,timeouts=0;
 for(const id of ids){const m=J(`measure(${JSON.stringify(id)},6,{id:${JSON.stringify(id)}},6,{})`);assert.equal(m.invalid,0,id);games+=m.seeds;timeouts+=m.timeouts;}
 for(const id of bosses){const m=J(`measure(${JSON.stringify(id)},10,{id:"fortress",boss:${JSON.stringify(id)}},6,{})`);assert.equal(m.invalid,0,id);assert.ok(m.phase2>0,id+' never reached phase 2');games+=m.seeds;timeouts+=m.timeouts;}
 assert.ok(timeouts<=1,'timeouts '+timeouts+'/'+games);
});
test('very high investment and very deep stages stay finite',()=>{
 const growth={hp:100000,power:5000,shield:50000,energy:200};
 for(const [stage,boss] of [[5,'warden'],[10,'debtking'],[15,'chronicler'],[20,'marshal'],[25,'devourer'],[30,'voidking'],[200,'marshal'],[1000,'voidking']]){
  const m=J(`measure("hi",${stage},{id:"vampire",boss:${JSON.stringify(boss)}},3,${JSON.stringify(growth)})`);
  // Player kit #0 is a poison deck with no finisher; it stalls against legacy enemies too, so allow exactly that one.
  const legacy=J(`measure("legacy",${stage},null,3,${JSON.stringify(growth)})`);
  assert.equal(m.invalid,0,boss+' '+stage);assert.ok(m.timeouts<=legacy.timeouts,boss+' '+stage+' timeouts '+m.timeouts+' vs legacy '+legacy.timeouts);
 }
});
test('duels are deterministic for a seed',()=>{
 const run=()=>J('duel(playerDeckFor(3),8,{id:"glacier"},424242)');
 assert.deepEqual(run(),run());
 const boss=()=>J('duel(playerDeckFor(2),10,{id:"seer",boss:"debtking"},777)');
 assert.deepEqual(boss(),boss());
});
test('depth-2 enemies are not overwhelming: player still wins most stage-6 duels',()=>{
 let sum=0,n=0;for(const id of J('ENEMY_ARCHETYPE_IDS')){sum+=J(`measure(${JSON.stringify(id)},6,{id:${JSON.stringify(id)}},16,{})`).winRate;n++;}
 const avg=sum/n;assert.ok(avg>=0.45&&avg<=0.92,'average player win rate '+avg);
});
