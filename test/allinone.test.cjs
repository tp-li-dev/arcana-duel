'use strict';
// 一体型篇 (src/cards-allinone.js): catalog shape, gacha registration and no NaN/Infinity/exceptions in any seat or state.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const order=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f));
const store=new Map();
const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,performance,Uint32Array,TextEncoder,TextDecoder,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});
for(const f of order)vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),ctx,{filename:f});
vm.runInContext('initializeCatalog();profile=freshProfile();',ctx);
const run=c=>vm.runInContext(c,ctx,{timeout:120000}),json=c=>JSON.parse(run('JSON.stringify('+c+')'));

test('40 all-in-one cards, 20 per faction, sitting between the apex edition and the catalog end',()=>{
 const rows=json("cards.filter(c=>c.edition==='aio').map(c=>({id:c.id,theme:c.theme,rarity:c.rarity,cost:c.cost}))");
 assert.equal(rows.length,40);
 assert.equal(rows.filter(r=>r.theme==='slayer').length,20);assert.equal(rows.filter(r=>r.theme==='fiend').length,20);
 assert.ok(rows.every(r=>r.id>=run('APEX_END')&&r.id<run('AIO_END')&&r.cost<=5));
 assert.equal(run('CATALOG_SIZE'),run('AIO_END'));assert.equal(run('cards.length'),run('CATALOG_SIZE'));
 assert.equal(rows.filter(r=>r.rarity==='legend').length,4);
});
test('the edition is a gacha set and its cards are in the set',()=>{
 assert.ok(json('GACHA_SET_KEYS').includes('aio'));
 const ids=json("cards.filter(c=>c.edition==='aio').map(c=>c.id)");
 assert.ok(ids.every(id=>run(`gachaSetIncludes(cards[${id}],'aio')`)));
 assert.ok(!run(`gachaSetIncludes(cards[${run('APEX_END')-1}],'aio')`));
});
test('every card runs safely from both seats at low and high investment',()=>{
 const bad=json(`(()=>{const bad=[];for(const c of cards.filter(c=>c.edition==='aio')){for(const seat of [0,1])for(const sin of [0,12,999])for(const low of [false,true]){
  try{const b=createBattle(BASE_DECK,1,{},true,BASE_DECK);const a=seat?b.e:b.p,o=seat?b.p:b.e;a.energy=20;a.hand=[c.id];if(low)a.hp=Math.max(1,Math.floor(a.max/5));o.sin=sin;a.sin=sin;
   const fn=typeof playCard==='function'?playCard:null;if(fn)fn(a,0);
   for(const f of [a,o])for(const k of ['hp','max','shield','sin','resist','poison','debt'])if(typeof f[k]==='number'&&!Number.isFinite(f[k]))bad.push(c.name+':'+k);}
  catch(err){bad.push(c.name+':'+err.message);}}}return bad;})()`);
 assert.deepEqual(bad,[]);
});
