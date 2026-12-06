/* Mid-battle autosave. Stored under its own key so the profile save format is untouched.
   Only player-phase states are written (never mid-CPU-turn), so a restored battle always
   resumes at a safe player-turn boundary. Finished or rewarded battles are never restored. */
const BATTLE_SAVE_KEY='arcana-battle-v1',BATTLE_SAVE_VERSION=1,BATTLE_SAVE_FORMAT='arcana-battle';
let battleSaveGen=0,battleSaveLastBody='',battleSaveStaleNotified=false,battleSaveStatus='idle';

function battleSaveStorage(){try{return typeof localStorage!=='undefined'?localStorage:window.localStorage;}catch{return null;}}
// Any completed battle changes wins/xp/stage, which invalidates an older snapshot (blocks double rewards
// even if the app died between awarding and clearing).
function battleProgressMark(){return profile?[profile.wins,profile.xp,profile.stage].join('|'):'';}
function battleSaveFail(message){throw Error(message);}
function bsFinite(value,label){if(typeof value!=='number'||!Number.isFinite(value)||Math.abs(value)>Number.MAX_SAFE_INTEGER)battleSaveFail('数値が不正です: '+label);return value;}
function bsIds(list,label,limit=400){
 if(!Array.isArray(list)||list.length>limit)battleSaveFail('カード列が不正です: '+label);
 for(const id of list)if(!Number.isInteger(id)||id<0||id>=cards.length)battleSaveFail('カードIDが範囲外です: '+label);
 return list;
}
function bsIndexes(list,size,label){
 if(!Array.isArray(list)||list.length>9)battleSaveFail('手札の印が不正です: '+label);
 for(const i of list)if(!Number.isInteger(i)||i<0||i>=size)battleSaveFail('手札の印が範囲外です: '+label);
}
function validateSavedFighter(f,label){
 if(!f||typeof f!=='object'||Array.isArray(f))battleSaveFail('戦闘者が不正です: '+label);
 const template=fighter('テンプレート',[]);
 for(const [key,base] of Object.entries(template)){
  if(!(key in f)){f[key]=copy(base);continue;}
  const value=f[key];
  if(base===null){if(value!==null&&!['number','string'].includes(typeof value))battleSaveFail('型が不正です: '+label+'.'+key);continue;}
  if(Array.isArray(base)){if(!Array.isArray(value))battleSaveFail('型が不正です: '+label+'.'+key);continue;}
  if(typeof base==='object'){if(!value||typeof value!=='object'||Array.isArray(value))battleSaveFail('型が不正です: '+label+'.'+key);continue;}
  if(typeof value!==typeof base)battleSaveFail('型が不正です: '+label+'.'+key);
  if(typeof base==='number')bsFinite(value,label+'.'+key);
 }
 if(f.max<1||f.hp<=0||f.hp>f.max)battleSaveFail('HPが不正です: '+label);
 for(const key of ['deck','discard','exile'])bsIds(f[key],label+'.'+key);
 bsIds(f.hand,label+'.hand',9);
 for(const key of ['held','carried','pendingRetained'])bsIndexes(f[key],f.hand.length,label+'.'+key);
 if(f.resolvingRetained!==null&&!(Number.isInteger(f.resolvingRetained)&&f.resolvingRetained>=0&&f.resolvingRetained<cards.length))battleSaveFail('保持札が不正です: '+label);
 if(!Array.isArray(f.rules)||f.rules.length>64)battleSaveFail('法則が不正です: '+label);
 for(const r of f.rules){if(!r||typeof r.event!=='string'||typeof r.effect!=='string'||!['self','enemy'].includes(r.target))battleSaveFail('法則が不正です: '+label);bsFinite(r.n,label+'.rules.n');}
 if(!Array.isArray(f.turnTypes)||f.turnTypes.length>32||f.turnTypes.some(t=>typeof t!=='string'))battleSaveFail('属性履歴が不正です: '+label);
 for(const race of Object.keys(template.tribes))bsFinite(f.tribes[race],label+'.tribes');
 if(!Object.hasOwn(template.tribes,f.sacrificePriority))battleSaveFail('生贄優先度が不正です: '+label);
 if(f.permanent!==undefined){if(!f.permanent||typeof f.permanent!=='object'||Array.isArray(f.permanent))battleSaveFail('永続値が不正です: '+label);for(const [k,v] of Object.entries(f.permanent))bsFinite(v,label+'.permanent.'+k);}
 if(f.manaVault!==undefined&&(f.manaVault!==true||!Number.isSafeInteger(f.manaStored)||f.manaStored<0||f.manaStored>resourceLimit(f,'energy'))||f.manaVault===undefined&&f.manaStored!==undefined)battleSaveFail('魔力貯蔵データが不正です: '+label);
 if(f.divine!==undefined&&!validDivineState(f.divine,f.turns))battleSaveFail('神域データが不正です: '+label);
 return f;
}
// Throws a descriptive Error for any snapshot that is not safe to resume; returns the checked battle.
function validateBattleSnapshot(b){
 if(!b||typeof b!=='object'||Array.isArray(b))battleSaveFail('対戦データの形式が違います');
 if(b.phase!=='player')battleSaveFail('プレイヤーのターン以外は復元できません');
 if(b.winner!==null||b.rewarded)battleSaveFail('終了済みの対戦です');
 if(typeof b.trial!=='boolean')battleSaveFail('試運転の設定が不正です');
 for(const key of ['round','stage','rng','cpuActions'])bsFinite(b[key],key);
 if(!Number.isInteger(b.round)||b.round<1||!Number.isInteger(b.stage)||b.stage<1||b.stage>9999||!Number.isInteger(b.rng)||b.rng<=0||b.rng>4294967295)battleSaveFail('対戦の進行値が不正です');
 if(!Object.hasOwn(THEMES,b.enemyTheme))battleSaveFail('敵の系統が不正です');
 if(b.challenge!==undefined&&b.challenge!==null){const trial=typeof sanitizeChallenge==='function'?sanitizeChallenge(b.challenge):null;if(!trial)battleSaveFail('試練データが不正です');b.challenge=trial;}
 if(b.enemyProfile!==undefined&&b.enemyProfile!==null){const profile=typeof sanitizeEnemyProfile==='function'?sanitizeEnemyProfile(b.enemyProfile):null;if(!profile)battleSaveFail('敵の流派データが不正です');b.enemyProfile=profile;}
 if(!Array.isArray(b.logs)||b.logs.length>200||b.logs.some(x=>typeof x!=='string'))battleSaveFail('ログが不正です');
 if(!b.progress||typeof b.progress!=='object'||!b.upgrades||typeof b.upgrades!=='object'||!b.loadout||typeof b.loadout!=='object')battleSaveFail('対戦の付随データが不正です');
 for(const key of BATTLE_PROGRESS_KEYS)bsFinite(b.progress[key],'progress.'+key);
 for(const key of ['hp','power','shield','energy'])bsFinite(b.upgrades[key],'upgrades.'+key);
 if(b.economy!==null&&(typeof b.economy!=='object'||Array.isArray(b.economy)))battleSaveFail('経済設定が不正です');
 validateSavedFighter(b.p,'p');validateSavedFighter(b.e,'e');if(!!b.p.divine!==!!b.e.divine)battleSaveFail('神域モードが不正です');
 return b;
}
// Returns {record} for a restorable snapshot, {record:null,reason} otherwise. Never throws.
function readBattleSave(storage=battleSaveStorage()){
 let text=null;try{text=storage?.getItem(BATTLE_SAVE_KEY);}catch{return{record:null,reason:'unavailable'};}
 if(!text)return{record:null,reason:'none'};
 try{
  const record=JSON.parse(text);
  if(!record||record.format!==BATTLE_SAVE_FORMAT||![BATTLE_SAVE_VERSION,2,3].includes(record.version))battleSaveFail('保存形式が違います');
  bsFinite(record.generation,'generation');bsFinite(record.savedAt,'savedAt');bsFinite(record.catalog,'catalog');
  battleSaveGen=Math.max(battleSaveGen,record.generation);
  if(record.catalog>cards.length)battleSaveFail('新しい版で保存された対戦です');
  if(record.mark!==battleProgressMark())battleSaveFail('保存後に別の対戦が完了しています');
  validateBattleSnapshot(record.battle);const vault=!!(record.battle.p.manaVault||record.battle.e.manaVault);if(record.version===3?!vault:vault||(record.version===2)!==!!record.battle.p.divine)battleSaveFail('神域・魔力貯蔵の保存形式が不正です');
  return{record};
 }catch(error){return{record:null,reason:'invalid',error:error.message};}
}
function restoreBattleSave(record){
 if(!record?.battle)return false;
 battle=record.battle;p=battle.p;e=battle.e;battleSaveLastBody=JSON.stringify(battle);
 if(typeof syncSummons==='function'){syncSummons(p);syncSummons(e);}
 normalize(p);normalize(e);
 return true;
}
function clearBattleSave(){
 battleSaveLastBody='';
 try{battleSaveStorage()?.removeItem(BATTLE_SAVE_KEY);}catch{}
}
// A battle the player has not acted in (the one created automatically at launch) is never saved,
// so it cannot trigger a "resume?" prompt on the next launch.
function battleHasProgress(b){
 if(!b||typeof b!=='object')return false;
 if(Number.isFinite(b.round)&&b.round>1)return true;
 const progress=b.progress;if(!progress||typeof progress!=='object')return false;
 return Object.values(progress).some(v=>Number.isFinite(v)&&v>0);
}
// Returns {ok,reason}. Failure never interrupts the battle.
function saveBattleNow(force=false){
 try{
  const storage=battleSaveStorage();if(!storage||!battle||simulation)return{ok:false,reason:'skip'};
  if(battle.phase==='done'||battle.rewarded){clearBattleSave();return{ok:false,reason:'finished'};}
  if(battle.phase!=='player')return{ok:false,reason:'not-player-phase'};
  if(!battleHasProgress(battle))return{ok:false,reason:'no-progress'};
  const body=JSON.stringify(battle);if(!force&&body===battleSaveLastBody)return{ok:true,reason:'unchanged'};
  let stored=null;try{stored=JSON.parse(storage.getItem(BATTLE_SAVE_KEY)||'null');}catch{}
  const storedGen=Number.isFinite(stored?.generation)?stored.generation:0;
  if(storedGen>battleSaveGen){battleSaveStatus='stale';return{ok:false,reason:'stale'};}
  battleSaveGen+=1;
  storage.setItem(BATTLE_SAVE_KEY,'{"format":"'+BATTLE_SAVE_FORMAT+'","version":'+(battle.p.manaVault||battle.e.manaVault?3:battle.p.divine?2:BATTLE_SAVE_VERSION)+',"generation":'+battleSaveGen+',"savedAt":'+Date.now()+',"catalog":'+cards.length+',"mark":'+JSON.stringify(battleProgressMark())+',"battle":'+body+'}');
  battleSaveLastBody=body;battleSaveStatus='saved';return{ok:true,reason:'saved'};
 }catch(error){battleSaveStatus='error';return{ok:false,reason:'error',error:error.message};}
}
// Called after each render of the battle view.
function autosaveBattle(){
 if(!battle)return;
 const result=saveBattleNow();
 if(result.reason==='stale'&&!battleSaveStaleNotified&&typeof toast==='function'){battleSaveStaleNotified=true;toast('別のタブで対戦が進んでいるため、このタブでは自動保存しません');}
}
function offerBattleResume(){
 const found=readBattleSave();
 if(!found.record){if(found.reason==='invalid')clearBattleSave();return false;}
 if(found.record&&!battleHasProgress(found.record.battle)){clearBattleSave();return false;}
 const record=found.record,b=record.battle,when=new Date(record.savedAt),pad=n=>String(n).padStart(2,'0');
 const label=(when.getMonth()+1)+'/'+when.getDate()+' '+pad(when.getHours())+':'+pad(when.getMinutes());
 let decided=false;
 const resume=()=>{if(decided)return;decided=true;restoreBattleSave(record);selectedHand=-1;showView('battle');renderBattle();toast('前回の対戦を再開しました');};
 const discard=()=>{if(decided)return;decided=true;clearBattleSave();enterIdle();};
 modal('前回の対戦を再開しますか？','<p>'+(b.trial?'試運転':'第'+b.stage+'層')+' · ラウンド '+b.round+' · あなた '+b.p.hp+'/'+b.p.max+' · 敵 '+b.e.hp+'/'+b.e.max+'</p><p class="muted">'+label+' に自動保存された対戦です。破棄すると新しい決闘を始めます。</p>',[{label:'破棄して新しく始める',run:discard},{label:'再開する',primary:true,run:resume}]);
 // Dismissing the dialog is non-destructive: it resumes.
 $('modal').addEventListener('close',resume,{once:true});
 return true;
}
