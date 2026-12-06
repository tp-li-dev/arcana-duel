'use strict';
// 邪神篇B (src/cards-fiend-b.js): registration shape, exact sin-scaled values, rule behaviour, and a smoke test over every card.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
const files=[...build.match(/scripts = \[(.*?)\]/s)[1].matchAll(/'([^']+\.js)'/g)].map(m=>m[1]).filter(f=>!/-ui\.js$|^fx\.js$|^app\.js$|^tab-sync\.js$/.test(f));
// build.py does not list cards-fiend-b.js yet (integration decides the order). Load it right after cards-enabler.js.

let shared=null;
function runtime(){
 if(shared)return shared;
 const store=new Map();
 const ctx=vm.createContext({console,Date,Math,JSON,crypto:require('node:crypto').webcrypto,performance,Uint32Array,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),ctx,{filename:f});
 // initializeCatalog() still expects the pre-integration CATALOG_SIZE (4137). Only that count guard is bypassed here,
 // after the ID assignment loop has run. The full-catalog name check is done by this file's own tests.
 vm.runInContext(`initializeCatalog();
profile=freshProfile();
function fresh(){createBattle([],1,{hp:0,power:0,shield:0,energy:0},true,[],777);p.hand=[];e.hand=[];p.deck=[];e.deck=[];return {p,e}}
function fiendId(name){return cards.find(c=>c.name===name).id}
function snap(f){return {hp:f.hp,max:f.max,sin:f.sin,shield:f.shield,power:f.power,resist:f.resist,poison:f.poison,weak:f.weak,vuln:f.vuln,debt:f.debt,frost:f.frost,energy:f.energy,charge:f.charge,healed:f.healed,rules:f.rules.length,deck:f.deck.length}}
// Play one card by name from a fresh battle. o: {self, hp ('full' or number), sin, foeSin, shield, foeShield, power, foeHp, poison, foePoison}
function fiendPlay(name,o){
 const s=fresh();const a=o.self===false?s.e:s.p,b=o.self===false?s.p:s.e;
 a.max=60;b.max=60;a.hp=o.hp==='full'||o.hp===undefined?60:o.hp;b.hp=o.foeHp??60;
 a.sin=o.sin??0;b.sin=o.foeSin??0;a.shield=o.shield??0;b.shield=o.foeShield??0;a.power=o.power??0;
 a.poison=o.poison??0;b.poison=o.foePoison??0;
 a.hand=[fiendId(name)];a.energy=20;battle.phase='player';
 const used=use(a,b,0);normalize(a);normalize(b);
 return JSON.stringify({used,p:snap(s.p),e:snap(s.e)});
}`,ctx);
 shared={run:code=>vm.runInContext(code,ctx)};
 return shared;
}
function play(name,o,want){
 const got=JSON.parse(runtime().run(`fiendPlay(${JSON.stringify(name)},${JSON.stringify(o)})`));
 assert.equal(got.used,true,`${name} should be usable`);
 for(const side of Object.keys(want))for(const key of Object.keys(want[side]))assert.equal(got[side][key],want[side][key],`${name} ${side}.${key} with ${JSON.stringify(o)}`);
 return got;
}

const RARITIES=['normal','rare','epic','legend'];
const TYPES=['攻撃','防御','強化','スペル','特殊','呪い','法則'];
const ROLES=['setup','payoff','support'];

test('FIEND_B_COUNT is 50 and exactly 50 fiend-B cards are registered',()=>{
 const r=runtime();
 assert.equal(r.run('FIEND_B_COUNT'),50);
 const list=JSON.parse(r.run("JSON.stringify(cards.filter(c=>(c.edition==='fiend'&&c.id>=SLAYER_END+50&&c.id<FIEND_END)).map(c=>({id:c.id,name:c.name,icon:c.icon,cost:c.cost,type:c.type,rarity:c.rarity,role:c.role,theme:c.theme,desc:c.desc})))"));
 assert.equal(list.length,50);
 assert.ok(list.every(c=>c.theme==='fiend'));
});

