'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {runtime}=require('../scripts/benchmark-presets.cjs');
function setup(){const r=runtime();r.run('profile=freshProfile();');return r;}
function hash(x){return crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');}
test('all 10883 IDs, 1039 mathematical/protected card definitions and two recipes match PR #18',()=>{
 const r=setup(),data=r.json(`(()=>{const recipes=Object.fromEntries(['numeric','confluence-scar-arithmetic'].map(k=>[k,STARTER_KIT_RECIPES[k]])),names=new Set(Object.values(recipes).flat());return {identity:cards.map(c=>[c.id,c.name]),protected:cards.filter(c=>c.theme==='numeric'||c.tags?.includes('numeric')||names.has(c.name)).map(c=>({...c,fx:c.fx.toString()})),recipes,cores:EXPANSION_CORES.filter(c=>c.theme==='numeric').map(c=>({...c,fx:c.fx.toString()})),changed:cards.filter(isRebalancedCard).map(c=>c.id),conflicts:cards.filter(c=>isRebalancedCard(c)&&(c.theme==='numeric'||c.tags?.includes('numeric')||names.has(c.name))).map(c=>c.id)};})()`);
 assert.equal(hash(data.identity),'73d3220cb59d1b3f2e1d6672292f9be2bf76b0e17e9b6cececf6a5b5b306b255');
 assert.equal(hash(data.protected),'be03509994ad5b71da8c7387b8bb97575481283f3ef31baa4d0367afb7c45ba7');
 assert.equal(hash(data.recipes),'aacd3172c3ab39445efba7fa0a0e1cae52e5ca13ca1603aaea151832bac5b702');
 assert.equal(hash(data.cores),'a80d3c520742f909ffe6a06cde0a7311b5c760a51618f2f7c524a964d5602d59');
 assert.equal(data.changed.length,100);assert.deepEqual(data.conflicts,[]);
});
test('divine is opt-in, stable and independent of the ordinary catalog and piles',()=>{
 const r=setup();
 assert.deepEqual(r.json(`(()=>{createBattle(BASE_DECK,1,{},true,BASE_DECK,123);return [p.divine??null,e.divine??null,DIVINE_CARDS.length,validDivineDeck(DIVINE_DEFAULT),validDivineDeck(Array(6).fill('genesis'))]})()`),[null,null,12,true,false]);
 const result=r.json(`(()=>{const cfg={player:DIVINE_DEFAULT,enemy:DIVINE_ENEMY};createBattle(BASE_DECK,1,{},true,BASE_DECK,123,null,null,cfg);return [p.divine.deck,e.divine.deck,p.hand,p.deck,battle.rng]})()`);
 assert.deepEqual(result,r.json(`(()=>{const cfg={player:DIVINE_DEFAULT,enemy:DIVINE_ENEMY};createBattle(BASE_DECK,1,{},true,BASE_DECK,123,null,null,cfg);return [p.divine.deck,e.divine.deck,p.hand,p.deck,battle.rng]})()`));
 assert.equal(result[0].length,6);assert.ok(result[2].every(Number.isInteger)&&result[3].every(Number.isInteger));
});
test('a real card grants grace and summons exactly once per turn; previews do not alter real state',()=>{
 const r=setup();
 r.run(`createBattle(BASE_DECK,1,{},true,BASE_DECK,123,null,null,{player:DIVINE_DEFAULT,enemy:DIVINE_ENEMY});p.divine.deck=[...DIVINE_DEFAULT.filter(x=>x!=='genesis'),'genesis'];p.divine.grace=3;p.divine.turn=p.turns;p.hand=[0,1,7];p.energy=20;`);
 const before=r.json('battle');
 r.run('chooseAI(p,e,2);');assert.deepEqual(r.json('battle'),before);
 r.run('use(p,e,0);');assert.deepEqual(r.json('[p.divine.used,p.divine.grace,p.divine.summoned]'),[['genesis'],0,true]);
 r.run('p.divine.grace=12;use(p,e,0);');assert.equal(r.json('p.divine.used.length'),1);
});
test('laws add a real cost, expire, and can be dispelled for grace',()=>{
 const r=setup();
 r.run(`createBattle(BASE_DECK,1,{},true,BASE_DECK,123,null,null,{player:DIVINE_DEFAULT,enemy:DIVINE_ENEMY});p.divine.turn=p.turns;p.hand=[0];p.played=1;p.energy=cards[0].cost;divineImpose(p,'tribute');`);
 assert.equal(r.json('canUse(p,0)'),false);assert.equal(r.json('use(p,e,0)'),false);
 r.run('p.energy++;');assert.equal(r.json('canUse(p,0)'),true);
 r.run('divineImpose(p,"repeat");p.turnTypes=[cards[0].type];p.energy=20;');assert.equal(r.json('canUse(p,0)'),false);
 r.run('divineImpose(p,"famine");');assert.equal(r.json('tacticalDrawCost(p)'),2);
 r.run('p.divine.grace=2;');assert.equal(r.json('divineDispel(p)'),true);assert.equal(r.json('p.divine.grace'),0);assert.equal(r.json('tacticalDrawCost(p)'),1);
 r.run('divineImpose(p,"silence");p.turns+=2;divineBegin(p);');assert.equal(r.json('divineLaw(p)'),null);
});
test('special state can be validated and invalid or duplicate saved IDs are rejected',()=>{
 const r=setup();r.run(fs.readFileSync(path.resolve(__dirname,'../src/battle-save.js'),'utf8'));
 r.run(`createBattle(BASE_DECK,1,{},true,BASE_DECK,123,null,null,{player:DIVINE_DEFAULT,enemy:DIVINE_ENEMY});`);
 assert.equal(r.json('validDivineState(p.divine,p.turns)'),true);
 assert.doesNotThrow(()=>r.run('validateSavedFighter(copy(p),"p")'));
 assert.throws(()=>r.run('(()=>{const x=copy(p);x.divine.deck[0]=x.divine.deck[1];validateSavedFighter(x,"p")})()'),/神域/);
 assert.throws(()=>r.run('(()=>{const x=copy(p);x.divine.grace=99;validateSavedFighter(x,"p")})()'),/神域/);
});
test('evalDeck rejects circular/conditional sources but recognizes affordable unconditional sources',()=>{
 const {evalDeck}=require('../scripts/starter-kits-design.cjs');
 const neutral={type:'攻撃',cost:1,kinds:[],give:[],isHard:false,timing:false};
 const pay={...neutral,kinds:['sin'],isHard:true};
 const producer={...neutral,type:'スペル',give:['sin']};
 const prof=[pay,producer,...Array.from({length:22},()=>({...neutral}))],deck=Array.from({length:24},(_,i)=>i),samples=[deck];
 const good=evalDeck(deck,prof,samples);
 prof[1]={...producer,kinds:['sin'],isHard:true};const circular=evalDeck(deck,prof,samples);
 prof[1]={...producer,timing:true};const timing=evalDeck(deck,prof,samples);
 assert.ok(good>circular);assert.ok(good>timing);
});
