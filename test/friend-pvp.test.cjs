'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {runtime}=require('../scripts/draw-analysis.cjs');
const source=fs.readFileSync(path.resolve(__dirname,'../src/friend-pvp.js'),'utf8');
function setup(){const r=runtime();r.run(source);return r;}
test('both seats are deterministic, equal investment, existing battle and profile isolated',()=>{
 const r=setup();
 const result=r.json(`(()=>{createBattle(BASE_DECK,5,{hp:2,energy:3},false,BASE_DECK,7);const solo=JSON.stringify(battle),saved=JSON.stringify(profile),a=friendCreate([BASE_DECK,BASE_DECK],123),b=friendCreate([BASE_DECK,BASE_DECK],123);
 return {same:friendHash(a)===friendHash(b),solo:solo===JSON.stringify(battle),profile:saved===JSON.stringify(profile),first:friendTurn(a),hp:[a.p.hp,a.e.hp],power:[a.p.power,a.e.power]};})()`);
 assert.deepEqual(result,{same:true,solo:true,profile:true,first:1,hp:[60,60],power:[0,0]});
});
test('play, hold, end and refill synchronize through validated action packets',()=>{
 const r=setup();
 const result=r.json(`(()=>{let a=friendCreate([BASE_DECK,BASE_DECK],124),b=copy(a);const act=x=>{const seat=friendTurn(a),{next,packet}=friendActionPacket(a,seat,x);a=next;b=friendReceiveAction(b,packet,seat);if(friendHash(a)!==friendHash(b))throw Error('desync');};
 act({kind:'hold',index:0});act({kind:'end'});act({kind:'hold',index:0});act({kind:'end'});
 const kept=a.p.hand.length,held=a.p.carried.length,round=a.round;
 const index=a.p.hand.findIndex(id=>cards[id].cost<=a.p.energy&&id!==42);
 if(index>=0)act({kind:'play',index});if(a.phase!=='done'&&a.p.energy>=1&&a.p.hand.length<9)act({kind:'draw'});
 return {round,held,kept,seq:a.seq,same:friendHash(a)===friendHash(b)};})()`);
 assert.equal(result.round,2);assert.equal(result.held,1);assert.equal(result.kept,5);assert.ok(result.seq>=5);assert.equal(result.same,true);
});
test('invalid deck, out-of-turn move, invalid index, replay, wrong seat and tampering fail without mutating state',()=>{
 const r=setup();r.run('var a=friendCreate([BASE_DECK,BASE_DECK],124),initial=friendHash(a);var tx=friendActionPacket(a,0,{kind:"end"});');
 assert.throws(()=>r.run('friendCreate([Array(20).fill(0),BASE_DECK],123)'),/設定/);
 assert.throws(()=>r.run('friendApply(a,1,{kind:"play",index:0})'),/ターン/);
 assert.throws(()=>r.run('friendApply(a,0,{kind:"play",index:99})'),/不正/);
 assert.throws(()=>r.run('friendApply(a,0,{kind:"play",index:8})'),/実行/);
 assert.throws(()=>r.run('friendReceiveAction(a,{...tx.packet,after:"bad"},0)'),/同期/);
 assert.throws(()=>r.run('friendReceiveAction(a,tx.packet,1)'),/同期/);
 assert.throws(()=>r.run('friendReceiveAction(tx.next,tx.packet,0)'),/同期/);
 assert.equal(r.json('friendHash(a)===initial'),true);
});
test('divine is bilateral, no CPU auto-dispel or auto-keep',()=>{
 const r=setup();const result=r.json(`(()=>{let a=friendCreate([BASE_DECK,BASE_DECK],123,[DIVINE_DEFAULT,DIVINE_ENEMY]);let solo=friendCreate([BASE_DECK,BASE_DECK],123,[DIVINE_DEFAULT,null]);a.e.divine.grace=4;a.e.divine.law={kind:'repeat',until:2};a=friendApply(a,1,{kind:'hold',index:0});a=friendApply(a,1,{kind:'end'});a=friendApply(a,0,{kind:'end'});return {active:!!a.e.divine,solo:!!solo.p.divine,law:a.e.divine.law.kind,grace:a.e.divine.grace,retained:a.e.carried.length};})()`);
 assert.deepEqual(result,{active:true,solo:false,law:'repeat',grace:4,retained:1});
});
test('two mirrored engines finish seeded matches, including divine mode, without desync',()=>{
 const r=setup();const results=r.json(`(()=>{const out=[];for(let i=1;i<=32;i++){let a=friendCreate([BASE_DECK,BASE_DECK],i*7919,i%2?[DIVINE_DEFAULT,DIVINE_ENEMY]:[null,null]),b=copy(a);for(let t=0;t<400&&a.phase!=='done';t++){const seat=friendTurn(a),f=seat?a.e:a.p;let action=friendContext(a,()=>{const index=f.hand.findIndex(id=>canUse(f,id));return index>=0?{kind:'play',index}:{kind:'end'};});const tx=friendActionPacket(a,seat,action);a=tx.next;b=friendReceiveAction(b,tx.packet,seat);if(friendHash(a)!==friendHash(b))throw Error('desync');}out.push({winner:a.winner,round:a.round,seq:a.seq});}return out;})()`);
 assert.equal(results.length,32);assert.ok(results.every(x=>['player','enemy','draw'].includes(x.winner)));
});