test('card names are unique across the whole catalog',()=>{
 const names=JSON.parse(runtime().run('JSON.stringify(cards.map(c=>c.name))'));
 assert.equal(new Set(names).size,names.length,'duplicate card names');
});

test('every fiend-B card has a valid shape and a short description',()=>{
 const list=JSON.parse(runtime().run("JSON.stringify(cards.filter(c=>(c.edition==='fiend'&&c.id>=SLAYER_END+50&&c.id<FIEND_END)).map(c=>({name:c.name,icon:c.icon,cost:c.cost,type:c.type,rarity:c.rarity,role:c.role,desc:c.desc,fx:typeof c.fx})))"));
 for(const c of list){
  assert.ok(Number.isInteger(c.cost)&&c.cost>=0&&c.cost<=8,`${c.name} cost`);
  assert.ok(TYPES.includes(c.type),`${c.name} type ${c.type}`);
  assert.ok(RARITIES.includes(c.rarity),`${c.name} rarity`);
  assert.ok(ROLES.includes(c.role),`${c.name} role`);
  assert.equal(c.fx,'function',`${c.name} fx`);
  assert.ok(c.icon&&c.name,`${c.name} icon/name`);
  assert.ok(c.desc.length>0&&c.desc.length<=80,`${c.name} desc length ${c.desc.length}`);
  assert.ok(!/NaN|Infinity|undefined/.test(c.desc),`${c.name} desc`);
 }
 const count=(key,value)=>list.filter(c=>c[key]===value).length;
 assert.deepEqual(RARITIES.map(r=>count('rarity',r)),[15,15,13,7],'normal/rare/epic/legend');
 assert.equal(count('role','setup'),15);
 assert.equal(count('role','payoff'),10);
 assert.equal(count('role','support'),25);
 assert.ok(list.filter(c=>c.cost>=5).every(c=>c.rarity==='epic'||c.rarity==='legend'),'cost 5+ is epic or legend only');
 assert.ok(list.filter(c=>c.cost>=4).length>=6,'at least six costly finishers (cost 4+)');
 assert.ok(list.filter(c=>c.cost<=2).length>=25,'at least half are cost 0-2');
});

test('damage cards scale exactly with own sin and respect their caps',()=>{
 play('罪縛りの鞭',{sin:3},{e:{hp:52}});
 play('罪縛りの鞭',{sin:100},{e:{hp:45}});
 play('罪縛りの鞭',{sin:0},{e:{hp:55}});
 play('堕ちた爪',{sin:10},{e:{hp:53}});
 play('堕ちた爪',{sin:0},{e:{hp:57}});
 play('影の重打',{sin:5},{e:{hp:44}});
 play('影の重打',{sin:2},{e:{hp:50}});
 play('堕天の光矢',{sin:4},{e:{hp:53}});
 play('堕天の光矢',{sin:5},{e:{hp:46}});
 play('深淵の一撃',{sin:3},{e:{hp:40}});
 play('深淵の一撃',{sin:50},{e:{hp:26}});
 play('背信の刃',{hp:60},{e:{hp:51}});
 play('背信の刃',{hp:30},{e:{hp:47}});
 play('背信の刃',{hp:31},{e:{hp:51}});
 play('闇の雷',{sin:30},{e:{hp:28}});
 play('堕ちた神の裁き',{sin:4,foeShield:30},{e:{hp:48,shield:0}});
 play('堕ちた神の裁き',{sin:100},{e:{hp:15}});
 play('冥府の大鎌',{sin:10},{e:{hp:28},p:{hp:55}});
 play('血と罪の契約',{sin:4},{e:{hp:50},p:{hp:57}});
 play('血と罪の契約',{hp:2},{e:{hp:54},p:{hp:1}});
 play('獄炎の一閃',{sin:9,foeShield:3},{e:{hp:56,shield:0}});
 play('獄炎の一閃',{sin:10,foeShield:3},{e:{hp:53,shield:3}});
 play('虚無の穿孔',{sin:2,foeShield:10},{e:{hp:48,shield:10}});
 play('邪神の呼び声',{sin:5,foeShield:20},{e:{hp:55,shield:20}});
 play('邪神の呼び声',{sin:12},{e:{hp:52}});
 play('罪人の断罪',{sin:9},{e:{hp:33},p:{sin:4}});
 play('罪人の断罪',{sin:40},{e:{hp:15},p:{sin:20}});
 play('飢えの牙',{hp:40},{e:{hp:55},p:{hp:42}});
 play('貪る闇',{hp:40},{e:{hp:53},p:{hp:47,sin:1}});
 play('咎人の拳',{sin:0},{e:{hp:56},p:{sin:1}});
});

