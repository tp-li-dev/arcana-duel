'use strict';
// 勢力篇の構築セット（神殺し ×2・邪神 ×2）の検証。docs/starter-kits.md / docs/factions.md 参照。
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const modules=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-hp.js','cards-slayer-a.js','cards-slayer-b.js','cards-fiend-a.js','cards-fiend-b.js','cards-enabler2.js','cards-apex.js','cards-allinone.js','cards-lr.js','cards-w-blood-1.js','cards-w-blood-2.js','cards-w-blood-3.js','cards-w-bomb-1.js','cards-w-bomb-2.js','cards-w-bomb-3.js','cards-w-chain-1.js','cards-w-chain-2.js','cards-w-chain-3.js','cards-w-charge-1.js','cards-w-charge-2.js','cards-w-charge-3.js','cards-w-debt-1.js','cards-w-debt-2.js','cards-w-debt-3.js','cards-w-energy-1.js','cards-w-energy-2.js','cards-w-energy-3.js','cards-w-fiend-1.js','cards-w-fiend-2.js','cards-w-fiend-3.js','cards-w-frost-1.js','cards-w-frost-2.js','cards-w-frost-3.js','cards-w-gen-1.js','cards-w-gen-10.js','cards-w-gen-2.js','cards-w-gen-3.js','cards-w-gen-4.js','cards-w-gen-5.js','cards-w-gen-6.js','cards-w-gen-7.js','cards-w-gen-8.js','cards-w-gen-9.js','cards-w-grave-1.js','cards-w-grave-2.js','cards-w-grave-3.js','cards-w-heal-1.js','cards-w-heal-2.js','cards-w-heal-3.js','cards-w-heat-1.js','cards-w-heat-2.js','cards-w-heat-3.js','cards-w-numeric-1.js','cards-w-numeric-2.js','cards-w-numeric-3.js','cards-w-omen-1.js','cards-w-omen-2.js','cards-w-omen-3.js','cards-w-poison-1.js','cards-w-poison-2.js','cards-w-poison-3.js','cards-w-rift-1.js','cards-w-rift-2.js','cards-w-rift-3.js','cards-w-shield-1.js','cards-w-shield-2.js','cards-w-shield-3.js','cards-w-slayer-1.js','cards-w-slayer-2.js','cards-w-slayer-3.js','cards-w-summon-1.js','cards-w-summon-2.js','cards-w-summon-3.js','faction-kits.js','starter-kit-recipes.js','deck-building.js','persistence.js','journey.js','inbox.js'];

function runtime(){
 const data=new Map(),storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)};
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:crypto.webcrypto,localStorage:storage});
 for(const file of modules)vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
 vm.runInContext('initializeCatalog();profile=freshProfile();',ctx);
 return {run:code=>vm.runInContext(code,ctx,{timeout:60000}),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:60000}))};
}

