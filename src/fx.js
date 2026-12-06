/* Battle / summon effects and synthesized audio.
 * Display only: this module never changes battle, profile or gacha state.
 * Effects are inferred by diffing two snapshots taken after renderBattle(), so the engine is untouched.
 * Settings live under their own localStorage key and never touch the save format.
 * All sound is synthesized with WebAudio (no assets) and starts only after a user gesture. */
const FX_KEY='arcana-fx-v1';
const FX_DEFAULTS=Object.freeze({effects:'full',speed:1,sfx:0.5,bgm:0,skip100:false});
const FX_SPEEDS=Object.freeze([0.75,1,1.5,2]);
const FX_MAX_ACTIVE={full:12,light:4};
const FX_STATUS_KEYS=['poison','weak','vuln','freeze','debt','bomb','heat','frost','tax'];

/* ---------- pure logic (unit tested) ---------- */
function fxClamp01(value,fallback=0){const n=Number(value);return Number.isFinite(n)?Math.min(1,Math.max(0,n)):fallback;}
function fxNormalizeSettings(raw,reducedMotion=false){
 const src=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 const effects=['full','light','off'].includes(src.effects)?src.effects:(reducedMotion?'light':FX_DEFAULTS.effects);
 const speed=FX_SPEEDS.includes(Number(src.speed))?Number(src.speed):FX_DEFAULTS.speed;
 return {effects,speed,sfx:fxClamp01(src.sfx,FX_DEFAULTS.sfx),bgm:fxClamp01(src.bgm,FX_DEFAULTS.bgm),skip100:src.skip100===true};
}
function fxTimeScale(settings){const speed=FX_SPEEDS.includes(settings?.speed)?settings.speed:1;return 1/speed;}
function fxSide(f){
 f=f||{};const n=key=>{const v=Number(f[key]);return Number.isFinite(v)?v:0;};
 const out={hp:n('hp'),shield:n('shield'),energy:n('energy'),minions:n('minions'),turns:n('turns'),played:n('played'),combo:n('combo'),resonated:!!f.resonated,last:Number.isInteger(f.last)?f.last:null};
 for(const key of FX_STATUS_KEYS)out[key]=n(key);
 return out;
}
function fxSnapshot(b,pf,ef){
 if(!b||!pf||!ef)return null;
 return {phase:String(b.phase||''),winner:b.winner||'',stage:Number(b.stage)||1,trial:!!b.trial,round:Number(b.round)||1,f:{p:fxSide(pf),e:fxSide(ef)}};
}
function fxStatusKind(key){return key==='poison'?'poison':key==='frost'||key==='freeze'?'frost':key==='heat'||key==='bomb'?'heat':'curse';}
/* Returns a list of {kind, side, power?, n?, card?, type?}. `side` is the fighter the visual is anchored to. */
function fxDetectEvents(prev,next,cardList,bossEvery=5){
 const events=[];if(!prev||!next)return events;
 const opp=s=>s==='p'?'e':'p';
 if(prev.phase!=='done'&&next.phase==='done'){
  const boss=next.winner==='player'&&!next.trial&&bossEvery>0&&next.stage%bossEvery===0;
  events.push({kind:next.winner==='player'?(boss?'boss':'victory'):next.winner==='enemy'?'defeat':'draw',side:next.winner==='enemy'?'p':'e'});
  return events;
 }
 for(const actor of ['p','e']){
  const a0=prev.f[actor],a1=next.f[actor];
  if(a1.turns<a0.turns)continue;
  const used=a1.turns*100+a1.played>a0.turns*100+a0.played&&a1.played>0&&a1.last!==null&&a1.turns===a0.turns;
  if(!used)continue;
  const card=Array.isArray(cardList)?cardList[a1.last]:null,target=opp(actor),t0=prev.f[target],t1=next.f[target];
  events.push({kind:'cast',side:actor,type:card?.type||''});
  const lose=(x0,x1)=>Math.max(0,x0.hp-x1.hp),gain=(x0,x1)=>Math.max(0,x1.hp-x0.hp);
  const dmg=lose(t0,t1),selfDmg=lose(a0,a1);
  if(dmg>0)events.push({kind:/強制/.test(card?.desc||'')?'force':'attack',side:target,power:Math.min(1,dmg/30),n:dmg});
  if(selfDmg>0)events.push({kind:'force',side:actor,power:Math.min(1,selfDmg/30),n:selfDmg});
  for(const [side,x0,x1] of [[actor,a0,a1],[target,t0,t1]]){
   if(gain(x0,x1)>0)events.push({kind:'heal',side,power:Math.min(1,gain(x0,x1)/30)});
   if(x1.shield>x0.shield)events.push({kind:'shield',side,power:Math.min(1,(x1.shield-x0.shield)/30)});
   const raised=FX_STATUS_KEYS.find(key=>x1[key]>x0[key]);
   if(raised)events.push({kind:'status',side,sub:fxStatusKind(raised)});
  }
  if(a1.minions>a0.minions)events.push({kind:'summon',side:actor,n:a1.minions-a0.minions});
  else if(a1.minions<a0.minions)events.push({kind:'sacrifice',side:actor,n:a0.minions-a1.minions});
  const spent=a0.energy-a1.energy;
  if(spent>=4)events.push({kind:'burst',side:actor,power:Math.min(1,spent/12),n:spent});
  if(!a0.resonated&&a1.resonated)events.push({kind:'resonance',side:actor});
  if(a1.combo>=3&&a1.combo>a0.combo)events.push({kind:'combo',side:actor,n:a1.combo});
 }
 return events;
}
function fxPullHighlights(results,count){
 const list=Array.isArray(results)?results:[];
 const legend=list.filter(r=>r&&(r.rarity==='legend'||r.rarity==='mythic')).slice(0,8);
 if(legend.length)return legend;
 const epic=list.filter(r=>r&&r.rarity==='epic');
 return count>=10&&epic.length?[epic[0]]:count===1&&epic.length?[epic[0]]:[];
}
const FX_VOLUME_CEILING=0.35;
function fxGain(setting){return fxClamp01(setting,0)*FX_VOLUME_CEILING;}

