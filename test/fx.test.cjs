'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','src/fx.js'),'utf8');
// No DOM, no storage: the pure logic must load and run on its own.
const ctx=vm.createContext({console,Date,Math,Number,Array,Object,JSON,Set});
vm.runInContext(source+';globalThis.api={fxNormalizeSettings,fxClamp01,fxTimeScale,fxSnapshot,fxDetectEvents,fxPullHighlights,fxGain,FX_SPEEDS};',ctx);
const api=ctx.api;
const side=(o={})=>({poison:0,weak:0,vuln:0,freeze:0,debt:0,bomb:0,heat:0,frost:0,tax:0,hp:60,shield:0,energy:3,minions:0,turns:1,played:0,combo:0,resonated:false,last:null,...o});
const snap=(p,e,extra={})=>({phase:'player',winner:'',stage:1,trial:false,round:1,f:{p:side(p),e:side(e)},...extra});
const cardList=[{type:'攻撃',desc:'8ダメージ'},{type:'呪い',desc:'敵に強制ダメージ12'},{type:'スペル',desc:'回復'}];
const kinds=events=>Array.from(events,e=>e.kind);
const empty=events=>assert.equal(events.length,0);

test('settings are validated and normalized',()=>{
 assert.deepEqual({...api.fxNormalizeSettings(null)},{effects:'full',speed:1,sfx:0.5,bgm:0,skip100:false});
 const s=api.fxNormalizeSettings({effects:'weird',speed:7,sfx:9,bgm:-3,skip100:'yes'});
 assert.equal(s.effects,'full');assert.equal(s.speed,1);assert.equal(s.sfx,1);assert.equal(s.bgm,0);assert.equal(s.skip100,false);
 assert.equal(api.fxNormalizeSettings({sfx:NaN,bgm:Infinity}).sfx,0.5);
 assert.equal(api.fxNormalizeSettings({},true).effects,'light');
 assert.equal(api.fxNormalizeSettings({effects:'off'},true).effects,'off');
 assert.equal(api.fxNormalizeSettings({speed:1.5,skip100:true}).skip100,true);
 assert.equal(api.fxNormalizeSettings([]).effects,'full');
});
test('volume is clamped and capped',()=>{
 assert.equal(api.fxClamp01('abc',0.3),0.3);assert.equal(api.fxClamp01(5),1);assert.equal(api.fxClamp01(-1),0);
 assert.ok(api.fxGain(1)<=0.35&&api.fxGain(2)<=0.35&&api.fxGain(-4)===0);
 assert.equal(api.fxTimeScale({speed:2}),0.5);assert.equal(api.fxTimeScale({speed:99}),1);
});
test('snapshot tolerates missing and non-finite fields',()=>{
 assert.equal(api.fxSnapshot(null,{},{}),null);
 const s=api.fxSnapshot({phase:'player',round:2},{hp:NaN,poison:Infinity,last:'x'},{hp:10});
 assert.equal(s.f.p.hp,0);assert.equal(s.f.p.poison,0);assert.equal(s.f.p.last,null);assert.equal(s.f.e.hp,10);
});
test('an attack is detected as damage to the target',()=>{
 const ev=api.fxDetectEvents(snap({},{}),snap({played:1,last:0,energy:2},{hp:52}),cardList);
 assert.deepEqual(kinds(ev),['cast','attack']);assert.equal(ev[1].side,'e');
});
test('forced damage, heal, shield, status, summon and sacrifice are told apart',()=>{
 let ev=api.fxDetectEvents(snap({},{}),snap({played:1,last:1},{hp:48}),cardList);assert.equal(ev[1].kind,'force');
 ev=api.fxDetectEvents(snap({hp:30},{}),snap({hp:40,played:1,last:2},{}),cardList);assert.ok(kinds(ev).includes('heal'));
 ev=api.fxDetectEvents(snap({},{}),snap({shield:8,played:1,last:2},{}),cardList);assert.ok(kinds(ev).includes('shield'));
 ev=api.fxDetectEvents(snap({},{}),snap({played:1,last:2},{poison:3}),cardList);const st=ev.find(e=>e.kind==='status');assert.equal(st.side,'e');assert.equal(st.sub,'poison');
 ev=api.fxDetectEvents(snap({},{}),snap({played:1,last:2,minions:2},{}),cardList);assert.equal(ev.find(e=>e.kind==='summon').n,2);
 ev=api.fxDetectEvents(snap({minions:3},{}),snap({played:1,last:2,minions:1},{}),cardList);assert.equal(ev.find(e=>e.kind==='sacrifice').n,2);
 ev=api.fxDetectEvents(snap({},{}),snap({played:1,last:2,hp:50},{}),cardList);assert.equal(ev.find(e=>e.kind==='force').side,'p','self damage is shown on the caster');
});
test('a big mana release, resonance and combos get dedicated events',()=>{
 const ev=api.fxDetectEvents(snap({energy:9},{}),snap({energy:1,played:1,last:0,resonated:true,combo:3},{hp:40}),cardList);
 assert.ok(kinds(ev).includes('burst')&&kinds(ev).includes('resonance')&&kinds(ev).includes('combo'));
 assert.equal(ev.find(e=>e.kind==='burst').power,8/12);
 assert.ok(!kinds(api.fxDetectEvents(snap({energy:5},{}),snap({energy:3,played:1,last:0},{}),cardList)).includes('burst'),'small spends are not a release');
});
test('turn changes and untouched state emit nothing',()=>{
 empty(api.fxDetectEvents(snap({played:3,last:0},{}),snap({turns:2,played:0},{}),cardList));
 empty(api.fxDetectEvents(snap({},{}),snap({},{}),cardList));
 empty(api.fxDetectEvents(null,snap({},{}),cardList));
 // poison tick at turn start must not look like a card
 empty(api.fxDetectEvents(snap({},{}),snap({turns:2,hp:55},{}),cardList));
 // a fresh battle (turns going backwards) is ignored
 empty(api.fxDetectEvents(snap({turns:5,played:2,last:0},{}),snap({turns:1,played:1,last:0},{hp:50}),cardList));
});
test('the CPU side is detected too',()=>{
 const ev=api.fxDetectEvents(snap({},{}),snap({hp:53},{played:1,last:0}),cardList);
 assert.equal(ev[0].side,'e');assert.equal(ev.find(e=>e.kind==='attack').side,'p');
});
test('end of battle: victory, boss, defeat, draw, and no boss in trial',()=>{
 const end=(winner,extra)=>api.fxDetectEvents(snap({},{}),snap({},{},{phase:'done',winner,...extra}),cardList,5);
 assert.deepEqual(kinds(end('player',{stage:3})),['victory']);
 assert.deepEqual(kinds(end('player',{stage:5})),['boss']);
 assert.deepEqual(kinds(end('player',{stage:5,trial:true})),['victory']);
 assert.deepEqual(kinds(end('enemy')),['defeat']);
 assert.deepEqual(kinds(end('draw')),['draw']);
 empty(api.fxDetectEvents(snap({},{},{phase:'done',winner:'player'}),snap({},{},{phase:'done',winner:'player'}),cardList));
});
test('summon highlights keep UR first and never invent cards',()=>{
 const r=(rarity,id)=>({rarity,id,isNew:true});
 assert.equal(api.fxPullHighlights([r('normal',1),r('rare',2)],10).length,0);
 assert.equal(api.fxPullHighlights([r('epic',1),r('legend',2)],10).length,1);
 assert.equal(api.fxPullHighlights([r('legend',2)],1)[0].id,2);
 assert.equal(api.fxPullHighlights(Array.from({length:30},(_,i)=>r('legend',i)),100).length,8);
 assert.equal(api.fxPullHighlights([r('epic',1)],10).length,1);
 assert.equal(api.fxPullHighlights([r('epic',1)],5).length,0);
 assert.equal(api.fxPullHighlights(null,10).length,0);
});
