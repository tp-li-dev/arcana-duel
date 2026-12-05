'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {runtime}=require('../scripts/benchmark-challenge.cjs');
const J=(r,code)=>r.json(code);
const cfgJSON=cfg=>JSON.stringify(cfg);
// A battle created the same way the UI does it, with a fixed seed.
const start=(r,cfg,upgrades={})=>r.run(`(()=>{const cfg=sanitizeChallenge(${cfgJSON(cfg)}),stage=challengeStage(cfg.level);createBattle(BASE_DECK,stage,${JSON.stringify(upgrades)},false,BASE_DECK,4242,challengeEnemyKit(cfg),cfg);return true;})()`);

test('challenge data is sanitised: unknown ids dropped, level clamped, multiplier recomputed', () => {
 const r=runtime();
 assert.equal(J(r,'sanitizeChallenge(null)'),null);
 assert.equal(J(r,'sanitizeChallenge([1])'),null);
 assert.deepEqual(J(r,'sanitizeChallenge({level:"7.9",vows:["nohold","evil","nohold"],special:"evil",mult:99999})'),{level:7,vows:['nohold'],special:'',mult:115});
 assert.equal(J(r,'sanitizeChallenge({level:-5}).level'),1);
 assert.equal(J(r,'sanitizeChallenge({level:1e12}).level'),9999);
 assert.equal(J(r,'sanitizeChallenge({level:"abc"}).level'),1);
 // The multiplier is additive and has no ceiling of its own: every vow plus a stage stacks.
 const all=J(r,'sanitizeChallenge({level:1,vows:CHALLENGE_VOW_IDS,special:"marsh"})');
 assert.equal(all.vows.length,8);assert.equal(all.mult,100+15+10+15+15+25+15+35+30+20);
});

test('hazards grow with the level, rotate between levels and are deterministic', () => {
 const r=runtime();
 assert.deepEqual(J(r,'[1,2].map(L=>challengeHazardIds(L).length)'),[0,0]);
 assert.deepEqual(J(r,'[3,6,9,12,15,18,21,22,5000].map(L=>challengeHazardIds(L).length)'),[1,2,3,4,5,6,7,7,7]);
 assert.notDeepEqual(J(r,'challengeHazardIds(9)'),J(r,'challengeHazardIds(10)'));
 assert.deepEqual(J(r,'challengeHazardIds(9)'),J(r,'challengeHazardIds(9)'));
 for(const L of [3,8,21,300])assert.equal(new Set(J(r,`challengeHazardIds(${L})`)).size,J(r,`challengeHazardIds(${L}).length`),'no hazard is listed twice');
});

test('enemy kit: boss from level 3, second form from level 8, elite vow and special stage override', () => {
 const r=runtime();
 assert.equal(J(r,'challengeEnemyKit({level:1}).boss'),'');
 assert.deepEqual(J(r,'(()=>{const k=challengeEnemyKit({level:3});return[k.boss,k.phase]})()'),['chronicler',1]);
 assert.deepEqual(J(r,'(()=>{const k=challengeEnemyKit({level:8});return[k.boss,k.phase]})()'),['debtking',2]);
 assert.deepEqual(J(r,'(()=>{const k=challengeEnemyKit({level:1,vows:["elite"]});return[!!k.boss,k.phase]})()'),[true,2]);
 assert.equal(J(r,'challengeEnemyKit({level:4,special:"hall"}).id'),'usurer');
 for(const L of [1,2,3,7,8,9,40,9999]){const k=J(r,`challengeEnemyKit({level:${L}})`);assert.deepEqual(k,J(r,`sanitizeEnemyProfile(${JSON.stringify(k)})`),'kit survives sanitising unchanged');}
});