// sha256 of each shipped kit's recipe (card names, in order) as it stood before the 勢力篇 kits were added.
const SHIPPED_RECIPE_HASHES={
'poison':'a30b0f64c56124edbf12e2fd5ec4cd2c1dd57f080cad5caf90485af6ae3e774d',
'debt':'7790633d9ac68c262b3d61520fd84c07d320feaebf6c117085e875b025358353',
'blood':'09d9251aeeab9f55559fb97104e3e934d112da50737ca4537d57272edf5838e5',
'bomb':'0ef2c08c2cd1a28b96e07a365cb01037f3d2525bb91686cd8500baf7c08d7b64',
'shield':'33a95a165b2a7aa97d12e93999130493ec83889fefd5999aba6aafb7bc1ae403',
'grave':'138033b46c02179bbc6cb18f5251932a3bf3903273f42755af94844ed93bed8e',
'chain':'ec6e6f63ee6908d16cab740aaddff5ceced38b5d06cdbe0f45b66fc3a5ea6e44',
'heal':'4abb73771af3d792d40a899e404f4352ed04ec599e1fca988c818f61afe79c00',
'heat':'d503af281c504a4793dd505a7e24cedcea73b33f58dacbe5f494ab53032f8f5a',
'frost':'8fe9f251e17cb8488377ae71b0d074ad48be83ec8b20c7e6524a42defb4bb896',
'charge':'4babebb7fefb83d0ffbf4a2688d2b74257f9ee03da397d3e1fb2a0e595b74137',
'omen':'effcefde7de58f36c54244e2993d51e6b33e5022732c2c08db69d0abcf88d79d',
'summon':'8bd153f2ca1b218ce45e468fb16fcd34556cd9812dabada2ff5edea1ba61fe94',
'rift':'00a5d25f73c458e5698820b4039a0c283de726fc5f5c9b2dacd468998c4e20bf',
'numeric':'82ff0fdc1e325a30a12f49cde89239ec82f5fd2f99efecb5ceca57f1a5d831f9',
'energy':'067d7c7cdaf5923526c0b917f1c01ab277ee6fea31fe333372dbe3d9cf9d4b37',
'summon-spirit':'6b392227b6e5c39eb1451def535e1a2cb434d0c746ad4f0acc080b47f4935b8f',
'summon-beast':'91552db7b038e4aabd787683535417bd9c821c5865abb02e438940a2f96afa3a',
'summon-undead':'9ca2f6f7e1c4f5ff3ffa5213eac6d13fdc1e56d2ec9330ab0772735ef84fafba',
'summon-machine':'686fe090eead398d3197a0839576fe0ebc5014bd32c091b8be560c5f12fbd47d',
'summon-dragon':'9f3b324646a5e3532d66f90f93528367dfe58210ce513da9b53fa5b1154eeb0e',
'confluence-chimera':'e02a2a14b22dc7859ae770c2efbbaa4b91686132413234b250a01bfc6a438680',
'confluence-vault':'df768d1041488e7226991cf44f78bb17cb67b8ef4f01ec199848497b9cea5c10',
'confluence-toxic-credit':'4ec5584bf9e1e030918a0dd5d9f3b3c2b703484ffe0764d63ea1e33d2e8b86b6',
'confluence-scar-arithmetic':'a8eead5e35c479fb14c37fac2a71686d4b3705e036d68fbb89d953635e4c08e3',
'confluence-orchestra':'578355be811b5156503adc24dd755ba8eb7de21bba654b5af1eb93ef4d47b6fa',
'confluence-induction':'0b0990eb3a57ddaaee2d1a138667bb93a8f90490613bb24def9971744105fe19',
'mana-release':'d9ce477f0b59dfdedce79ea8b5d34aba10964d30be3864784dd6d4de7ea0d0a5',
'mana-lifeline':'a522157de74ae5b185265fa19531aef93dfff1a02fcec462879ff29626fe96a0',
'mana-fortress':'4489dc7dc3f35b22c53c7c3b388f2199b78d16aafdf224e888dd3fd052e1f7aa',
'mana-zero-cup':'708e99bd0050b6cb1f48d473ee947a8fa37eba2c026cc9405a15a32d8dcd2ce0',
'mana-leverage':'e8c7bbaec14199208d72d537d2b4adbb8702f9b31b4547a80613b607f9e451e6',
'mana-reactor':'58bdef9b3ac458755ccba210961177db697b162c21b5ce7cb9329b9be53e4a76'
};
const FACTION_KITS=[
 {id:'slayer-brand',name:'罪を刻む討伐隊',theme:'slayer'},
 {id:'slayer-strip',name:'神域を剥ぐ者たち',theme:'slayer'},
 {id:'fiend-sin',name:'堕ちて力を得る',theme:'fiend'},
 {id:'fiend-curse',name:'呪詛の蝕む王座',theme:'fiend'}
];
const FACTION_ID_RANGE=[4169,4369];

test('the four faction kits are appended after the 33 shipped kits, so existing kit indices do not move',()=>{
 const r=runtime();
 const ids=r.json('starterKitPresets().map(starterKitId)');
 assert.equal(ids.length,37);
 assert.deepEqual(ids.slice(0,33).slice().sort(),Object.keys(SHIPPED_RECIPE_HASHES).slice().sort());
 assert.deepEqual(ids.slice(33),FACTION_KITS.map(k=>k.id));
 const presets=r.json('starterKitPresets().slice(33).map(p=>({id:p.id,name:p.name,theme:p.theme}))');
 assert.deepEqual(presets,FACTION_KITS);
 assert.equal(r.run('FACTION_PRESETS.length'),4);
});

test('each faction kit has six distinct core cards, all from its own faction',()=>{
 const r=runtime();
 for(const kit of FACTION_KITS){
  const preset=r.json(`starterKitPreset('${kit.id}')`);
  assert.equal(preset.core.length,6,kit.id);assert.equal(new Set(preset.core).size,6,kit.id);
  const coreCards=r.json(`starterKitPreset('${kit.id}').core.map(n=>{const c=cards.find(x=>x.name===n);return c?{id:c.id,theme:c.theme}:null})`);
  for(const card of coreCards){assert.ok(card,kit.id+': missing core card');assert.equal(card.theme,kit.theme,kit.id);assert.ok(card.id>=FACTION_ID_RANGE[0]&&card.id<FACTION_ID_RANGE[1],kit.id);}
 }
});

