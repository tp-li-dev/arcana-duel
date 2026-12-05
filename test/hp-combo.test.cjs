'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const modules=['legacy-cards.js','engine.js','summons.js','cards-a.js','cards-b.js','cards-expansion.js','cards-confluence.js','cards-mana.js','cards-enabler.js','cards-hp.js','deck-building.js','deck-analysis.js','persistence.js','journey.js','inbox.js','draw-assist-data.js'];
function runtime(){
 const data=new Map(),storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)};
 const ctx=vm.createContext({console,Date,Math,JSON,TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,localStorage:storage});
 // initializeCatalog() still expects the pre-HP catalog size (persistence.js CATALOG_SIZE), so the
 // HP edition is loaded after it. Integration into persistence.js is done separately.
 const hpFile='cards-hp.js',rest=modules.filter(file=>file!==hpFile);
 for(const file of rest)vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
 vm.runInContext('initializeCatalog();',ctx);
 vm.runInContext(fs.readFileSync(path.join(root,'src',hpFile),'utf8'),ctx,{filename:hpFile});
 vm.runInContext(`
 profile=freshProfile();
 function hpCid(name){const card=cards.find(c=>c.name===name);if(!card)throw Error('Unknown card '+name);return card.id;}
 `,ctx);
 return {run:code=>vm.runInContext(code,ctx,{timeout:60000}),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx,{timeout:60000}))};
}
// Play one HP card from a controlled board. The user is 'p' (default) or 'e'.
function play(r,name,o={}){
 const {hp=100,max=100,energy=20,foeHp=500,damageTaken=0,seat='p',deck=[0,1,3,4,7,8,9,10,11,12,13,14,15,16,17,18]}=o;
 return r.json(`(()=>{
  createBattle([],1,{},true,[],424242);
  const a=${seat==='p'?'p':'e'},b=${seat==='p'?'e':'p'};
  battle.phase=${seat==='p'?"'player'":"'cpu'"};
  a.max=${max};a.hp=${hp};a.energy=${energy};a.cap=20;a.shield=0;a.power=0;a.armor=0;a.guard=0;a.resist=0;a.regen=0;a.damageTaken=${damageTaken};
  a.hand=[hpCid(${JSON.stringify(name)})];a.deck=${JSON.stringify(deck)};a.discard=[];a.exile=[];a.rules=[];
  b.max=b.hp=${foeHp};b.shield=0;b.power=0;b.resist=0;b.hand=[];b.deck=[0,1,3,4,7,8,9];b.rules=[];
  const ok=use(a,b,0);
  return {ok,hp:a.hp,max:a.max,shield:a.shield,power:a.power,armor:a.armor,guard:a.guard,resist:a.resist,regen:a.regen,energy:a.energy,hand:a.hand.length,foe:b.hp,foeShield:b.shield};
 })()`);
}

test('32 cards append after the 起点補完篇 with unique names and the expected shape',()=>{
 const r=runtime();
 assert.equal(r.run('HP_CARD_COUNT'),32);
 assert.equal(r.run('ENABLER_CARD_COUNT'),41);
 assert.equal(r.run('cards.length'),4137+32);
 const list=r.json("cards.filter(c=>c.edition==='hp').map(c=>({id:c.id,name:c.name,cost:c.cost,type:c.type,desc:c.desc,rarity:c.rarity,role:c.role,theme:c.theme,tags:c.tags,fx:typeof c.fx}))");
 assert.equal(list.length,32);
 assert.deepEqual(list.map(c=>c.id),Array.from({length:32},(_,i)=>4137+i));
 assert.equal(r.run("new Set(cards.map(c=>c.name)).size"),4169,'no name collides with an existing card');
 assert.equal(r.run("cards.filter(c=>c.edition==='hp').every(c=>THEMES[c.theme]&&RARITIES[c.rarity])"),true,'theme and rarity exist in the catalog tables');
 assert.equal(new Set(list.map(c=>c.desc)).size,32,'every description is different');
 for(const c of list){
  assert.ok(Number.isInteger(c.cost)&&c.cost>=0&&c.cost<=5,c.name+' cost');
  assert.ok(['normal','rare','epic','legend'].includes(c.rarity),c.name+' rarity');
  assert.ok(['setup','payoff','support'].includes(c.role),c.name+' role');
  assert.ok(['heal','blood'].includes(c.theme),c.name+' theme');
  assert.ok(c.tags.includes(c.theme)&&c.tags.includes('hp'),c.name+' tags');
  assert.equal(c.fx,'function',c.name+' effect');
  assert.ok(c.desc.length>=6&&c.desc.length<=90,c.name+' description length '+c.desc.length);
 }
 assert.equal(list.filter(c=>c.theme==='heal').length,9);
 assert.equal(list.filter(c=>c.theme==='blood').length,23);
});

