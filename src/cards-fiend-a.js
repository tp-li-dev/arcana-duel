/* 勢力篇 邪神(fiend) ファイルA: 50 cards (docs/factions.md).
 * 召喚 25（5種族×5）+ 回復 10 + 防御系 15（盾・装甲・軽減）。
 * 思想: 自分の罪を力に変える。罪は燃料であり、罪を捨てるカードも4枚含む（神殺しの神罰対策）。
 * Registered with the same helpers as cards-enabler.js (N / summon / gain / hit / heal / spend / payLife).
 * No new state, no recursion, no direct field writes: all changes go through the CONTRACT helpers.
 */
const FIEND_A_COUNT=50;
{
 const start=cards.length;
 const add=(race,name,icon,cost,type,desc,fx,rarity,tags)=>{
  const races=race?[race]:[];
  N(name,icon,cost,type,desc,fx,{theme:'fiend',rarity,role:rarity==='legend'?'payoff':'setup',tags:['fiend',...(race?['summon',race]:[]),...tags],edition:'fiend',summonRaces:races,summonRace:race||null});
 };
 // 1–25: summons, five races × five cards. Extra effect sets are all distinct.
 // 精霊
 add('spirit','堕天の囁き','🕯️',1,S,'精霊1体を召喚。敵に毒2。',(a,b)=>{summon(a,'spirit',1);gain(b,'poison',2)},'normal',['poison']);
 add('spirit','罪負いの聖霊','👼',2,B,'精霊2体を召喚。自分に罪2。',(a,b)=>{summon(a,'spirit',2);gain(a,'sin',2)},'normal',['sin']);
 add('spirit','陰る燐光','✨',1,D,'精霊1体を召喚。HP3回復。',(a,b)=>{summon(a,'spirit',1);heal(a,3)},'normal',['heal']);
 add('spirit','堕ちた大天使の残滓','🪽',3,B,'精霊2体を召喚。敵に脆弱2。自分に罪1。',(a,b)=>{summon(a,'spirit',2);gain(b,'vuln',2);gain(a,'sin',1)},'rare',['vuln','sin']);
 add('spirit','月蝕の聖域','🌘',6,X,'精霊3体を召喚。敵に衰弱2。HP5回復。',(a,b)=>{summon(a,'spirit',3);gain(b,'weak',2);heal(a,5)},'legend',['weak','heal']);
 // 幻獣
 add('beast','飢えた仔狼','🐺',1,A,'幻獣1体を召喚。3ダメージ。',(a,b)=>{summon(a,'beast',1);hit(a,b,3)},'normal',['attack']);
 add('beast','鎧牙の狩猟犬','🐕',2,D,'幻獣2体を召喚。装甲3。',(a,b)=>{summon(a,'beast',2);gain(a,'armor',3)},'normal',['armor']);
 add('beast','血に飢えた狼群','🐗',3,A,'幻獣2体を召喚。4ダメージ。敵に負債3。',(a,b)=>{summon(a,'beast',2);hit(a,b,4);gain(b,'debt',3)},'rare',['attack','debt']);
 add('beast','黒き魔獣の咆哮','👹',5,A,'幻獣3体を召喚。5ダメージ。敵に毒4。',(a,b)=>{summon(a,'beast',3);hit(a,b,5);gain(b,'poison',4)},'epic',['attack','poison']);
 add('beast','冥獣の大群','🐅',7,X,'幻獣4体を召喚。盾10。敵に衰弱1。',(a,b)=>{summon(a,'beast',4);gain(a,'shield',10);gain(b,'weak',1)},'legend',['shield','weak']);
 // 不死者
 add('undead','朽ちた墓守','🪦',1,D,'不死者1体を召喚。盾4。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',4)},'normal',['shield']);
 add('undead','墓場からの呼び声','🌫️',2,S,'不死者2体を召喚。敵に凍結2。',(a,b)=>{summon(a,'undead',2);gain(b,'frost',2)},'normal',['frost']);
 add('undead','罪を刻む亡者','👤',3,B,'不死者2体を召喚。自分に罪3。HP2回復。',(a,b)=>{summon(a,'undead',2);gain(a,'sin',3);heal(a,2)},'rare',['sin','heal']);
 add('undead','債鬼の亡霊','👻',4,D,'不死者2体を召喚。敵に負債4。盾5。',(a,b)=>{summon(a,'undead',2);gain(b,'debt',4);gain(a,'shield',5)},'epic',['debt','shield']);
 add('undead','腐敗の大行列','⚱️',4,U,'不死者3体を召喚。敵に脆弱3。敵に毒3。',(a,b)=>{summon(a,'undead',3);gain(b,'vuln',3);gain(b,'poison',3)},'epic',['vuln','poison']);
 // 機械兵
 add('machine','錆びた鉄人形','🤖',0,S,'機械兵1体を召喚。敵に衰弱1。',(a,b)=>{summon(a,'machine',1);gain(b,'weak',1)},'normal',['weak']);
 add('machine','呪具の組立工','🔧',2,D,'機械兵2体を召喚。盾2。敵に毒1。',(a,b)=>{summon(a,'machine',2);gain(a,'shield',2);gain(b,'poison',1)},'normal',['shield','poison']);
 add('machine','凍結砲の歩哨','🧊',3,D,'機械兵2体を召喚。敵に凍結3。盾3。',(a,b)=>{summon(a,'machine',2);gain(b,'frost',3);gain(a,'shield',3)},'rare',['frost','shield']);
 add('machine','重装の鉄騎兵','🛡️',4,D,'機械兵3体を召喚。装甲4。自分に罪2。',(a,b)=>{summon(a,'machine',3);gain(a,'armor',4);gain(a,'sin',2)},'rare',['armor','sin']);
 add('machine','崩れゆく工廠','🏗️',8,X,'機械兵4体を召喚。HP6回復。敵に負債5。',(a,b)=>{summon(a,'machine',4);heal(a,6);gain(b,'debt',5)},'legend',['heal','debt']);
 // 竜
 add('dragon','幼き邪竜','🦎',2,S,'竜1体を召喚。敵に負債2。',(a,b)=>{summon(a,'dragon',1);gain(b,'debt',2)},'normal',['debt']);
 add('dragon','双翼の魔竜','🐲',3,B,'竜2体を召喚。敵に凍結2。自分に罪1。',(a,b)=>{summon(a,'dragon',2);gain(b,'frost',2);gain(a,'sin',1)},'rare',['frost','sin']);
 add('dragon','竜牙の騎兵','🐉',4,A,'竜2体を召喚。3ダメージ。盾4。',(a,b)=>{summon(a,'dragon',2);hit(a,b,3);gain(a,'shield',4)},'epic',['attack','shield']);
 add('dragon','堕竜の王座','🔥',6,X,'竜3体を召喚。盾2。HP4回復。',(a,b)=>{summon(a,'dragon',3);gain(a,'shield',2);heal(a,4)},'legend',['shield','heal']);
 add('dragon','痩せた竜の仔','🥚',1,U,'竜1体を召喚。敵に脆弱2。',(a,b)=>{summon(a,'dragon',1);gain(b,'vuln',2)},'normal',['vuln']);

 // 26–35: recovery (吸収・罪に応じた回復)
 add(null,'残り火の一口','🩸',0,S,'HP2回復。',(a,b)=>{heal(a,2)},'normal',['heal']);
 add(null,'魂喰らいの爪','🦇',1,A,'3ダメージ。与えたダメージ分HP回復。',(a,b)=>{heal(a,hit(a,b,3))},'normal',['absorb']);
 add(null,'血啜りの刃','🗡️',2,A,'4ダメージ。与えたダメージの半分HP回復。',(a,b)=>{heal(a,Math.floor(hit(a,b,4)/2))},'rare',['absorb']);
 add(null,'罪喰らいの牙','🦷',2,A,'罪1につき1ダメージ（最低2）。与えたダメージ分HP回復。',(a,b)=>{heal(a,hit(a,b,Math.max(2,a.sin)))},'rare',['absorb','sin']);
 add(null,'悔恨の雫','💧',1,S,'HP3回復。自分に罪1。',(a,b)=>{heal(a,3);gain(a,'sin',1)},'rare',['heal','sin']);
 add(null,'堕落の祈り','🙏',3,S,'自分の罪1につきHP2回復。',(a,b)=>{heal(a,a.sin*2)},'epic',['heal','sin']);
 add(null,'血の盟約','🩸',1,S,'HP3を支払う（HP1は残る）。HP5回復。',(a,b)=>{payLife(a,3);heal(a,5)},'rare',['heal','life']);
 add(null,'毒蜜の杯','🍯',3,S,'HP4回復。敵に毒2。自分に罪2。',(a,b)=>{heal(a,4);gain(b,'poison',2);gain(a,'sin',2)},'epic',['heal','poison','sin']);
 add(null,'霜を喰む牙','🥶',2,A,'3ダメージ。敵に凍結2。与えたダメージ分HP回復。',(a,b)=>{const dealt=hit(a,b,3);gain(b,'frost',2);heal(a,dealt)},'epic',['absorb','frost']);
 add(null,'冥府の大釜','🍲',3,S,'HP10回復。敵に負債3・毒2。自分に罪2。',(a,b)=>{heal(a,10);gain(b,'debt',3);gain(b,'poison',2);gain(a,'sin',2);},'legend',['heal','debt','poison','sin']);

 // 36–50: defense (盾・装甲・軽減)。罪を捨てるカードは d7・d8・d9・d10 の4枚。
 add(null,'黒布の護符','🧿',0,D,'盾2。',(a,b)=>{gain(a,'shield',2)},'normal',['shield']);
 add(null,'影纏いの衣','🧥',1,D,'軽減5%。',(a,b)=>{gain(a,'resist',5)},'normal',['resist']);
 add(null,'錬鉄の胸甲','🛡️',2,D,'装甲2。盾2。',(a,b)=>{gain(a,'armor',2);gain(a,'shield',2)},'rare',['armor','shield']);
 add(null,'罪深き守り','🪬',1,D,'盾3。自分の罪1につき盾1。',(a,b)=>{gain(a,'shield',3+a.sin)},'rare',['shield','sin']);
 add(null,'堕神の衣','👘',2,D,'自分の罪1につき軽減2%（上限30%）。',(a,b)=>{gain(a,'resist',Math.min(30,a.sin*2))},'rare',['resist','sin']);
 add(null,'懺悔の結界','⛩️',2,D,'軽減10%。自分の罪5以上なら盾8。',(a,b)=>{gain(a,'resist',10);if(a.sin>=5)gain(a,'shield',8)},'rare',['resist','shield','sin']);
 add(null,'代償の盾','⚖️',2,D,'罪が1以上なら罪1を消費して盾4。なければ盾1。',(a,b)=>{gain(a,'shield',spend(a,'sin',1)?4:1)},'epic',['shield','sin']);
 add(null,'贖いの血判','📜',2,D,'自分の罪の半分を消費し、消費量×2の盾。',(a,b)=>{const n=spend(a,'sin',Math.floor(a.sin/2));gain(a,'shield',n*2)},'epic',['shield','sin']);
 add(null,'罪鋳の鎧','🏺',4,D,'自分の罪をすべて消費し、消費量1につき装甲1。',(a,b)=>{gain(a,'armor',spend(a,'sin',a.sin))},'rare',['armor','sin']);
 add(null,'懺悔の鎖帷子','⛓️',3,D,'自分の罪を2消費し、軽減5%。',(a,b)=>{spend(a,'sin',2);gain(a,'resist',5)},'epic',['resist','sin']);
 add(null,'冥鉄の堅壁','🔩',4,D,'装甲5。軽減15%。',(a,b)=>{gain(a,'armor',5);gain(a,'resist',15)},'epic',['armor','resist']);
 add(null,'罪の城壁','🏰',3,D,'自分の罪1につき盾2（上限24）。',(a,b)=>{gain(a,'shield',Math.min(24,a.sin*2))},'epic',['shield','sin']);
 add(null,'終わらぬ堕落','🌑',5,R,'軽減20%。以後、自分のターン終了時に盾3。',(a,b)=>{gain(a,'resist',20);rule(a,'end','shield',3)},'legend',['resist','rule','shield']);
 add(null,'深淵の衣','👗',3,D,'自分の罪1につき軽減1%（上限40%）。盾5。',(a,b)=>{gain(a,'resist',Math.min(40,a.sin));gain(a,'shield',5)},'legend',['resist','shield','sin']);
 add(null,'魔神の鱗鎧','🐍',4,D,'装甲4。自分の罪が4以上なら軽減10%。',(a,b)=>{gain(a,'armor',4);if(a.sin>=4)gain(a,'resist',10)},'legend',['armor','resist','sin']);
}