test('payoff cards convert sin into power, shield, healing and burst exactly',()=>{
 play('罪の錬成',{sin:1},{p:{sin:3,power:0,shield:3}});
 play('罪の錬成',{sin:5},{p:{sin:3,power:3,charge:2}});
 play('軽減への変換',{sin:4},{p:{resist:20}});
 play('軽減への変換',{sin:100},{p:{resist:30}});
 play('罪の盾',{sin:2},{p:{shield:6}});
 play('罪の盾',{sin:100},{p:{shield:15}});
 play('悪性の攻勢',{sin:9},{p:{sin:5,power:4}});
 play('悪性の攻勢',{sin:40},{p:{sin:30,power:10}});
 play('暴発の儀式',{sin:3},{e:{hp:51},p:{sin:0}});
 play('暴発の儀式',{sin:20},{e:{hp:36},p:{sin:0}});
 play('罪の回帰',{sin:7},{p:{sin:0,power:7,shield:7}});
 play('罪の回帰',{sin:40},{p:{sin:0,power:30,shield:30}});
 play('罪の天秤',{sin:10,foeSin:3},{e:{hp:53}});
 play('罪の天秤',{sin:2,foeSin:9},{e:{hp:60}});
 play('罪の崩壁',{sin:3,foeShield:10},{e:{shield:4}});
 play('罪の崩壁',{sin:20,foeShield:30},{e:{shield:10}});
 play('罪の饗宴',{sin:4,hp:20},{p:{hp:28}});
 play('罪の饗宴',{sin:30,hp:20},{p:{hp:40}});
 play('終焉の奈落',{sin:3},{e:{hp:48}});
 play('終焉の奈落',{sin:0},{e:{hp:60}});
});

test('setup cards manipulate sin and curses as written',()=>{
 play('囁きの呪詛',{},{e:{poison:2},p:{sin:1}});
 play('腐れた杯',{},{e:{weak:2},p:{sin:2}});
 play('脆弱の印',{},{e:{vuln:2},p:{sin:1}});
 play('負債の証文',{},{e:{debt:4},p:{sin:2}});
 play('凍てつく呪い',{},{e:{frost:3},p:{sin:1}});
 play('罪の刻印',{},{p:{sin:2}});
 play('深く刻む罪',{shield:0},{p:{sin:4,shield:2}});
 play('悔悟の祈り',{sin:5,hp:40},{p:{sin:2,hp:42}});
 play('懺悔の灰',{sin:9},{p:{sin:4,resist:20}});
 play('罪の簒奪',{sin:0,foeSin:2},{p:{sin:2},e:{sin:0}});
 play('罪の簒奪',{sin:0,foeSin:9},{p:{sin:4},e:{sin:5}});
 play('氷柱の鎖',{},{e:{frost:3,vuln:2},p:{sin:2}});
 play('腐蝕の霧',{foeShield:5},{e:{poison:3,shield:2},p:{sin:2}});
 play('呪詛の転写',{foePoison:4},{e:{poison:0,hp:52},p:{poison:4,sin:3,shield:8,charge:4}});
 play('呪詛の転写',{},{e:{poison:2},p:{sin:3}});
 play('呪詛の共鳴',{},{e:{poison:2,weak:2,vuln:2},p:{sin:3}});
 play('深き悪意',{sin:4},{e:{debt:4},p:{sin:6}});
 play('深き悪意',{sin:0},{e:{debt:0},p:{sin:2}});
});

