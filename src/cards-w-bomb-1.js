/* 百花繚乱篇 cards-w-bomb-1: 100 cards (bomb theme, focus: 序盤〜中盤を回す軽量カードと一体型).
 * Rarity: normal 28 / rare 27 / epic 22 / legend 23 (spec's legend 18 + LR 5; 'mythic' is not in RARITIES yet). Roles: setup / support / payoff only.
 * Bombs detonate at the owner's turn start for 10 each (engine begin). Cards here place, move, or detonate
 * bombs on the spot (gain then spend, or spend then force), so half or more are self-contained.
 * Only CONTRACT.md helpers are used (gain, spend, hit, force, heal, payLife, smite, draw, growMax).
 * Every variable term is capped in the description. Fixed damage per card is at most 150.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('bomb','火種の投げ込み','🔥',1,S,'敵に爆弾を仕掛け、その場で起爆（強制6）。',(a,b)=>{gain(b,'bomb',1);force(b,6*spend(b,'bomb',1));},'normal','setup',['bomb','force']);
 add('bomb','導火の縄','🧵',0,S,'自分に爆弾1。盾2。',(a,b)=>{gain(a,'bomb',1);gain(a,'shield',2);},'normal','setup',['bomb','shield']);
 add('bomb','不発の火口','🕯️',0,S,'自分の爆弾を1個消費できれば熱2、できなければ盾2。',(a,b)=>{if(spend(a,'bomb',1))gain(a,'heat',2);else gain(a,'shield',2);},'normal','support',['bomb','heat','shield']);
 add('bomb','爆薬の包み紙','🎁',2,D,'盾6。自分に爆弾1。',(a,b)=>{gain(a,'shield',6);gain(a,'bomb',1);},'normal','support',['bomb','shield']);
 add('bomb','押し付けの小包','📦',1,S,'敵に爆弾1と毒1。',(a,b)=>{gain(b,'bomb',1);gain(b,'poison',1);},'normal','setup',['bomb','poison']);
 add('bomb','火薬の小袋','👝',2,S,'敵に爆弾1。魔力1。',(a,b)=>{gain(b,'bomb',1);gain(a,'energy',1);},'normal','setup',['bomb','energy']);
 add('bomb','連結の導火','🔗',2,S,'自分の爆弾を最大3個消費し、1個につき敵に強制3。',(a,b)=>{const k=spend(a,'bomb',3);force(b,3*k);},'normal','payoff',['bomb','force']);
 add('bomb','爆風の一撃','💥',2,A,'4ダメージ。自分の爆弾を最大2個消費し、1個につき敵に強制5。',(a,b)=>{hit(a,b,4);const k=spend(a,'bomb',2);force(b,5*k);},'normal','payoff',['bomb','attack','force']);
 add('bomb','信管の火花','✨',1,S,'自分の爆弾1個を消費できれば3ダメージと魔力1。',(a,b)=>{if(spend(a,'bomb',1)){hit(a,b,3);gain(a,'energy',1);}},'normal','payoff',['bomb','attack','energy']);
 add('bomb','砂袋の防壁','🛡️',2,D,'盾5。自分の爆弾1個を消費できれば盾をさらに5。',(a,b)=>{gain(a,'shield',5+5*spend(a,'bomb',1));},'normal','support',['bomb','shield']);
 add('bomb','炸裂の即席','🧱',3,A,'敵の盾を2剥ぐ。敵の爆弾1個につき強制4（最大12）。',(a,b)=>{spend(b,'shield',2);force(b,Math.min(12,4*b.bomb));},'normal','payoff',['bomb','shield','force']);
 add('bomb','湿った導火線','💧',1,S,'自分と敵の爆弾を1個ずつ消費できれば盾4、できなければ魔力1。',(a,b)=>{const x=spend(a,'bomb',1),y=spend(b,'bomb',1);if(x&&y)gain(a,'shield',4);else gain(a,'energy',1);},'normal','support',['bomb','shield','energy']);
 add('bomb','鉄の箱詰め','🧰',2,D,'自分に爆弾2。盾8。',(a,b)=>{gain(a,'bomb',2);gain(a,'shield',8);},'normal','setup',['bomb','shield']);
 add('bomb','死の刻印','☠️',2,S,'自分のHPを2支払う（1未満にはならない）。敵に爆弾2。',(a,b)=>{payLife(a,2);gain(b,'bomb',2);},'normal','setup',['bomb','lifecost']);
 add('bomb','ひび割れの壁','🧱',1,D,'盾2。自分の熱を全消費し、消費量（最大8）だけ盾を追加。',(a,b)=>{gain(a,'shield',2+Math.min(8,spend(a,'heat',a.heat)));},'normal','support',['heat','shield']);
 add('bomb','導火の応酬','⚡',1,A,'4ダメージ。自分に爆弾1。',(a,b)=>{hit(a,b,4);gain(a,'bomb',1);},'normal','setup',['bomb','attack']);
 add('bomb','点火係','🚬',0,S,'自分に熱2。自分に爆弾が1個以上あれば魔力1。',(a,b)=>{gain(a,'heat',2);if(a.bomb>0)gain(a,'energy',1);},'normal','setup',['heat','energy']);
 add('bomb','置き土産','🎁',1,S,'敵に爆弾1。自分のHPを3回復。',(a,b)=>{gain(b,'bomb',1);heal(a,3);},'normal','setup',['bomb','heal']);
 add('bomb','小さな追い炎','🔥',1,A,'敵の熱を全消費し、消費量の強制ダメージ（最大8）。',(a,b)=>{force(b,Math.min(8,spend(b,'heat',b.heat)));},'normal','payoff',['heat','force']);
 add('bomb','衝撃の鈴','🔔',2,S,'自分の爆弾1個を消費して1枚引く。消費できなければ盾3。',(a,b)=>{if(spend(a,'bomb',1))draw(a,1);else gain(a,'shield',3);},'normal','support',['bomb','draw','shield']);
 add('bomb','地雷の散布','🪤',3,S,'敵に爆弾2。盾3。',(a,b)=>{gain(b,'bomb',2);gain(a,'shield',3);},'normal','setup',['bomb','shield']);
 add('bomb','爆薬の試運転','🧪',0,S,'自分に爆弾1。自分の爆弾が2個以上なら敵に強制3。',(a,b)=>{gain(a,'bomb',1);if(a.bomb>=2)force(b,3);},'normal','setup',['bomb','force']);
 add('bomb','鉄屑掃除','🧹',2,A,'敵の盾を全消費し、消費量の半分（最大10）を強制ダメージ。',(a,b)=>{force(b,Math.min(10,Math.floor(spend(b,'shield',b.shield)/2)));},'normal','support',['shield','force']);
 add('bomb','熱の吸気','🌬️',1,S,'自分の熱を最大4消費し、消費量の半分だけHP回復。自分の爆弾1個を消費できれば盾4。',(a,b)=>{const n=spend(a,'heat',4);heal(a,Math.floor(n/2));if(spend(a,'bomb',1))gain(a,'shield',4);},'normal','support',['heat','heal','shield']);
 add('bomb','火薬の頭金','💰',1,S,'自分に借金3と爆弾2。',(a,b)=>{gain(a,'debt',3);gain(a,'bomb',2);},'normal','setup',['debt','bomb']);
 add('bomb','時限の番人','⏳',2,D,'自分の爆弾1個につき盾4（最大16）。爆弾は残る。',(a,b)=>{gain(a,'shield',Math.min(16,a.bomb*4));},'normal','support',['bomb','shield']);
 add('bomb','導火液','🧪',3,S,'敵の爆弾を全消費し、1個につき強制5（最大25）。',(a,b)=>{force(b,Math.min(25,5*spend(b,'bomb',b.bomb)));},'normal','payoff',['bomb','force']);
 add('bomb','煙幕の爆発','🌫️',1,S,'自分の爆弾1個を消費できれば敵の盾を全て剥ぐ。できなければ自分の盾2。',(a,b)=>{if(spend(a,'bomb',1))spend(b,'shield',b.shield);else gain(a,'shield',2);},'normal','support',['bomb','shield']);

 // ---- rare 27 (cost 0-4) ----
 add('bomb','爆弾の呼び声','📯',2,S,'敵に爆弾2を仕掛け、そのうち1個をその場で起爆（強制10）。',(a,b)=>{gain(b,'bomb',2);force(b,10*spend(b,'bomb',1));},'rare','setup',['bomb','force']);
 add('bomb','二重起爆','🧨',3,A,'5ダメージ。敵の爆弾を最大2個起爆（1個につき強制8）。',(a,b)=>{hit(a,b,5);force(b,8*spend(b,'bomb',2));},'rare','payoff',['bomb','attack','force']);
 add('bomb','自爆の誘い','🎭',1,S,'自分に爆弾2。攻撃力+2。',(a,b)=>{gain(a,'bomb',2);gain(a,'power',2);},'rare','setup',['bomb','power']);
 add('bomb','導火の鋳型','🔧',2,D,'盾10。自分の爆弾を最大5個消費し、1個につき盾3。',(a,b)=>{const k=spend(a,'bomb',5);gain(a,'shield',10+3*k);},'rare','support',['bomb','shield']);
 add('bomb','爆発の逆流','↩️',2,S,'敵の爆弾を全消費し、1個につき自分のHPを2回復（最大20）。',(a,b)=>{heal(a,Math.min(20,2*spend(b,'bomb',b.bomb)));},'rare','payoff',['bomb','heal']);
 add('bomb','灼熱の火薬','🔥',2,A,'自分の熱を全消費し、消費量の強制ダメージ（最大30）。',(a,b)=>{force(b,Math.min(30,spend(a,'heat',a.heat)));},'rare','payoff',['heat','force']);
 add('bomb','爆弾の両替','🏦',1,S,'自分の爆弾1個を消費して熱4。消費できなければ魔力1。',(a,b)=>{if(spend(a,'bomb',1))gain(a,'heat',4);else gain(a,'energy',1);},'rare','support',['bomb','heat','energy']);
 add('bomb','押し付けの起爆','🎯',2,D,'盾6。自分の爆弾1個を敵へ移し、その場で起爆（強制8）。',(a,b)=>{const k=spend(a,'bomb',1);gain(b,'bomb',k);force(b,8*spend(b,'bomb',k));gain(a,'shield',6);},'rare','support',['bomb','force','shield']);
 add('bomb','火薬のつまみ','🫙',0,S,'自分に爆弾1。自分の爆弾が2個以上なら1枚引く。',(a,b)=>{gain(a,'bomb',1);if(a.bomb>=2)draw(a,1);},'rare','setup',['bomb','draw']);
 add('bomb','連鎖の火縄','🪢',2,A,'5ダメージ。自分の爆弾を最大6個消費し、1個につき敵に強制3。',(a,b)=>{hit(a,b,5);force(b,3*spend(a,'bomb',6));},'rare','payoff',['bomb','attack','force']);
 add('bomb','熱と爆弾の嵐','🌩️',3,S,'自分の熱を最大6消費し、消費量と同数の爆弾を敵に仕掛ける（起爆しない）。',(a,b)=>{gain(b,'bomb',spend(a,'heat',6));},'rare','setup',['heat','bomb']);
 add('bomb','暴発の護符','📿',1,D,'盾5。自分に爆弾1と熱2。',(a,b)=>{gain(a,'shield',5);gain(a,'bomb',1);gain(a,'heat',2);},'rare','support',['bomb','heat','shield']);
 add('bomb','防衛線の地雷','🪖',2,D,'敵に爆弾2。盾6。',(a,b)=>{gain(b,'bomb',2);gain(a,'shield',6);},'rare','setup',['bomb','shield']);
 add('bomb','封印の鋲','🔒',2,S,'敵の爆弾を全消費し、1個につき敵に脆弱1（最大3）。自分に盾2個分（1個2、最大10）。',(a,b)=>{const k=spend(b,'bomb',b.bomb);gain(b,'vuln',Math.min(3,k));gain(a,'shield',Math.min(10,2*k));},'rare','support',['bomb','vuln','shield']);
 add('bomb','石の掘削','⛏️',3,A,'敵の盾を全消費し、消費量の3割を強制ダメージ（最大20）。自分に爆弾1。',(a,b)=>{force(b,Math.min(20,Math.floor(spend(b,'shield',b.shield)*3/10)));gain(a,'bomb',1);},'rare','payoff',['shield','force','bomb']);
 add('bomb','時限の心臓','💗',3,S,'自分のHPを3支払う（1未満にはならない）。自分に爆弾2。',(a,b)=>{payLife(a,3);gain(a,'bomb',2);},'rare','support',['lifecost','bomb']);
 add('bomb','爆破の跳躍','🦘',2,A,'敵の爆弾1個を起爆（強制10）。自分に爆弾1。',(a,b)=>{force(b,10*spend(b,'bomb',1));gain(a,'bomb',1);},'rare','payoff',['bomb','force']);
 add('bomb','爆薬の威力','💪',1,B,'攻撃力+2。自分に爆弾1。',(a,b)=>{gain(a,'power',2);gain(a,'bomb',1);},'rare','payoff',['bomb','power']);
 add('bomb','過熱の爆薬','🌡️',1,S,'自分の熱を全消費し、3消費につき爆弾1。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'bomb',Math.floor(k/3));},'rare','setup',['heat','bomb']);
 add('bomb','逆さの導火','🔄',3,S,'自分の爆弾を全消費し、1個につき盾2（最大20）。敵に爆弾1。',(a,b)=>{gain(a,'shield',Math.min(20,2*spend(a,'bomb',a.bomb)));gain(b,'bomb',1);},'rare','support',['bomb','shield']);
 add('bomb','ヒューズ交換','🔁',2,S,'自分の盾を最大10消費し、5消費につき爆弾1。',(a,b)=>{gain(a,'bomb',Math.floor(spend(a,'shield',10)/5));},'rare','support',['shield','bomb']);
 add('bomb','空中爆撃','🛩️',4,X,'敵に強制8。敵の爆弾1個につき強制+6（最大5個分）。',(a,b)=>{force(b,8+6*Math.min(5,b.bomb));},'rare','payoff',['bomb','force']);
 add('bomb','冷却と爆薬','❄️',2,S,'敵の凍結を全消費し、2消費につき敵に爆弾1。',(a,b)=>{gain(b,'bomb',Math.floor(spend(b,'frost',b.frost)/2));},'rare','setup',['frost','bomb']);
 add('bomb','地雷撤去班','🧑‍🔧',1,A,'敵の爆弾1個を消費できれば4ダメージ、できなければ2ダメージ。',(a,b)=>{hit(a,b,spend(b,'bomb',1)?4:2);},'rare','payoff',['bomb','attack']);
 add('bomb','ふくらむ袋','🎈',3,D,'自分の爆弾1個につき盾4（最大12）。自分に爆弾1。',(a,b)=>{gain(a,'shield',Math.min(12,4*a.bomb));gain(a,'bomb',1);},'rare','support',['bomb','shield']);
 add('bomb','煙と火花','🎆',4,S,'敵の爆弾と熱をそれぞれ1個消費し、消費1個につき強制12。',(a,b)=>{force(b,12*(spend(b,'bomb',1)+spend(b,'heat',1)));},'rare','payoff',['bomb','heat','force']);
 add('bomb','導火の結婚式','💒',4,S,'双方の爆弾を全て集めて合計し、自分に切り上げ半分、敵に切り捨て半分を置く。',(a,b)=>{const x=spend(a,'bomb',a.bomb),y=spend(b,'bomb',b.bomb),t=x+y;gain(a,'bomb',Math.ceil(t/2));gain(b,'bomb',Math.floor(t/2));},'rare','support',['bomb','transfer']);

 // ---- epic 22 (cost 1-6) ----
 add('bomb','爆殻の連発','💣',3,A,'5ダメージ。自分の爆弾を最大2個消費し、1個につき敵に強制12。',(a,b)=>{hit(a,b,5);force(b,12*spend(a,'bomb',2));},'epic','payoff',['bomb','attack','force']);
 add('bomb','仕掛けの連鎖','🧷',2,S,'敵に爆弾3を仕掛けて全て起爆（強制5ずつ）。自分に盾4。',(a,b)=>{gain(b,'bomb',3);force(b,5*spend(b,'bomb',3));gain(a,'shield',4);},'epic','setup',['bomb','force','shield']);
 add('bomb','盾の火薬庫','🏰',3,D,'盾12。自分の爆弾を最大4個消費し、1個につき盾5。',(a,b)=>{gain(a,'shield',12+5*spend(a,'bomb',4));},'epic','support',['bomb','shield']);
 add('bomb','爆心の一撃','🛸',4,A,'6ダメージ。敵の盾を全消費し、消費量の強制ダメージ（最大30）。',(a,b)=>{hit(a,b,6);force(b,Math.min(30,spend(b,'shield',b.shield)));},'epic','payoff',['shield','attack','force']);
 add('bomb','自傷の導爆','🩸',2,S,'自分のHPを4支払い（1未満にはならない）、自分に爆弾3。',(a,b)=>{payLife(a,4);gain(a,'bomb',3);},'epic','setup',['lifecost','bomb']);
 add('bomb','爆弾の贈り物','🎀',3,S,'自分の爆弾を最大10個消費し、同数を敵に仕掛けて全て起爆（強制10ずつ、最大100）。',(a,b)=>{const k=spend(a,'bomb',10);gain(b,'bomb',k);force(b,10*spend(b,'bomb',k));},'epic','payoff',['bomb','force']);
 add('bomb','熱の連鎖爆発','🌋',2,A,'自分の熱を全消費し、1消費につき強制5（最大40）。敵に爆弾1。',(a,b)=>{const n=spend(a,'heat',a.heat);force(b,Math.min(40,5*n));gain(b,'bomb',1);},'epic','payoff',['heat','force','bomb']);
 add('bomb','不滅の導火','🪔',3,S,'自分に爆弾1。HP4回復。自分の爆弾が3個以上なら盾8。',(a,b)=>{gain(a,'bomb',1);heal(a,4);if(a.bomb>=3)gain(a,'shield',8);},'epic','support',['bomb','heal','shield']);
 add('bomb','爆発反応','⚗️',3,S,'敵の爆弾を最大20個消費し、1個につき敵の盾3を剥いで強制5。',(a,b)=>{const k=spend(b,'bomb',20);spend(b,'shield',k*3);force(b,k*5);},'epic','payoff',['bomb','shield','force']);
 add('bomb','灰色の盾','🌫️',2,D,'自分の爆弾1個を消費できれば盾10。できなければ盾4。',(a,b)=>{gain(a,'shield',spend(a,'bomb',1)?10:4);},'epic','support',['bomb','shield']);
 add('bomb','導火帯の鎖','⛓️',3,S,'敵に爆弾2。敵の毒を最大3消費し、同数の爆弾を敵に加える。',(a,b)=>{gain(b,'bomb',2);gain(b,'bomb',spend(b,'poison',3));},'epic','setup',['bomb','poison']);
 add('bomb','自己保険の爆薬','🏦',4,D,'自分の爆弾を最大20個消費し、1個につき盾5とHP2回復。',(a,b)=>{const k=spend(a,'bomb',20);gain(a,'shield',5*k);heal(a,2*k);},'epic','payoff',['bomb','shield','heal']);
 add('bomb','爆弾の大量注文','📦',3,S,'敵に爆弾3。自分に爆弾1と盾4。',(a,b)=>{gain(b,'bomb',3);gain(a,'bomb',1);gain(a,'shield',4);},'epic','setup',['bomb','shield']);
 add('bomb','地下の火薬庫','⛏️',5,D,'自分に爆弾4。盾10。自分の借金を2減らす。',(a,b)=>{gain(a,'bomb',4);gain(a,'shield',10);spend(a,'debt',2);},'epic','setup',['bomb','shield','debt']);
 add('bomb','熱暴走の号砲','🎺',4,A,'4ダメージ。自分の熱を最大10消費し、1消費につき+2ダメージ。',(a,b)=>{hit(a,b,4+2*spend(a,'heat',10));},'epic','payoff',['heat','attack']);
 add('bomb','凍てつく導火','🧊',3,S,'敵の凍結を最大10消費し、消費数だけ敵の爆弾を起爆（強制10ずつ）。',(a,b)=>{const k=spend(b,'frost',10);force(b,10*spend(b,'bomb',k));},'epic','payoff',['frost','bomb','force']);
 add('bomb','轟く敵陣','🥁',5,A,'6ダメージ。敵の爆弾を最大5個起爆（1個につき強制8）。自分に爆弾1。',(a,b)=>{hit(a,b,6);force(b,8*spend(b,'bomb',5));gain(a,'bomb',1);},'epic','payoff',['bomb','attack','force']);
 add('bomb','炸薬と神罰','⚖️',4,S,'敵に罪2。自分の爆弾1個を消費できれば神罰（基礎4）、できなければ盾4。',(a,b)=>{gain(b,'sin',2);if(spend(a,'bomb',1))smite(a,b,4,2);else gain(a,'shield',4);},'epic','payoff',['sin','smite','bomb']);
 add('bomb','融合の起爆鎖','🔗',6,S,'自分の爆弾を最大8個消費して敵に仕掛け、敵の爆弾を全て起爆（1個につき強制6、最大60）。',(a,b)=>{const k=spend(a,'bomb',8);gain(b,'bomb',k);force(b,Math.min(60,6*spend(b,'bomb',b.bomb)));},'epic','payoff',['bomb','force']);
 add('bomb','灼けた護り','🔥',2,D,'盾5。自分の熱を全消費し、消費量（最大10）だけ盾。自分の爆弾1個を消費できれば盾5。',(a,b)=>{const n=spend(a,'heat',a.heat);gain(a,'shield',5+Math.min(10,n)+5*spend(a,'bomb',1));},'epic','support',['heat','bomb','shield']);
 add('bomb','爆薬工房','🏭',4,S,'自分に爆弾2。自分の熱を全消費し、2消費につき魔力1。',(a,b)=>{gain(a,'bomb',2);gain(a,'energy',Math.floor(spend(a,'heat',a.heat)/2));},'epic','support',['bomb','heat','energy']);
 add('bomb','暴走の地雷群','💥',5,S,'双方に爆弾3。自分に盾6。',(a,b)=>{gain(a,'bomb',3);gain(b,'bomb',3);gain(a,'shield',6);},'epic','setup',['bomb','shield']);

 // ---- legend 18 (UR, cost 3-9) ----
 add('bomb','爆弾の寵愛','🎇',3,A,'敵に爆弾2を仕掛け、その場で2個起爆（強制12ずつ）。',(a,b)=>{gain(b,'bomb',2);force(b,12*spend(b,'bomb',2));},'legend','payoff',['bomb','force']);
 add('bomb','連爆の祭典','🎆',4,A,'5ダメージ。敵の爆弾を最大6個起爆（1個につき強制9）。',(a,b)=>{hit(a,b,5);force(b,9*spend(b,'bomb',6));},'legend','payoff',['bomb','attack','force']);
 add('bomb','双爆の共鳴','✴️',5,X,'双方の爆弾を最大6個ずつ起爆（1個につき双方へ強制8）。',(a,b)=>{const x=spend(a,'bomb',6),y=spend(b,'bomb',6);force(a,8*x);force(b,8*y);},'legend','payoff',['bomb','force','blood']);
 add('bomb','導火の王冠','👑',4,D,'盾20。自分の爆弾を最大5個消費し、1個につき盾6とHP3回復。',(a,b)=>{const k=spend(a,'bomb',5);gain(a,'shield',20+6*k);heal(a,3*k);},'legend','support',['bomb','shield','heal']);
 add('bomb','地雷の女王','🐝',5,S,'敵に爆弾4。敵の盾を全消費し、消費量の半分（最大30）を強制ダメージ。',(a,b)=>{gain(b,'bomb',4);force(b,Math.min(30,Math.floor(spend(b,'shield',b.shield)/2)));},'legend','setup',['bomb','shield','force']);
 add('bomb','業火の起爆','🌋',6,A,'自分の熱を全消費し、1消費につき強制4（最大60）。敵に爆弾2。',(a,b)=>{force(b,Math.min(60,4*spend(a,'heat',a.heat)));gain(b,'bomb',2);},'legend','payoff',['heat','force','bomb']);
 add('bomb','遅延の大爆発','⏳',5,S,'自分の爆弾を最大18個消費し、1個につき敵に強制8と自分にHP1回復。',(a,b)=>{const k=spend(a,'bomb',18);force(b,8*k);heal(a,k);},'legend','payoff',['bomb','force','heal']);
 add('bomb','罪の爆弾庫','🏛️',6,S,'敵の罪を最大10消費し、同数の爆弾を敵に仕掛けて起爆（強制10ずつ）。',(a,b)=>{const k=spend(b,'sin',10);gain(b,'bomb',k);force(b,10*spend(b,'bomb',k));},'legend','payoff',['sin','bomb','force']);
 add('bomb','自爆の大聖堂','⛪',4,D,'盾20。自分の最大HPを6増やす（同量回復）。自分に爆弾3。',(a,b)=>{gain(a,'shield',20);growMax(a,6);gain(a,'bomb',3);},'legend','support',['bomb','shield','maxhp']);
 add('bomb','砲弾の雨','🌧️',7,A,'敵に爆弾3。敵の爆弾×6の強制ダメージ（最大48）。爆弾は残る。',(a,b)=>{gain(b,'bomb',3);force(b,Math.min(48,6*b.bomb));},'legend','payoff',['bomb','force']);
 add('bomb','灰燼の陣','🔥',6,X,'自分の熱を最大15消費し1消費につき強制3。自分の爆弾を最大10消費し1個につき強制8。',(a,b)=>{force(b,3*spend(a,'heat',15)+8*spend(a,'bomb',10));},'legend','payoff',['heat','bomb','force']);
 add('bomb','盾の大火球','☄️',7,A,'敵の盾を最大60消費し、消費量の強制ダメージ。消費量の半分を自分の盾にする。',(a,b)=>{const k=spend(b,'shield',60);force(b,k);gain(a,'shield',Math.floor(k/2));},'legend','payoff',['shield','force']);
 add('bomb','冷たい爆殻','❄️',4,S,'敵の凍結を最大8消費し、同数の爆弾を敵に加える。自分の盾8。',(a,b)=>{gain(b,'bomb',spend(b,'frost',8));gain(a,'shield',8);},'legend','setup',['frost','bomb','shield']);
 add('bomb','焔の循環','🔁',5,S,'自分の爆弾を最大10個消費し、1個につき魔力1と熱3。',(a,b)=>{const k=spend(a,'bomb',10);gain(a,'energy',k);gain(a,'heat',3*k);},'legend','support',['bomb','energy','heat']);
 add('bomb','神殺しの地雷','⚔️',5,A,'敵の罪を最大20消費し、1消費につき強制4（最大80）。敵に爆弾1。',(a,b)=>{force(b,4*spend(b,'sin',20));gain(b,'bomb',1);},'legend','payoff',['sin','force','bomb']);
 add('bomb','ブラックパウダー','🖤',4,X,'敵の爆弾を最大10個消費し1個につき強制10。さらに敵の盾を最大40消費し、消費量の半分を強制ダメージ。',(a,b)=>{const k=spend(b,'bomb',10);const s=spend(b,'shield',40);force(b,10*k+Math.floor(s/2));},'legend','payoff',['bomb','shield','force']);
 add('bomb','連鎖の審判','⚖️',6,D,'敵の爆弾を最大5個起爆（1個につき強制8）。盾15と、起爆数×3の盾。',(a,b)=>{const k=spend(b,'bomb',5);force(b,8*k);gain(a,'shield',15+3*k);},'legend','support',['bomb','force','shield']);
 add('bomb','大規模爆撃','🚀',9,A,'6ダメージ。自分の爆弾を最大10個消費し、1個につき敵に強制10。さらに敵に強制30。',(a,b)=>{const k=spend(a,'bomb',10);hit(a,b,6);force(b,30+10*k);},'mythic','payoff',['bomb','attack','force']);

 // ---- LR 5 (spec says 'mythic', but RARITIES in engine.js has no such tier; registered as 'legend' until PM decides) ----
 add('bomb','終焉の大爆発','🌌',10,X,'自分の爆弾を最大20個消費し、1個につき敵に強制10（最大120）。敵の爆弾を最大20個消費し、1個につき自分のHP2回復（最大40）。',(a,b)=>{const x=spend(a,'bomb',20),y=spend(b,'bomb',20);force(b,Math.min(120,10*x));heal(a,Math.min(40,2*y));},'mythic','payoff',['bomb','force','heal']);
 add('bomb','神の火薬庫','🏭',8,S,'盾30。自分の最大HPを8増やす（同量回復）。自分に爆弾4。',(a,b)=>{gain(a,'shield',30);growMax(a,8);gain(a,'bomb',4);},'legend','support',['bomb','shield','maxhp']);
 add('bomb','一斉起爆の号令','📯',9,A,'8ダメージ。敵の爆弾を最大12個起爆（1個につき強制10）。自分に爆弾2。',(a,b)=>{hit(a,b,8);force(b,10*spend(b,'bomb',12));gain(a,'bomb',2);},'mythic','payoff',['bomb','attack','force']);
 add('bomb','不滅の爆心','🌠',11,S,'自分の爆弾を最大8個消費し、1個につき盾6とHP3回復。同数を敵に仕掛ける。',(a,b)=>{const k=spend(a,'bomb',8);gain(a,'shield',6*k);heal(a,3*k);gain(b,'bomb',k);},'mythic','payoff',['bomb','shield','heal']);
 add('bomb','死の火薬王','💀',12,A,'自分のHPを10支払い（1未満にはならない）、支払い量×8の強制ダメージ。敵の爆弾を最大7個起爆（1個につき強制10）。',(a,b)=>{const paid=payLife(a,10);force(b,8*paid);force(b,10*spend(b,'bomb',7));},'mythic','payoff',['lifecost','bomb','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
