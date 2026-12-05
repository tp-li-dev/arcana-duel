// The old `minions` count remains the total. Unspecified creatures are beasts.
const SUMMON_RACES={
 spirit:{name:'精霊',icon:'🧚',description:'終了時、1体につきHP1回復・予兆1。回復はまとめて1回発動。'},
 beast:{name:'幻獣',icon:'🐺',description:'終了時、1体につき通常2ダメージ。従来の種族指定なしの眷属は幻獣。'},
 undead:{name:'不死者',icon:'💀',description:'終了時、1体につき通常1ダメージ。生贄時は1体につき裂隙2・盾2。'},
 machine:{name:'機械兵',icon:'⚙️',description:'終了時、1体につき盾3。守りを次の相手ターンに備える。'},
 dragon:{name:'竜',icon:'🐉',description:'終了時、1体につき通常4ダメージ。双方生存時、自分に同数の熱。'}
};
const SUMMON_RETURN_ORDER=['beast','spirit','undead','machine','dragon'];
function syncSummons(a){
 const roster=Object.fromEntries(Object.keys(SUMMON_RACES).map(race=>[race,clamp(a.tribes?.[race],0,12)]));
 const total=clamp(a.minions,0,12),count=Object.values(roster).reduce((s,n)=>s+n,0);
 if(count<total)roster.beast+=total-count;
 else if(count>total){let remove=count-total;for(const race of SUMMON_RETURN_ORDER){const n=Math.min(remove,roster[race]);roster[race]-=n;remove-=n;if(!remove)break;}}
 a.minions=total;a.tribes=roster;
 if(!Object.hasOwn(SUMMON_RACES,a.sacrificePriority))a.sacrificePriority='beast';
 return roster;
}
function summon(a,race,n){if(!Object.hasOwn(SUMMON_RACES,race))return 0;const roster=syncSummons(a);if(a.hp<=0)return 0;const added=Math.min(12-a.minions,clamp(n,0,12));roster[race]+=added;a.minions+=added;trackBattleProgress(a,'summoned',added);return added;}
function summonCount(a,race){const roster=syncSummons(a);return race===undefined?a.minions:Object.hasOwn(SUMMON_RACES,race)?roster[race]:0;}
function sacrifice(a,n,preferred){const roster=syncSummons(a),first=preferred===undefined?a.sacrificePriority:preferred;if(!Object.hasOwn(SUMMON_RACES,first)||a.hp<=0)return 0;let remaining=Math.min(a.minions,clamp(n,0,12)),removed=0,dead=0;for(const race of [first,...SUMMON_RETURN_ORDER.filter(r=>r!==first)]){const count=Math.min(remaining,roster[race]);roster[race]-=count;a.minions-=count;remaining-=count;removed+=count;if(race==='undead')dead+=count;if(!remaining)break;}if(dead){gain(a,'rift',dead*2);gain(a,'shield',dead*2);}trackBattleProgress(a,'sacrificed',removed);if(removed)log(a.name+'：眷属'+removed+'体を生贄'+(dead?'（不死者の遺産 '+dead*2+'）':''));return removed;}
function setSacrificePriority(a,race){if(!battle||a!==p||battle.phase!=='player'||a.hp<=0||!Object.hasOwn(SUMMON_RACES,race))return false;syncSummons(a);a.sacrificePriority=race;return true;}
function returnOneSummon(a){const roster=syncSummons(a);for(const race of SUMMON_RETURN_ORDER){if(roster[race]>0){roster[race]--;a.minions--;return race;}}return null;}
function summonStrike(a,b,damage,label){if(a.hp<=0||b.hp<=0)return;damage=clamp(damage+Math.floor(clamp(a.power,0,COMBAT_INTEGER_MAX)/2),0,COMBAT_INTEGER_MAX);const blocked=Math.min(b.shield,damage);b.shield-=blocked;const loss=hurt(b,damage-blocked);log(a.name+'の'+label+'：'+loss+'ダメージ'+(blocked?'（盾 '+blocked+'）':''));}
function resolveSummons(a){
 const roster={...syncSummons(a)},b=other(a);
 if(!a.minions||a.hp<=0||!b||b.hp<=0)return;
 // Resolve only creatures present now. Newly summoned creatures wait until next turn.
 try{
  if(roster.spirit){heal(a,roster.spirit);if(checkWinner())return;gain(a,'omen',roster.spirit);log(a.name+'の精霊：回復・予兆 '+roster.spirit);}
  if(roster.beast){summonStrike(a,b,roster.beast*2,'幻獣');if(checkWinner())return;}
  if(roster.undead){summonStrike(a,b,roster.undead,'不死者');if(checkWinner())return;}
  if(roster.machine){gain(a,'shield',roster.machine*3);log(a.name+'の機械兵：盾 '+roster.machine*3);}
  if(roster.dragon){summonStrike(a,b,roster.dragon*4,'竜');if(checkWinner())return;gain(a,'heat',roster.dragon);}
 }finally{returnOneSummon(a);}
}