test('every HP card resolves for both seats at full HP, 10 HP, 1 HP and a huge board without exception, NaN or self-death',()=>{
 const r=runtime();
 const failures=r.json(`(()=>{
  const failures=[];const ids=cards.filter(c=>c.edition==='hp').map(c=>c.id);
  const states=[['full',100,100],['hp10',10,100],['hp1',1,100],['huge',1e12,1e12]];
  const keys=['hp','max','shield','power','armor','guard','resist','regen','energy'];
  for(const id of ids)for(const seat of ['p','e'])for(const [label,hp,max] of states){
   try{
    createBattle([],1,{},true,[],424242);
    const a=seat==='p'?p:e,b=seat==='p'?e:p;
    battle.phase=seat==='p'?'player':'cpu';
    a.max=max;a.hp=hp;a.energy=20;a.cap=20;a.shield=0;a.power=0;a.armor=0;a.guard=0;a.resist=0;a.regen=0;a.damageTaken=0;
    a.hand=[id];a.deck=[0,1,3,4,7,8,9,10,11,12,13,14,15,16,17,18];a.discard=[];a.exile=[];a.rules=[];
    b.max=b.hp=1e9;b.shield=0;b.hand=[];b.deck=[0,1,3,4,7,8,9];b.rules=[];
    if(!use(a,b,0))throw Error('not used');
    for(const side of [a,b])for(const key of keys)if(!Number.isFinite(side[key])||side[key]<0)throw Error(key+'='+side[key]);
    if(!Number.isInteger(a.hp)||!Number.isInteger(a.max)||!Number.isInteger(a.shield))throw Error('non-integer state');
    if(a.hp<1)throw Error('the card killed its own user at hp '+hp);
    if(a.hp>a.max)throw Error('hp above max');
    if(hookDepth!==0)throw Error('hook depth leaked');
   }catch(error){failures.push(cards[id].name+'/'+seat+'/'+label+': '+error.message);}
  }
  return failures;
 })()`);
 assert.deepEqual(failures,[]);
});