test('a trial applies enemy-side rules at the start without weakening the player permanently', () => {
 const r=runtime();
 const up={hp:10,power:2,shield:3,energy:1};
 r.run('createBattle(BASE_DECK,5,'+JSON.stringify(up)+',true,BASE_DECK,4242)');
 const plain=J(r,'({pmax:p.max,ppower:p.power,pshield:p.shield,emax:e.max,epower:e.power})');
 start(r,{level:10},up);
 const t=J(r,'({pmax:p.max,ppower:p.power,pshield:p.shield,emax:e.max,eshield:e.shield,epower:e.power,challenge:battle.challenge,logs:battle.logs})');
 assert.equal(t.pmax,plain.pmax);assert.equal(t.ppower,plain.ppower);
 assert.ok(t.emax>plain.emax,'enemy HP is higher');assert.ok(t.epower>=plain.epower+2,'enemy attack is higher');
 assert.ok(t.eshield>=24,'enemy opens with a shield');
 assert.equal(t.challenge.level,10);assert.ok(t.logs.some(l=>l.includes('深淵の試練 Lv.10')));
 assert.equal(J(r,'challengeHPPercent(10)'),122);assert.equal(J(r,'challengeHPPercent(100)'),500);
 assert.equal(J(r,'battle.challenge===null'),false);
});

test('vows act for that battle only', () => {
 const r=runtime();
 start(r,{level:1,vows:['poisoned','indebted','fragile']},{hp:10});
 // The burdens are settled at the first turn start: poison hits once and decays, the debt is paid in full.
 const s=J(r,'({max:p.max,hp:p.hp,poison:p.poison,debt:p.debt})');
 assert.equal(s.max,Math.ceil((60+10*3)/2));assert.equal(s.poison,3);assert.equal(s.debt,0);assert.equal(s.hp,s.max-4-6);
 start(r,{level:1},{hp:10});
 assert.equal(J(r,'p.max'),90,'a normal battle afterwards is untouched');
 // No hold / no mulligan
 start(r,{level:1,vows:['nohold','nomull']});
 assert.equal(J(r,'toggleHold(p,0)'),false);assert.equal(J(r,'canMulligan()'),false);
 start(r,{level:1});
 assert.equal(J(r,'canMulligan()'),true);assert.equal(J(r,'toggleHold(p,0)'),true);
 // Halved healing for the player only
 start(r,{level:1,vows:['halfheal']});
 assert.deepEqual(J(r,'(()=>{p.hp=10;e.hp=10;return[heal(p,9),heal(e,9)]})()'),[4,9]);
 start(r,{level:1,vows:['lowmana']});
 const lowered=J(r,'p.energy'),base=(start(r,{level:1}),J(r,'p.energy'));
 assert.equal(lowered,base-1);
});

test('environment hazards fire on the right turns and scale with the level', () => {
 const r=runtime();
 // Level 8 rotates to [miasma, tide]: poison ceil(8/3) on the first turn, less mana on even rounds.
 assert.deepEqual(J(r,'challengeHazardIds(8)'),['miasma','tide']);
 start(r,{level:8});
 assert.equal(J(r,'p.poison'),3,'miasma: poison +ceil(8/3)');
 // Level 4 is the levy: debt +ceil(4/4) every turn.
 assert.deepEqual(J(r,'challengeHazardIds(4)'),['levy']);
 start(r,{level:4});
 assert.equal(J(r,'p.debt'),1);
 start(r,{level:8});
 const withTide=J(r,'(()=>{const before=p.cap;battle.round=2;p.energy=0;begin(p);return[before,p.energy,p.cap]})()');
 assert.ok(withTide[1]<=withTide[2]-1,'tide drains mana on even rounds');
 // Level 7 starts with the blood moon: ceil(7/4)=2 true damage at the start of every one of your turns.
 assert.deepEqual(J(r,'challengeHazardIds(7)'),['bloodmoon','miasma']);
 start(r,{level:7});
 assert.equal(J(r,'p.hp')<=J(r,'p.max')-2,true);
 // Level 21 runs all seven; the enemy side gets its shield and mana at its own turn start.
 start(r,{level:21});
 // (An enemy's shield partly decays at its turn start in the base game, so check the hook's own log.)
 r.run('begin(e)');
 assert.ok(J(r,'battle.logs').some(l=>l.includes('敵の盾+23')&&l.includes('敵の魔力+3')),'siege: enemy shield +2+L and reserve mana each of its turns');
});