/* ---------- runtime (browser only) ---------- */
let fxSettings={...FX_DEFAULTS},fxPrev=null,fxPrevRef=null,fxActive=0,fxLayer=null,fxReveal=null,fxLastSound={};
const fxHasDOM=()=>typeof document!=='undefined'&&!!document.body;
function fxLoad(){
 let raw=null;try{raw=JSON.parse(globalThis.localStorage?.getItem(FX_KEY)||'null');}catch{}
 const reduced=!!(typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 fxSettings=fxNormalizeSettings(raw,reduced);
}
function fxSave(){try{globalThis.localStorage?.setItem(FX_KEY,JSON.stringify(fxSettings));}catch{}}
function fxApplySettings(){
 if(!fxHasDOM())return;
 const root=document.documentElement;root.dataset.fx=fxSettings.effects;root.style.setProperty('--fx-scale',String(fxTimeScale(fxSettings)));
 fxAudioLevels();
}

/* audio */
let fxCtx=null,fxMaster=null,fxSfxGain=null,fxBgmGain=null,fxBgmTimer=0,fxNoise=null;
function fxEnsureAudio(){
 if(fxCtx)return fxCtx;
 const Ctor=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Ctor)return null;
 try{
  fxCtx=new Ctor();fxMaster=fxCtx.createGain();fxMaster.gain.value=1;fxMaster.connect(fxCtx.destination);
  fxSfxGain=fxCtx.createGain();fxBgmGain=fxCtx.createGain();fxSfxGain.connect(fxMaster);fxBgmGain.connect(fxMaster);
  const len=Math.floor(fxCtx.sampleRate*0.25),buf=fxCtx.createBuffer(1,len,fxCtx.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);fxNoise=buf;
  fxAudioLevels();
 }catch{fxCtx=null;}
 return fxCtx;
}
function fxAudioLevels(){
 if(!fxCtx)return;
 const t=fxCtx.currentTime;fxSfxGain.gain.setTargetAtTime(fxGain(fxSettings.sfx),t,0.02);fxBgmGain.gain.setTargetAtTime(fxGain(fxSettings.bgm)*0.6,t,0.3);
 fxSyncBgm();
}
function fxUnlockAudio(){
 if(!fxSettings.sfx&&!fxSettings.bgm)return;
 const ctx=fxEnsureAudio();if(ctx&&ctx.state==='suspended')ctx.resume?.().then(fxSyncBgm).catch(()=>{});else fxSyncBgm();
}
const fxReady=()=>!!(fxCtx&&fxCtx.state==='running');
function fxTone(freq,dur,type='sine',vol=1,slideTo=0,delay=0,out=null){
 if(!fxReady())return;
 const t=fxCtx.currentTime+delay,osc=fxCtx.createOscillator(),g=fxCtx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(Math.max(20,freq),t);if(slideTo)osc.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo),t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,vol),t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 osc.connect(g);g.connect(out||fxSfxGain);osc.start(t);osc.stop(t+dur+0.05);
}
function fxNoiseBurst(dur,vol,freq=2000,delay=0){
 if(!fxReady()||!fxNoise)return;
 const t=fxCtx.currentTime+delay,src=fxCtx.createBufferSource(),filter=fxCtx.createBiquadFilter(),g=fxCtx.createGain();
 src.buffer=fxNoise;filter.type='bandpass';filter.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 src.connect(filter);filter.connect(g);g.connect(fxSfxGain);src.start(t);src.stop(t+Math.min(dur+0.02,0.25));
}
const FX_SOUNDS={
 attack:()=>{fxNoiseBurst(0.12,0.9,3000);fxTone(420,0.14,'sawtooth',0.35,140);},
 force:()=>{fxTone(180,0.32,'sine',0.7,50);fxTone(660,0.22,'triangle',0.25,220,0.02);},
 heal:()=>{[523,659,784].forEach((f,i)=>fxTone(f,0.24,'sine',0.35,0,i*0.07));},
 shield:()=>{fxTone(880,0.2,'triangle',0.4,1320);fxNoiseBurst(0.08,0.25,6000);},
 status:()=>{fxTone(150,0.3,'sine',0.5,110);fxTone(155,0.3,'sine',0.4,115,0.02);},
 summon:()=>{[392,494,587,784].forEach((f,i)=>fxTone(f,0.22,'sine',0.35,0,i*0.06));},
 sacrifice:()=>{fxTone(500,0.4,'triangle',0.45,90);fxNoiseBurst(0.18,0.3,800);},
 burst:()=>{fxTone(120,0.6,'sawtooth',0.4,720);fxTone(60,0.7,'sine',0.8,30,0.15);fxNoiseBurst(0.25,0.5,1200,0.2);},
 resonance:()=>{[659,784,988,1319].forEach((f,i)=>fxTone(f,0.35,'sine',0.3,0,i*0.08));},
 combo:()=>{fxTone(600,0.1,'square',0.18,900);fxTone(900,0.14,'square',0.18,1300,0.08);},
 victory:()=>{[523,659,784,1047].forEach((f,i)=>fxTone(f,0.45,'triangle',0.45,0,i*0.14));},
 boss:()=>{[392,523,659,784,1047,1319].forEach((f,i)=>fxTone(f,0.5,'triangle',0.45,0,i*0.12));fxTone(65,1,'sine',0.7,40);},
 defeat:()=>{[392,311,247,196].forEach((f,i)=>fxTone(f,0.55,'sine',0.45,0,i*0.18));},
 draw:()=>{fxTone(440,0.4,'sine',0.4);fxTone(440,0.4,'sine',0.4,0,0.2);},
 reveal:()=>{[1047,1319,1568,2093].forEach((f,i)=>fxTone(f,0.5,'sine',0.25,0,i*0.07));},
 revealUR:()=>{[784,988,1175,1568,1976,2637].forEach((f,i)=>fxTone(f,0.7,'triangle',0.28,0,i*0.09));fxNoiseBurst(0.3,0.2,7000,0.3);}
};
function fxSound(kind){
 if(!fxSettings.sfx||!fxReady())return;
 const now=Date.now();if(fxLastSound[kind]&&now-fxLastSound[kind]<60)return;fxLastSound[kind]=now;
 try{FX_SOUNDS[kind]?.();}catch{}
}
/* Quiet ambient pad: one slow chord every 7s; each chord is four sine voices. */
const FX_CHORDS=[[110,164.8,220,261.6],[87.3,130.8,174.6,220],[98,146.8,196,246.9],[82.4,123.5,164.8,207.7]];
let fxChord=0;
function fxPlayChord(){
 if(!fxReady()||!fxSettings.bgm||(typeof document!=='undefined'&&document.hidden))return;
 const t=fxCtx.currentTime,chord=FX_CHORDS[fxChord++%FX_CHORDS.length];
 for(const f of chord){
  const osc=fxCtx.createOscillator(),g=fxCtx.createGain();osc.type='sine';osc.frequency.value=f;osc.detune.value=(Math.random()-0.5)*8;
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.18,t+2.2);g.gain.linearRampToValueAtTime(0.0001,t+7.5);
  osc.connect(g);g.connect(fxBgmGain);osc.start(t);osc.stop(t+7.6);
 }
}
function fxSyncBgm(){
 const want=!!(fxSettings.bgm&&fxReady()&&typeof document!=='undefined'&&!document.hidden);
 if(want&&!fxBgmTimer){fxPlayChord();fxBgmTimer=setInterval(fxPlayChord,7000);}
 else if(!want&&fxBgmTimer){clearInterval(fxBgmTimer);fxBgmTimer=0;}
}