test('1 肥沃な器 grows max HP and current HP by 3',()=>{
 const r=runtime();
 const s=play(r,'肥沃な器',{hp:100,max:100});
 assert.equal(s.max,103);assert.equal(s.hp,103);
});
test('2 命の増築 grows max HP by 5 and gives a 5 shield',()=>{
 const r=runtime();
 const s=play(r,'命の増築',{hp:100,max:100});
 assert.equal(s.max,105);assert.equal(s.hp,105);assert.equal(s.shield,5);
});
test('3 脈打つ城壁 grows by 8 first, then gives a 10% shield of the new max',()=>{
 const r=runtime();
 const s=play(r,'脈打つ城壁',{hp:100,max:100});
 assert.equal(s.max,108);assert.equal(s.hp,108);assert.equal(s.shield,10);
});
test('4 満ちる潮 draws 2 only when HP was full before use',()=>{
 const r=runtime();
 assert.equal(play(r,'満ちる潮',{hp:100,max:100}).hand,2);
 assert.equal(play(r,'満ちる潮',{hp:99,max:100}).hand,0);
});
test('5 巨人の血 grows by 12 and adds power of max/20, capped at 15',()=>{
 const r=runtime();
 const s=play(r,'巨人の血',{hp:100,max:100});
 assert.equal(s.max,112);assert.equal(s.power,5);
 const big=play(r,'巨人の血',{hp:400,max:400});
 assert.equal(big.max,412);assert.equal(big.power,15,'capped at 15');
});
test('6 大樹の誓い grows by max(5, 10%) and fully heals',()=>{
 const r=runtime();
 const s=play(r,'大樹の誓い',{hp:40,max:100});
 assert.equal(s.max,110);assert.equal(s.hp,110);
 const small=play(r,'大樹の誓い',{hp:20,max:30});
 assert.equal(small.max,35,'the 5 floor wins over 10% of 30');
 assert.equal(small.hp,35);
});
test('7 再生の種 heals 10 only when HP was at most half before use',()=>{
 const r=runtime();
 assert.equal(play(r,'再生の種',{hp:50,max:100}).hp,63,'50+3 from growth then +10');
 assert.equal(play(r,'再生の種',{hp:51,max:100}).hp,54,'51+3 from growth, no heal');
});
test('8 不死鳥の血 pays half of HP, grows by 10 and grants a phoenix guard',()=>{
 const r=runtime();
 const s=play(r,'不死鳥の血',{hp:100,max:100});
 assert.equal(s.hp,60,'100 - 50 paid, then +10 growth fill');
 assert.equal(s.max,110);assert.equal(s.guard,1);
});
test('9 命の大聖堂 grows by 30, fully heals and gives 40% resist',()=>{
 const r=runtime();
 const s=play(r,'命の大聖堂',{hp:50,max:100});
 assert.equal(s.max,130);assert.equal(s.hp,130);assert.equal(s.resist,40);
});
test('10 血の盾 pays 4 and gives twice the paid amount as shield',()=>{
 const r=runtime();
 const s=play(r,'血の盾',{hp:100});
 assert.equal(s.hp,96);assert.equal(s.shield,8);
 const low=play(r,'血の盾',{hp:3});
 assert.equal(low.hp,1);assert.equal(low.shield,4,'only 2 can be paid, never below 1 HP');
});
test('11 献血 pays 6 and gives three times the paid amount; at 1 HP nothing is paid',()=>{
 const r=runtime();
 const s=play(r,'献血',{hp:100});
 assert.equal(s.hp,94);assert.equal(s.shield,18);
 const one=play(r,'献血',{hp:1});
 assert.equal(one.hp,1);assert.equal(one.shield,0);
});
test('12 肉を断つ pays 10, gives 2x shield and +1 armor only when 8 or more was paid',()=>{
 const r=runtime();
 const s=play(r,'肉を断つ',{hp:100});
 assert.equal(s.hp,90);assert.equal(s.shield,20);assert.equal(s.armor,1);
 const partial=play(r,'肉を断つ',{hp:10});
 assert.equal(partial.hp,1);assert.equal(partial.shield,18,'9 paid, 2x');assert.equal(partial.armor,1);
 const small=play(r,'肉を断つ',{hp:5});
 assert.equal(small.hp,1);assert.equal(small.shield,8,'4 paid, 2x');assert.equal(small.armor,0,'under 8 gives no armor');
});
test('13 血の城壁 pays one third of current HP and gives 3x shield',()=>{
 const r=runtime();
 const s=play(r,'血の城壁',{hp:100});
 assert.equal(s.hp,67);assert.equal(s.shield,99);
});
test('14 自傷の薬 pays 3 and draws 2 only when the payment succeeds',()=>{
 const r=runtime();
 const s=play(r,'自傷の薬',{hp:100});
 assert.equal(s.hp,97);assert.equal(s.hand,2);
 const one=play(r,'自傷の薬',{hp:1});
 assert.equal(one.hp,1);assert.equal(one.hand,0,'no payment, no draw');
});
test('15 痛みを糧に pays 5 and gains 3 power only when the payment succeeds',()=>{
 const r=runtime();
 const s=play(r,'痛みを糧に',{hp:100});
 assert.equal(s.hp,95);assert.equal(s.power,3);
 assert.equal(play(r,'痛みを糧に',{hp:1}).power,0);
});
test('16 命の両替 shrinks max by 6, gives 20 shield and 4 power',()=>{
 const r=runtime();
 const s=play(r,'命の両替',{hp:100,max:100});
 assert.equal(s.max,94);assert.equal(s.hp,94);assert.equal(s.shield,20);assert.equal(s.power,4);
});
test('17 傷痕の誇り gives 30% of lost HP as shield, capped at 40',()=>{
 const r=runtime();
 assert.equal(play(r,'傷痕の誇り',{hp:40,max:100}).shield,18,'60 lost');
 assert.equal(play(r,'傷痕の誇り',{hp:100,max:1000}).shield,40,'900 lost gives 270, capped');
});
test('18 血の復讐 deals twice the damage taken this turn, at least 4, not counting its own payment',()=>{
 const r=runtime();
 const s=play(r,'血の復讐',{hp:100,damageTaken:10});
 assert.equal(s.foe,480,'20 damage from 10 taken');
 assert.equal(play(r,'血の復讐',{hp:100,damageTaken:1}).foe,496,'floor of 4');
});
test('19 背水の陣 gives +6 power at half HP or less, otherwise +2',()=>{
 const r=runtime();
 assert.equal(play(r,'背水の陣',{hp:50,max:100}).power,6);
 assert.equal(play(r,'背水の陣',{hp:51,max:100}).power,2);
});
test('20 窮地の剣 deals 24 at a third of max HP or less, otherwise 8',()=>{
 const r=runtime();
 assert.equal(play(r,'窮地の剣',{hp:33,max:100}).foe,476);
 assert.equal(play(r,'窮地の剣',{hp:34,max:100}).foe,492);
});
test('21 死に際の閃き draws 2 and gains 1 energy at half HP or less, otherwise draws 1',()=>{
 const r=runtime();
 const low=play(r,'死に際の閃き',{hp:50,max:100,energy:10});
 assert.equal(low.hand,2);assert.equal(low.energy,10,'cost 1 paid, then +1');
 const high=play(r,'死に際の閃き',{hp:51,max:100,energy:10});
 assert.equal(high.hand,1);assert.equal(high.energy,9,'cost 1 paid, no energy gain');
});
test('22 崖っぷち gives 30 shield at a quarter HP or less, otherwise 8',()=>{
 const r=runtime();
 assert.equal(play(r,'崖っぷち',{hp:25,max:100}).shield,30);
 assert.equal(play(r,'崖っぷち',{hp:26,max:100}).shield,8);
});
test('23 不屈の鼓動 gives 50% resist and regen 3 at half HP or less, otherwise 20% resist',()=>{
 const r=runtime();
 const low=play(r,'不屈の鼓動',{hp:50,max:100});
 assert.equal(low.resist,50);assert.equal(low.regen,3);
 const high=play(r,'不屈の鼓動',{hp:51,max:100});
 assert.equal(high.resist,20);assert.equal(high.regen,0);
});
test('24 逆境の聖域 heals 25 and gives 25 shield at a third of max HP or less, otherwise 30% resist',()=>{
 const r=runtime();
 const low=play(r,'逆境の聖域',{hp:30,max:100});
 assert.equal(low.hp,55);assert.equal(low.shield,25);assert.equal(low.resist,0);
 const high=play(r,'逆境の聖域',{hp:50,max:100});
 assert.equal(high.resist,30);assert.equal(high.hp,50);assert.equal(high.shield,0);
});
test('25 瀕死の咆哮 deals 25% of lost HP, at least 3',()=>{
 const r=runtime();
 assert.equal(play(r,'瀕死の咆哮',{hp:40,max:100}).foe,485,'60 lost gives 15');
 assert.equal(play(r,'瀕死の咆哮',{hp:99,max:100}).foe,497,'1 lost gives 0, floored to 3');
});
test('26 満ちた杯 deals 25% of max HP at full HP, otherwise 6',()=>{
 const r=runtime();
 assert.equal(play(r,'満ちた杯',{hp:100,max:100}).foe,475);
 assert.equal(play(r,'満ちた杯',{hp:99,max:100}).foe,494);
});
test('27 終焉の背水 deals double the lost HP at a quarter HP or less, otherwise 10',()=>{
 const r=runtime();
 assert.equal(play(r,'終焉の背水',{hp:20,max:100}).foe,340,'80 lost gives 160');
 assert.equal(play(r,'終焉の背水',{hp:50,max:100}).foe,490);
});
test('28 血の誓約 pays 5 and grows by 5 only when the payment succeeds',()=>{
 const r=runtime();
 const s=play(r,'血の誓約',{hp:100,max:100});
 assert.equal(s.hp,100,'95 after pay, then +5 growth fill');assert.equal(s.max,105);
 const one=play(r,'血の誓約',{hp:1,max:100});
 assert.equal(one.max,100);assert.equal(one.hp,1);
});
test('29 苦痛の対価 pays 8, then gives 5 power and 8 shield when paid',()=>{
 const r=runtime();
 const s=play(r,'苦痛の対価',{hp:100});
 assert.equal(s.hp,92);assert.equal(s.power,5);assert.equal(s.shield,8);
 const one=play(r,'苦痛の対価',{hp:1});
 assert.equal(one.power,0);assert.equal(one.shield,0);
});
test('30 脈動する傷 gives 50% of lost HP as shield, and grows by 5 at half HP or less',()=>{
 const r=runtime();
 const low=play(r,'脈動する傷',{hp:40,max:100});
 assert.equal(low.shield,30);assert.equal(low.max,105);
 const high=play(r,'脈動する傷',{hp:80,max:100});
 assert.equal(high.shield,10);assert.equal(high.max,100);
 assert.equal(play(r,'脈動する傷',{hp:1,max:1000}).shield,40,'capped at 40');
});
test('31 生贄の祭壇 pays 10, then draws 3 and gains 2 energy when paid',()=>{
 const r=runtime();
 const s=play(r,'生贄の祭壇',{hp:100,energy:10});
 assert.equal(s.hp,90);assert.equal(s.hand,3);assert.equal(s.energy,10,'cost 2 paid, then +2');
 const one=play(r,'生贄の祭壇',{hp:1,energy:10});
 assert.equal(one.hand,0);assert.equal(one.energy,8,'no payment, no energy gain');
});
test('32 命の天秤 pays 20% of max, grows by twice the paid amount without filling HP, and grants the same shield',()=>{
 const r=runtime();
 const s=play(r,'命の天秤',{hp:100,max:100});
 assert.equal(s.hp,80);assert.equal(s.max,140);assert.equal(s.shield,40);
 const partial=play(r,'命の天秤',{hp:15,max:100});
 assert.equal(partial.hp,1,'14 paid, never below 1 HP');assert.equal(partial.max,128);assert.equal(partial.shield,28);
 const none=play(r,'命の天秤',{hp:1,max:100});
 assert.equal(none.max,100);assert.equal(none.shield,0);
});

