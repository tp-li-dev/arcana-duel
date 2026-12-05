/* 百花繚乱篇 heat-1: 100 cards, edition 'wave', theme 'heat'.
 * 焦点: 序盤〜中盤を回す軽量カードと一体型。熱を溜めてその場で放出（攻撃・ドロー・盾・回復）し、熱そのものを燃料にする。
 * 構成: normal 28 (cost 0-3) / rare 27 (cost 0-4) / epic 22 (cost 1-6) / legend(UR) 18 (cost 3-9) / mythic(LR) 5 (cost 7-12).
 * 使用ヘルパー: gain, spend, hit, force, heal, draw, toss, recover, mana, summon, growMax, payLife, rule, setHP.
 * 再帰・新フィールドなし。可変値はすべて Math.min で上限を設け、説明文に上限を書く。
 * 数値は草案。最終調整は PM が行う。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ================= normal 28 (cost 0-3) =================
 add('heat','種火','🔥',0,S,'自分に熱2。1枚引く。',(a,b)=>{gain(a,'heat',2);draw(a,1);},'normal','setup',['draw']);
 add('heat','火の粉・改','✨',0,A,'1ダメージ。自分の熱が3以上なら、さらに1枚引く。',(a,b)=>{hit(a,b,1);if(a.heat>=3)draw(a,1);},'normal','setup',['attack','draw']);
 add('heat','赤熱の一閃','🗡️',1,A,'自分の熱を最大4消費し、3＋消費量のダメージ。',(a,b)=>{hit(a,b,3+spend(a,'heat',4));},'normal','payoff',['attack','heat']);
 add('heat','炭焼きの手','🪵',1,D,'自分の熱を最大3消費し、消費量×2の盾。',(a,b)=>{gain(a,'shield',spend(a,'heat',3)*2);},'normal','support',['shield','heat']);
 add('heat','熱の吸気・改','🌬️',1,S,'敵の熱を最大3奪い、自分の熱に加える。',(a,b)=>{gain(a,'heat',spend(b,'heat',3));},'normal','support',['heat','transfer']);
 add('heat','火傷の札・改','🩹',1,A,'3ダメージ。自分に熱2。',(a,b)=>{hit(a,b,3);gain(a,'heat',2);},'normal','setup',['attack','heat']);
 add('heat','灰かぶり','🌫️',1,S,'自分の熱を全消費し、消費量÷2（切り上げ、最大30）の固定ダメージ。',(a,b)=>{force(b,Math.min(30,Math.ceil(spend(a,'heat',a.heat)/2)));},'normal','payoff',['heat','force']);
 add('heat','昇温ベンチ','🪑',1,D,'自分に熱3。盾3。',(a,b)=>{gain(a,'heat',3);gain(a,'shield',3);},'normal','setup',['heat','shield']);
 add('heat','炉端の一杯','🍵',2,S,'HPを8回復。自分に熱4。',(a,b)=>{heal(a,8);gain(a,'heat',4);},'normal','setup',['heal','heat']);
 add('heat','熱の伝令','📯',2,S,'敵に熱4。1枚引く。',(a,b)=>{gain(b,'heat',4);draw(a,1);},'normal','setup',['heat','draw']);
 add('heat','燃え残りの札・真','🪔',1,S,'捨て札から1枚を手札へ。自分に熱2。',(a,b)=>{recover(a,1);gain(a,'heat',2);},'normal','support',['grave','heat']);
 add('heat','点火の儀','🕯️',2,S,'自分に熱5。魔力1。',(a,b)=>{gain(a,'heat',5);mana(a,1);},'normal','setup',['heat','energy']);
 add('heat','火勢の切替','🔀',0,S,'自分の熱を最大3消費し、同量を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'heat',3));},'normal','support',['heat','transfer']);
 add('heat','蒸し焼き','🍖',2,A,'敵に熱2。自分の熱を最大6消費し、2＋消費量のダメージ。',(a,b)=>{gain(b,'heat',2);hit(a,b,2+spend(a,'heat',6));},'normal','payoff',['attack','heat']);
 add('heat','焦げ付きの盾','🥘',2,D,'自分の熱が4以上なら盾8、3以下なら盾3。自分に熱1。',(a,b)=>{gain(a,'shield',a.heat>=4?8:3);gain(a,'heat',1);},'normal','support',['shield','heat']);
 add('heat','熱を積む手','📦',0,S,'自分に熱1。左端の手札1枚を捨て、熱3を得る。',(a,b)=>{gain(a,'heat',1);toss(a,1);gain(a,'heat',3);},'normal','setup',['heat','discard']);
 add('heat','余熱の読書','📖',1,S,'自分の熱を最大4消費し、消費量÷2（切り捨て）だけ引く。',(a,b)=>{draw(a,Math.floor(spend(a,'heat',4)/2));},'normal','support',['heat','draw']);
 add('heat','熱の再生炉','♻️',1,S,'自分の熱を最大5消費し、消費量だけHPを回復。',(a,b)=>{heal(a,spend(a,'heat',5));},'normal','support',['heat','heal']);
 add('heat','小火の連弾','🎆',1,A,'2ダメージを2回。自分に熱1。',(a,b)=>{hit(a,b,2);hit(a,b,2);gain(a,'heat',1);},'normal','setup',['attack','heat']);
 add('heat','貫き火矢','🏹',2,A,'敵の盾を最大4剥ぎ、剥いだ量だけ貫通ダメージ。自分に熱2。',(a,b)=>{const k=spend(b,'shield',4);hit(a,b,k,true);gain(a,'heat',2);},'normal','payoff',['attack','shield']);
 add('heat','温度計','🌡️',2,S,'敵の熱の半分（切り捨て）を奪い、自分の熱に加える。',(a,b)=>{const h=Math.floor(b.heat/2);gain(a,'heat',spend(b,'heat',h));},'normal','support',['heat','transfer']);
 add('heat','冷めた炉','🧊',2,D,'自分の熱を全消費。消費量÷3（最大20）の盾。6以上消費で1枚引く。',(a,b)=>{const n=spend(a,'heat',a.heat);gain(a,'shield',Math.min(20,Math.floor(n/3)));if(n>=6)draw(a,1);},'normal','support',['heat','shield','draw']);
 add('heat','火だるまの手','🤚',2,A,'手札が3枚以下なら熱4、それ以外は熱2。敵に3ダメージ。',(a,b)=>{hit(a,b,3);gain(a,'heat',a.hand.length<=3?4:2);},'normal','setup',['attack','heat']);
 add('heat','残り火の帳簿','📒',1,S,'自分の熱を全消費し、消費量の半分（切り捨て）だけ借金を減らす。',(a,b)=>{const n=spend(a,'heat',a.heat);spend(a,'debt',Math.floor(n/2));},'normal','support',['heat','debt']);
 add('heat','熱気の爪痕','🩸',1,A,'自分に強制2ダメージ。敵に熱4。',(a,b)=>{force(a,2);gain(b,'heat',4);},'normal','setup',['attack','heat','blood']);
 add('heat','煤の魔除け','🛡️',3,D,'盾6。自分の熱を最大4消費し、消費量だけ盾を追加。',(a,b)=>{gain(a,'shield',6+spend(a,'heat',4));},'normal','support',['shield','heat']);
 add('heat','加熱ポンプ','⛽',3,S,'自分に熱6。手札を2枚引く（自分の熱が10以上なら3枚）。',(a,b)=>{gain(a,'heat',6);draw(a,a.heat>=10?3:2);},'normal','setup',['heat','draw']);
 add('heat','陽炎の呼吸','🌅',3,S,'自分の熱を最大6消費し、消費量だけHP回復。消費量÷3（切り捨て）だけ魔力を得る。',(a,b)=>{const n=spend(a,'heat',6);heal(a,n);mana(a,Math.floor(n/3));},'normal','support',['heat','heal','energy']);

 // ================= rare 27 (cost 0-4) =================
 add('heat','熱蓄積の炉','🏭',2,R,'以後、自分のターン終了時に自分に熱2。',(a,b)=>{rule(a,'end','heat',2);},'rare','setup',['heat','rule']);
 add('heat','白熱の刻印','⚪',2,R,'以後、自分がカードを使うたび自分に熱1。',(a,b)=>{rule(a,'card','heat',1);},'rare','setup',['heat','rule']);
 add('heat','熱の自己循環','♾️',2,R,'以後、自分が手札を捨てるたび自分に熱2。',(a,b)=>{rule(a,'discard','heat',2);},'rare','setup',['heat','rule','discard']);
 add('heat','灼熱の矢','🎯',2,A,'自分の熱を最大8消費し、消費量のダメージ。',(a,b)=>{hit(a,b,spend(a,'heat',8));},'rare','payoff',['attack','heat']);
 add('heat','熱の揺り籠','🛏️',1,S,'自分の熱が6以上なら熱の半分（切り捨て）の盾。それ以外は自分に熱3。',(a,b)=>{if(a.heat>=6)gain(a,'shield',Math.floor(a.heat/2));else gain(a,'heat',3);},'rare','support',['heat','shield']);
 add('heat','赤熱の吐息','🐉',3,A,'自分の熱を最大10消費。消費量のダメージ。消費量の半分（切り捨て）を敵の熱に加える。',(a,b)=>{const n=spend(a,'heat',10);hit(a,b,n);gain(b,'heat',Math.floor(n/2));},'rare','payoff',['attack','heat']);
 add('heat','熱交換ドロー','🔁',2,S,'自分の熱を最大6消費し、消費量を敵の熱に。消費量÷3（切り捨て）だけ引く。',(a,b)=>{const n=spend(a,'heat',6);gain(b,'heat',n);draw(a,Math.floor(n/3));},'rare','support',['heat','draw','transfer']);
 add('heat','炎の職人','🔨',2,S,'自分の熱が5以上なら盾6と魔力1。未満なら自分に熱3。',(a,b)=>{if(a.heat>=5){gain(a,'shield',6);mana(a,1);}else gain(a,'heat',3);},'rare','setup',['heat','shield','energy']);
 add('heat','熱焼き直し','🍳',1,S,'自分の熱を最大4消費し、消費量÷2（切り捨て）枚を捨て札から手札へ。',(a,b)=>{recover(a,Math.floor(spend(a,'heat',4)/2));},'rare','support',['heat','grave']);
 add('heat','煮えたぎる泉','♨️',3,D,'盾6。自分の熱を加算で2倍にする（増加は最大+12）。',(a,b)=>{gain(a,'shield',6);gain(a,'heat',Math.min(12,a.heat));},'rare','payoff',['shield','heat']);
 add('heat','点火の連鎖','🔗',2,S,'自分の熱を最大5消費し、消費量のダメージ。消費量÷2（切り捨て）の熱を自分に得る。',(a,b)=>{const n=spend(a,'heat',5);hit(a,b,n);gain(a,'heat',Math.floor(n/2));},'rare','payoff',['attack','heat']);
 add('heat','過熱の炭','🪨',3,A,'5ダメージ。自分に強制2ダメージ。自分に熱4。',(a,b)=>{hit(a,b,5);force(a,2);gain(a,'heat',4);},'rare','setup',['attack','heat','blood']);
 add('heat','熱湯の罠','🫖',2,S,'敵の盾を全消費し、消費量÷2（切り捨て）の熱を敵に与える。',(a,b)=>{const n=spend(b,'shield',b.shield);gain(b,'heat',Math.floor(n/2));},'rare','support',['shield','heat']);
 add('heat','灰色の給湯','🚿',3,S,'自分の熱（最大12）だけHPを回復し、熱を全消費。',(a,b)=>{const n=Math.min(12,a.heat);heal(a,n);spend(a,'heat',a.heat);},'rare','support',['heat','heal']);
 add('heat','煤煙の札束','💵',1,S,'自分の熱を最大3消費し、消費量だけ引く。',(a,b)=>{draw(a,spend(a,'heat',3));},'rare','support',['heat','draw']);
 add('heat','守りの習い','📜',1,R,'以後、自分のターン開始時に盾3。',(a,b)=>{rule(a,'start','shield',3);},'rare','setup',['shield','rule']);
 add('heat','熱の仕返し','🪞',2,S,'自分の熱を最大5消費し、消費量の半分（切り捨て）の強制ダメージを敵に与える。',(a,b)=>{force(b,Math.floor(spend(a,'heat',5)/2));},'rare','payoff',['heat','force']);
 add('heat','熱殻の卵','🥚',1,D,'盾5。自分の熱が2以上なら2消費して盾4を追加。',(a,b)=>{gain(a,'shield',5);if(a.heat>=2)gain(a,'shield',spend(a,'heat',2)*2);},'rare','support',['shield','heat']);
 add('heat','赤熱のパレット','🎨',0,S,'自分の熱を最大2消費し、消費量だけ魔力を得る。',(a,b)=>{mana(a,spend(a,'heat',2));},'rare','support',['heat','energy']);
 add('heat','余熱の密輸','🚢',1,S,'自分の熱を最大5消費し、消費量だけ敵の盾を剥ぐ。',(a,b)=>{spend(b,'shield',spend(a,'heat',5));},'rare','support',['heat','shield']);
 add('heat','熱の踏み台','🪜',1,S,'自分の熱が3以上なら熱3を消費し、1枚引いて魔力1。',(a,b)=>{if(a.heat>=3){spend(a,'heat',3);draw(a,1);mana(a,1);}},'rare','setup',['heat','draw','energy']);
 add('heat','熱傷の札束','🧾',2,S,'自分に強制2ダメージ。自分に熱4。',(a,b)=>{force(a,2);gain(a,'heat',4);},'rare','setup',['blood','heat']);
 add('heat','火照り返し','🌤️',3,A,'自分の熱を最大8消費。3＋消費量の2倍のダメージ（最大19）。',(a,b)=>{hit(a,b,3+Math.min(8,spend(a,'heat',8))*2);},'rare','payoff',['attack','heat']);
 add('heat','灼けた舌','👅',3,S,'敵の熱を全消費し、消費量だけ自分にHPを回復（最大15）。',(a,b)=>{heal(a,Math.min(15,spend(b,'heat',b.heat)));},'rare','support',['heat','heal']);
 add('heat','灯台の火守','🗼',3,R,'以後、自分のターン開始時に蓄電2と自分に熱2。',(a,b)=>{rule(a,'start','charge',2);gain(a,'heat',2);},'rare','setup',['charge','heat','rule']);
 add('heat','火種の書庫','📚',4,S,'自分に熱4。2枚引く。自分の熱が10以上なら、さらに1枚引く。',(a,b)=>{gain(a,'heat',4);draw(a,2);if(a.heat>=10)draw(a,1);},'rare','setup',['heat','draw']);
 add('heat','熱の蒸留','⚗️',4,S,'自分の熱を全消費。消費量÷2（最大24）の盾と、消費量÷4（最大10）のHP回復。',(a,b)=>{const n=spend(a,'heat',a.heat);gain(a,'shield',Math.min(24,Math.floor(n/2)));heal(a,Math.min(10,Math.floor(n/4)));},'rare','payoff',['heat','shield','heal']);

 // ================= epic 22 (cost 1-6) =================
 add('heat','熱の大釜・改','🍲',3,X,'自分の熱を全消費。消費量÷2（切り上げ、最大40）の固定ダメージ。消費量÷4（切り捨て）の盾。',(a,b)=>{const n=spend(a,'heat',a.heat);force(b,Math.min(40,Math.ceil(n/2)));gain(a,'shield',Math.floor(n/4));},'epic','payoff',['heat','force','shield']);
 add('heat','蒸気の嵐','🌪️',4,X,'自分と敵の熱を全消費。合計の半分（切り捨て、最大30）の固定ダメージ。',(a,b)=>{const n=spend(a,'heat',a.heat)+spend(b,'heat',b.heat);force(b,Math.min(30,Math.floor(n/2)));},'epic','payoff',['heat','force']);
 add('heat','熱伝導の柱','🗼',3,R,'以後、自分がカードを使うたび敵に熱1。',(a,b)=>{rule(a,'card','heat',1,'enemy');},'epic','setup',['heat','rule']);
 add('heat','火焔の抱擁','🫂',2,S,'自分の熱を最大4消費し、消費量×2だけHPを回復（最大16）。',(a,b)=>{heal(a,Math.min(16,spend(a,'heat',4)*2));},'epic','support',['heat','heal']);
 add('heat','溶岩の鎧','🌋',3,D,'自分の熱の半分（切り捨て）を消費し、消費量×2の盾（最大30）。',(a,b)=>{gain(a,'shield',Math.min(30,spend(a,'heat',Math.floor(a.heat/2))*2));},'epic','support',['heat','shield']);
 add('heat','熱の書物','📕',2,S,'自分に熱5。2枚引く。自分の熱が10以上なら、さらに1枚引く。',(a,b)=>{gain(a,'heat',5);draw(a,2);if(a.heat>=10)draw(a,1);},'epic','setup',['heat','draw']);
 add('heat','炉の竈','🧱',4,S,'自分の熱を最大10消費し、消費量÷2（切り上げ、最大5）枚を捨て札から手札へ。',(a,b)=>{recover(a,Math.min(5,Math.ceil(spend(a,'heat',10)/2)));},'epic','support',['heat','grave']);
 add('heat','業火の連打','☄️',4,A,'4ダメージを2回。2回目に自分の熱を最大4消費し、消費量を加算。',(a,b)=>{hit(a,b,4);hit(a,b,4+spend(a,'heat',4));},'epic','payoff',['attack','heat']);
 add('heat','熱の墓標','🪦',3,S,'自分の熱を最大8消費。消費量の半分（切り捨て）を敵の熱へ、残りを盾に変える。',(a,b)=>{const n=spend(a,'heat',8);gain(b,'heat',Math.floor(n/2));gain(a,'shield',n-Math.floor(n/2));},'epic','support',['heat','shield','transfer']);
 add('heat','灼熱の流転','🌀',2,S,'自分の熱を最大6消費し、消費量だけ敵に強制ダメージ。自分に熱の半分（切り捨て）を得る。',(a,b)=>{const n=spend(a,'heat',6);force(b,n);gain(a,'heat',Math.floor(n/2));},'epic','payoff',['heat','force']);
 add('heat','熱の見張り番','👁️',2,R,'以後、自分が1枚引くたび自分に熱2。',(a,b)=>{rule(a,'draw','heat',2);},'epic','setup',['heat','rule','draw']);
 add('heat','暴走する蒸気機関','🚂',5,A,'自分の熱を最大12消費し、消費量×1.5（切り捨て）の攻撃。',(a,b)=>{const n=spend(a,'heat',12);hit(a,b,Math.floor(n*3/2));},'epic','payoff',['attack','heat']);
 add('heat','焦熱の誓い','🔥',4,D,'盾10。自分の熱を最大8消費し、消費量だけ盾を追加（最大8）。',(a,b)=>{gain(a,'shield',10+spend(a,'heat',8));},'epic','support',['shield','heat']);
 add('heat','火傷の収穫','🌾',3,S,'自分の熱の半分（切り捨て、最大20）だけ敵のHPに強制ダメージ。自分の熱は消費しない。',(a,b)=>{force(b,Math.min(20,Math.floor(a.heat/2)));},'epic','payoff',['heat','force']);
 add('heat','黒煙の翼','🦅',4,S,'自分の熱を全消費。消費量÷3（切り捨て、最大12）枚引く。自分に強制1ダメージ。',(a,b)=>{const n=spend(a,'heat',a.heat);draw(a,Math.min(12,Math.floor(n/3)));force(a,1);},'epic','support',['heat','draw','blood']);
 add('heat','炎の鎖','⛓️',3,S,'敵の熱を最大10奪い、消費量の半分（切り捨て）を敵に強制ダメージ。',(a,b)=>{const n=spend(b,'heat',10);force(b,Math.floor(n/2));gain(a,'heat',n);},'epic','payoff',['heat','transfer','force']);
 add('heat','火口の供物','🕳️',2,S,'自分に強制3ダメージ。自分に熱8。',(a,b)=>{force(a,3);gain(a,'heat',8);},'epic','setup',['blood','heat']);
 add('heat','熱の鈍器','🔨',5,A,'自分の熱の3分の1（切り捨て、最大20）を消費し、消費量の3倍の攻撃（最大60）。',(a,b)=>{const n=spend(a,'heat',Math.floor(a.heat/3));hit(a,b,Math.min(60,n*3));},'epic','payoff',['attack','heat']);
 add('heat','赤熱の聖火','🕊️',5,S,'自分の熱を最大10消費し、消費量だけHP回復。さらに消費量÷2（切り捨て）の盾。',(a,b)=>{const n=spend(a,'heat',10);heal(a,n);gain(a,'shield',Math.floor(n/2));},'epic','support',['heat','heal','shield']);
 add('heat','熱炉の心音','💓',6,R,'以後、自分のターン開始時に自分に熱3。',(a,b)=>{rule(a,'start','heat',3);},'epic','engine',['heat','rule']);
 add('heat','灼熱の輪舞','🎠',4,S,'自分の熱を最大6消費し、消費量のダメージ。消費量が4以上なら敵に熱4。',(a,b)=>{const n=spend(a,'heat',6);hit(a,b,n);if(n>=4)gain(b,'heat',4);},'epic','payoff',['attack','heat']);
 add('heat','蒸発の儀式','🫧',6,X,'自分の熱を最大20消費し、消費量÷2（切り捨て）の固定ダメージ。消費量÷4（切り捨て）だけ盾を得る。',(a,b)=>{const n=spend(a,'heat',20);force(b,Math.floor(n/2));gain(a,'shield',Math.floor(n/4));},'epic','payoff',['heat','force','shield']);

 // ================= legend (UR) 18 (cost 3-9) =================
 add('heat','灼熱の王冠','👑',5,S,'自分の熱を最大12消費。消費量の半分（切り捨て）の盾を得て、残りを敵に強制ダメージ。',(a,b)=>{const n=spend(a,'heat',12);gain(a,'shield',Math.floor(n/2));force(b,n-Math.floor(n/2));},'legend','payoff',['heat','shield','force']);
 add('heat','煉獄の門','🚪',6,X,'自分の熱の半分（切り捨て、最大30）を強制ダメージとして自分に与え、同量の熱を敵へ。',(a,b)=>{const n=Math.min(30,Math.floor(a.heat/2));force(a,n);gain(b,'heat',n);},'legend','payoff',['heat','force','transfer']);
 add('heat','火山の心臓','🌋',7,R,'以後、自分のターン開始時に熱5。自分のターン終了時に敵に熱2。',(a,b)=>{rule(a,'start','heat',5);rule(a,'end','heat',2,'enemy');},'legend','engine',['heat','rule']);
 add('heat','溶鉱炉の戴冠','🏗️',4,S,'自分に熱8。盾8。手札を1枚引く。',(a,b)=>{gain(a,'heat',8);gain(a,'shield',8);draw(a,1);},'legend','setup',['heat','shield','draw']);
 add('heat','連鎖する爆熱','💥',6,A,'自分の熱を最大16消費し、消費量のダメージ。消費量÷4（切り捨て）だけ敵に熱を与える。',(a,b)=>{const n=spend(a,'heat',16);hit(a,b,n);gain(b,'heat',Math.floor(n/4));},'legend','payoff',['attack','heat']);
 add('heat','蒸気の大神殿','🛕',7,S,'自分の熱を最大20消費し、消費量の半分（切り捨て、最大30）だけHPを回復。残りの熱を盾に変換。',(a,b)=>{const n=spend(a,'heat',20);heal(a,Math.min(30,Math.floor(n/2)));gain(a,'shield',n-Math.floor(n/2));},'legend','support',['heat','heal','shield']);
 add('heat','一瞬の業火','🌠',5,A,'自分の熱の半分（切り捨て、最大16）を消費し、消費量×2の攻撃（最大32）。自分に熱2。',(a,b)=>{const n=spend(a,'heat',Math.min(16,Math.floor(a.heat/2)));hit(a,b,Math.min(32,n*2));gain(a,'heat',2);},'legend','payoff',['attack','heat']);
 add('heat','熱機関の開通','⚙️',4,R,'以後、自分がカードを使うたび自分に熱1。自分のターン開始時に魔力1。',(a,b)=>{rule(a,'card','heat',1);rule(a,'start','mana',1);},'legend','engine',['heat','rule','energy']);
 add('heat','火消しの代償','🧯',5,S,'自分の熱を全消費。消費量の3分の1（切り捨て、最大20）だけ敵の盾を剥ぎ、残りを盾に。',(a,b)=>{const n=spend(a,'heat',a.heat);spend(b,'shield',Math.min(20,Math.floor(n/3)));gain(a,'shield',n-Math.min(20,Math.floor(n/3)));},'legend','support',['heat','shield']);
 add('heat','赤熱の逆流','🔄',6,X,'自分と敵の熱を交換する。その後、自分の熱を最大10消費し、消費量の固定ダメージ。',(a,b)=>{const x=a.heat,y=b.heat;spend(a,'heat',x);spend(b,'heat',y);gain(a,'heat',y);gain(b,'heat',x);const n=spend(a,'heat',10);force(b,n);},'legend','payoff',['heat','transfer','force']);
 add('heat','灰の大行列','🪶',7,S,'敵の熱を全消費し、消費量÷2（切り捨て、最大20）の眷属（不死者）を召喚。',(a,b)=>{const n=spend(b,'heat',b.heat);summon(a,'undead',Math.min(6,Math.floor(n/2)));},'legend','payoff',['heat','summon']);
 add('heat','炎翼の竜騎','🐲',8,S,'竜を2体召喚。自分の熱を最大10消費し、消費量の半分（切り捨て）だけ自分の攻撃力を加える。',(a,b)=>{summon(a,'dragon',2);const n=spend(a,'heat',10);gain(a,'power',Math.floor(n/2));},'legend','payoff',['summon','heat','power']);
 add('heat','熱血の暴飲','🍷',3,S,'自分に強制4ダメージ。自分に熱12。',(a,b)=>{force(a,4);gain(a,'heat',12);},'legend','setup',['blood','heat']);
 add('heat','鉄火場の救済','🛟',6,D,'HPを15回復。自分の熱を最大10消費し、消費量の盾（最大10）。自分に熱2。',(a,b)=>{heal(a,15);gain(a,'shield',spend(a,'heat',10));gain(a,'heat',2);},'legend','support',['heat','heal','shield']);
 add('heat','星炉の火花','✴️',8,X,'自分の熱を全消費。消費量÷2（切り捨て、最大60）の固定ダメージ。消費量÷10（最大10）だけHPを回復。',(a,b)=>{const n=spend(a,'heat',a.heat);force(b,Math.min(60,Math.floor(n/2)));heal(a,Math.min(10,Math.floor(n/10)));},'legend','payoff',['heat','force','heal']);
 add('heat','火傷の狂奏','🎶',9,A,'自分の熱を最大20消費し、消費量の攻撃（最大40）。その後、自分に熱の4分の1（切り捨て、最大5）を得る。',(a,b)=>{const n=spend(a,'heat',20);hit(a,b,Math.min(40,n));gain(a,'heat',Math.min(5,Math.floor(n/4)));},'legend','payoff',['attack','heat']);
 add('heat','溶けた王座','🪑',7,S,'自分の熱を全消費。消費量÷2（切り捨て、最大40）の盾。自分の最大HPを消費量÷10（最大+8）増やす。',(a,b)=>{const n=spend(a,'heat',a.heat);gain(a,'shield',Math.min(40,Math.floor(n/2)));growMax(a,Math.min(8,Math.floor(n/10)));},'legend','payoff',['heat','shield','numeric']);
 add('heat','熱の聖域','🏯',4,D,'盾12。以後、自分のターン開始時に盾2。自分に熱4。',(a,b)=>{gain(a,'shield',12);rule(a,'start','shield',2);gain(a,'heat',4);},'legend','setup',['shield','rule','heat']);

 // ================= mythic / LR 5 (cost 7-12) =================
 add('heat','太陽の降臨','🌞',12,X,'自分の熱を全消費。消費量×3の固定ダメージ（最大150）。自分の最大HPを消費量÷5（最大+30）増やす。',(a,b)=>{const n=spend(a,'heat',a.heat);force(b,Math.min(150,n*3));growMax(a,Math.min(30,Math.floor(n/5)));},'mythic','payoff',['heat','force','numeric']);
 add('heat','炎帝の行軍','🐉',10,S,'自分の熱を全消費。消費量÷5（最大6）体の竜を召喚し、消費量の攻撃（最大60）。',(a,b)=>{const n=spend(a,'heat',a.heat);summon(a,'dragon',Math.min(6,Math.floor(n/5)));hit(a,b,Math.min(60,n));},'mythic','payoff',['summon','heat','attack']);
 add('heat','熱の終焉','🌑',9,X,'双方の熱を全消費。合計の半分（最大100）の固定ダメージを敵へ。自分の最大HPを合計÷4（最大+40）増やす。',(a,b)=>{const n=spend(a,'heat',a.heat)+spend(b,'heat',b.heat);force(b,Math.min(100,Math.floor(n/2)));growMax(a,Math.min(40,Math.floor(n/4)));},'mythic','payoff',['heat','force','numeric']);
 add('heat','灰燼の再誕','🔥',11,X,'自分のHPの半分（切り上げ）を支払う。支払った量の最大HP増加（最大60）。同量の熱を得る。',(a,b)=>{const paid=payLife(a,Math.ceil(a.hp/2));growMax(a,Math.min(60,paid));gain(a,'heat',Math.min(60,paid));},'mythic','payoff',['blood','heat','numeric']);
 add('heat','白熱の終幕','☀️',8,X,'自分の熱を全消費し、消費量×2の固定ダメージ（最大150）。消費量20以上なら敵の盾を全て剥ぐ。',(a,b)=>{const n=spend(a,'heat',a.heat);force(b,Math.min(150,n*2));if(n>=20)spend(b,'shield',b.shield);},'mythic','payoff',['heat','force','shield']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