test('special stages change the board for both sides', () => {
 const r=runtime();
 start(r,{level:1,special:'marsh'});
 assert.equal(J(r,'e.poison'),0);r.run('begin(e)');assert.equal(J(r,'e.poison'),1);assert.equal(J(r,'p.poison')>=1,true);
 start(r,{level:1,special:'bastion'});
 assert.ok(J(r,'e.shield')>=4+2+20+4,'bastion opens with a thick shield');
 start(r,{level:1,special:'hall'});
 assert.equal(J(r,'battle.enemyProfile.id'),'usurer');
 const debt=J(r,'p.debt');r.run('begin(e)');assert.equal(J(r,'p.debt'),debt+2);
 start(r,{level:1,special:'surge'});
 const energy=J(r,'e.energy');r.run('begin(e)');assert.ok(J(r,'e.energy')>=Math.min(energy,J(r,'e.cap')));
});

test('boss second form that starts a trial applies its one-time effects exactly once', () => {
 const r=runtime();
 // Level 20 rotates to the marshal (index 1 of 6 => chronicler?); find a level whose boss is voidking and phase 2.
 const level=J(r,'(()=>{for(let L=8;L<60;L++){const k=challengeEnemyKit({level:L});if(k.boss==="voidking")return L;}return 0})()');
 assert.ok(level>=8);
 start(r,{level});
 assert.equal(J(r,'battle.enemyProfile.phase'),2);assert.equal(J(r,'e.guard'),1,'voidking guard from the start');
 const shield=J(r,'e.shield');
 r.run('bossCheckPhase()');
 assert.equal(J(r,'e.shield'),shield,'no second activation');
});

test('rewards are paid once, scale with vows, and a failed save loses nothing', () => {
 const r=runtime();
 const finishBattle=(winner)=>r.run(`(()=>{battle.rewarded=false;battle.reward=undefined;battle.phase='done';battle.winner='${winner}';return true;})()`);
 r.run('saveProfile()');
 const gems0=J(r,'profile.gems'),xp0=J(r,'profile.xp');
 start(r,{level:1,vows:['nohold','lowmana']});
 finishBattle('player');
 const preview=J(r,'challengeRewardPreview(battle.challenge,0)');
 assert.equal(preview.mult,140);
 const reward=J(r,'awardBattle()');
 assert.equal(reward.gems,preview.gems);assert.equal(reward.challenge.first,true);
 assert.equal(J(r,'profile.gems'),gems0+preview.gems);assert.equal(J(r,'profile.challenge.best'),1);assert.equal(J(r,'profile.challenge.level'),2);
 assert.equal(J(r,'profile.xp'),xp0+J(r,'battle.economy.winXP'));
 // Double award is impossible.
 assert.equal(J(r,'awardBattle()'),null);assert.equal(J(r,'profile.gems'),gems0+preview.gems);
 // A repeat of a cleared level gives no first-clear bonus and does not move the best level.
 start(r,{level:1});finishBattle('player');
 const again=J(r,'awardBattle()');assert.equal(again.challenge.first,false);assert.equal(J(r,'profile.challenge.best'),1);
 assert.ok(again.gems<preview.gems);
 // Defeat pays the ordinary loss rewards and never advances progress.
 start(r,{level:2});finishBattle('enemy');
 const loss=J(r,'awardBattle()');assert.equal(loss.challenge.win,false);assert.equal(loss.gems,J(r,'battle.economy.lossGems'));assert.equal(J(r,'profile.challenge.best'),1);
 // A failed save throws, leaves everything as it was and can be retried.
 start(r,{level:2});finishBattle('player');
 const snapshot=J(r,'profile');const good=r.ctx.localStorage;
 r.ctx.localStorage={getItem:key=>good.getItem(key),setItem(){throw Error('quota');},removeItem(){}};
 assert.throws(()=>r.run('awardBattle()'));
 assert.deepEqual(J(r,'profile'),snapshot,'profile rolled back');assert.equal(J(r,'battle.rewarded'),false);
 r.ctx.localStorage=good;
 const retry=J(r,'awardBattle()');assert.ok(retry&&retry.challenge.first);assert.equal(J(r,'profile.challenge.best'),2);
 assert.equal(J(r,'awardBattle()'),null);
});