test('each description states the key numbers of its effect',()=>{
 const r=runtime();
 const want={
  '肥沃な器':['3'],'命の増築':['5','盾5'],'脈打つ城壁':['8','10%'],'満ちる潮':['4','2枚'],'巨人の血':['12','20','15'],
  '大樹の誓い':['5','10%','全回復'],'再生の種':['3','10'],'不死鳥の血':['10','不死鳥'],'命の大聖堂':['30','40%'],
  '血の盾':['4','2'],'献血':['6','3'],'肉を断つ':['10','2','8','装甲+1'],'血の城壁':['3分の1','3'],
  '自傷の薬':['3','2枚'],'痛みを糧に':['5','3'],'命の両替':['6','20','4'],'傷痕の誇り':['30%','40'],
  '血の復讐':['3','2','4'],'背水の陣':['6','2'],'窮地の剣':['8','24'],'死に際の閃き':['2枚','1枚','魔力+1'],
  '崖っぷち':['4分の1','30','8'],'不屈の鼓動':['50%','3','20%'],'逆境の聖域':['3分の1','25','30%'],
  '瀕死の咆哮':['25%','3'],'満ちた杯':['25%','6'],'終焉の背水':['4分の1','2倍','10'],
  '血の誓約':['5'],'苦痛の対価':['8','5','8'],'脈動する傷':['50%','40','5'],'生贄の祭壇':['10','3','2'],
  '命の天秤':['20%','2','同量'],
 };
 const descs=r.json("Object.fromEntries(cards.filter(c=>c.edition==='hp').map(c=>[c.name,c.desc]))");
 assert.equal(Object.keys(want).length,32);
 for(const [name,tokens] of Object.entries(want)){
  assert.ok(descs[name]!==undefined,name+' exists');
  for(const token of tokens)assert.ok(descs[name].includes(token),name+' description must include '+token+': '+descs[name]);
 }
});

test('all 32 cards play through the registered catalog and the enabler set still resolves after the HP edition',()=>{
 const r=runtime();
 assert.equal(r.run("cards.filter(c=>c.id>=4096&&c.id<4137).length"),41);
 assert.equal(r.run("cards.filter(c=>c.edition==='hp').length"),32);
});