test('invite and response codes preserve SDP and reject wrong room/type/build and oversized inputs',()=>{
 const r=setup();r.ctx.TextEncoder=TextEncoder;r.ctx.TextDecoder=TextDecoder;r.ctx.btoa=btoa;r.ctx.atob=atob;
 r.run(`var signal={v:FRIEND_PROTOCOL,build:friendBuild(),room:'0123456789abcdef0123456789abcdef',type:'offer',sdp:'v=0\\r\\na=candidate:1 1 UDP 1 192.0.2.1 12345 typ host\\r\\n'};var code=friendSignalEncode(signal);`);
 assert.deepEqual(r.json('friendSignalDecode(code,"offer")'),r.json('signal'));
 assert.throws(()=>r.run('friendSignalDecode(code,"answer")'),/一致/);
 assert.throws(()=>r.run('friendSignalDecode(friendSignalEncode({...signal,build:"old"}),"offer")'),/一致/);
 assert.throws(()=>r.run('friendSignalDecode("ADP1."+"a".repeat(65536),"offer")'),/コード/);
 assert.throws(()=>r.run('friendSignalDecode("ADP1.invalid","offer")'),/コード/);
});

test('protocol integration: ordered mock channel performs hello/start/ready, syncs actions, refuses malformed packets',()=>{
 const r=setup();
 r.run(`
  globalThis.RTCPeerConnection=class {
   constructor(config){this.config=config;this.connectionState='connected';}
   close(){this.connectionState='closed';}
  };
  var h=new FriendConnection({seat:0,deck:BASE_DECK}),g=new FriendConnection({seat:1,deck:BASE_DECK,room:h.room});
  var queue=[],wireA={readyState:'open',bufferedAmount:0,send:data=>queue.push([wireB,data]),close(){this.readyState='closed';}},
  wireB={readyState:'open',bufferedAmount:0,send:data=>queue.push([wireA,data]),close(){this.readyState='closed';}};
  h.attach(wireA);g.attach(wireB);
  function pump(){let i=0;while(queue.length){if(++i>1000)throw Error('loop');const [w,data]=queue.shift();w.onmessage({data});}}
  wireA.onopen();wireB.onopen();pump();
 `);
 assert.equal(r.json('h.active&&g.active&&friendHash(h.state)===friendHash(g.state)'),true);
 assert.deepEqual(r.json('h.pc.config.iceServers[0].urls'),['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']);
 r.run('(friendTurn(h.state)===0?h:g).act({kind:"end"});pump();');
 assert.equal(r.json('h.state.seq===1&&g.state.seq===1&&friendHash(h.state)===friendHash(g.state)'),true);
 r.run('wireB.onmessage({data:JSON.stringify({kind:"action",seq:999})});');
 assert.equal(r.json('g.closed&&!g.active'),true);
});

const mockPair=(extra='')=>`
 globalThis.RTCPeerConnection=class {constructor(config){this.config=config;this.connectionState='connected';}close(){this.connectionState='closed';}};
 var h=new FriendConnection({seat:0,deck:BASE_DECK${extra?',growth:'+extra.split('|')[0]:''}}),g=new FriendConnection({seat:1,deck:BASE_DECK,room:h.room${extra?',growth:'+extra.split('|')[1]:''}});
 var queue=[],wireA={readyState:'open',bufferedAmount:0,send:data=>queue.push([wireB,data]),close(){this.readyState='closed';}},
 wireB={readyState:'open',bufferedAmount:0,send:data=>queue.push([wireA,data]),close(){this.readyState='closed';}};
 h.attach(wireA);g.attach(wireB);
 function pump(){let i=0;while(queue.length){if(++i>1000)throw Error('loop');const [w,data]=queue.shift();w.onmessage({data});}}
 wireA.onopen();wireB.onopen();pump();`;