/* visuals */
function fxEnsureLayer(){
 if(fxLayer&&fxLayer.isConnected)return fxLayer;
 fxLayer=document.createElement('div');fxLayer.id='fx-layer';fxLayer.setAttribute('aria-hidden','true');document.body.appendChild(fxLayer);return fxLayer;
}
function fxPanelRect(side){
 const el=document.getElementById(side==='p'?'player-panel':'enemy-panel');if(!el)return null;
 const r=el.getBoundingClientRect();return r.width>0&&r.height>0?r:null;
}
function fxSpawn(cls,rect,text,power=0.5,extra=''){
 const max=FX_MAX_ACTIVE[fxSettings.effects]||0;if(!max||fxActive>=max)return null;
 const el=document.createElement('span');el.className='fx '+cls;el.style.left=(rect.left+rect.width/2)+'px';el.style.top=(rect.top+rect.height/2)+'px';
 el.style.setProperty('--p',String(Math.round((0.4+0.6*power)*100)/100));if(extra)el.style.cssText+=extra;if(text)el.textContent=text;
 fxEnsureLayer().appendChild(el);fxActive++;
 let done=false;const finish=()=>{if(done)return;done=true;el.remove();fxActive=Math.max(0,fxActive-1);};
 el.addEventListener('animationend',finish,{once:true});setTimeout(finish,2600*fxTimeScale(fxSettings)+300);
 return el;
}
const FX_LABELS={resonance:'共鳴',burst:'放流',combo:'COMBO'};
function fxVisual(ev){
 if(fxSettings.effects==='off')return;
 const rect=fxPanelRect(ev.side);if(!rect)return;
 const light=fxSettings.effects==='light';
 switch(ev.kind){
  case 'cast':if(!light)fxSpawn('fx-cast fx-type-'+(['攻撃','防御','強化','スペル','特殊','呪い','法則'].indexOf(ev.type)),rect,'',0.5);break;
  case 'attack':fxSpawn('fx-slash',rect,'',ev.power);break;
  case 'force':fxSpawn('fx-force',rect,'',ev.power);break;
  case 'heal':fxSpawn('fx-heal',rect,'',ev.power);if(!light){fxSpawn('fx-heal fx-heal-b',rect,'',ev.power);}break;
  case 'shield':fxSpawn('fx-shield',rect,'',ev.power);break;
  case 'status':fxSpawn('fx-status fx-status-'+ev.sub,rect,'',0.6);break;
  case 'summon':fxSpawn('fx-summon',rect,'✦',0.7);break;
  case 'sacrifice':fxSpawn('fx-sacrifice',rect,'✦',0.7);break;
  case 'burst':fxSpawn('fx-burst',rect,light?'':FX_LABELS.burst,ev.power);break;
  case 'resonance':fxSpawn('fx-label fx-resonance',rect,FX_LABELS.resonance,0.8);break;
  case 'combo':fxSpawn('fx-label fx-combo',rect,FX_LABELS.combo+' ×'+ev.n,0.7);break;
  case 'victory':case 'boss':case 'defeat':case 'draw':fxBanner(ev.kind);break;
 }
}
const FX_BANNERS={victory:['VICTORY','勝利'],boss:['BOSS DEFEATED','節目の撃破'],defeat:['DEFEAT','敗北'],draw:['DRAW','相討ち']};
function fxBanner(kind){
 const text=FX_BANNERS[kind];if(!text||!fxHasDOM())return;
 const el=document.createElement('div');el.className='fx-banner fx-banner-'+kind;el.innerHTML='<strong></strong><small></small>';
 el.firstChild.textContent=text[0];el.lastChild.textContent=text[1];fxEnsureLayer().appendChild(el);
 let done=false;const finish=()=>{if(done)return;done=true;el.remove();};el.addEventListener('animationend',finish,{once:true});setTimeout(finish,2800*fxTimeScale(fxSettings)+300);
}
function fxSkip(){
 if(fxLayer)fxLayer.replaceChildren();fxActive=0;
}
function fxEmit(events){
 for(const ev of events){
  if(fxSettings.effects!=='off')fxVisual(ev);
  fxSound(ev.kind==='cast'?'':ev.kind);
 }
}

