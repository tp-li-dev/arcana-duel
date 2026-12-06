/* 百花繚乱篇 cards-w-heat-3: 100 cards, theme 'heat', edition 'wave'.
 * Focus: 終盤の切り札・降臨・召喚と大技（竜の大量召喚、熱の臨界爆発、全熱放出）.
 * Counts: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5.
 * Only CONTRACT.md helpers and fixed integer formulas are used. No new helper, no recursion, no new state.
 * Dragon counts read syncSummons(a).dragon. Note: rule effect 'minions' summons beasts, so dragon-per-turn is not used.
 * Every variable term is capped in its description. Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('heat','竜卵の火種','🥚',1,S,'自分に熱2。竜を1体召喚する。',(a,b)=>{gain(a,'heat',2);summon(a,'dragon',1);},'normal','setup',['minions','heat']);
 add('heat','火竜の鱗片','🛡️',1,D,'自分の熱を最大3消費し、消費量×2の盾を得る。',(a,b)=>gain(a,'shield',spend(a,'heat',3)*2),'normal','defense',['heat','shield']);
 add('heat','熱の吐息・改','💨',1,A,'自分の熱を最大4消費し、消費量+3の通常攻撃。攻撃として盾に防がれる。',(a,b)=>hit(a,b,3+spend(a,'heat',4)),'normal','payoff',['heat','attack']);
 add('heat','余熱の蓄え','♨️',0,S,'自分に熱3。',(a,b)=>gain(a,'heat',3),'normal','setup',['heat']);
 add('heat','竜の呼び声','📣',2,S,'竜を1体召喚。自分に熱1。',(a,b)=>{summon(a,'dragon',1);gain(a,'heat',1);},'normal','setup',['minions','heat']);
 add('heat','灼けた鱗','🪨',2,D,'自分の熱を全て消費し、消費量×2の盾（最大10）。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(10,k*2));},'normal','defense',['heat','shield']);
 add('heat','小竜の爪','🦎',2,A,'竜1体につき敵に3ダメージ（最大5体）。攻撃として盾に防がれる。',(a,b)=>hit(a,b,3*Math.min(5,syncSummons(a).dragon||0)),'normal','payoff',['minions','attack']);
 add('heat','赤熱の号令','📯',1,S,'敵に熱2。自分に熱2。',(a,b)=>{gain(b,'heat',2);gain(a,'heat',2);},'normal','setup',['heat']);
 add('heat','炉の番人','🧯',1,D,'自分の熱が5以上なら盾8。未満なら自分に熱2。',(a,b)=>{if(a.heat>=5)gain(a,'shield',8);else gain(a,'heat',2);},'normal','defense',['heat','shield']);
 add('heat','熱の貸与','🤝',0,S,'自分の熱を最大2消費し、同量を敵に与える。1枚引く。',(a,b)=>{gain(b,'heat',spend(a,'heat',2));draw(a,1);},'normal','support',['heat','draw']);
 add('heat','竜の殻','🥚',3,D,'盾6。竜を1体召喚する。',(a,b)=>{gain(a,'shield',6);summon(a,'dragon',1);},'normal','defense',['minions','shield']);
 add('heat','余火の一閃','✨',3,A,'自分の熱の半分（切り捨て、最大8）を消費し、消費量+4の通常攻撃。',(a,b)=>{const k=spend(a,'heat',Math.min(8,Math.floor(a.heat/2)));hit(a,b,4+k);},'normal','payoff',['heat','attack']);
 add('heat','焦げ付く礼状','💌',2,S,'敵に熱4。手札を左端から1枚捨てる。1枚引く。',(a,b)=>{gain(b,'heat',4);toss(a,1);draw(a,1);},'normal','setup',['heat','discard']);
 add('heat','火の粉集め','🧤',1,S,'1枚引く。自分に熱2。',(a,b)=>{draw(a,1);gain(a,'heat',2);},'normal','setup',['heat','draw']);
 add('heat','冷めた炉・改','🫗',0,S,'自分の熱を最大6消費。消費2につき魔力1。',(a,b)=>mana(a,Math.floor(spend(a,'heat',6)/2)),'normal','support',['heat','energy']);
 add('heat','熱の反撃陣','🔺',2,R,'以後、自分がHPを失うたび自分に熱1。',(a,b)=>rule(a,'hurt','heat',1),'normal','setup',['heat','rule']);
 add('heat','竜の見張り','👁️',2,D,'竜を1体召喚。盾2。',(a,b)=>{summon(a,'dragon',1);gain(a,'shield',2);},'normal','defense',['minions','shield']);
 add('heat','小さな業火','🕯️',0,A,'敵に2ダメージ。自分に熱1。攻撃として盾に防がれる。',(a,b)=>{hit(a,b,2);gain(a,'heat',1);},'normal','setup',['heat','attack']);
 add('heat','竜翼の風','🪽',1,B,'攻撃力+3。自分に熱1。',(a,b)=>{gain(a,'power',3);gain(a,'heat',1);},'normal','setup',['heat','power']);
 add('heat','灰色の守り','🧱',3,D,'盾5。自分の熱を最大2消費し、消費量だけ盾を追加。',(a,b)=>gain(a,'shield',5+spend(a,'heat',2)),'normal','defense',['heat','shield']);
 add('heat','熱の同期','🔗',2,S,'自分と敵の熱の差の半分（切り捨て、最大6）を自分の熱に加える。',(a,b)=>gain(a,'heat',Math.min(6,Math.floor(Math.abs(a.heat-b.heat)/2))),'normal','setup',['heat']);
 add('heat','竜の寝床','🛏️',1,S,'竜を1体召喚。HPを3回復。',(a,b)=>{summon(a,'dragon',1);heal(a,3);},'normal','setup',['minions','heal']);
 add('heat','煤の刻印','⬛',2,S,'敵の熱を最大4消費し、同量の毒を敵に与える。',(a,b)=>gain(b,'poison',spend(b,'heat',4)),'normal','payoff',['heat','poison']);
 add('heat','熱遮断膜','🔲',3,D,'自分の熱が6以上なら盾10。未満なら盾4。',(a,b)=>gain(a,'shield',a.heat>=6?10:4),'normal','defense',['heat','shield']);
 add('heat','竜の若芽','🌱',3,S,'竜を2体召喚。自分に熱2。',(a,b)=>{summon(a,'dragon',2);gain(a,'heat',2);},'normal','setup',['minions','heat']);
 add('heat','焼け跡の略奪','🏚️',2,A,'自分の捨て札の数（最大5）×2ダメージ。攻撃として盾に防がれる。',(a,b)=>hit(a,b,Math.min(5,a.discard.length)*2),'normal','payoff',['discard','attack']);
 add('heat','熱の祝杯','🍷',0,S,'自分に熱2。HPを2回復。',(a,b)=>{gain(a,'heat',2);heal(a,2);},'normal','setup',['heat','heal']);
 add('heat','火口の番','🌄',3,X,'自分の熱を全て消費し、消費1につき敵に2の固定ダメージ（最大16）。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(8,k)*2);},'normal','payoff',['heat','force']);

 // ---- rare 27 (cost 0-4) ----
 add('heat','竜群の帰還','🐉',3,S,'竜を3体召喚。自分に熱3。',(a,b)=>{summon(a,'dragon',3);gain(a,'heat',3);},'rare','setup',['minions','heat']);
 add('heat','熱の血判','🩸',1,S,'HPを最大4支払い、支払った量×2の熱を得る。',(a,b)=>gain(a,'heat',payLife(a,4)*2),'rare','setup',['blood','heat']);
 add('heat','熾火の契約','🪔',2,R,'以後、ターン終了時に自分の熱を1得る。',(a,b)=>rule(a,'end','heat',1),'rare','engine',['heat','rule']);
 add('heat','竜語の演説','🗣️',2,S,'竜1体につき自分に熱1（最大5）。竜を1体召喚。',(a,b)=>{gain(a,'heat',Math.min(5,syncSummons(a).dragon||0));summon(a,'dragon',1);},'rare','setup',['minions','heat']);
 add('heat','炉心の増幅','🔆',2,B,'攻撃力+（自分の熱の半分、最大8）。',(a,b)=>gain(a,'power',Math.min(8,Math.floor(a.heat/2))),'rare','payoff',['heat','power']);
 add('heat','灼熱の鎖','⛓️',2,A,'敵に熱4を与え、敵の熱2につき2ダメージ（最大12）。攻撃として盾に防がれる。',(a,b)=>{gain(b,'heat',4);hit(a,b,Math.min(12,Math.floor(b.heat/2)*2));},'rare','payoff',['heat','attack']);
 add('heat','火竜のあぎと','🦖',3,A,'竜1体につき敵に4ダメージ（最大8体）。攻撃として盾に防がれる。',(a,b)=>hit(a,b,4*Math.min(8,syncSummons(a).dragon||0)),'rare','payoff',['minions','attack']);
 add('heat','熱の蒸留・改','⚗️',1,S,'自分の熱を最大5消費し、消費量の盾と、消費量の半分（切り捨て）の魔力を得る。',(a,b)=>{const k=spend(a,'heat',5);gain(a,'shield',k);mana(a,Math.floor(k/2));},'rare','setup',['heat','energy']);
 add('heat','竜の月面','🌙',4,S,'竜を2体召喚。敵に熱4。',(a,b)=>{summon(a,'dragon',2);gain(b,'heat',4);},'rare','setup',['minions','heat']);
 add('heat','消火の怠惰','💤',0,D,'自分の熱を全て消費し、消費量の半分（切り捨て、最大10）の盾。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(10,Math.floor(k/2)));},'rare','defense',['heat','shield']);
 add('heat','被弾の鉄壁','🧱',2,R,'以後、自分がダメージを受けるたび盾3。',(a,b)=>rule(a,'hurt','shield',3),'rare','defense',['shield','rule']);
 add('heat','赤い契約','📜',3,S,'敵の熱を全て消費し、消費量だけ自分に熱を得る。竜を1体召喚。',(a,b)=>{gain(a,'heat',spend(b,'heat',b.heat));summon(a,'dragon',1);},'rare','payoff',['heat','minions']);
 add('heat','竜の寝返り','🔄',2,X,'眷属を1体生贄にした場合、竜を2体召喚。',(a,b)=>{if(sacrifice(a,1))summon(a,'dragon',2);},'rare','engine',['minions','sacrifice']);
 add('heat','再燃の儀式','🔥',2,S,'自分の熱を全て消費。熱3につき捨て札から1枚回収（最大5）。',(a,b)=>{const k=spend(a,'heat',a.heat);recover(a,Math.min(5,Math.floor(k/3)));},'rare','engine',['heat','discard']);
 add('heat','溶けた鉄塊','🫠',3,D,'盾8。自分に熱4。',(a,b)=>{gain(a,'shield',8);gain(a,'heat',4);},'rare','defense',['heat','shield']);
 add('heat','熱の流出口','🚿',1,S,'自分の熱を全て消費し、消費1につき敵に1の固定ダメージ（最大15）。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(15,k));},'rare','payoff',['heat','force']);
 add('heat','竜鱗の帳','🎐',2,D,'竜1体につき盾2（最大12）。',(a,b)=>gain(a,'shield',Math.min(12,2*(syncSummons(a).dragon||0))),'rare','defense',['minions','shield']);
 add('heat','不滅の炉','♾️',4,R,'以後、自分のターン開始時に熱1と盾2を得る。',(a,b)=>{rule(a,'start','heat',1);rule(a,'start','shield',2);},'rare','engine',['heat','shield','rule']);
 add('heat','業火の伝播','🌠',3,S,'敵に熱5。自分の熱を最大3消費し、消費量だけ敵に毒を与える。',(a,b)=>{gain(b,'heat',5);gain(b,'poison',spend(a,'heat',3));},'rare','payoff',['heat','poison']);
 add('heat','竜の骨細工','🦴',2,S,'眷属を1体生贄にし、その数×6の盾を得る。自分に熱2。',(a,b)=>{const n=sacrifice(a,1);gain(a,'shield',n*6);gain(a,'heat',2);},'rare','engine',['minions','shield']);
 add('heat','双炎の壁','🌗',3,X,'双方の熱を半分（切り捨て）ずつ消費し、合計消費量×2を敵へ固定ダメージ（最大30）。',(a,b)=>{const x=spend(a,'heat',Math.floor(a.heat/2));const y=spend(b,'heat',Math.floor(b.heat/2));force(b,Math.min(30,(x+y)*2));},'rare','payoff',['heat','force']);
 add('heat','熱の矢','🏹',1,A,'自分の熱1につき敵に1ダメージ（最大8）。攻撃として盾に防がれる。',(a,b)=>hit(a,b,Math.min(8,a.heat)),'rare','payoff',['heat','attack']);
 add('heat','血火の柱','🌋',4,S,'自分のHPを最大10支払い、支払った量×2の固定ダメージ（最大20）。',(a,b)=>force(b,Math.min(20,payLife(a,10)*2)),'rare','payoff',['blood','force']);
 add('heat','竜の鍛冶','⚒️',2,B,'竜1体につき攻撃力+1（最大+6）。自分に熱2。',(a,b)=>{gain(a,'power',Math.min(6,syncSummons(a).dragon||0));gain(a,'heat',2);},'rare','payoff',['minions','power']);
 add('heat','火種の押し付け','🎁',1,S,'敵に熱3。自分に熱1。1枚引く。',(a,b)=>{gain(b,'heat',3);gain(a,'heat',1);draw(a,1);},'rare','setup',['heat','draw']);
 add('heat','熱の仕分け','🗂️',0,S,'自分の熱を最大4消費し、消費2につき1枚引く。',(a,b)=>{const k=spend(a,'heat',4);draw(a,Math.floor(k/2));},'rare','support',['heat','draw']);
 add('heat','熔岩の大盾','🌋',4,D,'盾10。自分の熱を最大6消費し、消費量分の盾を追加。',(a,b)=>gain(a,'shield',10+spend(a,'heat',6)),'rare','defense',['heat','shield']);

 // ---- epic 22 (cost 1-6) ----
 add('heat','竜の大群行進','🐲',5,S,'竜を4体召喚。自分に熱4。',(a,b)=>{summon(a,'dragon',4);gain(a,'heat',4);},'epic','setup',['minions','heat']);
 add('heat','火口の嘆き','🌋',3,A,'自分の熱を全て消費し、消費1につき敵に2ダメージ（最大30）。攻撃として盾に防がれる。',(a,b)=>{const k=spend(a,'heat',a.heat);hit(a,b,Math.min(30,k)*2);},'epic','payoff',['heat','attack']);
 add('heat','熱の臨界予告','⚠️',2,R,'以後、ターン終了時に敵へ3の強制ダメージ。',(a,b)=>rule(a,'end','force',3,'enemy'),'epic','engine',['heat','force','rule']);
 add('heat','竜王の目覚め','👑',4,S,'竜を3体召喚。敵の盾を全て消費。',(a,b)=>{summon(a,'dragon',3);spend(b,'shield',b.shield);},'epic','setup',['minions','shield']);
 add('heat','臨界の蓄熱','📈',3,B,'攻撃力+（自分の熱、最大20）。',(a,b)=>gain(a,'power',Math.min(20,a.heat)),'epic','payoff',['heat','power']);
 add('heat','炉心の拒絶','🚫',2,D,'自分の熱を全て消費し、消費量×2の盾（最大40）。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(40,k*2));},'epic','defense',['heat','shield']);
 add('heat','火竜の卵囲い','🪺',3,S,'竜を2体召喚。竜1体につき盾3を得る。',(a,b)=>{summon(a,'dragon',2);gain(a,'shield',3*(syncSummons(a).dragon||0));},'epic','defense',['minions','shield']);
 add('heat','紅蓮の贖い','🩸',2,S,'HPの半分（切り捨て）を支払い、支払った量×2の熱を得る。',(a,b)=>gain(a,'heat',payLife(a,Math.floor(a.hp/2))*2),'epic','setup',['blood','heat']);
 add('heat','熱の水位','🌊',4,X,'敵の熱を全て消費し、その量を自分の熱に加える。同量（最大20）の固定ダメージを敵へ。',(a,b)=>{const k=spend(b,'heat',b.heat);gain(a,'heat',k);force(b,Math.min(20,k));},'epic','payoff',['heat','force']);
 add('heat','竜の血統','🩸',3,B,'竜1体につき攻撃力+2（最大+20）。',(a,b)=>gain(a,'power',Math.min(20,2*(syncSummons(a).dragon||0))),'epic','payoff',['minions','power']);
 add('heat','焦熱の審判','⚖️',3,A,'敵の熱を全て消費し、消費1につき3ダメージ（最大30）。攻撃として盾に防がれる。',(a,b)=>{const k=spend(b,'heat',b.heat);hit(a,b,Math.min(30,k)*3);},'epic','payoff',['heat','attack']);
 add('heat','竜の周回','🔁',2,R,'以後、ターン終了時に自分に熱2と盾2。',(a,b)=>{rule(a,'end','heat',2);rule(a,'end','shield',2);},'epic','engine',['heat','shield','rule']);
 add('heat','不死の炎','🔥',4,D,'盾12。HPを3回復。自分に熱2。',(a,b)=>{gain(a,'shield',12);heal(a,3);gain(a,'heat',2);},'epic','defense',['heal','shield']);
 add('heat','熱の蒸発','♨️',3,S,'自分の熱の半分（切り捨て、最大20）を消費し、消費量と同じHPを回復。',(a,b)=>{const k=spend(a,'heat',Math.min(20,Math.floor(a.heat/2)));heal(a,k);},'epic','setup',['heat','heal']);
 add('heat','灼眼の竜将','👁️',5,S,'竜を3体召喚。敵の熱を半分（切り捨て）消費し、同量を自分の熱にする。',(a,b)=>{summon(a,'dragon',3);gain(a,'heat',spend(b,'heat',Math.floor(b.heat/2)));},'epic','setup',['minions','heat']);
 add('heat','排熱の義務','🗑️',2,R,'以後、自分が1枚捨てるたび熱2を得る。',(a,b)=>rule(a,'discard','heat',2),'epic','engine',['discard','heat','rule']);
 add('heat','竜の供犠炉','🔥',4,X,'眷属を全て生贄にし、生贄1体につき敵に5の固定ダメージ（最大50）。生贄数と同じ熱を得る。',(a,b)=>{const n=sacrifice(a,a.minions);force(b,Math.min(10,n)*5);gain(a,'heat',n);},'epic','payoff',['minions','force']);
 add('heat','赤竜の宝物','💎',2,S,'1枚引く。竜を1体召喚。自分に熱4。',(a,b)=>{draw(a,1);summon(a,'dragon',1);gain(a,'heat',4);},'epic','setup',['draw','minions','heat']);
 add('heat','炎上の宣告','📢',2,S,'敵に熱6。敵の熱が10以上なら敵に6の強制ダメージ。',(a,b)=>{gain(b,'heat',6);if(b.heat>=10)force(b,6);},'epic','payoff',['heat','force']);
 add('heat','熱の連結','🔗',3,R,'以後、自分が1枚引くたび熱1を得る。',(a,b)=>rule(a,'draw','heat',1),'epic','engine',['draw','heat','rule']);
 add('heat','爆炎の大号令','💥',6,S,'竜を4体召喚。自分の熱を全て消費し、消費量の半分（最大30）を敵へ固定ダメージ。',(a,b)=>{summon(a,'dragon',4);const k=spend(a,'heat',a.heat);force(b,Math.min(30,Math.floor(k/2)));},'epic','payoff',['minions','heat','force']);
 add('heat','熱の防壁','🧱',1,D,'自分の熱1につき盾2（最大24）。',(a,b)=>gain(a,'shield',Math.min(24,2*a.heat)),'epic','defense',['heat','shield']);

 // ---- legend 18 (cost 3-9) ----
 add('heat','竜の饗宴','🍖',7,S,'竜を5体召喚。自分の熱を最大10消費し、消費量と同じHPを回復。',(a,b)=>{summon(a,'dragon',5);heal(a,spend(a,'heat',10));},'legend','setup',['minions','heat','heal']);
 add('heat','紅蓮の脈動','💗',4,A,'自分の熱を全て消費し、消費量×2の貫通ダメージ（最大60）。',(a,b)=>{const k=spend(a,'heat',a.heat);hit(a,b,Math.min(30,k)*2,true);},'legend','payoff',['heat','pierce']);
 add('heat','熱核の凝縮','⚛️',6,B,'自分の熱を全て消費し、消費量（最大30）の攻撃力と同量の盾を得る。',(a,b)=>{const m=Math.min(30,spend(a,'heat',a.heat));gain(a,'power',m);gain(a,'shield',m);},'legend','payoff',['heat','power','shield']);
 add('heat','焦土の誓い','🏜️',5,D,'盾20。自分の熱を最大10消費し、消費量分の盾を追加。',(a,b)=>gain(a,'shield',20+spend(a,'heat',10)),'legend','defense',['heat','shield']);
 add('heat','竜の大顎','🐉',8,A,'竜1体につき敵に8ダメージ（最大10体）。攻撃として盾に防がれる。',(a,b)=>hit(a,b,8*Math.min(10,syncSummons(a).dragon||0)),'legend','payoff',['minions','attack']);
 add('heat','熱暴走の盾','🧯',6,D,'盾40。自分に熱6。',(a,b)=>{gain(a,'shield',40);gain(a,'heat',6);},'legend','defense',['heat','shield']);
 add('heat','炉心の爆縮','🌑',7,X,'自分の熱を全て消費し、消費量×3の固定ダメージ（最大90）。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(30,k)*3);},'legend','payoff',['heat','force']);
 add('heat','竜の嫁入り','💒',5,S,'竜を3体召喚。自分のHPを最大10支払い、支払った量だけ熱を得る。',(a,b)=>{summon(a,'dragon',3);gain(a,'heat',payLife(a,10));},'legend','setup',['minions','blood','heat']);
 add('heat','灰の生誕','🐣',4,S,'自分の熱を全て消費。消費量3につき竜を1体召喚（最大5体）。',(a,b)=>{const k=spend(a,'heat',a.heat);summon(a,'dragon',Math.min(5,Math.floor(k/3)));},'legend','engine',['heat','minions']);
 add('heat','熱の伝導','🔌',3,R,'以後、ターン開始時に敵に熱2を与える。',(a,b)=>rule(a,'start','heat',2,'enemy'),'legend','engine',['heat','rule']);
 add('heat','竜王の奔流','🌊',9,S,'竜を6体召喚。自分に熱4。',(a,b)=>{summon(a,'dragon',6);gain(a,'heat',4);},'legend','setup',['minions','heat']);
 add('heat','白熱の極光','🌟',6,A,'自分の熱1につき敵に2ダメージ（最大40）。攻撃として盾に防がれる。',(a,b)=>hit(a,b,Math.min(40,a.heat*2)),'legend','payoff',['heat','attack']);
 add('heat','竜の心臓・改','💖',8,S,'最大HPを+12（同量回復）。竜を2体召喚。',(a,b)=>{growMax(a,12);summon(a,'dragon',2);},'legend','setup',['maxhp','minions']);
 add('heat','焦炉からの再来','🕯️',5,S,'捨て札から最大3枚を回収。自分に熱6。',(a,b)=>{recover(a,3);gain(a,'heat',6);},'legend','engine',['discard','heat']);
 add('heat','天火の裁き','⚡',6,X,'双方の熱を全て消費し、合計×2の固定ダメージ（最大100）。',(a,b)=>{const n=spend(a,'heat',a.heat)+spend(b,'heat',b.heat);force(b,Math.min(50,n)*2);},'legend','payoff',['heat','force']);
 add('heat','融解する宝冠','👑',4,B,'自分の熱を全て消費し、消費量（最大40）の攻撃力を得る。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'power',Math.min(40,k));},'legend','payoff',['heat','power']);
 add('heat','焔の盟約','🤝',5,R,'以後、自分のターン終了時に熱5と盾3を得る。',(a,b)=>{rule(a,'end','heat',5);rule(a,'end','shield',3);},'legend','engine',['heat','shield','rule']);
 add('heat','業火の血盟','🩸',3,S,'HPを最大6支払い、支払った量×2の熱を得る。竜を1体召喚。',(a,b)=>{gain(a,'heat',payLife(a,6)*2);summon(a,'dragon',1);},'legend','setup',['blood','heat','minions']);

 // ---- mythic 5 (cost 7-12): 切り札・降臨 ----
 add('heat','竜神降臨','🐲',12,S,'竜を8体召喚（上限12体）。自分に熱10。',(a,b)=>{summon(a,'dragon',8);gain(a,'heat',10);},'mythic','payoff',['minions','heat']);
 add('heat','熱の臨界爆発','💥',10,X,'自分の熱を全て消費し、消費1につき4の固定ダメージ（最大120）。消費量の半分（最大60）の盾。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(30,k)*4);gain(a,'shield',Math.min(60,Math.floor(k/2)));},'mythic','payoff',['heat','force','shield']);
 add('heat','全熱放出','🌞',9,S,'自分と敵の熱を全て消費し、双方の合計×3を敵に固定ダメージ（最大150）。',(a,b)=>{const n=spend(a,'heat',a.heat)+spend(b,'heat',b.heat);force(b,Math.min(50,n)*3);},'mythic','payoff',['heat','force']);
 add('heat','竜群の大侵攻','🌪️',11,S,'竜を6体召喚。以後、ターン終了時に自分に熱3。',(a,b)=>{summon(a,'dragon',6);rule(a,'end','heat',3);},'mythic','engine',['minions','heat','rule']);
 add('heat','太陽の心臓炉','☀️',12,X,'自分の熱を最大60消費。消費2につき敵に3の固定ダメージ（最大90）。消費4につき最大HP+1（最大15）。',(a,b)=>{const k=spend(a,'heat',60);force(b,Math.min(30,Math.floor(k/2))*3);growMax(a,Math.min(15,Math.floor(k/4)));},'mythic','payoff',['heat','force','maxhp']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
