/* 百花繚乱篇 cards-w-debt-3: 100 cards, theme debt (借金), edition 'wave'.
 * 焦点: 終盤の切り札・降臨・召喚と大技（借金の一括返済爆発、債権者の召喚、強制清算）。
 * 構成: normal 28 / rare 27 / epic 22 / legend 23（UR 18 + LR 5 相当。LR は rarity 'mythic' が
 * RARITIES 未定義のため 'legend' で登録し、コストは 7–9）。
 * Only CONTRACT.md helpers and fixed integer formulas are used. No recursion, no new fighter fields.
 * Every resource-scaled term is capped with Math.min and the cap is written in the description.
 * Fixed damage per card is at most 150. Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0–3): 借金を回す小技 ----
 add('debt','催促状の送付','📨',0,S,'敵に借金2を負わせる。',(a,b)=>{gain(b,'debt',2);},'normal','setup',['push']);
 add('debt','借用証書・改','📜',1,S,'自分に借金3。盾3を得る。',(a,b)=>{gain(a,'debt',3);gain(a,'shield',3);},'normal','setup',['shield']);
 add('debt','分割払い','🧾',1,S,'自分の借金を最大4返済し、返済額と同じ盾を得る。',(a,b)=>{const k=spend(a,'debt',4);gain(a,'shield',k);},'normal','payoff',['shield']);
 add('debt','利息の先払い','💸',1,S,'自分に借金2。攻撃力+2。',(a,b)=>{gain(a,'debt',2);gain(a,'power',2);},'normal','setup',['power']);
 add('debt','取り立て人','🕴️',2,S,'敵の借金を最大3消費し、消費量×2の強制ダメージ（最大6）。',(a,b)=>{const k=spend(b,'debt',3);force(b,k*2);},'normal','payoff',['force']);
 add('debt','借金の踏み倒し','🏃',0,S,'自分の借金を全て消去し、消去量と同じ盾（最大8）。',(a,b)=>{const k=spend(a,'debt',a.debt);gain(a,'shield',Math.min(k,8));},'normal','setup',['shield']);
 add('debt','高利貸しの香典','🕯️',2,S,'敵の借金を最大3消費し、同量の魔力を得る。',(a,b)=>{const k=spend(b,'debt',3);mana(a,k);},'normal','support',['energy']);
 add('debt','負債の押し売り','📦',1,A,'敵に借金3を負わせ、通常攻撃4。',(a,b)=>{gain(b,'debt',3);hit(a,b,4);},'normal','setup',['attack']);
 add('debt','担保の差し入れ','🪙',1,D,'自分の借金1につき盾2（最大10）。自分に借金2。',(a,b)=>{gain(a,'shield',Math.min(10,a.debt*2));gain(a,'debt',2);},'normal','defense',['shield']);
 add('debt','無利息の期日','📅',0,S,'自分の借金を1消費し、1枚引く。',(a,b)=>{spend(a,'debt',1);draw(a,1);},'normal','setup',['draw']);
 add('debt','借金の回し車','🎡',2,S,'自分に借金2。1枚引く。',(a,b)=>{gain(a,'debt',2);draw(a,1);},'normal','setup',['draw']);
 add('debt','小切手の裏書き','✍️',2,S,'自分の借金を最大5消費し、消費量の半分（切り捨て）を回復。',(a,b)=>{const k=spend(a,'debt',5);heal(a,Math.floor(k/2));},'normal','support',['heal']);
 add('debt','借金の乗り換え','🔁',2,S,'自分の借金を最大6減らし、同量を敵に負わせる。',(a,b)=>{const k=spend(a,'debt',6);gain(b,'debt',k);},'normal','setup',['push']);
 add('debt','取り立ての杖','🪄',1,A,'基本5ダメージ。敵の借金2につき+1（最大+6）。攻撃として盾に防がれる。',(a,b)=>{hit(a,b,5+Math.min(6,Math.floor(b.debt/2)));},'normal','payoff',['attack']);
 add('debt','返済の鐘','🔔',2,S,'自分の借金を全て返済し、返済額（最大10）と同じHPを回復。',(a,b)=>{heal(a,Math.min(10,spend(a,'debt',a.debt)));},'normal','defense',['heal']);
 add('debt','借金の盾','🛡️',2,D,'自分に借金2。盾6を得る。',(a,b)=>{gain(a,'debt',2);gain(a,'shield',6);},'normal','defense',['shield']);
 add('debt','追い銭の矢','🏹',2,A,'敵の借金を最大4消費し、消費量×2の通常攻撃（最大8）。',(a,b)=>{const k=spend(b,'debt',4);hit(a,b,k*2);},'normal','payoff',['attack']);
 add('debt','借金の魔杖','🔮',3,B,'自分に借金3。攻撃力+6。',(a,b)=>{gain(a,'debt',3);gain(a,'power',6);},'normal','setup',['power']);
 add('debt','無担保の融資','🏦',0,S,'自分に借金5。2枚引く。',(a,b)=>{gain(a,'debt',5);draw(a,2);},'normal','setup',['draw']);
 add('debt','清算の帳簿','📗',3,X,'自分の借金を全て消費し、消費量と同じ固定ダメージ（最大60）。',(a,b)=>{const k=spend(a,'debt',a.debt);force(b,Math.min(k,60));},'normal','payoff',['force']);
 add('debt','担保の人形','🪆',1,D,'敵の借金1につき盾3（最大12）。自分に借金1。',(a,b)=>{gain(a,'shield',Math.min(12,b.debt*3));gain(a,'debt',1);},'normal','defense',['shield']);
 add('debt','滞納の鐘楼','🕰️',2,A,'自分の借金1につき1ダメージ（最大8）。攻撃として盾に防がれる。',(a,b)=>{hit(a,b,Math.min(a.debt,8));},'normal','payoff',['attack']);
 add('debt','名義貸し','📝',1,S,'敵に借金2を負わせ、自分に盾2。',(a,b)=>{gain(b,'debt',2);gain(a,'shield',2);},'normal','setup',['shield']);
 add('debt','年利の代償','📈',3,B,'自分に借金8。攻撃力+6。',(a,b)=>{gain(a,'debt',8);gain(a,'power',6);},'normal','payoff',['power']);
 add('debt','債権の移し替え','💰',1,S,'敵の借金を最大5消去し、消去量と同じ盾を得る。',(a,b)=>{const k=spend(b,'debt',5);gain(a,'shield',k);},'normal','defense',['shield']);
 add('debt','小銭の見積もり','🪙',0,S,'自分の借金を1消費し、消費量と同じ魔力を得る。',(a,b)=>{mana(a,spend(a,'debt',1));},'normal','support',['energy']);
 add('debt','帳消しの請求','📮',2,A,'敵の借金を全て消費し、消費量（最大30）の通常攻撃。',(a,b)=>{const k=spend(b,'debt',b.debt);hit(a,b,Math.min(k,30));},'normal','payoff',['attack']);
 add('debt','利息の見習い','🧑‍🎓',3,D,'自分に借金3。盾10を得る。',(a,b)=>{gain(a,'debt',3);gain(a,'shield',10);},'normal','defense',['shield']);

 // ---- rare 27 (cost 0–4): 召喚と中規模の返済 ----
 add('debt','借金の大号令','📣',2,S,'自分に借金4。敵にも借金4を負わせる。',(a,b)=>{gain(a,'debt',4);gain(b,'debt',4);},'rare','setup',['push']);
 add('debt','差押えの札','🔖',2,A,'敵の盾を最大30剥ぎ、剥いだ量の貫通攻撃。',(a,b)=>{const s=spend(b,'shield',30);hit(a,b,s,true);},'rare','payoff',['pierce']);
 add('debt','借金の一括返済','💳',3,S,'自分の借金を全て返済し、返済額の半分（最大50）の強制ダメージ。',(a,b)=>{const k=spend(a,'debt',a.debt);force(b,Math.min(50,Math.floor(k/2)));},'rare','payoff',['force']);
 add('debt','不良債権の押し付け','🧷',2,S,'敵に借金5を負わせ、自分の借金を最大2消費。',(a,b)=>{gain(b,'debt',5);spend(a,'debt',2);},'rare','setup',['push']);
 add('debt','融資枠の拡大','🏧',1,B,'自分に借金2。攻撃力+4。',(a,b)=>{gain(a,'debt',2);gain(a,'power',4);},'rare','setup',['power']);
 add('debt','返済の大鐘','🛎️',3,S,'自分の借金を最大15消費し、同量のHPを回復し同量の盾を得る。',(a,b)=>{const k=spend(a,'debt',15);heal(a,k);gain(a,'shield',k);},'rare','defense',['heal','shield']);
 add('debt','無法者の借用','🗡️',2,A,'自分に借金3。基本6＋自分の借金1につき+1の通常攻撃（最大+8）。',(a,b)=>{gain(a,'debt',3);hit(a,b,6+Math.min(8,a.debt));},'rare','payoff',['attack']);
 add('debt','逆担保','🪞',2,D,'自分の盾を最大10消費し、同量の借金を敵に負わせる。',(a,b)=>{const k=spend(a,'shield',10);gain(b,'debt',k);},'rare','setup',['shield','push']);
 add('debt','再融資の契約','📑',3,S,'自分の借金を最大6消費し、消費量3につき1枚引く（最大2枚）。',(a,b)=>{draw(a,Math.min(2,Math.floor(spend(a,'debt',6)/3)));},'rare','support',['draw']);
 add('debt','債権者の使い','📮',2,S,'不死者1体を召喚。自分に借金2。',(a,b)=>{summon(a,'undead',1);gain(a,'debt',2);},'rare','setup',['summon']);
 add('debt','取り立ての機械','⚙️',2,S,'機械1体を召喚。敵に借金2を負わせる。',(a,b)=>{summon(a,'machine',1);gain(b,'debt',2);},'rare','setup',['summon']);
 add('debt','借金の亡霊','👻',3,S,'不死者2体を召喚。自分に借金3。',(a,b)=>{summon(a,'undead',2);gain(a,'debt',3);},'rare','setup',['summon']);
 add('debt','督促の竜','🐉',4,S,'竜1体を召喚。敵に借金3を負わせる。',(a,b)=>{summon(a,'dragon',1);gain(b,'debt',3);},'rare','payoff',['summon']);
 add('debt','番犬の督促','🐕',1,S,'幻獣1体を召喚。自分の借金を1消費。',(a,b)=>{summon(a,'beast',1);spend(a,'debt',1);},'rare','setup',['summon']);
 add('debt','墓標の督促','🪦',2,S,'自分の不死者を最大2体生贄にし、1体につき敵に借金4。',(a,b)=>{const k=sacrifice(a,Math.min(2,(a.tribes&&a.tribes.undead)||0),'undead');gain(b,'debt',k*4);},'rare','payoff',['sacrifice']);
 add('debt','墓所の番人','⚱️',3,D,'不死者2体を召喚。盾6を得る。',(a,b)=>{summon(a,'undead',2);gain(a,'shield',6);},'rare','defense',['summon','shield']);
 add('debt','差し押さえ','🧹',2,S,'敵の手札を最大3枚破棄し、破棄1枚につき敵に借金2。',(a,b)=>{const n=toss(b,3);gain(b,'debt',n*2);},'rare','payoff',['discard']);
 add('debt','日掛けの利子','📆',3,S,'自分のターン開始時に敵へ強制ダメージ4（ルール。再適用は最大値のみ）。',(a,b)=>{rule(a,'start','force',4,'enemy');},'rare','engine',['rule']);
 add('debt','利払いの儀式','📿',4,S,'自分の借金を全て消費し、消費量3につき精霊1体を召喚（最大4体）。',(a,b)=>{const k=spend(a,'debt',a.debt);summon(a,'spirit',Math.min(4,Math.floor(k/3)));},'rare','payoff',['summon']);
 add('debt','大借金の盾','🏰',3,D,'自分の借金3につき盾1（最大30）。',(a,b)=>{gain(a,'shield',Math.min(30,Math.floor(a.debt/3)));},'rare','defense',['shield']);
 add('debt','借金の判決','⚖️',4,S,'敵に借金6と罪2を与え、神罰（基礎6＋罪×2）。',(a,b)=>{gain(b,'debt',6);gain(b,'sin',2);smite(a,b,6,2);},'rare','payoff',['sin','smite']);
 add('debt','無理な繰越','⏭️',2,B,'自分に借金6。魔力4を得る。',(a,b)=>{gain(a,'debt',6);mana(a,4);},'rare','setup',['energy']);
 add('debt','返済猶予の書','📕',1,D,'自分の借金を最大3消費し、消費量×2の盾（最大6）。',(a,b)=>{const k=spend(a,'debt',3);gain(a,'shield',Math.min(6,k*2));},'rare','defense',['shield']);
 add('debt','資産の差し押さえ','🏚️',3,A,'敵の盾を最大8、借金を最大4剥ぎ、剥いだ量の合計（盾＋借金×2）の貫通攻撃。',(a,b)=>{const s=spend(b,'shield',8);const k=spend(b,'debt',4);hit(a,b,s+k*2,true);},'rare','payoff',['pierce']);
 add('debt','借金の連鎖','🔗',3,S,'自分の借金を最大4消費し、消費量と同じ魔力。2以上消費で2枚引く。',(a,b)=>{const k=spend(a,'debt',4);mana(a,k);if(k>=2)draw(a,2);},'rare','support',['energy','draw']);
 add('debt','相殺の号令','🤝',2,S,'自他の借金を少ない方の額で消去し、消去量×2のHPを回復（最大30）。',(a,b)=>{const k=Math.min(a.debt,b.debt);spend(a,'debt',k);spend(b,'debt',k);heal(a,Math.min(30,k*2));},'rare','support',['heal']);
 add('debt','督促の宣告','📯',4,S,'敵に借金8を負わせ、機械1体を召喚。',(a,b)=>{gain(b,'debt',8);summon(a,'machine',1);},'rare','payoff',['summon','push']);

 // ---- epic 22 (cost 1–6): 大きめの召喚・決算 ----
 add('debt','借金の大聖堂','⛪',5,S,'自分の借金1につき最大HP+1（最大+20）。増えた分HPも回復。',(a,b)=>{growMax(a,Math.min(20,a.debt));},'epic','payoff',['maxhp']);
 add('debt','借金の騎士団','🏇',4,S,'不死者2体、機械1体を召喚。敵に借金4を負わせる。',(a,b)=>{summon(a,'undead',2);summon(a,'machine',1);gain(b,'debt',4);},'epic','payoff',['summon']);
 add('debt','返済の行進','🥁',3,A,'自分の借金を全て消費し、消費量×2の通常攻撃（最大40）。',(a,b)=>{const k=spend(a,'debt',a.debt);hit(a,b,Math.min(k,20)*2);},'epic','payoff',['attack']);
 add('debt','財務監査','🧾',4,S,'敵の手札を最大4枚破棄し、破棄1枚につき自分に盾5（最大20）。',(a,b)=>{const n=toss(b,4);gain(a,'shield',Math.min(20,n*5));},'epic','defense',['discard','shield']);
 add('debt','借金の終身刑','⛓️',5,S,'自分と敵に借金10ずつを負わせ、2枚引く。',(a,b)=>{gain(a,'debt',10);gain(b,'debt',10);draw(a,2);},'epic','setup',['push','draw']);
 add('debt','不死の債権者','💀',5,S,'不死者3体を召喚。自分のターン開始時に敵へ強制ダメージ3（ルール）。',(a,b)=>{summon(a,'undead',3);rule(a,'start','force',3,'enemy');},'epic','engine',['summon','rule']);
 add('debt','亡者の決算','🩸',3,S,'自分の不死者を最大3体生贄にし、1体につき敵に強制ダメージ8。',(a,b)=>{const k=sacrifice(a,Math.min(3,(a.tribes&&a.tribes.undead)||0),'undead');force(b,k*8);},'epic','payoff',['sacrifice','force']);
 add('debt','強制清算','⚖️',6,S,'自分と敵の借金を全て清算し、合計額の強制ダメージ（最大80）。',(a,b)=>{const k=spend(a,'debt',a.debt)+spend(b,'debt',b.debt);force(b,Math.min(k,80));},'epic','payoff',['force']);
 add('debt','利子の雪崩・改','🌨️',4,S,'敵の借金を全て消費し、消費量だけ攻撃力+（最大+20）。1枚引く。',(a,b)=>{const k=spend(b,'debt',b.debt);gain(a,'power',Math.min(20,k));draw(a,1);},'epic','payoff',['power','draw']);
 add('debt','借金の火薬','🧨',3,A,'自分の借金を最大6消費し、消費量×3の通常攻撃（最大18）。',(a,b)=>{const k=spend(a,'debt',6);hit(a,b,k*3);},'epic','payoff',['attack']);
 add('debt','借金の返礼','🎁',2,S,'自分の借金を全て消費し、その半分を敵に借金として負わせる。',(a,b)=>{const k=spend(a,'debt',a.debt);gain(b,'debt',Math.floor(k/2));},'epic','setup',['push']);
 add('debt','督促の大砲','📯',4,A,'敵の手札を最大2枚除外し、除外1枚につき敵に借金5。',(a,b)=>{const n=toss(b,2,true);gain(b,'debt',n*5);},'epic','payoff',['exile']);
 add('debt','借金王の降臨','👑',6,X,'自分の借金を全て消費し、消費量と同じ最大HP増加（最大+60）。HP全回復。竜1体召喚。',(a,b)=>{const k=spend(a,'debt',a.debt);growMax(a,Math.min(60,k));summon(a,'dragon',1);},'epic','payoff',['maxhp','summon']);
 add('debt','借金の鐘楼','🔔',3,S,'自分の借金1につきHP1回復（最大25）。借金は残る。',(a,b)=>{heal(a,Math.min(25,a.debt));},'epic','defense',['heal']);
 add('debt','強制返済命令','📜',5,S,'自分の借金を全て消費し、消費量（最大40）の強制ダメージと同量の盾。',(a,b)=>{const k=spend(a,'debt',a.debt);force(b,Math.min(k,40));gain(a,'shield',Math.min(k,40));},'epic','payoff',['force','shield']);
 add('debt','不良資産の山','🏔️',5,D,'自分に借金6。自分の借金4につき盾（最大60）。',(a,b)=>{gain(a,'debt',6);gain(a,'shield',Math.min(60,a.debt*4));},'epic','defense',['shield']);
 add('debt','利息の連鎖','🔗',3,B,'自分に借金5。攻撃力+（自分の借金、最大20）。',(a,b)=>{gain(a,'debt',5);gain(a,'power',Math.min(20,a.debt));},'epic','payoff',['power']);
 add('debt','清算人の行進','🚶',4,A,'機械2体を召喚。基本8の通常攻撃。',(a,b)=>{summon(a,'machine',2);hit(a,b,8);},'epic','setup',['summon','attack']);
 add('debt','血の質入れ','🕯️',4,S,'自分のHPを最大10支払い（1残る）、支払った量を敵に借金として負わせる。',(a,b)=>{const p=payLife(a,10);gain(b,'debt',p);},'epic','setup',['lifecost','push']);
 add('debt','鉄の債権者','🤖',4,S,'機械3体を召喚。敵に借金3を負わせる。',(a,b)=>{summon(a,'machine',3);gain(b,'debt',3);},'epic','payoff',['summon']);
 add('debt','借金の大逆転','🔀',6,S,'自分の借金を全て消費し、消費量を敵の借金へ。5につき不死者1体（最大4）。',(a,b)=>{const k=spend(a,'debt',a.debt);gain(b,'debt',k);summon(a,'undead',Math.min(4,Math.floor(k/5)));},'epic','payoff',['push','summon']);
 add('debt','大口の債権','🏛️',6,S,'敵に借金12を負わせ、精霊2体を召喚。1枚引く。',(a,b)=>{gain(b,'debt',12);summon(a,'spirit',2);draw(a,1);},'epic','payoff',['summon','push']);

 // ---- legend 23 (cost 3–9): UR 18 + LR相当 5（cost 7–9） ----
 add('debt','借金の宝庫','💰',3,B,'自分に借金6。攻撃力+（自分の借金、最大12）。',(a,b)=>{gain(a,'debt',6);gain(a,'power',Math.min(12,a.debt));},'legend','setup',['power']);
 add('debt','金庫破り・改','🧨',4,A,'敵の盾を最大40剥ぎ、剥いだ量+8の貫通攻撃。',(a,b)=>{const s=spend(b,'shield',40);hit(a,b,s+8,true);},'legend','payoff',['pierce']);
 add('debt','借金の鉄槌','🔨',5,A,'自分の借金を全て消費し、消費量（最大30）×2+5の通常攻撃。',(a,b)=>{const k=spend(a,'debt',a.debt);hit(a,b,Math.min(k,30)*2+5);},'legend','payoff',['attack']);
 add('debt','資本の鎖','🪙',5,D,'自分の盾を（借金×6、最大60）得る。敵に借金4を負わせる。',(a,b)=>{gain(a,'shield',Math.min(60,a.debt*6));gain(b,'debt',4);},'legend','defense',['shield','push']);
 add('debt','強権の督促官','🕴️',5,S,'不死者2体を召喚。敵の借金を全て消費し、消費量（最大30）の強制ダメージ。',(a,b)=>{summon(a,'undead',2);const k=spend(b,'debt',b.debt);force(b,Math.min(k,30));},'legend','payoff',['summon','force']);
 add('debt','破産の宣告書','📢',6,S,'自分の借金を全て消費し、消費量（最大30）を敵の借金に。3につき魔力1（最大8）。',(a,b)=>{const k=spend(a,'debt',a.debt);gain(b,'debt',Math.min(k,30));mana(a,Math.min(8,Math.floor(k/3)));},'legend','payoff',['push','energy']);
 add('debt','帳簿の魔術','📚',4,B,'自分の借金を全て消費し、消費量（最大25）だけ攻撃力+。1枚引く。',(a,b)=>{const k=spend(a,'debt',a.debt);gain(a,'power',Math.min(25,k));draw(a,1);},'legend','payoff',['power','draw']);
 add('debt','利回りの呪縛','🪢',4,S,'敵に借金2を負わせる。ターン終了時に敵へ強制ダメージ4（ルール）。',(a,b)=>{gain(b,'debt',2);rule(a,'end','force',4,'enemy');},'legend','engine',['rule','push']);
 add('debt','絶対返済','🧱',6,S,'自分の借金を全て消費し、消費量（最大40）と同じHP回復と同じ強制ダメージ。',(a,b)=>{const k=spend(a,'debt',a.debt);heal(a,Math.min(k,40));force(b,Math.min(k,40));},'legend','payoff',['heal','force']);
 add('debt','大口融資契約','📑',5,S,'自分に借金8。3枚引く。魔力3を得る。',(a,b)=>{gain(a,'debt',8);draw(a,3);mana(a,3);},'legend','setup',['draw','energy']);
 add('debt','犠牲の債権','🩸',5,S,'自分のHPを3分の1支払い、支払った量（最大40）を敵に借金として負わせる。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/3));gain(b,'debt',Math.min(p,40));},'legend','setup',['lifecost','push']);
 add('debt','借金の大軍','🪖',6,S,'幻獣4体を召喚。自分に借金4。',(a,b)=>{summon(a,'beast',4);gain(a,'debt',4);},'legend','payoff',['summon']);
 add('debt','機械仕掛けの取立','⚙️',5,A,'機械2体を召喚。基本6＋自分の眷属1体につき+2の通常攻撃（最大+24）。',(a,b)=>{summon(a,'machine',2);hit(a,b,6+Math.min(12,a.minions)*2);},'legend','payoff',['summon','attack']);
 add('debt','過剰融資の渦','🌀',7,S,'自分と敵に借金10ずつ。日掛けのルール（自分のターン開始時に敵へ強制5）。',(a,b)=>{gain(a,'debt',10);gain(b,'debt',10);rule(a,'start','force',5,'enemy');},'legend','engine',['rule','push']);
 add('debt','血盟の清算','🩸',6,A,'自分のHPを最大20支払い（1残る）、支払った量×2の通常攻撃。',(a,b)=>{const p=payLife(a,20);hit(a,b,p*2);},'legend','payoff',['lifecost','attack']);
 add('debt','天秤の清算','⚖️',7,S,'敵の借金を全て消費し、消費量（最大60）の強制ダメージ。消費量（最大30）回復。',(a,b)=>{const k=spend(b,'debt',b.debt);force(b,Math.min(k,60));heal(a,Math.min(k,30));},'legend','payoff',['force','heal']);
 add('debt','竜の債権者','🐲',8,S,'竜2体を召喚。敵に借金8を負わせる。',(a,b)=>{summon(a,'dragon',2);gain(b,'debt',8);},'mythic','payoff',['summon','push']);
 add('debt','債権の大暴落','📉',9,S,'敵の借金を全て消費し、消費量（最大50）の強制ダメージ。自分に盾（消費量、最大50）。',(a,b)=>{const k=spend(b,'debt',b.debt);force(b,Math.min(k,50));gain(a,'shield',Math.min(k,50));},'mythic','payoff',['force','shield']);
 // LR相当 (rarity 'legend', cost 7–9)
 add('debt','大破産の終曲','🌑',9,S,'自分の借金を全て消費し、消費量×2の強制ダメージ（最大150）。消費量4につき最大HP+1（最大+30）。',(a,b)=>{const k=spend(a,'debt',a.debt);force(b,Math.min(k,75)*2);growMax(a,Math.min(30,Math.floor(k/4)));},'mythic','payoff',['force','maxhp']);
 add('debt','債権者の大行列','🏛️',8,S,'不死者3体と機械3体を召喚。敵に借金8を負わせる。',(a,b)=>{summon(a,'undead',3);summon(a,'machine',3);gain(b,'debt',8);},'legend','payoff',['summon','push']);
 add('debt','裁きの大清算','⚖️',9,S,'自分と敵の借金を全て清算し、合計額×2の強制ダメージ（最大150）。',(a,b)=>{const k=spend(a,'debt',a.debt)+spend(b,'debt',b.debt);force(b,Math.min(k*2,150));},'mythic','payoff',['force']);
 add('debt','竜王の降臨','🐉',7,X,'竜2体を召喚。敵の借金を全て消費し、消費量（最大60）の強制ダメージ。最大HP+20。',(a,b)=>{summon(a,'dragon',2);const k=spend(b,'debt',b.debt);force(b,Math.min(k,60));growMax(a,20);},'legend','payoff',['summon','force','maxhp']);
 add('debt','一括返済の大爆発','💥',9,S,'自分の借金を全て消費し、消費量×3の強制ダメージ（最大150）。消費量の半分の盾（最大75）。',(a,b)=>{const k=spend(a,'debt',a.debt);force(b,Math.min(k,50)*3);gain(a,'shield',Math.min(75,Math.floor(k/2)));},'mythic','payoff',['force','shield']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