/* hook: call after renderBattle() */
function fxAfterBattleRender(){
 if(typeof battle==='undefined'||!battle||typeof p==='undefined'||!p||!e)return;
 const snap=fxSnapshot(battle,p,e);if(!snap)return;
 if(battle!==fxPrevRef){fxPrevRef=battle;fxPrev=snap;return;}
 const prev=fxPrev;fxPrev=snap;
 if(fxSettings.effects==='off'&&!fxSettings.sfx)return;
 const events=fxDetectEvents(prev,snap,typeof cards!=='undefined'?cards:null,typeof ECONOMY!=='undefined'&&ECONOMY.bossEvery?ECONOMY.bossEvery:5);
 if(events.length)fxEmit(events);
}

/* summon reveal: results and guarantees are decided before this runs; it only decorates. */
function fxPullReveal(results,count){
 if(!fxHasDOM()||fxSettings.effects==='off')return;
 if(count>=100&&fxSettings.skip100)return;
 if(count>100)return; // 大量召喚は演出なし（結果一覧と要約で確認する）
 const list=fxPullHighlights(results,count);if(!list.length)return;
 fxCloseReveal();
 // A real <dialog> lives in the top layer, so it stays above other open modals (e.g. the reward picker).
 const overlay=document.createElement('dialog');overlay.className='fx-reveal';overlay.setAttribute('aria-label','召喚演出');
 overlay.innerHTML='<div class="fx-reveal-card"><span class="fx-reveal-rarity"></span><span class="fx-reveal-icon" aria-hidden="true"></span><strong class="fx-reveal-name"></strong><small class="fx-reveal-meta"></small></div><div class="fx-reveal-bar"><span class="fx-reveal-count"></span><button type="button" class="btn-secondary fx-reveal-skip">スキップ</button></div>';
 document.body.appendChild(overlay);fxReveal={overlay,index:-1,timer:0};
 try{overlay.showModal();}catch{overlay.setAttribute('open','');}
 overlay.addEventListener('close',()=>{if(fxReveal&&fxReveal.overlay===overlay){clearTimeout(fxReveal.timer);fxReveal=null;}overlay.remove();});
 const card=overlay.querySelector('.fx-reveal-card'),show=()=>{
  fxReveal.index++;if(fxReveal.index>=list.length){fxCloseReveal();return;}
  const r=list[fxReveal.index],c=typeof cards!=='undefined'?cards[r.id]:null,ur=r.rarity==='legend'||r.rarity==='mythic';
  card.className='fx-reveal-card rarity-'+r.rarity;card.querySelector('.fx-reveal-rarity').textContent=r.rarity==='mythic'?'LR':r.rarity==='legend'?'UR':'SR';
  card.querySelector('.fx-reveal-icon').textContent=c?.icon||'✦';card.querySelector('.fx-reveal-name').textContent=c?.name||'カード';
  card.querySelector('.fx-reveal-meta').textContent=(r.isNew?'NEW · ':'')+(c?.type||'');
  overlay.querySelector('.fx-reveal-count').textContent=(fxReveal.index+1)+' / '+list.length;
  void card.offsetWidth;card.classList.add('is-in');fxSound(ur?'revealUR':'reveal');
  clearTimeout(fxReveal.timer);fxReveal.timer=setTimeout(show,(ur?1700:1200)*fxTimeScale(fxSettings));
 };
 overlay.addEventListener('click',ev=>{if(ev.target.closest('.fx-reveal-skip'))fxCloseReveal();else show();});
 show();overlay.querySelector('.fx-reveal-skip')?.focus?.({preventScroll:true});
}
function fxCloseReveal(){if(!fxReveal)return;const {overlay,timer}=fxReveal;clearTimeout(timer);fxReveal=null;try{overlay.close?.();}catch{}overlay.remove();}