test('rule cards fire the stated event for the owner and the foe',()=>{
 const r=runtime();
 // 罪の胎動: owner gains 1 sin at own turn start
 assert.equal(r.run("(()=>{const s=fresh();s.p.hand=[fiendId('罪の胎動')];s.p.energy=20;use(s.p,s.e,0);begin(s.p);return s.p.sin})()"),1);
 // 毒の残響: foe takes 2 poison at own turn end
 assert.equal(r.run("(()=>{const s=fresh();s.p.hand=[fiendId('毒の残響')];s.p.energy=20;use(s.p,s.e,0);finish(s.p);return s.e.poison})()"),2);
 // 腐食の誓い: a hit by the owner leaves the foe 1 debt
 assert.equal(r.run("(()=>{const s=fresh();s.p.hand=[fiendId('腐食の誓い')];s.p.energy=20;use(s.p,s.e,0);hit(s.p,s.e,1);return s.e.debt})()"),1);
 // 堕落の循環: each card drawn gives 1 sin
 assert.equal(r.run("(()=>{const s=fresh();s.p.deck=[0,0];s.p.hand=[fiendId('堕落の循環')];s.p.energy=20;use(s.p,s.e,0);draw(s.p,1);return s.p.sin})()"),1);
 // 悪意の贈り物: each hit taken gives 1 sin
 assert.equal(r.run("(()=>{const s=fresh();s.p.hand=[fiendId('悪意の贈り物')];s.p.energy=20;use(s.p,s.e,0);hurt(s.p,3);return s.p.sin})()"),1);
 // 悪心の再生: 2 HP at own turn start
 assert.equal(r.run("(()=>{const s=fresh();s.p.hp=40;s.p.hand=[fiendId('悪心の再生')];s.p.energy=20;use(s.p,s.e,0);begin(s.p);return s.p.hp})()"),42);
 // 冥界の刻: foe frost 3 at own turn start
 assert.equal(r.run("(()=>{const s=fresh();s.p.hand=[fiendId('冥界の刻')];s.p.energy=20;use(s.p,s.e,0);begin(s.p);return s.e.frost})()"),3);
 // 罪の鉄槌: the rule is added while its own card resolves, so it fires for that card too
 // (same as the existing rule(a,'card',...) cards). Pins the current behaviour.
 assert.equal(r.run("(()=>{const s=fresh();s.p.hand=[fiendId('罪の鉄槌')];s.p.energy=20;use(s.p,s.e,0);return s.e.poison})()"),1);
});

test('every card survives both seats, HP 60/10/1 and sin 0/10/500 with finite integer state',()=>{
 const r=runtime();
 const names=JSON.parse(r.run("JSON.stringify(cards.filter(c=>(c.edition==='fiend'&&c.id>=SLAYER_END+50&&c.id<FIEND_END)).map(c=>c.name))"));
 const bad=[];
 for(const name of names)for(const self of [true,false])for(const hp of ['full',10,1])for(const sin of [0,10,500]){
  const o={self,hp,sin};
  const got=JSON.parse(r.run(`fiendPlay(${JSON.stringify(name)},${JSON.stringify(o)})`));
  if(!got.used)bad.push(`${name} not used ${JSON.stringify(o)}`);
  for(const side of ['p','e']){
   const f=got[side];
   for(const key of Object.keys(f)){
    const v=f[key];
    if(!Number.isSafeInteger(v)||v<0)bad.push(`${name} ${side}.${key}=${v} ${JSON.stringify(o)}`);
   }
   if(f.hp>f.max)bad.push(`${name} ${side} hp over max ${JSON.stringify(o)}`);
  }
 }
 assert.deepEqual(bad.slice(0,10),[]);
 assert.equal(bad.length,0);
});

test('huge direct sin values keep burst effects capped and finite',()=>{
 const r=runtime();
 const got=JSON.parse(r.run("(()=>{const s=fresh();s.p.sin=1e15;s.e.max=s.e.hp=60;s.p.hand=[fiendId('暴発の儀式')];s.p.energy=20;use(s.p,s.e,0);normalize(s.p);normalize(s.e);return JSON.stringify({e:s.e.hp,sin:s.p.sin})})()"));
 assert.equal(got.e,36,'burst is capped at 24');
 assert.equal(got.sin,0);
});
