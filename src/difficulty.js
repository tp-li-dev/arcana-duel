/* 難易度（標準／強敵／極限）。標準は従来どおり（変更なし）。
 * 設定は専用キー arcana-difficulty-v1 に保存し、プロフィール形式は変えない。
 * 強敵・極限は敵の HP/攻撃力/装甲を階層に応じて加速的に強め、報酬を増やす（ガチャ保証・天井は不変）。
 * 挑戦モード（battle.challenge）では適用しない。 */
const DIFFICULTY_KEY='arcana-difficulty-v1';
const DIFFICULTY_LEVELS=Object.freeze([
 Object.freeze({id:0,name:'標準',hint:'従来どおりの強さ',reward:100}),
 Object.freeze({id:1,name:'強敵',hint:'敵のHP・攻撃力・装甲が階層とともに伸びる。報酬+25%',reward:125}),
 Object.freeze({id:2,name:'極限',hint:'敵が大きく強化され、AIも先読みする。報酬+60%',reward:160})
]);
function difficultySanitize(value){const n=Number(value);return Number.isInteger(n)&&n>=0&&n<DIFFICULTY_LEVELS.length?n:0;}
function difficultyLoad(storage=(typeof localStorage!=='undefined'?localStorage:null)){try{const raw=storage&&storage.getItem(DIFFICULTY_KEY);return raw?difficultySanitize(JSON.parse(raw).level):0;}catch(_){return 0;}}
function difficultySave(level,storage=(typeof localStorage!=='undefined'?localStorage:null)){level=difficultySanitize(level);try{if(storage)storage.setItem(DIFFICULTY_KEY,JSON.stringify({level}));}catch(_){}return level;}
let difficultyCurrent=0;
function difficultyLevel(){return difficultyCurrent;}
function difficultySet(level){difficultyCurrent=difficultySave(level);return difficultyCurrent;}
/* 階層 stage・難易度 level に対する敵の強化値（純粋関数）。 */
function difficultyScale(level,stage){
 level=difficultySanitize(level);stage=Math.max(1,Math.min(9999,Math.floor(Number(stage))||1));
 if(!level)return {hpPercent:100,power:0,armor:0,shield:0,aiDepth2:false,reward:100};
 const lv=DIFFICULTY_LEVELS[level];
 if(level===1)return {hpPercent:120+2*stage,power:1+Math.floor(stage/5),armor:Math.floor(stage/6),shield:4,aiDepth2:false,reward:lv.reward};
 return {hpPercent:150+4*stage,power:3+Math.floor(stage/3),armor:1+Math.floor(stage/3),shield:10,aiDepth2:true,reward:lv.reward};
}
function applyDifficulty(level){
 if(!battle||!e||battle.challenge)return null;
 level=difficultySanitize(level);battle.difficulty=level;if(!level)return null;
 const s=difficultyScale(level,battle.stage);
 e.max=e.hp=clamp(Math.floor(e.max*s.hpPercent/100),1,COMBAT_INTEGER_MAX);
 e.power=clamp(e.power+s.power,0,COMBAT_INTEGER_MAX);e.armor=clamp(e.armor+s.armor,0,COMBAT_INTEGER_MAX);
 if(e.permanent){e.permanent.power=(e.permanent.power||0)+s.power;e.permanent.shield=(e.permanent.shield||0)+s.armor;}
 gain(e,'shield',s.shield);
 if(battle.economy){for(const key of ['winXP','winPoints','winGemsCap','winBaseGems','winDust','bossXP','bossPoints','bossGems','bossDust']){const v=battle.economy[key];if(Number.isFinite(v))battle.economy[key]=Math.floor(v*s.reward/100);}}
 log('難易度：'+DIFFICULTY_LEVELS[level].name);
 normalize(e);return s;
}