test('first-clear milestones pay on every fifth new level only', () => {
 const r=runtime();
 r.run('saveProfile();profile.challenge=normalizeChallengeState({version:1,best:4,level:5});saveProfile();');
 start(r,{level:5});r.run('battle.phase="done";battle.winner="player"');
 const reward=J(r,'awardBattle()');assert.equal(reward.challenge.milestone,true);
 const plan=J(r,'challengeRewardPreview({level:5},4)');assert.ok(plan.gems>=3000+1500+500);
 assert.equal(J(r,'challengeRewardPreview({level:5},5).milestone'),false);assert.equal(J(r,'challengeRewardPreview({level:6},5).milestone'),false);
});

test('older saves load unchanged; challenge state round-trips and cannot be forged', () => {
 const r=runtime();
 const before=J(r,'profile');assert.equal(before.challenge,null,'fresh profile starts without challenge data');
 assert.equal(J(r,'validateProfile(JSON.parse(JSON.stringify(profile))).challenge'),null,'old saves stay null');
 r.run('profile.challenge=normalizeChallengeState({version:1,best:12,level:9999,wins:5,bestVows:3,vows:["nohold","x"],special:"vault"})');
 const state=J(r,'profile.challenge');
 assert.equal(state.best,12);assert.equal(state.level,13,'selectable level never exceeds best+1');assert.deepEqual(state.vows,['nohold']);assert.equal(state.special,'vault');
 assert.deepEqual(J(r,'validateProfile(JSON.parse(JSON.stringify(profile))).challenge'),state);
 assert.equal(J(r,'normalizeChallengeState({version:1,best:-9,wins:"x",bestVows:99}).bestVows'),8);
 assert.equal(J(r,'normalizeChallengeState("evil").level'),1);
 // Existing owned cards, decks and currency survive the round trip untouched.
 const after=J(r,'validateProfile(JSON.parse(JSON.stringify(profile)))');
 for(const key of ['owned','decks','gems','dust','xp','stage','wins','points','claimedKits'])assert.deepEqual(after[key],before[key],key);
});

test('trial achievements unlock from the saved best level and vow count', () => {
 const r=runtime();
 r.run('saveProfile()');
 assert.equal(J(r,'getJourneyView().achievements.find(a=>a.id==="trial-1").claimable'),false);
 r.run('profile.challenge=normalizeChallengeState({version:1,best:5,level:6,wins:5,bestVows:3});saveProfile()');
 const claimable=J(r,'getJourneyView().achievements.filter(a=>a.metric.startsWith("challenge")&&a.claimable).map(a=>a.id)');
 assert.deepEqual(claimable.sort(),['trial-1','trial-5','trial-vow3']);
 const gems=J(r,'profile.gems');const result=J(r,'claimAchievement("trial-1")');
 assert.equal(result.gems,800);assert.equal(J(r,'profile.gems'),gems+800);
 assert.throws(()=>r.run('claimAchievement("trial-1")'),/受取済み/);
 assert.equal(J(r,'getJourneyView().titles.find(t=>t.id==="trial-1").unlocked'),true);
 assert.throws(()=>r.run('claimAchievement("trial-10")'),/達成/);
});