test('growth: off by default (HP 60 both), applied only when both opt in, scaled by each side ratio (handicap)',()=>{
 const r=setup();
 r.run(mockPair());
 assert.deepEqual(r.json('[h.state.p.max,h.state.e.max,h.state.p.power]'),[60,60,0]);
 const on=(ratio,hp)=>`{on:true,ratio:${ratio},invest:{hp:${hp},power:10,shield:6,energy:2}}`;
 const both=setup();both.run(mockPair(on(100,20)+'|'+on(50,40)));
 assert.deepEqual(both.json('[h.state.p.max,h.state.e.max,h.state.p.power,h.state.e.power,h.state.p.armor,h.state.e.armor]'),[120,120,10,5,6,3]);
 assert.equal(both.json('friendHash(h.state)===friendHash(g.state)'),true,'both sides compute the same handicapped state');
 const one=setup();one.run(mockPair(on(100,20)+'|{on:false,ratio:100,invest:{hp:0,power:0,shield:0,energy:0}}'));
 assert.deepEqual(one.json('[one=h.state.p.max,h.state.e.max]'),[60,60],'only one side opting in changes nothing');
 const zero=setup();zero.run(mockPair(on(0,20)+'|'+on(0,20)));
 assert.deepEqual(zero.json('[h.state.p.max,h.state.p.power]'),[60,0],'0% equals no growth');
});
test('growth: extra energy applies to the seat that owns it, and invalid settings are refused',()=>{
 const r=setup();
 const g=`{on:true,ratio:100,invest:{hp:0,power:0,shield:0,energy:3}}`;
 r.run(mockPair(g+'|{on:true,ratio:100,invest:{hp:0,power:0,shield:0,energy:0}}'));
 assert.equal(r.json('h.state.p.permanent.energy'),3);assert.equal(r.json('h.state.e.permanent.energy'),0);
 assert.equal(r.json('h.state.first===0?h.state.p.cap:h.state.e.cap'),r.json('h.state.first===0?6:3'),'only the energy owner gets the extra mana');
 assert.throws(()=>r.run('new FriendConnection({seat:0,deck:BASE_DECK,growth:{on:true,ratio:101,invest:{hp:0,power:0,shield:0,energy:0}}})'),/育成補正/);
 assert.throws(()=>r.run('new FriendConnection({seat:0,deck:BASE_DECK,growth:{on:true,ratio:50,invest:{hp:-1,power:0,shield:0,energy:0}}})'),/育成補正/);
 assert.throws(()=>r.run('friendCreate([BASE_DECK,BASE_DECK],5,[null,null],[{hp:-1,power:0,shield:0,energy:0},null])'),/設定/);
});
test('series: rematch needs both sides, swaps who goes first, tallies each game once, stays in sync',()=>{
 const r=setup();r.run(mockPair());
 assert.throws(()=>r.run('h.rematch()'),/再戦/,'cannot rematch before the game is over');
 for(let game=1;game<=3;game++){
  r.run('var first0=h.state.first;(friendTurn(h.state)===0?h:g).act({kind:"resign"});pump();');
  assert.equal(r.json('h.state.phase==="done"&&g.state.phase==="done"'),true);
  assert.equal(r.json('h.series.games'),game);assert.equal(r.json('g.series.games'),game);
  r.run('h.rematch();pump();');
  assert.equal(r.json('h.state.phase==="done"&&h.myRematch'),true,'waits for the guest');
  assert.throws(()=>r.run('h.rematch()'),/再戦/,'cannot ask twice');
  r.run('g.rematch();pump();');
  assert.equal(r.json('h.active&&g.active&&h.state.phase!=="done"&&friendHash(h.state)===friendHash(g.state)'),true,'new game started');
  assert.equal(r.json('h.state.first!==first0'),true,'first player alternates');
 }
 assert.equal(r.json('h.series.wins[0]+h.series.wins[1]+h.series.draws'),3);
 assert.deepEqual(r.json('h.series'),r.json('g.series'));
 r.run('wireB.onmessage({data:JSON.stringify({kind:"rematch"})});');
 assert.equal(r.json('g.closed'),true,'a rematch request during a live game closes the connection');
});

test('rematch with a changed deck: each side may bring a new deck, both engines rebuild the same state, invalid decks are refused',()=>{
 const r=setup();r.run(mockPair());
 const other='Array.from({length:24},(_,i)=>i)';
 r.run('(friendTurn(h.state)===0?h:g).act({kind:"resign"});pump();');
 assert.throws(()=>r.run('h.rematch({deck:Array(20).fill(0)})'),/不正/);
 assert.equal(r.json('h.myRematch'),false,'a refused rematch changes nothing');
 r.run(`h.rematch({deck:${other}});pump();g.rematch({deck:BASE_DECK.slice(0,22)});pump();`);
 assert.equal(r.json('h.active&&g.active&&friendHash(h.state)===friendHash(g.state)'),true);
 assert.deepEqual(r.json('[h.deck.length,g.deck.length,h.remote.deck.length,g.remote.deck.length]'),[24,22,22,24]);
 assert.equal(r.json('new Set([...h.state.p.deck,...h.state.p.hand,...h.state.p.discard]).size<=24&&h.state.e.deck.length+h.state.e.hand.length<=22'),true);
 const bad=setup();bad.run(mockPair());bad.run('(friendTurn(h.state)===0?h:g).act({kind:"resign"});pump();wireB.onmessage({data:JSON.stringify({kind:"rematch",deck:[1,2,3],divine:null,growth:friendGrowthNone()})});');
 assert.equal(bad.json('g.closed'),true,'a rematch carrying an invalid deck closes the connection');
});
