'use strict';
// Friend-only lockstep. All fight data stays in the two peers. No progression rewards,
// no remote state imports, no dedicated server, no executable data from the network.
const FRIEND_PROTOCOL=2,FRIEND_STUN=Object.freeze(['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']);
const FRIEND_MAX_CODE=65536,FRIEND_MAX_MESSAGE=8192,FRIEND_MAX_ACTIONS=2048;
const friendBuild=()=>typeof PVP_BUILD_ID==='string'?PVP_BUILD_ID:'dev-local';
function friendDeckValid(deck){return Array.isArray(deck)&&deck.length>=20&&deck.length<=40&&new Set(deck).size===deck.length&&deck.every(id=>Number.isInteger(id)&&id>=0&&id<cards.length);}
function friendDivineValid(d){return d===null||validDivineDeck(d);}
// 育成補正: 双方が「使う」にしたときだけ、各自の育成投資を自分の適応割合（0〜100%）だけ反映する（ハンデ）。
const FRIEND_GROWTH_KEYS=Object.freeze(['hp','power','shield','energy']),FRIEND_GROWTH_MAX=1000000000;
function friendGrowthNone(){return {on:false,ratio:100,invest:{hp:0,power:0,shield:0,energy:0}};}
function friendGrowthValid(g){
 if(!g||typeof g!=='object'||Array.isArray(g)||Object.keys(g).sort().join(',')!=='invest,on,ratio')return false;
 if(typeof g.on!=='boolean'||!Number.isInteger(g.ratio)||g.ratio<0||g.ratio>100)return false;
 const i=g.invest;return !!i&&typeof i==='object'&&!Array.isArray(i)&&Object.keys(i).sort().join(',')==='energy,hp,power,shield'&&FRIEND_GROWTH_KEYS.every(k=>Number.isSafeInteger(i[k])&&i[k]>=0&&i[k]<=FRIEND_GROWTH_MAX);
}
function friendGrowthScaled(g){return Object.fromEntries(FRIEND_GROWTH_KEYS.map(k=>[k,Math.floor(g.invest[k]*g.ratio/100)]));}
function friendGrowthPair(host,guest){return host.on&&guest.on?[friendGrowthScaled(host),friendGrowthScaled(guest)]:[null,null];}
function friendSeatValid(seat){return seat===0||seat===1;}
function friendSeedValid(seed){return Number.isInteger(seed)&&seed>0&&seed<=4294967295;}
function friendHash(state){const raw=JSON.stringify(state);let h=2166136261;for(let i=0;i<raw.length;i++){h^=raw.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0');}
// Run the original engine in an isolated, synchronous context. Restore solo state even on errors.
function friendContext(state,fn){
 const old=[battle,p,e,simulation,hookDepth];
 try{battle=state;p=state.p||null;e=state.e||null;simulation=true;hookDepth=0;return fn();}
 finally{[battle,p,e,simulation,hookDepth]=old;}
}
function friendCreate(decks,seed,divines=[null,null],growths=[null,null]){
 if(!Array.isArray(decks)||decks.length!==2||!decks.every(friendDeckValid)||!friendSeedValid(seed)||!Array.isArray(divines)||divines.length!==2||!divines.every(friendDivineValid)||!Array.isArray(growths)||growths.length!==2||!growths.every(g=>g===null||friendGrowthValid({on:true,ratio:100,invest:g})))throw Error('対戦設定が不正です');
 const first=seed&1,loadout=snapshotBattleLoadout({});
 const state={pvp:true,round:1,phase:first?'cpu':'player',winner:null,rewarded:false,trial:true,stage:1,upgrades:{hp:0,power:0,shield:0,energy:0,loadout},loadout,economy:null,progress:freshBattleProgress(),rng:seed,logs:[],enemyTheme:'poison',cpuActions:0,mulliganUsed:false,enemyProfile:null,challenge:null,first,seq:0,turnActions:0};
 friendContext(state,()=>{
  p=fighter('ホスト',decks[0]);e=fighter('ゲスト',decks[1]);state.p=p;state.e=e;
  p.permanent={hp:0,power:0,shield:0,energy:0};e.permanent={hp:0,power:0,shield:0,energy:0};
  [p,e].forEach((f,i)=>{const inv=growths[i];if(!inv)return;f.permanent={...inv};f.max=f.hp=clamp(60+inv.hp*3,1,COMBAT_INTEGER_MAX);f.power=clamp(inv.power,0,COMBAT_INTEGER_MAX);f.armor=clamp(inv.shield,0,COMBAT_INTEGER_MAX);});
  if(divines.every(d=>d!==null))divineSetup(p,e,{player:divines[0],enemy:divines[1]});
  begin(first?e:p);
 });
 return state;
}
function friendTurn(state){return state.phase==='player'?0:state.phase==='cpu'?1:null;}
function friendActionValid(a){
 if(!a||typeof a!=='object'||Array.isArray(a))return false;
 const keys=Object.keys(a).sort().join(',');
 if(['play','hold','cycle'].includes(a.kind))return (keys==='index,kind'||a.kind==='play'&&keys==='extraMana,index,kind'&&Number.isSafeInteger(a.extraMana)&&a.extraMana>=0)&&Number.isInteger(a.index)&&a.index>=0&&a.index<9;
 if(a.kind==='priority')return keys==='kind,race'&&['spirit','beast','undead','machine','dragon'].includes(a.race);
 return ['draw','end','dispel','resign'].includes(a.kind)&&keys==='kind';
}
function friendApply(state,seat,action){
 if(!state||state.phase==='done'||!friendSeatValid(seat)||!friendActionValid(action)||state.seq>=FRIEND_MAX_ACTIONS)throw Error('操作が不正か対戦終了済みです');
 if(friendTurn(state)!==seat)throw Error('相手のターンです');
 if(state.turnActions>=96&&!['end','resign'].includes(action.kind))throw Error('1ターンの操作上限です');
 const next=copy(state);
 friendContext(next,()=>{
  const a=seat?e:p,b=seat?p:e;let ok=false;
  switch(action.kind){
   case 'play':ok=use(a,b,action.index,action.extraMana);break;
   case 'hold':ok=toggleHold(a,action.index);break;
   case 'cycle':ok=cycleCard(a,action.index);break;
   case 'draw':ok=tacticalDraw(a);break;
   case 'dispel':ok=divineDispel(a);break;
   case 'priority':a.sacrificePriority=action.race;ok=true;break;
   case 'resign':battle.phase='done';battle.winner=seat?'player':'enemy';ok=true;break;
   case 'end':
    finish(a);ok=true;
    if(!checkWinner()){
     const turn=1-seat;if(turn===battle.first)battle.round++;
     if(battle.round>100){battle.phase='done';battle.winner='draw';}
     else{battle.phase=turn?'cpu':'player';begin(b);}
    }
    break;
  }
  if(!ok)throw Error('この操作は実行できません');
  next.seq++;next.turnActions=action.kind==='end'?0:next.turnActions+1;
  if(next.seq>=FRIEND_MAX_ACTIONS&&next.phase!=='done'){next.phase='done';next.winner='draw';}
 });
 return next;
}
function friendActionPacket(state,seat,action){
 const next=friendApply(state,seat,action);
 return {next,packet:{kind:'action',seq:next.seq,seat,action,before:friendHash(state),after:friendHash(next)}};
}
function friendReceiveAction(state,packet,remoteSeat){
 if(!packet||packet.kind!=='action'||Object.keys(packet).sort().join(',')!=='action,after,before,kind,seat,seq'||packet.seat!==remoteSeat||packet.seq!==state.seq+1||packet.before!==friendHash(state))throw Error('対戦の同期が一致しません');
 const next=friendApply(state,remoteSeat,packet.action);
 if(packet.after!==friendHash(next))throw Error('対戦結果の同期が一致しません');
 return next;
}
function friendSignalEncode(obj){
 const bytes=new TextEncoder().encode(JSON.stringify(obj));if(bytes.length>FRIEND_MAX_CODE/2)throw Error('接続コードが長すぎます');
 let str='';for(const b of bytes)str+=String.fromCharCode(b);
 return 'ADP1.'+btoa(str).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function friendSignalDecode(code,expected){
 code=String(code||'').trim();
 if(code.length>FRIEND_MAX_CODE||!/^ADP1\.[A-Za-z0-9_-]+$/.test(code))throw Error('Arcana Duelの接続コードではありません');
 let obj;try{const raw=code.slice(5).replace(/-/g,'+').replace(/_/g,'/');obj=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(raw),c=>c.charCodeAt(0))));}catch{throw Error('接続コードが壊れています');}
 if(!obj||obj.v!==FRIEND_PROTOCOL||obj.build!==friendBuild()||obj.type!==expected||typeof obj.room!=='string'||!/^[a-f0-9]{32}$/.test(obj.room)||typeof obj.sdp!=='string'||obj.sdp.length>30000||!obj.sdp.startsWith('v=0')||Object.keys(obj).sort().join(',')!=='build,room,sdp,type,v')throw Error('接続コードの種類またはゲームのバージョンが一致しません');
 return obj;
}
function friendRandomRoom(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');}
function friendRandomSeed(){return crypto.getRandomValues(new Uint32Array(1))[0]||1;}
function friendHasCandidate(pc){return /(?:^|\r?\n)a=candidate:/m.test(pc.localDescription?.sdp||'');}
function friendGather(pc,timeout=20000){
 const noCandidate=()=>Error('接続候補を取得できませんでした。ネットワークやWebRTCの設定を確認してください');
 if(pc.iceGatheringState==='complete')return friendHasCandidate(pc)?Promise.resolve():Promise.reject(noCandidate());
 return new Promise((resolve,reject)=>{
  let timer;const stop=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);};
  const finish=()=>{stop();if(friendHasCandidate(pc))resolve();else reject(noCandidate());};
  const check=()=>{if(pc.iceGatheringState==='complete')finish();};
  timer=setTimeout(finish,timeout);
  pc.addEventListener('icegatheringstatechange',check);check();
 });
}
class FriendConnection{
 constructor({seat,deck,divine=null,growth=null,room=null,onUpdate=()=>{}}){
  if(!friendSeatValid(seat)||!friendDeckValid(deck)||!friendDivineValid(divine))throw Error('デッキが不正です');
  if(typeof RTCPeerConnection!=='function')throw Error('このブラウザはWebRTCに対応していません');
  this.growth=growth||friendGrowthNone();if(!friendGrowthValid(this.growth))throw Error('育成補正の設定が不正です');this.series={games:0,wins:[0,0],draws:0};this.tallied=false;this.myRematch=false;this.theirRematch=false;this.seat=seat;this.deck=[...deck];this.divine=divine&&[...divine];this.room=room||friendRandomRoom();this.onUpdate=onUpdate;
  this.status='接続準備中';this.state=null;this.active=false;this.closed=false;this.remote=null;this.history=[];this.pc=new RTCPeerConnection({iceServers:[{urls:[...FRIEND_STUN]}]});
  this.pc.onconnectionstatechange=()=>{if(this.closed)return;if(['failed','closed'].includes(this.pc.connectionState))this.fail('直接接続できませんでした。別の回線で試すか、CPU戦をご利用ください（中継なし）');else if(this.pc.connectionState==='disconnected'){this.status='一時切断中。通信の回復を待っています';this.update();}else if(this.pc.connectionState==='connected'&&this.active){this.status='接続中';this.update();}};
  this.pc.ondatachannel=ev=>{if(this.seat!==1||this.channel||ev.channel.label!=='arcana-friend-v1'){ev.channel.close();this.fail('不明な通信チャネル');return;}this.attach(ev.channel);};
 }
 update(){this.tally();this.onUpdate(this);}
 fail(message){if(this.closed)return;this.status=message;this.close(false);}
 close(manual=true){if(this.closed)return;this.closed=true;this.active=false;if(manual)this.status='対戦を終了しました';try{this.channel?.close();this.pc.close();}catch{}this.update();}
 send(msg){if(this.closed||this.channel?.readyState!=='open')throw Error('フレンドと接続されていません');const data=JSON.stringify(msg);if(data.length>FRIEND_MAX_MESSAGE||this.channel.bufferedAmount>262144)throw Error('通信量の上限に達しました');this.channel.send(data);}
 attach(ch){this.channel=ch;
  ch.onopen=()=>{if(this.closed)return;try{this.status='相手の対戦設定を確認中';this.send({kind:'hello',v:FRIEND_PROTOCOL,build:friendBuild(),room:this.room,seat:this.seat,deck:this.deck,divine:this.divine,growth:this.growth});this.update();}catch(err){this.fail(err.message);}};
  ch.onmessage=ev=>{if(this.closed)return;try{if(typeof ev.data!=='string'||ev.data.length>FRIEND_MAX_MESSAGE)throw Error('不正な通信データ');this.receive(JSON.parse(ev.data));}catch(err){this.fail(err.message||'通信エラー');}};
  ch.onclose=()=>this.fail('フレンドとの接続が終了しました');ch.onerror=()=>this.fail('通信エラーが発生しました');
 }
 async offer(){if(this.seat!==0||this.channel)throw Error('招待を作成できません');this.attach(this.pc.createDataChannel('arcana-friend-v1',{ordered:true}));await this.pc.setLocalDescription(await this.pc.createOffer());await friendGather(this.pc);if(this.closed)throw Error('接続を終了しました');this.status='応答コードを待っています';this.update();return this.code('offer');}
 async answer(offer){if(this.seat!==1||offer.room!==this.room)throw Error('招待コードが一致しません');await this.pc.setRemoteDescription({type:'offer',sdp:offer.sdp});await this.pc.setLocalDescription(await this.pc.createAnswer());await friendGather(this.pc);if(this.closed)throw Error('接続を終了しました');this.status='招待者へ応答コードを送ってください';this.update();return this.code('answer');}
 async accept(code){if(this.seat!==0||this.pc.signalingState!=='have-local-offer')throw Error('先に招待コードを作成してください');const a=friendSignalDecode(code,'answer');if(a.room!==this.room)throw Error('別の招待への応答です');await this.pc.setRemoteDescription({type:'answer',sdp:a.sdp});this.status='P2P接続中';this.update();}
 code(type){return friendSignalEncode({v:FRIEND_PROTOCOL,build:friendBuild(),room:this.room,type,sdp:this.pc.localDescription.sdp});}
 receive(m){
  if(!m||typeof m!=='object'||Array.isArray(m))throw Error('不正な通信データ');
  if(m.kind==='hello'){
   if(Object.keys(m).sort().join(',')!=='build,deck,divine,growth,kind,room,seat,v'||this.remote||m.v!==FRIEND_PROTOCOL||m.build!==friendBuild()||m.room!==this.room||m.seat!==1-this.seat||!friendDeckValid(m.deck)||!friendDivineValid(m.divine)||!friendGrowthValid(m.growth))throw Error('対戦設定またはバージョンが一致しません');
   this.remote={deck:[...m.deck],divine:m.divine&&[...m.divine],growth:m.growth};
   if(this.seat===0){const seed=friendRandomSeed();this.state=friendCreate([this.deck,this.remote.deck],seed,[this.divine,this.remote.divine],this.growthPair());this.send({kind:'start',seed,hash:friendHash(this.state)});}
  }else if(m.kind==='start'){
   if(Object.keys(m).sort().join(',')!=='hash,kind,seed'||this.seat!==1||!this.remote||(this.state&&!(this.state.phase==='done'&&this.myRematch&&this.theirRematch))||!friendSeedValid(m.seed))throw Error('開始情報が不正です');
   if(this.state)this.nextGame();
   this.state=friendCreate([this.remote.deck,this.deck],m.seed,[this.remote.divine,this.divine],this.growthPair());
   if(m.hash!==friendHash(this.state))throw Error('初期状態が一致しません');this.active=false;
   this.send({kind:'ready',hash:friendHash(this.state)});
  }else if(m.kind==='ready'){
   if(Object.keys(m).sort().join(',')!=='hash,kind'||!this.state||this.active||m.hash!==friendHash(this.state))throw Error('開始時の同期が一致しません');
   if(this.seat===0)this.send({kind:'ready',hash:friendHash(this.state)});
   this.active=true;this.status='接続中';
  }else if(m.kind==='rematch'){
   if(Object.keys(m).sort().join(',')!=='deck,divine,growth,kind'||!this.state||this.state.phase!=='done'||this.theirRematch||!friendDeckValid(m.deck)||!friendDivineValid(m.divine)||!friendGrowthValid(m.growth))throw Error('再戦の要求が不正です');
   this.tally();this.remote={deck:[...m.deck],divine:m.divine&&[...m.divine],growth:m.growth};this.theirRematch=true;this.startNext();
  }else if(m.kind==='action'){
   if(!this.active||!this.state)throw Error('対戦開始前の操作です');
   const label=this.label(this.state,1-this.seat,m.action);
   this.state=friendReceiveAction(this.state,m,1-this.seat);this.addHistory('相手：'+label);
  }else throw Error('未対応の通信データ');
  this.update();
 }

