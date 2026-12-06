'use strict';
// 対戦後の再戦ボタン（VS の位置）とデバフ表示の純ロジック。DOM を使わない関数だけを app.js から取り出して検証する。
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
function grab(name){
 const start=app.indexOf('function '+name+'(');assert.ok(start>=0,name);
 let depth=0,i=app.indexOf('{',start);const begin=i;
 for(;i<app.length;i++){const ch=app[i];if(ch==='{')depth++;else if(ch==='}'&&--depth===0)break;}
 return app.slice(start,i+1);
}
function sandbox(extra={}){
 var ctx=vm.createContext({CHALLENGE_LEVEL_MAX:1000,challengeMaxLevel:()=>1,challengeLevelNumber:v=>Math.max(1,Math.floor(Number(v))||1),ensureChallenge:()=>({best:5}),battle:null,pending:null,getPendingReward:()=>ctx.pending,...extra});
 vm.runInContext([grab('upkeepPreview'),grab('rematchPlan')].join('\n')+';this.api={upkeepPreview,rematchPlan,setBattle:b=>{battle=b;},setPending:v=>{pending=v;}};',ctx);
 return ctx.api;
}
test('upkeep preview sums the damage that is certain at the start of the next own turn',()=>{
 const {upkeepPreview}=sandbox();
 assert.deepEqual(JSON.parse(JSON.stringify(upkeepPreview({}))),{total:0,lines:[]});
 const u=upkeepPreview({bomb:1,debt:6,heat:5,poison:4,frost:7,tax:1,freeze:2});
 assert.equal(u.total,10+6+2+4);
 assert.ok(u.lines[0].startsWith('HP −22')&&u.lines[0].includes('爆弾 10')&&u.lines[0].includes('熱 2'));
 assert.ok(u.lines.some(l=>l.startsWith('魔力 −3')),'frost 7 costs 2 mana plus tax 1');
 assert.ok(u.lines.some(l=>l.includes('補充 −2')));
 assert.equal(upkeepPreview({frost:99}).lines[0].startsWith('魔力 −3'),true,'frost mana loss is capped at 3');
});
test('rematch button: none while playing, trial or friend duel; normal wins and losses; trial levels advance on a win only',()=>{
 const s=sandbox();
 assert.equal(s.rematchPlan(),null);
 s.setBattle({phase:'player'});assert.equal(s.rematchPlan(),null);
 s.setBattle({phase:'done',trial:true,winner:'player'});assert.equal(s.rematchPlan(),null);
 s.setBattle({phase:'done',pvp:true,winner:'player'});assert.equal(s.rematchPlan(),null);
 s.setBattle({phase:'done',winner:'player'});assert.match(s.rematchPlan().label,/もう一戦/);
 s.setBattle({phase:'done',winner:'enemy'});assert.match(s.rematchPlan().label,/もう一度/);
 s.setBattle({phase:'done',winner:'player',challenge:{level:3}});assert.equal(s.rematchPlan().level,4);
 s.setBattle({phase:'done',winner:'enemy',challenge:{level:3}});assert.equal(s.rematchPlan().level,3);
 s.setBattle({phase:'done',winner:'player',challenge:{level:6}});assert.equal(s.rematchPlan().level,6,'cannot pass best+1');
});
test('the rematch button waits until the reward card has been chosen',()=>{
 const s=sandbox();
 s.setBattle({phase:'done',winner:'player'});
 s.setPending({offers:[1,2,3]});assert.equal(s.rematchPlan(),null);
 s.setPending(null);assert.ok(s.rematchPlan());
 s.setBattle({phase:'done',winner:'player',challenge:{level:2}});s.setPending({offers:[1]});assert.equal(s.rematchPlan(),null);
});
test('the button sits over the VS mark without taking a grid slot, and the status strip is tappable',()=>{
 const shell=fs.readFileSync(path.join(root,'src/shell.html'),'utf8'),css=fs.readFileSync(path.join(root,'src/styles.css'),'utf8');
 assert.ok(shell.indexOf('id="rematch-btn"')>shell.indexOf('class="versus-mark"'));
 assert.ok(/\.rematch-btn\{position:absolute;left:50%;top:50%/.test(css));
 assert.ok(app.includes("data-action=\"status-${which}\""));
 assert.ok(app.includes('statusGroupsHTML(a)'));
});