test('each faction kit recipe is a fixed list of 24 distinct cards that contains its core and stays mostly on-faction',()=>{
 const r=runtime();
 for(const kit of FACTION_KITS){
  const core=r.json(`starterKitPreset('${kit.id}').core.map(n=>cards.find(c=>c.name===n).id)`);
  const fixed=r.json(`starterKitRecipeIds(${JSON.stringify(core)},'${kit.id}')`);
  assert.ok(fixed,kit.id+': recipe must be the fixed list, not the legacy fallback');
  assert.equal(fixed.length,24,kit.id);
  assert.equal(new Set(fixed).size,24,kit.id+': duplicate card id');
  assert.equal(new Set(r.json(`${JSON.stringify(fixed)}.map(id=>cards[id].name)`)).size,24,kit.id+': duplicate card name');
  for(const id of fixed){
   assert.ok(Number.isInteger(id),kit.id);
   assert.ok(id<r.run('cards.length'),kit.id+': id out of range '+id);
  }
  assert.deepEqual(fixed.slice(0,6),core,kit.id+': core must come first');
  assert.ok(core.every(id=>fixed.includes(id)),kit.id);
  const onFaction=fixed.filter(id=>r.run(`cards[${id}].theme`)===kit.theme).length;
  assert.ok(onFaction>=6,kit.id+': on-faction cards '+onFaction);
  assert.equal(r.run(`validateDeck(${JSON.stringify(fixed)},false)`),'',kit.id+': deck must be valid (size, no same-name copies, known cards)');
  assert.equal(r.run(`buildStarterKitRecipe(${JSON.stringify(core)},'${kit.theme}','${kit.id}').join()`),fixed.join(),kit.id);
 }
});

test('the 33 shipped kit recipes are byte-identical to the revision they shipped with',()=>{
 const r=runtime();
 const recipes=r.json('STARTER_KIT_RECIPES');
 for(const [id,hash] of Object.entries(SHIPPED_RECIPE_HASHES)){
  if(r.run(`starterKitRevision('${id}')`)>=5)continue; // re-tuned in revision 5 (see docs/decisions.md)
  assert.equal(crypto.createHash('sha256').update(JSON.stringify(recipes[id])).digest('hex'),hash,id+' changed');
 }
 assert.equal(r.run('STARTER_KIT_REVISION'),3);
 for(const kit of FACTION_KITS)assert.equal(r.run(`starterKitRevision('${kit.id}')`),({'slayer-brand':6,'fiend-sin':7,'fiend-curse':7})[kit.id]||5,kit.id+': re-tuned against the 百花繚乱篇 cards');
});

test('claiming a faction kit grants its fixed cards once; double claims are refused, also after a reload',()=>{
 const r=runtime();
 r.run('profile.wins=999;profile.gems=1e6;profile.dust=1e6;');
 for(const kit of FACTION_KITS){
  const before=r.json('profile.owned.length');
  const granted=r.json(`claimStarterKit('${kit.id}')`);
  assert.equal(granted.id,kit.id);assert.equal(granted.deck.length,24,kit.id);assert.equal(granted.cards.length,24,kit.id);
  assert.equal(r.run(`validateDeck(${JSON.stringify(granted.deck)},true)`),'',kit.id);
  assert.ok(granted.deck.every(id=>r.run(`isOwned(${id})`)),kit.id+': every card must be owned');
  assert.ok(r.json('profile.owned.length')>=before,kit.id);
  assert.equal(r.run(`profile.kitRevisions['${kit.id}']`),r.run(`starterKitRevision('${kit.id}')`),kit.id);
  assert.throws(()=>r.run(`claimStarterKit('${kit.id}')`),/受取済み/,kit.id);
 }
 assert.deepEqual(r.json('profile.claimedKits'),FACTION_KITS.map(k=>k.id));
 const owned=r.json('profile.owned');assert.equal(new Set(owned).size,owned.length,'owned cards must not repeat');
 const after=r.json('profile');
 r.run('profile=loadProfile(localStorage);');
 assert.deepEqual(r.json('profile.claimedKits'),FACTION_KITS.map(k=>k.id));
 assert.throws(()=>r.run("claimStarterKit('slayer-brand')"),/受取済み/);
 assert.deepEqual(r.json('profile.owned.slice().sort((a,b)=>a-b)'),after.owned.slice().sort((a,b)=>a-b));
});

test('a faction kit claim that cannot be saved changes nothing',()=>{
 const r=runtime();
 r.run('profile.wins=999;profile.gems=1e6;profile.dust=1e6;');
 const before=r.json('profile');
 r.run('globalThis.realSave=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")};');
 assert.throws(()=>r.run("claimStarterKit('fiend-sin')"));
 r.run('localStorage.setItem=globalThis.realSave;');
 assert.deepEqual(r.json('profile'),before);
 assert.equal(r.run("canClaimStarterKit('fiend-sin')"),true);
});

test('faction guide entries are two per kit and name only existing cards',()=>{
 const r=runtime();
 assert.equal(r.run('FACTION_COMBOS.length'),8);
 for(const theme of ['slayer','fiend'])assert.equal(r.run(`FACTION_COMBOS.filter(c=>c.theme==='${theme}').length`),4);
 assert.equal(r.run("FACTION_COMBOS.every(c=>c.cards.every(n=>cards.some(card=>card.name===n)))"),true);
});
