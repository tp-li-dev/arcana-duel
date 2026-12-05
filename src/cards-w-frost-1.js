/* 百花繚乱篇 frost-1 (cards-w-frost-1.js): 100 cards, theme 'frost', edition 'wave'.
 * 焦点: 序盤〜中盤を回す軽量カードと一体型。自分や敵を凍結させ、その場で盾・攻撃・魔力・回復へ変える。
 * 凍結のデメリット（次ターンの魔力税・手札枚数の減少）を燃料として消費する設計。
 * 構成: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5。
 * 使用するのは CONTRACT.md の helper と既存カードで使われている関数のみ。新規フィールド・再帰なし。
 * 可変値はすべて上限を設け、説明文に明記する。数値は素案で、最終調整は PM が行う。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('frost','霜結びの小袋','🧣',0,S,'自分の凍結を最大3消費し、消費量と同じ盾を得る。',(a)=>{gain(a,'shield',spend(a,'frost',3));},'normal','support',['shield','frost']);
 add('frost','凍え指の号砲','🔫',1,A,'敵に凍結2。基礎4ダメージ＋自分の凍結1につき+1（最大+4）。',(a,b)=>{const extra=Math.min(4,a.frost);gain(b,'frost',2);hit(a,b,4+extra);},'normal','setup',['frost','attack']);
 add('frost','雪解けの前払い','💸',0,S,'自分に凍結3。魔力1を得る。',(a)=>{gain(a,'frost',3);mana(a,1);},'normal','setup',['frost','energy']);
 add('frost','凍傷の呼び声','📣',1,S,'自分の凍結を最大4消費。2点につき敵に凍結1（切り上げ）。',(a,b)=>{gain(b,'frost',Math.ceil(spend(a,'frost',4)/2));},'normal','support',['frost']);
 add('frost','氷眼の観察','👁️',1,S,'敵の凍結1につき自分に盾1（最大8）。',(a,b)=>{gain(a,'shield',Math.min(8,b.frost));},'normal','support',['shield','frost']);
 add('frost','白息の護符','🧿',2,D,'自分に凍結2。盾5。自分の凍結が4以上なら盾をさらに5。',(a)=>{gain(a,'frost',2);gain(a,'shield',a.frost>=4?10:5);},'normal','support',['shield','frost']);
 add('frost','凍った鎖鎌','⛓️',2,A,'敵の凍結を最大4消費し、消費量×2＋2の貫通ダメージ。',(a,b)=>{hit(a,b,2+spend(b,'frost',4)*2,true);},'normal','payoff',['frost','pierce']);
 add('frost','霜の鈴','🔔',0,S,'自分に凍結1。敵の凍結が3以上なら2枚、それ以外は1枚引く。',(a,b)=>{gain(a,'frost',1);draw(a,b.frost>=3?2:1);},'normal','setup',['frost','draw']);
 add('frost','冷却のおまじない','🧊',1,S,'自分の凍結を最大6消費。消費量の半分（切り捨て）を回復し、同量の盾を得る。',(a)=>{const n=spend(a,'frost',6);heal(a,Math.floor(n/2));gain(a,'shield',n);},'normal','support',['heal','shield']);
 add('frost','凍った胃袋','🍲',1,D,'自分に凍結3。HP6回復。',(a)=>{gain(a,'frost',3);heal(a,6);},'normal','setup',['frost','heal']);
 add('frost','氷塩の散布','🧂',2,S,'敵に凍結3。敵の盾を3剥がす。',(a,b)=>{gain(b,'frost',3);spend(b,'shield',3);},'normal','setup',['frost','shield']);
 add('frost','不凍の心得','📖',2,R,'以後、ターン開始時に自分の盾を3得る。',(a)=>{rule(a,'start','shield',3);},'normal','setup',['shield','rule']);
 add('frost','霜腐りの鉤','🪝',1,A,'基礎3ダメージ。敵の凍結1につき+2（最大+8）。',(a,b)=>{hit(a,b,3+Math.min(8,b.frost*2));},'normal','payoff',['frost','attack']);
 add('frost','凍傷の鏡','🪞',2,D,'盾4。自分の凍結1につき盾+2（最大+10）。',(a)=>{gain(a,'shield',4+Math.min(10,a.frost*2));},'normal','support',['shield','frost']);
 add('frost','氷雪の使い走り','🛵',0,S,'自分の凍結を最大2消費。消費量と同じ枚数引く。',(a)=>{draw(a,spend(a,'frost',2));},'normal','support',['draw','frost']);
 add('frost','冷凍庫の備え','🗄️',2,S,'自分に凍結4。盾5。',(a)=>{gain(a,'frost',4);gain(a,'shield',5);},'normal','setup',['frost','shield']);
 add('frost','凍てつく号令','🎺',2,S,'自分の凍結を最大5消費し、その量を敵に強制ダメージ。',(a,b)=>{force(b,spend(a,'frost',5));},'normal','payoff',['frost','force']);
 add('frost','霜の付け根','🌱',0,S,'自分の凍結を最大2消費。消費量が1以上なら魔力1を得る。',(a)=>{if(spend(a,'frost',2)>0)mana(a,1);},'normal','support',['frost','energy']);
 add('frost','凍りついた砂時計','⏳',1,S,'敵に凍結2。自分の凍結が2以上なら敵の盾を3剥がす。',(a,b)=>{gain(b,'frost',2);if(a.frost>=2)spend(b,'shield',3);},'normal','setup',['frost','shield']);
 add('frost','凍てつく残響','🔊',2,A,'基礎4ダメージ。自分と敵の凍結の合計1につき+1（最大+6）。',(a,b)=>{hit(a,b,4+Math.min(6,a.frost+b.frost));},'normal','payoff',['frost','attack']);
 add('frost','氷の見習い','🧒',0,A,'2ダメージ。自分に凍結1。',(a,b)=>{hit(a,b,2);gain(a,'frost',1);},'normal','setup',['frost','attack']);
 add('frost','霧氷の番人','🗼',2,D,'盾6。敵に凍結2。',(a,b)=>{gain(a,'shield',6);gain(b,'frost',2);},'normal','support',['shield','frost']);
 add('frost','雪玉の投げ売り','🎯',1,A,'敵に凍結1。基礎2ダメージ＋敵の凍結1につき+1（最大+4）。',(a,b)=>{gain(b,'frost',1);hit(a,b,2+Math.min(4,b.frost));},'normal','payoff',['frost','attack']);
 add('frost','氷晶の掌握','✋',3,S,'敵の凍結を全て消費し、消費量だけ自分の盾を得る（最大15）。',(a,b)=>{gain(a,'shield',Math.min(15,spend(b,'frost',b.frost)));},'normal','payoff',['frost','shield']);
 add('frost','寒風の号笛','📯',3,A,'6ダメージ。自分の凍結が6以上なら敵に凍結4。',(a,b)=>{hit(a,b,6);if(a.frost>=6)gain(b,'frost',4);},'normal','setup',['frost','attack']);
 add('frost','凍てつく借り証','📝',1,S,'自分の凍結を最大4消費。消費量だけ自分の借金を減らす。',(a)=>{spend(a,'debt',spend(a,'frost',4));},'normal','support',['frost','debt']);
 add('frost','氷の貸し付け','💳',1,S,'自分に凍結2。敵に借金3。',(a,b)=>{gain(a,'frost',2);gain(b,'debt',3);},'normal','setup',['frost','debt']);
 add('frost','凍てつく旅籠','🏨',0,D,'自分に凍結2。盾5。',(a)=>{gain(a,'frost',2);gain(a,'shield',5);},'normal','setup',['frost','shield']);

 // ---- rare 27 (cost 0-4) ----
 add('frost','氷霧の演武','🌫️',1,A,'敵に凍結2。自分の凍結を最大3消費し、消費量×2＋3ダメージ。',(a,b)=>{gain(b,'frost',2);hit(a,b,3+spend(a,'frost',3)*2);},'rare','payoff',['frost','attack']);
 add('frost','凍結の献上','🎁',0,S,'自分の凍結を最大5消費。消費量だけ敵の盾を剥ぎ、同量の凍結を敵に与える。',(a,b)=>{const n=spend(a,'frost',5);spend(b,'shield',n);gain(b,'frost',n);},'rare','payoff',['frost','shield']);
 add('frost','凍てつく魔導書','📚',2,R,'以後、ターン開始時に魔力1を得る。自分の凍結を毎ターン2増やす。',(a)=>{rule(a,'start','frost',2);rule(a,'start','mana',1);},'rare','setup',['frost','rule','energy']);
 add('frost','凍結取引所','🏦',2,S,'自分の凍結を最大6消費し、2点につき盾3を得る。敵に凍結1。',(a,b)=>{const n=spend(a,'frost',6);gain(a,'shield',Math.floor(n/2)*3);gain(b,'frost',1);},'rare','support',['frost','shield']);
 add('frost','氷上の舞踏','💃',1,S,'自分の凍結を最大3消費。消費量×3の固定ダメージ（最大9）。',(a,b)=>{force(b,Math.min(9,spend(a,'frost',3)*3));},'rare','payoff',['frost','force']);
 add('frost','凍傷の流行病','🦠',2,R,'以後、敵がターンを終えるたび敵に凍結1。',(a)=>{rule(a,'end','frost',1,'enemy');},'rare','setup',['frost','rule','chain']);
 add('frost','冷えた玉座','🪑',2,D,'自分に凍結2。盾8＋自分の凍結1につき盾+1（最大+8）。',(a)=>{gain(a,'shield',8+Math.min(8,a.frost));gain(a,'frost',2);},'rare','support',['frost','shield']);
 add('frost','霜の瞬間冷凍','⚡',1,S,'敵に凍結3。敵の凍結が6以上なら強制ダメージ4。',(a,b)=>{gain(b,'frost',3);if(b.frost>=6)force(b,4);},'rare','payoff',['frost','force']);
 add('frost','氷壁の賭け','🎲',1,D,'自分に凍結4。盾7。自分の凍結が8以上なら盾さらに7。',(a)=>{gain(a,'frost',4);gain(a,'shield',a.frost>=8?14:7);},'rare','support',['frost','shield']);
 add('frost','冬眠の寝袋','🛌',1,D,'自分に凍結3。HP5回復し、盾4を得る。',(a)=>{gain(a,'frost',3);heal(a,5);gain(a,'shield',4);},'rare','setup',['frost','heal','shield']);
 add('frost','凍てついた舌','👅',2,A,'5ダメージ。敵の凍結を2消費し、消費量×3の盾を得る。',(a,b)=>{hit(a,b,5);gain(a,'shield',spend(b,'frost',2)*3);},'rare','payoff',['frost','shield']);
 add('frost','凍り割りの斧','🪓',3,A,'基礎6ダメージ。敵の盾を全て剥がし、剥いだ量の半分（最大+10）を追加ダメージ。',(a,b)=>{const n=spend(b,'shield',b.shield);hit(a,b,6+Math.min(10,Math.floor(n/2)));},'rare','payoff',['shield','attack']);
 add('frost','白雪の伝令','📜',1,S,'1枚引く。自分に凍結1。敵の凍結が3以上なら魔力1。',(a,b)=>{draw(a,1);gain(a,'frost',1);if(b.frost>=3)mana(a,1);},'rare','setup',['frost','draw','energy']);
 add('frost','融雪の詠唱','🕯️',2,S,'自分の凍結を最大4消費。消費量×2だけHPを回復（最大8）。',(a)=>{heal(a,Math.min(8,spend(a,'frost',4)*2));},'rare','support',['frost','heal']);
 add('frost','凍結の吸い上げ','🌀',2,S,'敵の凍結を最大5自分へ移す。移した量だけ盾を得る。',(a,b)=>{const n=spend(b,'frost',5);gain(a,'frost',n);gain(a,'shield',n);},'rare','support',['frost','shield']);
 add('frost','氷樹の根','🌳',3,D,'盾9。自分に凍結4。敵に凍結2。',(a,b)=>{gain(a,'shield',9);gain(a,'frost',4);gain(b,'frost',2);},'rare','support',['frost','shield']);
 add('frost','凍傷の包帯','🩹',0,S,'HP3回復。自分の凍結を最大2消費し、消費量だけ盾を得る。',(a)=>{heal(a,3);gain(a,'shield',spend(a,'frost',2));},'rare','support',['frost','heal']);
 add('frost','霜のポーション','⚗️',1,S,'自分に凍結2。敵の凍結を2消費し、消費量だけHPを回復。',(a,b)=>{gain(a,'frost',2);heal(a,spend(b,'frost',2));},'rare','support',['frost','heal']);
 add('frost','凍った鐘撞き','🛎️',2,A,'3ダメージ。敵に凍結2。自分の凍結が4以上なら強制ダメージ3。',(a,b)=>{hit(a,b,3);gain(b,'frost',2);if(a.frost>=4)force(b,3);},'rare','payoff',['frost','attack']);
 add('frost','無音の凍土','🌑',4,X,'敵の凍結を全消費。消費量×2の強制ダメージ（最大30）。',(a,b)=>{force(b,Math.min(30,spend(b,'frost',b.frost)*2));},'rare','payoff',['frost','force']);
 add('frost','薄氷の踊り手','🩰',1,A,'3ダメージ。自分の凍結が1以上なら凍結を1消費して+3ダメージ。',(a,b)=>{let d=3;if(spend(a,'frost',1)>0)d+=3;hit(a,b,d);},'rare','payoff',['frost','attack']);
 add('frost','氷柱の雨','🌧️',3,A,'基礎2ダメージ＋敵の凍結1につき3（最大+12）。',(a,b)=>{hit(a,b,2+Math.min(4,b.frost)*3);},'rare','payoff',['frost','attack']);
 add('frost','凍結の旅券','🎫',1,S,'自分に凍結2。1枚引く。自分の凍結が5以上なら魔力1。',(a)=>{gain(a,'frost',2);draw(a,1);if(a.frost>=5)mana(a,1);},'rare','setup',['frost','draw','energy']);
 add('frost','凍える追憶','🕰️',4,X,'除外の最後の1枚を手札へ戻す。自分に凍結4。',(a)=>{recover(a,1,'exile');gain(a,'frost',4);},'rare','support',['frost','exile']);
 add('frost','白霜の決闘','⚔️',4,A,'8ダメージ。自分の凍結1につき+1（最大+6）。敵に凍結3。',(a,b)=>{hit(a,b,8+Math.min(6,a.frost));gain(b,'frost',3);},'rare','payoff',['frost','attack']);
 add('frost','凍てつく保険','🛡️',1,D,'盾4。自分の凍結が0なら盾をさらに4。',(a)=>{gain(a,'shield',a.frost>0?4:8);},'rare','support',['frost','shield']);
 add('frost','溶けない雪玉','❄️',2,S,'敵に凍結3。自分の凍結を2消費し、消費量×2の盾を得る。',(a,b)=>{gain(b,'frost',3);gain(a,'shield',spend(a,'frost',2)*2);},'rare','support',['frost','shield']);

 // ---- epic 22 (cost 1-6) ----
 add('frost','凍結の大海嘯','🌊',4,A,'敵の凍結を全消費し、消費量×2の貫通ダメージ（最大40）。自分に凍結2。',(a,b)=>{const n=spend(b,'frost',b.frost);hit(a,b,Math.min(40,n*2),true);gain(a,'frost',2);},'epic','payoff',['frost','pierce']);
 add('frost','凍土の精霊契約','🧚',3,S,'精霊を1体召喚。自分に凍結3。',(a)=>{summon(a,'spirit',1);gain(a,'frost',3);},'epic','setup',['frost','summon']);
 add('frost','氷葬の鎖','⛓️',2,A,'敵に凍結4。6ダメージ。自分の凍結が4以上なら敵の盾を全て剥ぐ。',(a,b)=>{gain(b,'frost',4);hit(a,b,6);if(a.frost>=4)spend(b,'shield',b.shield);},'epic','setup',['frost','attack']);
 add('frost','白夜の大鐘','🔔',4,S,'自分の凍結を全て消費。消費量の半分（最大20）を盾にし、同量を回復する。',(a)=>{const n=spend(a,'frost',a.frost);const h=Math.min(20,Math.floor(n/2));gain(a,'shield',h);heal(a,h);},'epic','support',['frost','shield','heal']);
 add('frost','凍て付く胎動','🥚',2,R,'自分に凍結4。以後、ターン開始時に魔力1を得る。',(a)=>{gain(a,'frost',4);rule(a,'start','mana',1);},'epic','setup',['frost','rule','energy']);
 add('frost','氷の監獄','🏛️',3,D,'敵に凍結5。盾10。',(a,b)=>{gain(b,'frost',5);gain(a,'shield',10);},'epic','support',['frost','shield']);
 add('frost','凍土の鍛冶','⚒️',3,A,'基礎4ダメージ＋敵の凍結1につき2（最大+16）。自分に凍結2。',(a,b)=>{const d=4+Math.min(16,b.frost*2);gain(a,'frost',2);hit(a,b,d);},'epic','payoff',['frost','attack']);
 add('frost','霜降りの舞','🌸',1,S,'自分の凍結を最大8消費。3点ごとに魔力1（最大3）。',(a)=>{mana(a,Math.min(3,Math.floor(spend(a,'frost',8)/3)));},'epic','payoff',['frost','energy']);
 add('frost','氷雨の証文','📃',2,S,'敵に凍結4。敵の凍結が8以上なら敵に借金8。',(a,b)=>{gain(b,'frost',4);if(b.frost>=8)gain(b,'debt',8);},'epic','setup',['frost','debt']);
 add('frost','凍結の反転','🔁',2,S,'自分の凍結を全て消費し、その2倍（最大60）の盾を得る。同量の敵の凍結を与える。',(a,b)=>{const n=spend(a,'frost',a.frost);gain(a,'shield',Math.min(60,n*2));gain(b,'frost',Math.min(30,n));},'epic','payoff',['frost','shield']);
 add('frost','凍える守護神','🗿',4,D,'盾15。自分の凍結1につき盾+1（最大+15）。敵に凍結3。',(a,b)=>{gain(a,'shield',15+Math.min(15,a.frost));gain(b,'frost',3);},'epic','support',['frost','shield']);
 add('frost','虚空の凍傷','🕳️',3,R,'以後、自分がHPを回復するたび敵に凍結2。自分に凍結4。',(a)=>{rule(a,'heal','frost',2,'enemy');gain(a,'frost',4);},'epic','setup',['frost','rule','heal']);
 add('frost','吹雪の掌','🤚',2,S,'4ダメージ。自分の凍結を最大3消費し、消費量だけ敵に凍結を与える。',(a,b)=>{hit(a,b,4);gain(b,'frost',spend(a,'frost',3));},'epic','payoff',['frost','attack']);
 add('frost','極寒の棺','⚰️',5,X,'敵の凍結を全消費。消費量×3の固定ダメージ（最大60）。自分に凍結6。',(a,b)=>{force(b,Math.min(60,spend(b,'frost',b.frost)*3));gain(a,'frost',6);},'epic','payoff',['frost','force']);
 add('frost','霜の断頭','🪓',3,A,'基礎3ダメージ。敵の凍結が5以上なら全消費し、消費量×2を追加（最大30）。',(a,b)=>{let d=3;if(b.frost>=5)d+=Math.min(30,spend(b,'frost',b.frost)*2);hit(a,b,d);},'epic','payoff',['frost','attack']);
 add('frost','凍りついた行軍','👣',4,S,'自分に凍結4。眷属2体を得る。魔力2を得る。',(a)=>{gain(a,'frost',4);gain(a,'minions',2);mana(a,2);},'epic','setup',['frost','summon','energy']);
 add('frost','凍結の帰還','🔙',3,S,'捨て札の最後の1枚を手札へ戻す。自分の凍結を最大6消費し、消費量の盾を得る。',(a)=>{recover(a,1);gain(a,'shield',spend(a,'frost',6));},'epic','support',['frost','shield','grave']);
 add('frost','千氷の結界','🧊',5,D,'盾20。自分の凍結1につき盾+2（最大+20）。敵の次ターン魔力-1。',(a,b)=>{gain(a,'shield',20+Math.min(20,a.frost*2));gain(b,'tax',1);},'epic','support',['frost','shield']);
 add('frost','氷上の処刑','🥀',2,A,'敵の凍結を2消費し、消費量×4ダメージ。自分の凍結が3以上なら2倍（最大40）。',(a,b)=>{let d=spend(b,'frost',2)*4;if(a.frost>=3)d*=2;hit(a,b,Math.min(40,d));},'epic','payoff',['frost','attack']);
 add('frost','冷やされた大地','🌍',4,A,'敵に凍結6。基礎6ダメージ。敵の凍結が12以上なら、さらに7ダメージ。',(a,b)=>{gain(b,'frost',6);hit(a,b,6+(b.frost>=12?7:0));},'epic','setup',['frost','attack']);
 add('frost','永冬の伝承','📖',6,R,'以後、ターン開始時に自分の凍結を3増やし、盾5を得る。',(a)=>{rule(a,'start','frost',3);rule(a,'start','shield',5);},'epic','engine',['frost','rule','shield']);
 add('frost','氷河の号令','🎇',5,S,'自分と敵の凍結を半分（切り捨て）ずつ消費し、合計を敵に強制ダメージ（最大60）。',(a,b)=>{const x=Math.floor(a.frost/2);const y=Math.floor(b.frost/2);spend(a,'frost',x);spend(b,'frost',y);force(b,Math.min(60,x+y));},'epic','payoff',['frost','force']);

 // ---- legend (UR) 18 (cost 3-9) ----
 add('frost','凍結の大鎌','🌙',5,A,'敵の凍結を全消費し、消費量×2＋6の貫通ダメージ（最大60）。',(a,b)=>{const n=spend(b,'frost',b.frost);hit(a,b,6+Math.min(54,n*2),true);},'legend','payoff',['frost','pierce']);
 add('frost','氷の王冠','👑',4,D,'盾12。自分の凍結が10以上なら魔力2を得る。',(a)=>{gain(a,'shield',12);if(a.frost>=10)mana(a,2);},'legend','support',['frost','shield','energy']);
 add('frost','白銀の決断','🪙',3,X,'自分の凍結を全消費。消費量の数だけ敵の盾を剥ぎ、消費量の半分（最大20）の盾を得る。',(a,b)=>{const n=spend(a,'frost',a.frost);spend(b,'shield',n);gain(a,'shield',Math.min(20,Math.floor(n/2)));},'legend','payoff',['frost','shield']);
 add('frost','極地の循環','🔄',6,S,'自分の凍結を全消費。消費量の3点につき魔力1（最大10）と、同量の盾（最大30）を得る。',(a)=>{const n=spend(a,'frost',a.frost);mana(a,Math.min(10,Math.floor(n/3)));gain(a,'shield',Math.min(30,n));},'legend','payoff',['frost','energy','shield']);
 add('frost','凍土の冠軍','🏆',7,A,'基礎8ダメージ＋自分の凍結1につき+2（最大+20）。敵に凍結6。',(a,b)=>{const d=8+Math.min(20,a.frost*2);gain(b,'frost',6);hit(a,b,d);},'legend','payoff',['frost','attack']);
 add('frost','氷河期の入場','🧊',8,S,'敵に凍結8。自分に凍結4。盾15。敵の盾を全て剥ぐ。',(a,b)=>{gain(b,'frost',8);gain(a,'frost',4);gain(a,'shield',15);spend(b,'shield',b.shield);},'legend','setup',['frost','shield']);
 add('frost','白霧の大聖堂','⛪',6,D,'盾25。自分の凍結を全消費し、消費量の半分（最大20）を回復する。',(a)=>{gain(a,'shield',25);heal(a,Math.min(20,Math.floor(spend(a,'frost',a.frost)/2)));},'legend','support',['frost','shield','heal']);
 add('frost','凍てつく天秤','⚖️',4,S,'自分の凍結が敵より多い分（最大30）だけ、敵に強制ダメージ。',(a,b)=>{force(b,Math.min(30,Math.max(0,a.frost-b.frost)));},'legend','payoff',['frost','force']);
 add('frost','霜の執行人','⚔️',5,X,'敵の凍結を全消費し、消費量×3の固定ダメージ（最大60）。消費量が10以上なら敵に凍結5。',(a,b)=>{const n=spend(b,'frost',b.frost);force(b,Math.min(60,n*3));if(n>=10)gain(b,'frost',5);},'legend','payoff',['frost','force']);
 add('frost','凍える王国の宝庫','💎',7,S,'自分に凍結6。1枚引き、魔力2を得る。自分の凍結1につき盾1（最大15）。',(a)=>{gain(a,'frost',6);draw(a,1);mana(a,2);gain(a,'shield',Math.min(15,a.frost));},'legend','engine',['frost','draw','energy','shield']);
 add('frost','氷獄の契約','📜',5,S,'敵の盾を全て剥ぎ、剥いだ量の強制ダメージ（最大40）。自分に凍結4。',(a,b)=>{const n=spend(b,'shield',b.shield);force(b,Math.min(40,n));gain(a,'frost',4);},'legend','payoff',['frost','shield','force']);
 add('frost','凍結の断章','📜',4,R,'以後、ターン開始時に敵に凍結3。自分の凍結を3減らす。',(a,b)=>{rule(a,'start','frost',3,'enemy');spend(a,'frost',3);},'legend','engine',['frost','rule']);
 add('frost','凍土の鐘','🔔',6,A,'敵に凍結8。基礎5ダメージ＋敵の凍結1につき+2（最大+20）。',(a,b)=>{gain(b,'frost',8);hit(a,b,5+Math.min(20,b.frost*2));},'legend','payoff',['frost','attack']);
 add('frost','雪原の生贄','🩸',3,X,'HPを半分（切り捨て）支払う。支払った量（最大20）だけ自分に凍結と盾を得る。',(a)=>{const paid=Math.min(20,payLife(a,Math.floor(a.hp/2)));gain(a,'frost',paid);gain(a,'shield',paid);},'legend','payoff',['frost','shield','self-damage']);
 add('frost','氷晶の大聖杯','🏺',7,S,'自分の凍結を全消費。消費量と同じHPを回復（最大40）。敵の凍結を同量消費する。',(a,b)=>{const n=spend(a,'frost',a.frost);heal(a,Math.min(40,n));spend(b,'frost',n);},'legend','payoff',['frost','heal']);
 add('frost','凍結の蒼穹','🌌',9,S,'自分の凍結を全消費し、消費量×2の盾（最大60）。敵の凍結も同量消費し、消費量×2の強制ダメージ（最大50）。',(a,b)=>{const n=spend(a,'frost',a.frost);gain(a,'shield',Math.min(60,n*2));const m=spend(b,'frost',b.frost);force(b,Math.min(50,m*2));},'legend','payoff',['frost','shield','force']);
 add('frost','無限冬の鐘楼','🕰️',8,R,'以後、ターン開始時に自分に凍結3と盾3を得る。',(a)=>{rule(a,'start','frost',3);rule(a,'start','shield',3);},'legend','engine',['frost','rule','shield']);
 add('frost','霜の王の足音','👣',9,A,'自分と敵の凍結の合計（最大50）ダメージ。その後、自分の凍結を半分消費。',(a,b)=>{const t=Math.min(50,a.frost+b.frost);spend(a,'frost',Math.floor(a.frost/2));hit(a,b,t);},'legend','payoff',['frost','attack']);

 // ---- mythic / LR 5 (cost 7-12): 降臨 ----
 add('frost','凍土の終焉','🌨️',12,A,'敵の凍結と盾を全て消費し、消費量×2の固定ダメージ（最大100）。自分に凍結10。',(a,b)=>{const n=spend(b,'frost',b.frost)+spend(b,'shield',b.shield);force(b,Math.min(100,n*2));gain(a,'frost',10);},'mythic','payoff',['frost','force']);
 add('frost','終わりなき冬','❄️',10,R,'以後、ターン開始時に自分に凍結4と眷属1体を得る。',(a)=>{rule(a,'start','frost',4);rule(a,'start','minions',1);},'mythic','engine',['frost','rule','summon']);
 add('frost','永久氷河の降臨','🏔️',9,S,'自分に凍結12。盾30。最大HPを8増やす。',(a)=>{gain(a,'frost',12);gain(a,'shield',30);growMax(a,8);},'mythic','payoff',['frost','shield','maxhp']);
 add('frost','絶対零点の帳','🌠',11,X,'双方の凍結を全消費。合計×3の固定ダメージ（最大120）。自分の最大HPを2増やす。',(a,b)=>{const n=spend(a,'frost',a.frost)+spend(b,'frost',b.frost);force(b,Math.min(120,n*3));growMax(a,2);},'mythic','payoff',['frost','force','maxhp']);
 add('frost','凍結の終局樹','🌳',7,A,'基礎10ダメージ。自分の凍結を最大20消費し、消費量×3を貫通ダメージとして追加（最大+60）。',(a,b)=>{const n=spend(a,'frost',20);hit(a,b,10+Math.min(60,n*3),true);},'mythic','payoff',['frost','pierce']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
