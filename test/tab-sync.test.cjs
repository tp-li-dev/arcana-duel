'use strict';
// Two tabs share one localStorage. A tab holding an older copy must neither overwrite the newer save
// nor keep working from stale data, and a failed write must never lose or duplicate rewards.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const modules=[...build.match(/scripts = \[([^\]]*)\]/)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1])
 .filter(name=>!/-ui\.js$|^app\.js$|^fx\.js$|^battle-save\.js$|^enemies\.js$|^challenge\.js$/.test(name));
const source=modules.map(name=>fs.readFileSync(path.join(root,'src',name),'utf8')).join('\n');
function tab(data,options={}){
 const handlers={},state={failWrites:false};
 const localStorage={getItem:key=>data.get(key)??null,setItem(key,value){if(state.failWrites)throw Error('quota');data.set(key,String(value));},removeItem:key=>data.delete(key)};
 const ctx=vm.createContext({console,localStorage,window:{addEventListener:(type,fn)=>{handlers[type]=fn;}}});
 vm.runInContext(source+'\ninitializeCatalog();profile=loadProfile(localStorage);',ctx);
 return{state,data,fire:(key,newValue)=>handlers.storage&&handlers.storage({key,newValue}),run:code=>vm.runInContext(code,ctx),json:code=>JSON.parse(vm.runInContext('JSON.stringify(('+code+'))',ctx))};
}

test('a stale tab refuses an ordinary save instead of overwriting the newer save',()=>{
 const data=new Map(),a=tab(data);a.run('saveProfile()');const b=tab(data);
 assert.equal(a.run('profile.gems+=300;saveProfile()'),true);
 const key=a.run('SAVE_KEY'),newer=JSON.parse(data.get(key));
 assert.equal(b.run('profile.settings.theme="dark";saveProfile()'),false);
 assert.equal(b.run('storageOK'),false);
 assert.deepEqual(JSON.parse(data.get(key)),newer);
});

test('a quiet tab follows the other tab’s save and then saves on top of it',()=>{
 const data=new Map(),a=tab(data);a.run('saveProfile()');const b=tab(data);
 a.run('profile.gems+=300;saveProfile()');
 const key=a.run('SAVE_KEY'),text=data.get(key),gems=a.json('profile.gems');
 b.fire('arcana-unrelated-key',text);assert.notEqual(b.json('profile.gems'),gems);   // other keys are ignored
 b.fire(key,text);assert.equal(b.json('profile.gems'),gems);
 assert.equal(b.run('profile.settings.theme="dark";saveProfile()'),true);
 const saved=JSON.parse(data.get(key));assert.equal(saved.gems,gems);assert.equal(saved.settings.theme,'dark');
});

test('a corrupt save from another tab is ignored and the current profile is kept',()=>{
 const data=new Map(),a=tab(data);a.run('saveProfile()');const before=a.json('profile');
 a.fire(a.run('SAVE_KEY'),'{not json');assert.deepEqual(a.json('profile'),before);
 a.fire(a.run('SAVE_KEY'),JSON.stringify({format:'other'}));assert.deepEqual(a.json('profile'),before);
});

test('the same reward cannot be applied twice from two tabs, but sequential rewards in each tab both count',()=>{
 const data=new Map(),a=tab(data);a.run('profile.points=10;saveProfile()');const b=tab(data);
 const key=a.run('SAVE_KEY');
 a.run('upgradeStat("hp",4)');
 assert.throws(()=>b.run('upgradeStat("hp",4)'),/別の画面/);               // b has not seen a's save yet
 b.fire(key,data.get(key));
 b.run('upgradeStat("hp",4)');
 assert.equal(JSON.parse(data.get(key)).hp,8);assert.equal(JSON.parse(data.get(key)).points,2);
});

test('when the write fails nothing is lost or duplicated: upgrades, kits and inbox gifts roll back',()=>{
 const data=new Map(),a=tab(data);a.run('profile.points=5;saveProfile()');
 const before=a.json('profile');a.state.failWrites=true;
 assert.throws(()=>a.run('upgradeStat("hp",3)'));
 assert.throws(()=>a.run('claimStarterKit(0)'));
 const gift=a.json('(typeof getInboxView==="function"?getInboxView().items:[]).filter(item=>item.claimable).map(item=>item.id)');
 for(const id of gift)assert.throws(()=>a.run('claimInboxMessage('+JSON.stringify(id)+')'));
 assert.throws(()=>a.run('gachaDraw(1,"all",()=>0)'));
 assert.deepEqual(a.json('profile'),before);
 a.state.failWrites=false;a.run('profile=loadProfile(localStorage)');
 for(const id of gift)assert.ok(a.json('getInboxView().items.find(item=>item.id===('+JSON.stringify(id)+')).claimable'));
 a.run('upgradeStat("hp",3)');assert.equal(a.json('profile.hp'),3);                     // and works again once saving recovers
});