/* settings panel */
function fxRenderPanel(){
 const host=document.getElementById('fx-panel');if(!host)return;
 const opt=(value,label,cur)=>`<option value="${value}" ${String(cur)===String(value)?'selected':''}>${label}</option>`;
 host.innerHTML=`<div><p class="eyebrow">PRESENTATION</p><h2>演出と音</h2><p>戦闘中でも画面をタップすると演出をスキップできます。</p></div>
 <div class="fx-controls">
  <label>演出<select id="fx-effects" aria-label="演出">${opt('full','標準',fxSettings.effects)}${opt('light','軽量（動きを減らす）',fxSettings.effects)}${opt('off','オフ',fxSettings.effects)}</select></label>
  <label>演出の速さ<select id="fx-speed" aria-label="演出の速さ">${opt(0.75,'ゆっくり',fxSettings.speed)}${opt(1,'標準',fxSettings.speed)}${opt(1.5,'速め',fxSettings.speed)}${opt(2,'最速',fxSettings.speed)}</select></label>
  <label>効果音 <output id="fx-sfx-out">${Math.round(fxSettings.sfx*100)}</output><input id="fx-sfx" type="range" min="0" max="100" step="5" value="${Math.round(fxSettings.sfx*100)}" aria-label="効果音の音量"></label>
  <label>BGM <output id="fx-bgm-out">${Math.round(fxSettings.bgm*100)}</output><input id="fx-bgm" type="range" min="0" max="100" step="5" value="${Math.round(fxSettings.bgm*100)}" aria-label="BGMの音量"></label>
  <label class="fx-check"><input id="fx-skip100" type="checkbox" ${fxSettings.skip100?'checked':''}> 100連召喚の演出を省略</label>
  <button id="fx-test" class="btn-secondary" type="button">効果音を試す</button>
 </div>`;
}
function fxBindPanel(){
 const host=document.getElementById('fx-panel');if(!host)return;
 host.addEventListener('input',ev=>{
  const el=ev.target;
  if(el.id==='fx-sfx'){fxSettings.sfx=fxClamp01(el.value/100);document.getElementById('fx-sfx-out').textContent=Math.round(fxSettings.sfx*100);fxUnlockAudio();}
  else if(el.id==='fx-bgm'){fxSettings.bgm=fxClamp01(el.value/100);document.getElementById('fx-bgm-out').textContent=Math.round(fxSettings.bgm*100);fxUnlockAudio();}
  else return;
  fxSave();fxApplySettings();
 });
 host.addEventListener('change',ev=>{
  const el=ev.target;
  if(el.id==='fx-effects')fxSettings.effects=['full','light','off'].includes(el.value)?el.value:'full';
  else if(el.id==='fx-speed')fxSettings.speed=FX_SPEEDS.includes(Number(el.value))?Number(el.value):1;
  else if(el.id==='fx-skip100')fxSettings.skip100=el.checked;
  else return;
  fxSave();fxApplySettings();
 });
 host.addEventListener('click',ev=>{
  if(ev.target.closest('#fx-test')){fxUnlockAudio();setTimeout(()=>{fxSound('victory');},60);}
 });
}
function fxInit(){
 if(!fxHasDOM())return;
 fxLoad();fxApplySettings();fxRenderPanel();fxBindPanel();
 // Any tap skips running effects but never blocks the underlying control.
 document.addEventListener('pointerdown',()=>{fxSkip();fxUnlockAudio();},{capture:true,passive:true});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){fxSkip();fxCloseReveal();}},{capture:true});
 document.addEventListener('visibilitychange',fxSyncBgm);
}
if(typeof document!=='undefined'&&document.body)fxInit();
