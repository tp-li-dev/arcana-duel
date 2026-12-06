'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {runtime}=require('../scripts/benchmark-presets.cjs');
const inbox=fs.readFileSync(path.resolve(__dirname,'../src/inbox.js'),'utf8');
function setup(){const r=runtime();r.run(inbox);r.run('profile=freshProfile()');return r;}
function migrate(r){r.run('var old=copy(profile);delete old.grandUpdateEligible;delete old.rebalanceEligible;delete old.lrRebalanceEligible;localStorage.setItem(SAVE_KEY,JSON.stringify(old));profile=loadProfile(localStorage);saveProfile();');}
test('new profiles never acquire the migration gift after playing, reloading, or importing their own save',()=>{
 const r=setup();r.run('profile.wins=100;profile.stage=5;saveProfile();profile=loadProfile(localStorage);profile=validateProfile(copy(profile));');
 assert.equal(r.json('profile.grandUpdateEligible'),false);assert.equal(r.json('getInboxView().items.some(i=>i.id===INBOX_GRAND_UPDATE_ID)'),false);
});
test('all pre-update saved profiles, including zero-win ones, receive a generous one-time gift and all four LR builds',()=>{
 const r=setup();r.run('profile.owned.push(cards.find(c=>c.name==="魔力の終焉").id);profile.pity=9;profile.lrPity=38;profile.energy=19;');migrate(r);
 const before=r.json('profile'),msg=r.json('getInboxView().items.find(i=>i.id===INBOX_GRAND_UPDATE_ID)');
 assert.equal(before.grandUpdateEligible,true);assert.equal(msg.claimable,true);assert.equal(r.json('getInboxView().items[0].id===INBOX_GRAND_UPDATE_ID'),true);
 assert.deepEqual([msg.rewards.gems,msg.rewards.dust,msg.rewards.points],[100000,30000,200]);
 assert.equal(r.json('new Set(LR_DECK_PRESETS.flatMap(d=>lrDeckRecipe(d.id))).size'),57);assert.equal(r.json('new Set(LR_DECK_PRESETS.flatMap(d=>lrDeckRecipe(d.id)).filter(id=>cards[id].rarity==="mythic")).size'),8);
 assert.ok(msg.rewards.cards.every(id=>!before.owned.includes(id)));
 assert.equal(new Set(msg.rewards.cards).size,msg.rewards.cards.length);
 assert.deepEqual(r.json('profile'),before,'view is not claim');
 const result=r.json('claimInboxMessage(INBOX_GRAND_UPDATE_ID)');assert.deepEqual(result.cards,msg.rewards.cards);
 assert.equal(r.json('LR_DECK_PRESETS.every(d=>!validateDeck(lrDeckRecipe(d.id),true))'),true);
 const after=r.json('profile');assert.equal(after.gems,before.gems+100000);assert.equal(after.dust,before.dust+30000);assert.equal(after.points,before.points+200);
 for(const key of ['decks','activeDeck','pity','lrPity','energy','wins','stage','claimedKits','kitRevisions'])assert.deepEqual(after[key],before[key]);
 r.run('profile=loadProfile(localStorage);profile=validateProfile(copy(profile));saveProfile();');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_GRAND_UPDATE_ID)'),/受取済み/);
 assert.deepEqual(r.json('getInboxView().items.find(i=>i.id===INBOX_GRAND_UPDATE_ID).rewards'),msg.rewards);
});
test('save failure or wallet overflow rolls back the full gift, including LR ownership and receipt',()=>{
 const r=setup();migrate(r);const before=r.json('profile');r.run('var originalSet=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")}');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_GRAND_UPDATE_ID)'),/保存できなかった/);assert.deepEqual(r.json('profile'),before);
 r.run('localStorage.setItem=originalSet;profile.gems=999999999;saveProfile()');const full=r.json('profile');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_GRAND_UPDATE_ID)'),/所持上限/);assert.deepEqual(r.json('profile'),full);
});
test('claim-all handles overlapping gifts that become satisfied and keeps unique cards and kit revision receipts',()=>{
 const r=setup();r.run('profile.owned=cards.map(c=>c.id).filter(id=>id!==4381);profile.claimedKits=["shield"];profile.kitRevisions={shield:3};');migrate(r);
 assert.equal(r.json('getInboxView().items.find(i=>i.id===INBOX_ENABLER2_ID).claimable'),true);
 const before=r.json('profile');
 r.run('claimAllInbox();profile=loadProfile(localStorage);');
 assert.equal(r.json('profile.owned.length'),10883);assert.equal(r.json('new Set(profile.owned).size'),10883);
 assert.equal(r.json('getInboxView().claimableCount'),0);assert.equal(r.json('profile.kitRevisions.shield'),4);
 assert.deepEqual(r.json('profile.decks'),before.decks);
});
test('existing claim receipts and the two rebalance manifests survive migration; full affected collection receives exactly its craft cost',()=>{
 const r=setup();r.run('profile.owned=cards.map(c=>c.id);profile.wins=3;saveProfile();claimInboxMessage(INBOX_UPDATE_ID);');migrate(r);
 assert.equal(r.json('rebalanceCompensation(profile).count+lrRebalanceCompensation(profile).count'),111);
 assert.equal(r.json('rebalanceCompensation(profile).dust+lrRebalanceCompensation(profile).dust'),14910);
 assert.throws(()=>r.run('claimInboxMessage(INBOX_UPDATE_ID)'),/受取済み/);
 assert.equal(r.json('getInboxView().items.find(i=>i.id===INBOX_GRAND_UPDATE_ID).rewards.cards.length'),0);
 r.run('claimInboxMessage(INBOX_REBALANCE_ID);claimInboxMessage(INBOX_LR_REBALANCE_ID);claimInboxMessage(INBOX_GRAND_UPDATE_ID);profile=loadProfile(localStorage);');
 for(const id of ['INBOX_REBALANCE_ID','INBOX_LR_REBALANCE_ID','INBOX_GRAND_UPDATE_ID'])assert.throws(()=>r.run('claimInboxMessage('+id+')'),/受取済み/);
});
test('all writes refuse stale tab snapshots, including tabs that started with no save',()=>{
 const r=setup();r.run('var newer={...profile,gems:98765};localStorage.setItem(SAVE_KEY,JSON.stringify(newer));profile.gems=123;');
 assert.equal(r.json('saveProfile()'),false);assert.equal(r.json('JSON.parse(localStorage.getItem(SAVE_KEY)).gems'),98765);
 r.run('profile=loadProfile(localStorage);saveProfile();var later={...profile,gems:77777};localStorage.setItem(SAVE_KEY,JSON.stringify(later));profile.gems=999;');
 assert.equal(r.json('saveProfile()'),false);assert.equal(r.json('JSON.parse(localStorage.getItem(SAVE_KEY)).gems'),77777);
 assert.match(r.json('storageMessage'),/別の画面/);
});