test('a trial battle round-trips through the battle save and rejects a forged challenge', () => {
 const r=runtime();
 start(r,{level:12,vows:['halfheal','nomull'],special:'vault'},{hp:5,power:1});
 r.run('for(let i=0;i<3&&battle.phase==="player";i++){const j=p.hand.findIndex(id=>canUse(p,id));if(j<0)break;use(p,e,j);}');
 r.run('saveBattleNow(true)');
 const record=J(r,'readBattleSave()');
 assert.ok(record.record,JSON.stringify(record));
 assert.deepEqual(record.record.battle.challenge,J(r,'battle.challenge'));
 const before=r.run('JSON.stringify(battle)');
 r.run('const rec=readBattleSave().record;restoreBattleSave(rec)');
 assert.equal(r.run('JSON.stringify(battle)'),before);
 assert.equal(J(r,'challengeHas("halfheal")'),true);assert.equal(J(r,'canMulligan()'),false);
 // Tampering: unknown vows are dropped, a non-object is refused outright.
 const key='arcana-battle-v1',stored=JSON.parse(r.store.get(key));
 stored.battle.challenge={level:12,vows:['nohold','evil'],special:'x',mult:99999};
 r.store.set(key,JSON.stringify(stored));
 const cleaned=J(r,'readBattleSave()');assert.deepEqual(cleaned.record.battle.challenge,{level:12,vows:['nohold'],special:'',mult:115});
 stored.battle.challenge='evil';r.store.set(key,JSON.stringify(stored));
 assert.equal(J(r,'readBattleSave()').record,null);
});

test('automatic play stays finite and finishes at every level, including extreme ones', () => {
 const r=runtime();
 // Fixed seeds: any non-finite value, exception or stalemate shows up as a failure here.
 for(const level of [1,3,8,15,40,150,1000,9999]){
  const row=J(r,`measure(${level},[],'',3,{hp:20,power:5,shield:5,energy:3})`);
  assert.equal(row.invalid,0,'level '+level+' produced a non-finite value');
  assert.equal(row.timeouts,0,'level '+level+' did not finish');
 }
 const vowRow=J(r,'measure(12,CHALLENGE_VOW_IDS,"surge",3,{hp:20,power:5,shield:5,energy:3})');
 assert.equal(vowRow.invalid,0);assert.equal(vowRow.timeouts,0);
});

test('difficulty climbs with the level and splits even for heavily invested players', () => {
 const r=runtime();
 const rate=(level,up,seeds=12)=>J(r,`measure(${level},[],'',${seeds},${JSON.stringify(up)})`).winRate;
 const light={hp:14,power:5,shield:5,energy:3},heavy={hp:300,power:60,shield:60,energy:20};
 assert.ok(rate(1,light)>=0.8,'level 1 is welcoming to a lightly invested player');
 assert.ok(rate(1,light)>rate(20,light)+0.5,'lightly invested players are stopped by level 20');
 assert.ok(rate(5,heavy,8)>=0.75,'a heavy investment still wins early levels');
 assert.ok(rate(150,heavy,8)<=0.35,'a heavy investment loses a sizeable share at level 150');
});

test('display helpers describe the active rules and escape nothing dangerous', () => {
 const r=runtime();
 start(r,{level:21,vows:['elite','fragile'],special:'bastion'});
 const html=r.run('challengeInfoHTML()');
 assert.match(html,/深淵の試練 Lv\.21/);assert.match(html,/城塞攻略/);assert.match(html,/薄氷の身体/);assert.match(html,/×1\.85/);
 assert.equal(r.run('challengeLabel()'),' · 試練 Lv.21');
 const lines=J(r,'challengeRuleLines({level:21})');assert.ok(lines.length>=8,'hp line, mana line, boss line and seven hazards');
 assert.equal(r.run('challengeResultText({challenge:{win:true,level:3,mult:140,first:true,milestone:false}})'),' · 試練 Lv.3 クリア（報酬 ×1.40） · 初クリア');
 assert.equal(r.run('challengeResultText({})'),'');
});
