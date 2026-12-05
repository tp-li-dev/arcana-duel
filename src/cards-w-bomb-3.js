/* 百花繚乱篇 cards-w-bomb-3.js (爆弾・3): 100 cards, edition 'wave', theme 'bomb'.
 * Focus: finale and big moves (連鎖起爆 / 爆弾の眷属召喚 / 一斉殲滅).
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Costs follow the spec ranges.
 * Only existing helpers are used (gain, spend, hit, force, heal, payLife, growMax, summon, draw, toss,
 * recover, peekCard, mana, rule). No recursion, no new fighter fields.
 * Every variable term is capped in the description. Fixed damage per card stays <=120.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('bomb','灯芯の束','🕯️',0,S,'自分に爆弾1。自分に熱1。',a=>{gain(a,'bomb',1);gain(a,'heat',1);},'normal','setup',['heat']);
 add('bomb','凍て導火線','🧊',1,S,'敵に爆弾1。敵に凍結1。',(a,b)=>{gain(b,'bomb',1);gain(b,'frost',1);},'normal','setup',['frost']);
 add('bomb','空薬莢の箱','📦',1,D,'盾5。自分の爆弾を1個消費できたら盾をさらに5。',a=>{gain(a,'shield',spend(a,'bomb',1)?10:5);},'normal','support',['shield']);
 add('bomb','火薬の手提げ','👜',2,S,'自分に爆弾2。手札を1枚捨てる。',a=>{gain(a,'bomb',2);toss(a,1);},'normal','setup',['discard']);
 add('bomb','導火の一撃','⚔️',1,A,'3ダメージ。敵に爆弾1。',(a,b)=>{hit(a,b,3);gain(b,'bomb',1);},'normal','setup',['attack']);
 add('bomb','種火の散布','🎆',2,S,'自分の爆弾を1個消費。消費できたら敵に強制4、できなければ自分に爆弾1。',(a,b)=>{if(spend(a,'bomb',1))force(b,4);else gain(a,'bomb',1);},'normal','payoff',['force']);
 add('bomb','爆竹の鳴らし','🧨',0,S,'敵に熱1。自分に爆弾が1個以上あれば1枚引く。',(a,b)=>{gain(b,'heat',1);if(a.bomb>=1)draw(a,1);},'normal','setup',['heat','draw']);
 add('bomb','残り火の盾','🔥',1,D,'盾4。自分に熱2。自分に爆弾が0なら爆弾1。',a=>{gain(a,'shield',4);gain(a,'heat',2);if(!a.bomb)gain(a,'bomb',1);},'normal','defense',['shield','heat']);
 add('bomb','火口の鼓動','💓',2,S,'自分のHPを3支払う（1未満にはならない）。自分に爆弾2。',a=>{payLife(a,3);gain(a,'bomb',2);},'normal','setup',['lifecost']);
 add('bomb','眷属の火縄','🪢',1,S,'幻獣1体を召喚。自分の爆弾を1個消費できたら幻獣をさらに1体。',a=>{summon(a,'beast',spend(a,'bomb',1)?2:1);},'normal','setup',['summon']);
 add('bomb','導火網','🕸️',1,S,'自分に爆弾1。山札の一番上のカードのコストが偶数なら1枚引く。',a=>{gain(a,'bomb',1);const id=peekCard(a);if(id!==null&&cards[id].cost%2===0)draw(a,1);},'normal','setup',['draw']);
 add('bomb','煙幕の詰め物','💨',1,D,'敵の爆弾を1個消費できたら、自分に盾6。',(a,b)=>{if(spend(b,'bomb',1))gain(a,'shield',6);},'normal','defense',['shield']);
 add('bomb','硫黄の混合','🟡',2,A,'自分の熱を最大4消費し、消費量×2の通常ダメージ。',(a,b)=>{const n=spend(a,'heat',4);if(n)hit(a,b,n*2);},'normal','payoff',['heat','attack']);
 add('bomb','時刻合わせ','⏰',2,B,'自分に予兆2。自分に爆弾1。',a=>{gain(a,'omen',2);gain(a,'bomb',1);},'normal','setup',['omen']);
 add('bomb','空箱の再利用','📫',1,S,'自分の爆弾を1個消費できたら、捨て札を1枚手札に戻す。',a=>{if(spend(a,'bomb',1))recover(a,1);},'normal','support',['grave']);
 add('bomb','逆流の輸送','🚛',2,S,'敵の爆弾を1個消費できたら、自分に爆弾2。',(a,b)=>{if(spend(b,'bomb',1))gain(a,'bomb',2);},'normal','setup',['bomb']);
 add('bomb','錆びた信管','🔩',1,A,'2ダメージ。自分に爆弾が1個以上あれば追加で2ダメージ。',(a,b)=>{hit(a,b,2);if(a.bomb>=1)hit(a,b,2);},'normal','setup',['attack']);
 add('bomb','警戒の鐘','🔔',1,D,'盾3。自分に熱1。自分の爆弾を1個消費できたら自分に予兆2。',a=>{gain(a,'shield',3);gain(a,'heat',1);if(spend(a,'bomb',1))gain(a,'omen',2);},'normal','defense',['omen']);
 add('bomb','爆薬の試し撃ち','🎯',0,A,'1ダメージ。自分の爆弾を1個消費できたら、さらに3ダメージ。',(a,b)=>{hit(a,b,spend(a,'bomb',1)?4:1);},'normal','setup',['attack']);
 add('bomb','点火係・改','🧑‍🔧',2,S,'自分に熱2。自分の手札を1枚捨て、その枚数だけ引く。',a=>{gain(a,'heat',2);draw(a,toss(a,1));},'normal','setup',['heat','discard']);
 add('bomb','充電式の導線','🔋',2,S,'自分に蓄電3。自分の爆弾が2個以上あれば魔力1。',a=>{gain(a,'charge',3);if(a.bomb>=2)mana(a,1);},'normal','setup',['charge']);
 add('bomb','一段の爆縮','🌀',3,S,'自分の爆弾を最大3個消費。1個につき敵に強制2。',(a,b)=>{force(b,spend(a,'bomb',3)*2);},'normal','payoff',['force']);
 add('bomb','煤まみれの書','📕',2,S,'捨て札を1枚手札に戻す。自分に爆弾1。',a=>{recover(a,1);gain(a,'bomb',1);},'normal','setup',['grave']);
 add('bomb','予鈴の陣','🛎️',3,S,'敵に爆弾1。自分に盾6。',(a,b)=>{gain(b,'bomb',1);gain(a,'shield',6);},'normal','setup',['shield']);
 add('bomb','無煙の火薬','🌫️',3,D,'自分の爆弾を全消費。1個につき盾4（最大24）。',a=>{const n=spend(a,'bomb',a.bomb);gain(a,'shield',Math.min(24,n*4));},'normal','defense',['shield']);
 add('bomb','火薬の在庫','📚',2,B,'自分に爆弾1。手札が3枚以下なら1枚引く。',a=>{gain(a,'bomb',1);if(a.hand.length<=3)draw(a,1);},'normal','setup',['draw']);
 add('bomb','小型の爆鳴','🎶',1,S,'敵の熱を1消費できたら、敵に爆弾1。',(a,b)=>{if(spend(b,'heat',1))gain(b,'bomb',1);},'normal','setup',['heat']);
 add('bomb','縁の導火','🪶',0,S,'自分に爆弾1。敵に強制1。',(a,b)=>{gain(a,'bomb',1);force(b,1);},'normal','setup',['force']);

 // ---- rare 27 (cost 0-4) ----
 add('bomb','眷属の導火線','🐕',2,R,'以後、自分のターン終了時に幻獣1体を召喚。',a=>rule(a,'end','minions',1),'rare','engine',['summon','rule']);
 add('bomb','爆弾の教練','📖',1,R,'以後、自分が手札を1枚捨てるたび盾2。',a=>rule(a,'discard','shield',2),'rare','engine',['discard','shield','rule']);
 add('bomb','連鎖の火花','✨',2,S,'自分の爆弾を1個消費できたら、敵に強制6と自分に爆弾1。',(a,b)=>{if(spend(a,'bomb',1)){force(b,6);gain(a,'bomb',1);}},'rare','payoff',['force']);
 add('bomb','導火線の再配線','🔌',1,S,'自分の爆弾を1個消費。消費できたら敵に爆弾1。',(a,b)=>{if(spend(a,'bomb',1))gain(b,'bomb',1);},'rare','setup',['bomb']);
 add('bomb','眷属の爆破','💣',3,S,'自分の爆弾を最大3個消費。1個につき幻獣1体を召喚。',a=>{summon(a,'beast',spend(a,'bomb',3));},'rare','payoff',['summon']);
 add('bomb','不死者の火葬','⚰️',2,S,'不死者2体を召喚。自分に熱1。',a=>{summon(a,'undead',2);gain(a,'heat',1);},'rare','setup',['summon','heat']);
 add('bomb','竜の火種','🐲',3,S,'竜1体を召喚。自分の爆弾を1個消費できたら竜をさらに1体。',a=>{summon(a,'dragon',spend(a,'bomb',1)?2:1);},'rare','payoff',['summon']);
 add('bomb','精霊の爆煙','🕊️',2,S,'精霊1体を召喚。自分の爆弾を全消費し、1個につき予兆1。',a=>{summon(a,'spirit',1);gain(a,'omen',spend(a,'bomb',a.bomb));},'rare','setup',['summon','omen']);
 add('bomb','機械兵の起爆盤','⚙️',2,S,'機械兵2体を召喚。敵の爆弾を1個消費。',(a,b)=>{summon(a,'machine',2);spend(b,'bomb',1);},'rare','setup',['summon']);
 add('bomb','一斉点火','🎇',3,X,'双方の爆弾を1個ずつ消費。消費した合計1個につき敵に強制4。',(a,b)=>{const n=spend(a,'bomb',1)+spend(b,'bomb',1);force(b,n*4);},'rare','payoff',['force']);
 add('bomb','解体の調律','🎼',1,S,'自分の爆弾を1個消費。消費できたら魔力1と盾3。',a=>{if(spend(a,'bomb',1)){mana(a,1);gain(a,'shield',3);}},'rare','support',['energy','shield']);
 add('bomb','爆薬の貸し借り','🤝',2,S,'敵の爆弾を1個消費。自分に熱2。',(a,b)=>{spend(b,'bomb',1);gain(a,'heat',2);},'rare','setup',['heat']);
 add('bomb','硝煙の帳・改','🌫',2,D,'盾8。自分の爆弾を1個消費できたら敵に凍結2。',(a,b)=>{gain(a,'shield',8);if(spend(a,'bomb',1))gain(b,'frost',2);},'rare','defense',['frost']);
 add('bomb','熱の蓄積','🌡️',1,B,'自分の熱を最大3消費し、同数の爆弾を自分に設置。',a=>{gain(a,'bomb',spend(a,'heat',3));},'rare','engine',['heat']);
 add('bomb','爆撃の見積もり','🧮',2,B,'敵の爆弾の数×2だけ自分に盾（最大12）。',(a,b)=>{gain(a,'shield',Math.min(12,b.bomb*2));},'rare','defense',['shield']);
 add('bomb','裂隙の爆縮','🌑',3,S,'自分の裂隙を最大2消費し、1個につき敵に強制5と自分に爆弾1。',(a,b)=>{const n=spend(a,'rift',2);force(b,n*5);gain(a,'bomb',n);},'rare','payoff',['rift','force']);
 add('bomb','二重点火','🔥',2,A,'敵の爆弾を最大2個消費。1個につき4ダメージ。',(a,b)=>{const n=spend(b,'bomb',2);if(n)hit(a,b,n*4);},'rare','payoff',['attack']);
 add('bomb','眷属の盾','🛡️',2,D,'機械兵1体を召喚し盾5。自分の爆弾を1個消費できたら盾5を追加。',a=>{summon(a,'machine',1);gain(a,'shield',spend(a,'bomb',1)?10:5);},'rare','defense',['summon','shield']);
 add('bomb','導火の遅延','⏳',2,B,'敵に爆弾2。自分に盾4。',(a,b)=>{gain(b,'bomb',2);gain(a,'shield',4);},'rare','setup',['shield']);
 add('bomb','熱の凍結','🧊',2,S,'自分の熱を最大5消費し、同数の凍結を敵に。',(a,b)=>{gain(b,'frost',spend(a,'heat',5));},'rare','payoff',['frost','heat']);
 add('bomb','盲目の導火線','🪫',1,S,'敵の爆弾を1個消費できたら1枚引く。',(a,b)=>{if(spend(b,'bomb',1))draw(a,1);},'rare','support',['draw']);
 add('bomb','灼熱の破片','☄️',3,A,'6ダメージ。自分の熱1につき追加で1ダメージ（最大6）。',(a,b)=>{hit(a,b,6+Math.min(6,a.heat));},'rare','payoff',['heat','attack']);
 add('bomb','爆煙の給油','⛽',2,S,'自分の魔力を2消費。消費できたら自分に爆弾2。',a=>{if(spend(a,'energy',2))gain(a,'bomb',2);},'rare','setup',['energy']);
 add('bomb','不発弾の見張り','👁️',1,B,'敵の爆弾が2個以上なら2枚引く。そうでなければ1枚引く。',(a,b)=>{draw(a,b.bomb>=2?2:1);},'rare','support',['draw']);
 add('bomb','追撃の起爆','🏃',3,A,'敵に4ダメージ。敵の爆弾を1個消費できたら、さらに4ダメージ。',(a,b)=>{hit(a,b,4);if(spend(b,'bomb',1))hit(a,b,4);},'rare','payoff',['attack']);
 add('bomb','炉床の爆弾','🏭',4,X,'自分に爆弾3。以後、自分のターン終了時に熱2。',a=>{gain(a,'bomb',3);rule(a,'end','heat',2);},'rare','engine',['heat','rule']);
 add('bomb','幻獣の導火','🦊',4,S,'幻獣2体を召喚。自分に熱2。',a=>{summon(a,'beast',2);gain(a,'heat',2);},'rare','payoff',['summon','heat']);

 // ---- epic 22 (cost 1-6) ----
 add('bomb','連鎖起爆の回路','⚡',4,X,'自分の爆弾を全消費。1個につき敵に強制6（最大60）。消費数の半分（切り捨て）を敵に爆弾。',(a,b)=>{const n=spend(a,'bomb',a.bomb);force(b,Math.min(60,n*6));gain(b,'bomb',Math.floor(n/2));},'epic','payoff',['force','bomb']);
 add('bomb','眷属の号砲','🎺',3,S,'自分の爆弾を最大4個消費。1個につき幻獣1体を召喚。',a=>{summon(a,'beast',spend(a,'bomb',4));},'epic','payoff',['summon']);
 add('bomb','不死の火薬庫','💀',3,S,'不死者3体を召喚。自分の爆弾を全消費し、1個につき盾3（最大30）。',a=>{summon(a,'undead',3);const n=spend(a,'bomb',a.bomb);gain(a,'shield',Math.min(30,n*3));},'epic','payoff',['summon','shield']);
 add('bomb','鋼鉄の点火装置','🏗️',4,D,'機械兵3体を召喚。自分に爆弾2。盾6。',a=>{summon(a,'machine',3);gain(a,'bomb',2);gain(a,'shield',6);},'epic','setup',['summon','shield']);
 add('bomb','殲滅の輪','⭕',5,X,'双方の爆弾を全消費し、合計1個につき敵に強制8（最大80）。',(a,b)=>{const n=spend(a,'bomb',a.bomb)+spend(b,'bomb',b.bomb);force(b,Math.min(80,n*8));},'epic','payoff',['force']);
 add('bomb','竜の号令','🐉',6,S,'竜2体を召喚。自分の爆弾を全消費し、1個につき敵に強制3（最大30）。',(a,b)=>{summon(a,'dragon',2);const n=spend(a,'bomb',a.bomb);force(b,Math.min(30,n*3));},'epic','payoff',['summon','force']);
 add('bomb','精霊の炉','🕯️',3,S,'精霊2体を召喚。自分の熱を全消費し、1個につき盾2（最大20）。',a=>{summon(a,'spirit',2);const n=spend(a,'heat',a.heat);gain(a,'shield',Math.min(20,n*2));},'epic','payoff',['summon','heat']);
 add('bomb','鎮火の戦列','🧯',2,D,'敵の爆弾を全消費し、1個につき盾5（最大30）。',(a,b)=>{const n=spend(b,'bomb',b.bomb);gain(a,'shield',Math.min(30,n*5));},'epic','defense',['shield']);
 add('bomb','掃射の準備','🎯',3,B,'自分に爆弾3。幻獣2体を召喚。',a=>{gain(a,'bomb',3);summon(a,'beast',2);},'epic','setup',['summon']);
 add('bomb','爆発の連鎖','🧨',4,A,'敵の爆弾を全消費し、1個につき4ダメージ（最大40）。自分に熱2。',(a,b)=>{const n=spend(b,'bomb',b.bomb);if(n)hit(a,b,Math.min(40,n*4));gain(a,'heat',2);},'epic','payoff',['attack','heat']);
 add('bomb','殉教の導火','🩸',2,S,'自分のHPを6支払う（1未満にはならない）。自分に爆弾3。',a=>{payLife(a,6);gain(a,'bomb',3);},'epic','setup',['lifecost']);
 add('bomb','呪われた起爆','☠️',3,A,'敵に毒3。敵の爆弾を1個消費できたら、敵に強制10。',(a,b)=>{gain(b,'poison',3);if(spend(b,'bomb',1))force(b,10);},'epic','payoff',['poison','force']);
 add('bomb','殻の二重奏','🎻',3,D,'盾10。敵の爆弾を1個消費できたら自分に爆弾1。',(a,b)=>{gain(a,'shield',10);if(spend(b,'bomb',1))gain(a,'bomb',1);},'epic','support',['shield','bomb']);
 add('bomb','凍結の時限','❄️',4,B,'敵に凍結4。自分に爆弾1。',(a,b)=>{gain(b,'frost',4);gain(a,'bomb',1);},'epic','setup',['frost']);
 add('bomb','眷属の起爆網','🥅',4,S,'幻獣2体を召喚。敵の爆弾を全消費し、1個につき敵に強制4（最大40）。',(a,b)=>{summon(a,'beast',2);const n=spend(b,'bomb',b.bomb);force(b,Math.min(40,n*4));},'epic','payoff',['summon','force']);
 add('bomb','熱の炉火','🔥',4,S,'自分の熱を全消費し、消費量の半分（切り上げ）の爆弾を自分に。',a=>{const n=spend(a,'heat',a.heat);gain(a,'bomb',Math.ceil(n/2));},'epic','engine',['heat','bomb']);
 add('bomb','神経質な装置','📟',2,R,'以後、自分のターン終了時に予兆1。自分に爆弾1。',a=>{rule(a,'end','omen',1);gain(a,'bomb',1);},'epic','engine',['omen','rule']);
 add('bomb','逆噴射','🚀',5,A,'自分の爆弾を全消費。1個につき敵に強制4（最大40）。自分に熱4。',(a,b)=>{const n=spend(a,'bomb',a.bomb);force(b,Math.min(40,n*4));gain(a,'heat',4);},'epic','payoff',['force','heat']);
 add('bomb','煙突の掃除人','🧹',2,S,'捨て札を2枚手札に戻す。自分の爆弾を1個消費できたら盾6。',a=>{recover(a,2);if(spend(a,'bomb',1))gain(a,'shield',6);},'epic','support',['grave','shield']);
 add('bomb','鉄片の雨','🌧️',5,X,'双方に、場の爆弾の合計×3の強制ダメージ（最大30）。',(a,b)=>{const n=Math.min(30,(a.bomb+b.bomb)*3);force(a,n);force(b,n);},'epic','payoff',['force']);
 add('bomb','継続炉心','♨️',6,X,'自分の熱を最大8消費。消費量の半分（切り捨て）の爆弾を敵に、消費量×4の盾を自分に。',(a,b)=>{const n=spend(a,'heat',8);gain(b,'bomb',Math.floor(n/2));gain(a,'shield',n*4);},'epic','payoff',['heat','shield']);
 add('bomb','共鳴の導火','🔗',6,X,'自分と敵の眷属の合計（上限12）×5の強制ダメージを敵へ。',(a,b)=>{force(b,Math.min(12,a.minions+b.minions)*5);},'epic','payoff',['summon','force']);

 // ---- legend 18 (cost 3-9) ----
 add('bomb','爆雷の大連鎖','💥',7,X,'双方の爆弾を全消費。合計1個につき敵に強制6（最大90）。消費した合計の半分（切り捨て）を自分に爆弾。',(a,b)=>{const n=spend(a,'bomb',a.bomb)+spend(b,'bomb',b.bomb);force(b,Math.min(90,n*6));gain(a,'bomb',Math.floor(n/2));},'legend','payoff',['force','bomb']);
 add('bomb','幻獣の大号令','🐺',6,S,'幻獣4体を召喚。自分の爆弾を全消費し、1個につき幻獣1体をさらに召喚（上限12）。',a=>{summon(a,'beast',4);summon(a,'beast',spend(a,'bomb',a.bomb));},'legend','payoff',['summon']);
 add('bomb','不発弾の大群','📦',5,S,'敵の爆弾を全消費。1個につき不死者1体を召喚（上限12）。',(a,b)=>{summon(a,'undead',spend(b,'bomb',b.bomb));},'legend','payoff',['summon']);
 add('bomb','竜の爆炎','🐲',8,A,'竜2体を召喚。敵の爆弾を全消費し、1個につき敵に強制5（最大50）。',(a,b)=>{summon(a,'dragon',2);const n=spend(b,'bomb',b.bomb);force(b,Math.min(50,n*5));},'legend','payoff',['summon','force']);
 add('bomb','灼熱の大掃除','🔥',6,A,'自分の熱を全消費し、1個につき敵に2ダメージ（最大100）。',(a,b)=>{const n=spend(a,'heat',a.heat);if(n)hit(a,b,Math.min(100,n*2));},'legend','payoff',['heat','attack']);
 add('bomb','点火式の装甲','🛡️',5,D,'盾20。自分の爆弾を全消費し、1個につき盾6（最大60）。',a=>{gain(a,'shield',20+Math.min(60,spend(a,'bomb',a.bomb)*6));},'legend','defense',['shield']);
 add('bomb','精霊の殉爆','🕊️',6,X,'自分のHPを8支払う（1未満にはならない）。精霊3体を召喚。自分の爆弾を全消費し、1個につきHP3回復（最大60）。',a=>{payLife(a,8);summon(a,'spirit',3);heal(a,Math.min(60,spend(a,'bomb',a.bomb)*3));},'legend','payoff',['lifecost','summon','heal']);
 add('bomb','地獄の時計','⏳',4,B,'敵に爆弾3。自分に予兆5。',(a,b)=>{gain(b,'bomb',3);gain(a,'omen',5);},'legend','setup',['omen']);
 add('bomb','千鳥の連撃','🐦',5,A,'3ダメージを3回（計9）。自分に爆弾1。',(a,b)=>{hit(a,b,3);hit(a,b,3);hit(a,b,3);gain(a,'bomb',1);},'legend','payoff',['attack']);
 add('bomb','大爆破命令','📯',9,X,'双方の爆弾を全消費。合計1個につき敵に強制10（最大100）。自分に強制10。',(a,b)=>{const n=spend(a,'bomb',a.bomb)+spend(b,'bomb',b.bomb);force(b,Math.min(100,n*10));force(a,10);},'legend','payoff',['force']);
 add('bomb','機械軍団の進軍','⚙️',5,S,'機械兵4体を召喚。盾10。',a=>{summon(a,'machine',4);gain(a,'shield',10);},'legend','defense',['summon','shield']);
 add('bomb','融合の予兆','🌠',4,B,'自分の予兆を全消費。1個につき爆弾1（最大20）。',a=>{gain(a,'bomb',Math.min(20,spend(a,'omen',a.omen)));},'legend','engine',['omen','bomb']);
 add('bomb','凍土の決壊','🌊',5,X,'敵の凍結を全消費し、1個につき敵に強制3（最大60）。自分に爆弾1。',(a,b)=>{const n=spend(b,'frost',b.frost);force(b,Math.min(60,n*3));gain(a,'bomb',1);},'legend','payoff',['frost','force']);
 add('bomb','殲滅の号','📣',7,X,'敵の爆弾の個数×10を敵へ強制（上限80）。自分に盾10。',(a,b)=>{force(b,Math.min(80,b.bomb*10));gain(a,'shield',10);},'legend','payoff',['force','shield']);
 add('bomb','煉獄の鎧','🔥',4,D,'盾12。自分の熱を全消費し、1個につき盾2（最大50）。',a=>{const n=spend(a,'heat',a.heat);gain(a,'shield',12+Math.min(50,n*2));},'legend','defense',['heat','shield']);
 add('bomb','爆縮の大団円','🏁',8,X,'自分の爆弾を全消費。1個につき幻獣1体を召喚（上限12）し、敵に強制3（最大36）。',(a,b)=>{const n=spend(a,'bomb',a.bomb);summon(a,'beast',n);force(b,Math.min(36,n*3));},'legend','payoff',['summon','force']);
 add('bomb','導火の循環','🔄',6,S,'自分の爆弾を全消費。消費1個につき自分に爆弾1を再設置（最大10）。消費が0なら敵に爆弾4。',(a,b)=>{const n=spend(a,'bomb',a.bomb);if(n)gain(a,'bomb',Math.min(10,n));else gain(b,'bomb',4);},'legend','engine',['bomb']);
 add('bomb','竜眼の起爆','👁️',7,A,'敵に10ダメージ。自分に竜1体を召喚。敵の爆弾を全消費し、1個につき2ダメージ（最大40）。',(a,b)=>{hit(a,b,10);summon(a,'dragon',1);const n=spend(b,'bomb',b.bomb);if(n)hit(a,b,Math.min(40,n*2));},'legend','payoff',['attack','summon']);

 // ---- mythic 5 (cost 7-12): 降臨 ----
 add('bomb','終焉の火薬庫','🌋',9,X,'自分の爆弾を全消費し、1個につき敵に強制9（最大90）。その後、幻獣3体を召喚。',(a,b)=>{const n=spend(a,'bomb',a.bomb);force(b,Math.min(90,n*9));summon(a,'beast',3);},'mythic','payoff',['force','summon']);
 add('bomb','紅蓮の大聖堂','⛪',10,R,'以後、自分のターン終了時に幻獣2体を召喚。自分の最大HPを20増やす（回復も同量）。',a=>{rule(a,'end','minions',2);growMax(a,20);},'mythic','engine',['summon','rule']);
 add('bomb','眷属の大行進','🎆',8,S,'自分の爆弾を全消費。1個につき幻獣1体と精霊1体を召喚（各上限12）。',a=>{const n=spend(a,'bomb',a.bomb);summon(a,'beast',n);summon(a,'spirit',n);},'mythic','payoff',['summon']);
 add('bomb','一斉殲滅の号令','☄️',12,X,'双方の爆弾を全消費。合計1個につき敵に強制8（最大120）。自分のHPを10回復。',(a,b)=>{const n=spend(a,'bomb',a.bomb)+spend(b,'bomb',b.bomb);force(b,Math.min(120,n*8));heal(a,10);},'mythic','payoff',['force','heal']);
 add('bomb','大爆発の天秤','⚖️',11,X,'自分のHPを最大15支払う（1未満にはならない）。支払った量÷3（切り捨て）の爆弾を自分に設置。敵の爆弾を全消費し、1個につき敵に強制6（最大60）。',(a,b)=>{const paid=payLife(a,15);gain(a,'bomb',Math.floor(paid/3));const k=spend(b,'bomb',b.bomb);force(b,Math.min(60,k*6));},'mythic','payoff',['lifecost','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
