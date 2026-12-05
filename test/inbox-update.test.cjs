'use strict';
// 大型アップデート記念の受信箱メール: 全員に一度だけ、保存失敗では付与せず、二重受取不可、リロード後も維持。
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const files=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f));
function runtime(){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const ctx=vm.createContext({console,Date,Math,JSON,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,localStorage:storage});
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),ctx,{filename:f});
 vm.runInContext('initializeCatalog();profile=freshProfile();profile.wins=3;',ctx);
 return {run:c=>vm.runInContext(c,ctx,{timeout:60000}),json:c=>JSON.parse(vm.runInContext('JSON.stringify('+c+')',ctx,{timeout:60000}))};
}
test('the update gift is a built-in, claimable-once message with gems and dust only',()=>{
 const r=runtime();
 const item=r.json("getInboxView().items.find(i=>i.id===INBOX_UPDATE_ID)");
 assert.ok(item&&item.claimable);assert.deepEqual({g:item.rewards.gems,d:item.rewards.dust,c:item.rewards.cards.length},{g:4000,d:500,c:0});
 assert.ok(String(item.id).startsWith('builtin:'));
});
test('claiming adds the currency once; a failed save grants nothing; a reload cannot repeat it',()=>{
 const r=runtime();r.run('saveProfile();');
 const gems=r.run('profile.gems'),dust=r.run('profile.dust');
 r.run('const realSet=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_UPDATE_ID)'),/保存できなかった/);
 assert.equal(r.run('profile.gems'),gems);assert.equal(r.run('profile.dust'),dust);
 r.run('localStorage.setItem=realSet;');
 r.run('claimInboxMessage(INBOX_UPDATE_ID)');
 assert.equal(r.run('profile.gems'),gems+4000);assert.equal(r.run('profile.dust'),dust+500);
 assert.throws(()=>r.run('claimInboxMessage(INBOX_UPDATE_ID)'),/受取済み/);
 r.run('profile=loadProfile(localStorage);');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_UPDATE_ID)'),/受取済み/);
 assert.equal(r.run('profile.gems'),gems+4000);
});
test('the gift does not touch gacha pity, ownership or decks',()=>{
 const r=runtime();const before=r.json('({owned:profile.owned,decks:profile.decks,pity:profile.pity})');
 r.run('claimInboxMessage(INBOX_UPDATE_ID)');
 assert.deepEqual(r.json('({owned:profile.owned,decks:profile.decks,pity:profile.pity})'),before);
});
test('a brand-new profile does not see the gift; a played one does',()=>{
 const r=runtime();
 r.run('profile=freshProfile();');assert.equal(r.run("getInboxView().items.some(i=>i.id===INBOX_UPDATE_ID)"),false);
 r.run('profile.wins=1;');assert.equal(r.run("getInboxView().items.some(i=>i.id===INBOX_UPDATE_ID)"),true);
});
test('the bonus gift gives gems, dust, points and every unowned epic+ 神殺し/邪神 card once',()=>{
 const r=runtime();r.run('saveProfile();');
 const item=r.json('getInboxView().items.find(i=>i.id===INBOX_UPDATE_BONUS_ID)');
 assert.ok(item&&item.claimable);
 assert.deepEqual({g:item.rewards.gems,d:item.rewards.dust,p:item.rewards.points},{g:30000,d:3000,p:100});
 assert.ok(item.rewards.cards.length>20,'cards '+item.rewards.cards.length);
 assert.ok(r.json('(()=>{const ids=getInboxView().items.find(i=>i.id===INBOX_UPDATE_BONUS_ID).rewards.cards;return ids.every(id=>(cards[id].edition==="slayer"||cards[id].edition==="fiend")&&["epic","legend"].includes(cards[id].rarity))})()'));
 const gems=r.run('profile.gems');
 r.run('claimInboxMessage(INBOX_UPDATE_BONUS_ID)');
 assert.equal(r.run('profile.gems'),gems+30000);
 assert.ok(r.json(`${JSON.stringify(item.rewards.cards)}.every(id=>profile.owned.includes(id))`));
 assert.throws(()=>r.run('claimInboxMessage(INBOX_UPDATE_BONUS_ID)'),/受取済み/);
 r.run('profile=loadProfile(localStorage);');
 assert.throws(()=>r.run('claimInboxMessage(INBOX_UPDATE_BONUS_ID)'),/受取済み/);
});