 growthPair(){const host=this.seat===0?this.growth:this.remote.growth,guest=this.seat===0?this.remote.growth:this.growth;return friendGrowthPair(host,guest);}
 // 終了した対戦を連戦の通算成績に1回だけ数える。
 tally(){const s=this.state;if(!s||s.phase!=='done'||this.tallied)return;this.tallied=true;this.series.games++;if(s.winner==='player')this.series.wins[0]++;else if(s.winner==='enemy')this.series.wins[1]++;else this.series.draws++;}
 nextGame(){this.tallied=false;this.myRematch=false;this.theirRematch=false;this.active=false;this.history=[];}
 // 再戦の申し込み。デッキ・神域・育成補正は対戦ごとに選び直せる（省略すると前回のまま）。
 rematch(options={}){
  if(this.closed||!this.state||this.state.phase!=='done'||this.pc.connectionState!=='connected'||this.myRematch)throw Error('再戦を申し込めません');
  const deck=options.deck??this.deck,divine=options.divine===undefined?this.divine:options.divine,growth=options.growth??this.growth;
  if(!friendDeckValid(deck)||!friendDivineValid(divine)||!friendGrowthValid(growth))throw Error('再戦のデッキまたは設定が不正です');
  this.deck=[...deck];this.divine=divine&&[...divine];this.growth=growth;
  this.tally();this.myRematch=true;this.send({kind:'rematch',deck:this.deck,divine:this.divine,growth:this.growth});this.status='フレンドの再戦を待っています';this.startNext();this.update();
 }
 // ホストが双方の合意を確認したら、先攻後攻を入れ替えた新しい対戦を開始する。
 startNext(){
  if(this.seat!==0||!this.myRematch||!this.theirRematch||this.state?.phase!=='done')return;
  const bit=1-this.state.first;let seed=friendRandomSeed();seed=(((seed&~1)|bit)>>>0)||2;
  this.nextGame();this.state=friendCreate([this.deck,this.remote.deck],seed,[this.divine,this.remote.divine],this.growthPair());
  this.send({kind:'start',seed,hash:friendHash(this.state)});
 }
 label(state,seat,action){if(action?.kind==='play')return (cards[(seat?state.e:state.p).hand[action.index]]?.name||'カード使用')+(action.extraMana!==undefined?'（追加魔力 '+action.extraMana+'）':'');return {hold:'キープ切替',cycle:'手札入替',draw:'手札補充',end:'ターン終了',dispel:'神域法則解除',priority:'生贄優先変更',resign:'降参'}[action?.kind]||'操作';}
 addHistory(line){this.history.push(line);if(this.history.length>16)this.history.shift();}
 act(action){
  if(!this.active||this.closed||!this.state||this.pc.connectionState!=='connected')throw Error('対戦相手との接続を確認してください');
  const label=this.label(this.state,this.seat,action),{next,packet}=friendActionPacket(this.state,this.seat,action);
  this.send(packet);this.state=next;this.addHistory('自分：'+label);this.update();
 }
}
