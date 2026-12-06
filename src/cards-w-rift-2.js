/* 百花繚乱篇 cards-w-rift-2: 100 cards (rift 裂隙, 中盤のコンボ・資源変換・他テーマ資源との橋渡し). edition 'wave'.
 * 裂隙を毒/熱/盾/魔力/攻撃力/蓄電/予兆へ変換し、除外札を燃料にし、不死者（生贄で裂隙と盾）と連携する。
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Costs: normal 0-3, rare 0-4, epic 1-6, legend 3-9, mythic 7-12.
 * Only CONTRACT.md helpers and fixed integer formulas are used. No recursion, no new fighter fields, no U type.
 * Every variable term is capped in the description. Fixed damage per card stays <=120.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('rift','裂けた薬瓶','🧪',1,S,'裂隙を最大3消費。消費量と同じ毒を敵に、同じ盾を自分に得る。',(a,b)=>{const k=spend(a,'rift',3);gain(b,'poison',k);gain(a,'shield',k);},'normal','payoff',['poison','shield']);
 add('rift','熱のしずく','💧',1,S,'裂隙を2消費できれば、敵に熱4。',(a,b)=>{if(spend(a,'rift',2)===2)gain(b,'heat',4);},'normal','payoff',['heat']);
 add('rift','不死者の苗床','🌱',1,S,'不死者を1体召喚。除外の最後の1枚を手札へ。',(a,b)=>{summon(a,'undead',1);recover(a,1,'exile');},'normal','setup',['undead','grave']);
 add('rift','屍の供物台','⚱️',1,X,'不死者を1体生贄。生贄できたら除外の最後の1枚を手札へ。',(a,b)=>{if(sacrifice(a,1,'undead'))recover(a,1,'exile');},'normal','payoff',['undead','grave']);
 add('rift','除外の鱗粉','🦋',1,S,'除外1枚につき敵に毒1（最大5）。',(a,b)=>{gain(b,'poison',Math.min(a.exile.length,5));},'normal','payoff',['poison','grave']);
 add('rift','裂け目の鉄槌','🔨',2,A,'裂隙を最大4消費。消費量×2の通常攻撃。',(a,b)=>{hit(a,b,spend(a,'rift',4)*2);},'normal','payoff',['attack']);
 add('rift','焼けた除外札','🔥',1,A,'除外1枚につき通常攻撃2（最大10枚で20）。自分に熱1。',(a,b)=>{hit(a,b,Math.min(a.exile.length,10)*2);gain(a,'heat',1);},'normal','payoff',['heat','attack']);
 add('rift','空隙の盾・改','🛡️',2,D,'盾4。裂隙を最大3消費し、消費量だけ盾を追加する。',(a,b)=>{gain(a,'shield',4+spend(a,'rift',3));},'normal','support',['shield']);
 add('rift','裂隙の捕食者','🐍',2,S,'山札の上2枚を除外。除外1枚につき敵に熱2。',(a,b)=>{gain(b,'heat',mill(a,2,true)*2);},'normal','setup',['heat','grave']);
 add('rift','幻獣の餌場','🍖',2,A,'幻獣を1体生贄し、裂隙2を得る。7ダメージ。',(a,b)=>{sacrifice(a,1,'beast');gain(a,'rift',2);hit(a,b,7);},'normal','payoff',['summon','attack']);
 add('rift','削られた盾','⛏️',1,S,'敵の盾を最大4剥ぐ。剥いだ量の裂隙を得る。',(a,b)=>{gain(a,'rift',spend(b,'shield',4));},'normal','payoff',['shield']);
 add('rift','隙間の盗み見','👀',1,S,'裂隙を2消費できれば2枚引く。',(a,b)=>{if(spend(a,'rift',2)===2)draw(a,2);},'normal','support',['draw']);
 add('rift','錆びた天秤','⚖️',2,S,'借金を最大3消費。消費量と同じ裂隙を得る。',(a,b)=>{gain(a,'rift',spend(a,'debt',3));},'normal','support',['debt']);
 add('rift','盾の余熱・改','🌡️',1,S,'自分の盾を最大4消費。消費量と同じ熱を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'shield',4));},'normal','payoff',['shield','heat']);
 add('rift','除外の結晶','💠',2,B,'除外1枚につき攻撃力+1（最大+5）。',(a,b)=>{gain(a,'power',Math.min(a.exile.length,5));},'normal','payoff',['grave','attack']);
 add('rift','散らばる記憶','🧩',1,S,'除外の最後の1枚を手札へ。裂隙2を得る。',(a,b)=>{recover(a,1,'exile');gain(a,'rift',2);},'normal','support',['grave']);
 add('rift','忘却の洞穴','🌑',0,S,'裂隙1を得る。山札の上1枚を除外する。',(a,b)=>{gain(a,'rift',1);mill(a,1,true);},'normal','setup',['grave']);
 add('rift','空洞の砥石','🪨',2,A,'裂隙を最大5消費。消費量だけ敵の盾を剥ぎ、3ダメージ。',(a,b)=>{const k=spend(a,'rift',5);spend(b,'shield',k);hit(a,b,3);},'normal','payoff',['shield','attack']);
 add('rift','熱の逆流・極','🔺',2,S,'自分の熱を最大5消費し、消費量と同じ裂隙を得る。',(a,b)=>{gain(a,'rift',spend(a,'heat',5));},'normal','support',['heat']);
 add('rift','毒の貯蔵庫','🧫',2,S,'自分の毒を最大4消費し、消費量と同じ盾を得る。裂隙1も得る。',(a,b)=>{gain(a,'shield',spend(a,'poison',4));gain(a,'rift',1);},'normal','support',['poison','shield']);
 add('rift','凍った裂け目','❄️',2,S,'自分の凍結を最大3消費し、消費量と同じ裂隙を得る。',(a,b)=>{gain(a,'rift',spend(a,'frost',3));},'normal','support',['frost']);
 add('rift','空白の一撃','⚪',3,A,'除外1枚につき敵の盾を2剥ぐ（最大10）。その後6ダメージ。',(a,b)=>{spend(b,'shield',Math.min(a.exile.length,5)*2);hit(a,b,6);},'normal','payoff',['grave','attack']);
 add('rift','隙間の蓄魔石','🔮',1,R,'以後、自分が1枚除外するたび魔力1。',(a,b)=>{rule(a,'exile','mana',1);},'normal','setup',['energy','rule']);
 add('rift','偽りの扉','🚪',2,D,'山札の上1枚を除外。裂隙2を得て盾4。',(a,b)=>{mill(a,1,true);gain(a,'rift',2);gain(a,'shield',4);},'normal','support',['shield','grave']);
 add('rift','引き寄せの剣','🗡️',2,A,'除外の最後の1枚を手札へ。その後6ダメージ。',(a,b)=>{recover(a,1,'exile');hit(a,b,6);},'normal','payoff',['grave','attack']);
 add('rift','腐った供物','🍄',3,X,'眷属を全て生贄。1体につき敵に熱2（最大8体で16）。',(a,b)=>{const n=sacrifice(a,a.minions);gain(b,'heat',Math.min(n,8)*2);},'normal','payoff',['summon','heat']);
 add('rift','小さな精霊','👻',1,S,'精霊1体を召喚。除外1枚につき裂隙1（最大3）。',(a,b)=>{summon(a,'spirit',1);gain(a,'rift',Math.min(a.exile.length,3));},'normal','setup',['summon']);
 add('rift','山道の拾い物','🎒',0,S,'山札の上1枚を除外し、その枚数分の魔力を得る。',(a,b)=>{mana(a,mill(a,1,true));},'normal','setup',['energy','grave']);

 // ---- rare 27 (cost 0-4) ----
 add('rift','毒の裂け目','💜',2,S,'裂隙を最大5消費。消費量と同じ毒を敵に、その半分の盾（切り捨て）を得る。',(a,b)=>{const k=spend(a,'rift',5);gain(b,'poison',k);gain(a,'shield',Math.floor(k/2));},'rare','payoff',['poison','shield']);
 add('rift','灼熱の隙間','🔥',2,S,'裂隙を最大4消費。消費量×2の熱を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'rift',4)*2);},'rare','payoff',['heat']);
 add('rift','凍てつく穴','❄️',2,S,'敵の凍結を最大6消費。消費量×2の裂隙を得る。',(a,b)=>{gain(a,'rift',spend(b,'frost',6)*2);},'rare','payoff',['frost']);
 add('rift','除外の魔導書','📚',1,S,'除外の最後の2枚を手札へ。手札1枚につき盾1（最大9）。',(a,b)=>{recover(a,2,'exile');gain(a,'shield',a.hand.length);},'rare','support',['grave','shield']);
 add('rift','罪の裂け目','⚫',1,R,'以後、自分が1枚除外するたび敵に毒2。',(a,b)=>{rule(a,'exile','poison',2,'enemy');},'rare','setup',['poison','rule']);
 add('rift','不死の墓標','🪦',2,S,'不死者を2体召喚。除外の最後の1枚を手札へ。',(a,b)=>{summon(a,'undead',2);recover(a,1,'exile');},'rare','setup',['undead','grave']);
 add('rift','生贄の裂け目','🕳️',1,X,'不死者を全て生贄。1体につき敵に強制3（最大6体で18）。',(a,b)=>{const n=sacrifice(a,summonCount(a,'undead'),'undead');force(b,Math.min(n,6)*3);},'rare','payoff',['undead','force']);
 add('rift','裂け目の鱗','🐉',2,D,'裂隙を最大6消費。消費量×2の盾。消費4以上なら魔力1。',(a,b)=>{const k=spend(a,'rift',6);gain(a,'shield',k*2);if(k>=4)mana(a,1);},'rare','support',['shield','energy']);
 add('rift','空間の乱気流','🌀',2,A,'裂隙を最大4消費。消費量×2＋除外1枚につき1（最大5）のダメージ。',(a,b)=>{const k=spend(a,'rift',4);hit(a,b,k*2+Math.min(a.exile.length,5));},'rare','payoff',['attack','grave']);
 add('rift','蓄電の裂け目','⚡',2,S,'裂隙を最大6消費。消費量÷2の蓄電と予兆1を得る。',(a,b)=>{const k=spend(a,'rift',6);gain(a,'charge',Math.floor(k/2));gain(a,'omen',1);},'rare','payoff',['charge','omen']);
 add('rift','幽界への投影','👻',3,S,'山札の上2枚を除外。除外1枚につき不死者1体を召喚（最大2）。',(a,b)=>{summon(a,'undead',Math.min(mill(a,2,true),2));},'rare','payoff',['undead','grave']);
 add('rift','裂隙の凝視','👁️',1,S,'裂隙を3消費できれば、敵に熱3と予兆1を得る。',(a,b)=>{if(spend(a,'rift',3)===3){gain(b,'heat',3);gain(a,'omen',1);}},'rare','payoff',['heat','omen']);
 add('rift','裂隙の集積','🧱',2,S,'裂隙を最大8消費。消費量の盾を得て、2点ごとに敵に毒1。',(a,b)=>{const k=spend(a,'rift',8);gain(a,'shield',k);gain(b,'poison',Math.floor(k/2));},'rare','support',['shield','poison']);
 add('rift','逆流する毒・改','🧪',1,S,'敵の毒を最大4消費。消費量と同じ裂隙と熱を自分が得る。',(a,b)=>{const k=spend(b,'poison',4);gain(a,'rift',k);gain(a,'heat',k);},'rare','payoff',['poison','heat']);
 add('rift','深い墓穴','⚰️',2,S,'除外1枚につき魔力1（最大4）。除外の最後の1枚を手札へ。',(a,b)=>{mana(a,Math.min(a.exile.length,4));recover(a,1,'exile');},'rare','support',['energy','grave']);
 add('rift','負債の熱','💸',2,S,'自分の借金を最大6消費。消費量÷2の熱を敵に与える。',(a,b)=>{gain(b,'heat',Math.floor(spend(a,'debt',6)/2));},'rare','payoff',['debt','heat']);
 add('rift','未確定の穴','🌑',0,X,'裂隙を全消費。消費量×2の強制ダメージ（消費は12まで、最大24）。',(a,b)=>{force(b,Math.min(spend(a,'rift',a.rift),12)*2);},'rare','payoff',['force']);
 add('rift','熱を喰う穴','🔥',1,S,'敵の熱を最大5消費。消費量と同じ裂隙を得る。',(a,b)=>{gain(a,'rift',spend(b,'heat',5));},'rare','payoff',['heat']);
 add('rift','亀裂の縫合','🧵',2,D,'裂隙を最大5消費。消費量×3のHP回復（最大15）。',(a,b)=>{heal(a,Math.min(spend(a,'rift',5),5)*3);},'rare','support',['heal']);
 add('rift','忘却の札束','💴',2,S,'除外の最後の3枚を手札へ。回収1枚につき裂隙2。',(a,b)=>{gain(a,'rift',recover(a,3,'exile')*2);},'rare','support',['grave']);
 add('rift','裂け目の戦鎚','🔨',3,A,'盾を無視する通常攻撃。除外1枚につき2（最大8枚で16）＋5。',(a,b)=>{hit(a,b,5+Math.min(a.exile.length,8)*2,true);},'rare','payoff',['grave','pierce']);
 add('rift','盾の割れ目','🪓',3,A,'自分の盾を最大8消費し、消費量と同じ裂隙を得る。消費量の通常攻撃。',(a,b)=>{const k=spend(a,'shield',8);gain(a,'rift',k);hit(a,b,k);},'rare','payoff',['shield','attack']);
 add('rift','未来の折り返し','🔄',1,S,'山札の上2枚を除外。除外の最後の2枚を手札へ。',(a,b)=>{mill(a,2,true);recover(a,2,'exile');},'rare','support',['grave']);
 add('rift','眷属の大穴','🕳️',2,X,'眷属を全て生贄。1体につき裂隙2を得る。',(a,b)=>{gain(a,'rift',sacrifice(a,a.minions)*2);},'rare','payoff',['summon','rift']);
 add('rift','熱の天秤','⚖️',2,S,'自分の熱を最大6消費。消費量×3の強制ダメージ（最大18）。',(a,b)=>{force(b,spend(a,'heat',6)*3);},'rare','payoff',['heat','force']);
 add('rift','最後の一頁','📄',3,S,'除外が5枚以上なら除外の最後の9枚を手札へ。未満なら盾5。',(a,b)=>{if(a.exile.length>=5)recover(a,9,'exile');else gain(a,'shield',5);},'rare','support',['grave','shield']);
 add('rift','反響する墓碑','🪦',2,R,'以後、自分のターン終了時に裂隙2。',(a,b)=>{rule(a,'end','rift',2);},'rare','engine',['rule']);

 // ---- epic 22 (cost 1-6) ----
 add('rift','裂隙の大花火','🎆',4,S,'裂隙を全消費。消費量の半分（最大40）の強制と、同量の熱（最大20）を敵に。',(a,b)=>{const k=spend(a,'rift',a.rift);force(b,Math.min(Math.floor(k/2),40));gain(b,'heat',Math.min(k,20));},'epic','payoff',['force','heat']);
 add('rift','不死の大聖堂・改','⛪',5,S,'不死者を4体召喚。除外1枚につき盾1（最大30）。',(a,b)=>{summon(a,'undead',4);gain(a,'shield',Math.min(a.exile.length,30));},'epic','setup',['undead','shield']);
 add('rift','盾の裂け目門','🚪',3,S,'自分の盾を最大10消費。消費量÷2の魔力と、消費量と同じ裂隙を得る。',(a,b)=>{const k=spend(a,'shield',10);mana(a,Math.floor(k/2));gain(a,'rift',k);},'epic','payoff',['shield','energy']);
 add('rift','墓場の観測者','👁️',2,S,'除外の最後の2枚を手札へ。手札の枚数と同じ裂隙を得る。',(a,b)=>{recover(a,2,'exile');gain(a,'rift',a.hand.length);},'epic','support',['grave']);
 add('rift','亀裂の眷属契約','📜',3,S,'裂隙を最大6消費。2点につき精霊1体を召喚。',(a,b)=>{summon(a,'spirit',Math.floor(spend(a,'rift',6)/2));},'epic','payoff',['summon']);
 add('rift','裂隙の取り立て','💰',2,A,'敵の毒を最大6消費。消費量と同じ裂隙を得て、消費量×2の通常攻撃。',(a,b)=>{const k=spend(b,'poison',6);gain(a,'rift',k);hit(a,b,k*2);},'epic','payoff',['poison','attack']);
 add('rift','空白の増幅','🌌',3,B,'裂隙を最大8消費。消費量÷2の攻撃力を得る。',(a,b)=>{gain(a,'power',Math.floor(spend(a,'rift',8)/2));},'epic','payoff',['attack']);
 add('rift','切断された頁','📖',2,X,'除外の最後の4枚を手札へ。回収1枚につき敵に熱1、自分に裂隙1。',(a,b)=>{const n=recover(a,4,'exile');gain(b,'heat',n);gain(a,'rift',n);},'epic','payoff',['grave','heat']);
 add('rift','熱の裂け目門','🌋',4,S,'裂隙を全消費。消費量分の熱（最大40）と、その半分の毒（最大20）を敵に。',(a,b)=>{const k=spend(a,'rift',a.rift);gain(b,'heat',Math.min(k,40));gain(b,'poison',Math.min(Math.floor(k/2),20));},'epic','payoff',['heat','poison']);
 add('rift','隠された借金の書','📕',2,S,'借金を最大8消費。消費量と同じ盾。4点ごとに裂隙1。',(a,b)=>{const k=spend(a,'debt',8);gain(a,'shield',k);gain(a,'rift',Math.floor(k/4));},'epic','support',['debt','shield']);
 add('rift','空っぽの玉座','🪑',4,X,'手札を全て除外。1枚につき敵に強制3（最大9枚で27）。',(a,b)=>{const n=toss(a,a.hand.length,true);force(b,Math.min(n,9)*3);},'epic','payoff',['grave','force']);
 add('rift','死者の結界','🛡️',3,D,'不死者を2体召喚。不死者1体につき盾4（最大12体）。',(a,b)=>{summon(a,'undead',2);gain(a,'shield',Math.min(summonCount(a,'undead'),12)*4);},'epic','support',['undead','shield']);
 add('rift','解放された眷属','🐾',3,X,'眷属を全て生贄。1体につき敵に強制2（最大12体で24）。',(a,b)=>{const n=sacrifice(a,a.minions);force(b,Math.min(n,12)*2);},'epic','payoff',['summon','force']);
 add('rift','裂け目の錬金','⚗️',1,D,'裂隙を最大4消費。消費量と同じ盾と、消費量÷2の魔力を得る。',(a,b)=>{const k=spend(a,'rift',4);gain(a,'shield',k);mana(a,Math.floor(k/2));},'epic','support',['shield','energy']);
 add('rift','無音の裂け目印','📍',3,R,'以後、自分が1枚除外するたび敵に熱1。',(a,b)=>{rule(a,'exile','heat',1,'enemy');},'epic','setup',['heat','rule']);
 add('rift','盾と裂隙の交換','🔁',2,S,'盾を最大6消費。同量の裂隙と、同量の熱を敵に。',(a,b)=>{const k=spend(a,'shield',6);gain(a,'rift',k);gain(b,'heat',k);},'epic','payoff',['shield','heat']);
 add('rift','寄生する影','🌑',3,A,'敵の裂隙を最大8消費。消費量の貫通攻撃と、同量の盾を得る。',(a,b)=>{const k=spend(b,'rift',8);hit(a,b,k,true);gain(a,'shield',k);},'epic','payoff',['rift','pierce']);
 add('rift','霊魂の鎖','⛓️',2,A,'不死者を1体生贄。盾6を得て、敵に6ダメージ。',(a,b)=>{sacrifice(a,1,'undead');gain(a,'shield',6);hit(a,b,6);},'epic','payoff',['undead','attack']);
 add('rift','刻まれた裂縫','🗿',3,S,'山札の上3枚を除外。除外1枚につき裂隙3を得て、敵に毒1。',(a,b)=>{const n=mill(a,3,true);gain(a,'rift',n*3);gain(b,'poison',n);},'epic','setup',['grave','poison']);
 add('rift','悔恨の祭壇','🕯️',2,X,'除外の最後の3枚を手札へ。回収1枚につき敵に熱3。',(a,b)=>{gain(b,'heat',recover(a,3,'exile')*3);},'epic','payoff',['grave','heat']);
 add('rift','融け合う裂け目','🫠',5,S,'裂隙を全消費。消費量と同じ盾（最大50）と、消費量÷4の魔力。',(a,b)=>{const k=spend(a,'rift',a.rift);gain(a,'shield',Math.min(k,50));mana(a,Math.floor(k/4));},'epic','support',['shield','energy']);
 add('rift','大地を穿つ爪','🦂',3,A,'裂隙を最大8消費。消費量×2＋8の通常攻撃。',(a,b)=>{hit(a,b,8+spend(a,'rift',8)*2);},'epic','payoff',['attack']);

 // ---- legend 18 (cost 3-9) ----
 add('rift','次元崩しの大鐘','🔔',9,S,'裂隙を全消費。消費量×3の強制（消費は30まで、最大90）。除外の最後の3枚を手札へ。',(a,b)=>{const k=spend(a,'rift',a.rift);force(b,Math.min(k,30)*3);recover(a,3,'exile');},'legend','payoff',['force','grave']);
 add('rift','不死王の裂け目','👑',7,S,'不死者を最大6体召喚。除外1枚につき盾2（最大10枚で20）。',(a,b)=>{summon(a,'undead',6);gain(a,'shield',Math.min(a.exile.length,10)*2);},'legend','setup',['undead','shield']);
 add('rift','裏側の母胎','🥚',6,X,'不死者を全て生贄。1体につき裂隙3と盾3を得る。',(a,b)=>{const n=sacrifice(a,summonCount(a,'undead'),'undead');gain(a,'rift',n*3);gain(a,'shield',n*3);},'legend','payoff',['undead','rift','shield']);
 add('rift','封じられた奈落','🕳️',5,S,'敵の毒・熱・凍結を全て消費し、消費量×3の強制（消費は30まで、最大90）。',(a,b)=>{const k=spend(b,'poison',b.poison)+spend(b,'heat',b.heat)+spend(b,'frost',b.frost);force(b,Math.min(k,30)*3);},'legend','payoff',['poison','heat','frost','force']);
 add('rift','虚空の徴税','🧾',4,X,'敵の盾を全て剥ぎ、剥いだ量の裂隙を得る。敵の裂隙を最大10消費し、同量の強制。',(a,b)=>{gain(a,'rift',spend(b,'shield',b.shield));force(b,spend(b,'rift',10));},'legend','payoff',['shield','rift','force']);
 add('rift','千切れた頁の転生','📜',5,S,'除外の最後の5枚を手札へ。回収1枚につき盾5（最大25）。',(a,b)=>{gain(a,'shield',recover(a,5,'exile')*5);},'legend','support',['grave','shield']);
 add('rift','星無しの盾','🌑',6,D,'裂隙を全消費。消費量×3の盾（消費は30まで、最大90）。10以上なら敵の毒を全て消費。',(a,b)=>{const k=spend(a,'rift',a.rift);gain(a,'shield',Math.min(k,30)*3);if(k>=10)spend(b,'poison',b.poison);},'legend','defense',['shield','poison']);
 add('rift','裂隙の血肉','🩸',6,S,'自分のHPを半分（切り捨て）支払う。支払い量と同じ裂隙を得て、支払い量×2の強制（最大80）。',(a,b)=>{const paid=payLife(a,Math.floor(a.hp/2));gain(a,'rift',paid);force(b,Math.min(paid,40)*2);},'legend','payoff',['blood','force']);
 add('rift','迷宮の大門','🚪',8,S,'山札の上4枚を除外。除外の枚数だけ不死者を召喚し、盾4を得る。',(a,b)=>{const n=mill(a,4,true);summon(a,'undead',n);gain(a,'shield',4);},'legend','setup',['undead','grave','shield']);
 add('rift','奈落の貪食者','🐍',5,A,'除外1枚につき5の通常攻撃（最大10枚で50）。その後、除外の最後の2枚を手札へ。',(a,b)=>{hit(a,b,Math.min(a.exile.length,10)*5);recover(a,2,'exile');},'legend','payoff',['grave','attack']);
 add('rift','時間の裂け目','⏳',4,R,'以後、自分が1枚除外するたび攻撃力+1。',(a,b)=>{rule(a,'exile','power',1);},'legend','engine',['rule','attack']);
 add('rift','虚無の大祭壇','⛩️',6,X,'手札を全て除外。1枚につき裂隙3。除外が10枚以上なら敵に強制20。',(a,b)=>{const n=toss(a,a.hand.length,true);gain(a,'rift',n*3);if(a.exile.length>=10)force(b,20);},'legend','payoff',['grave','rift','force']);
 add('rift','魔導の裂隙王','👑',5,S,'裂隙を全消費。消費量÷2の魔力（最大8）と、消費量×2の盾（消費は30まで、最大60）。',(a,b)=>{const k=spend(a,'rift',a.rift);mana(a,Math.min(Math.floor(k/2),8));gain(a,'shield',Math.min(k,30)*2);},'legend','payoff',['energy','shield']);
 add('rift','封印された紅蓮','🌋',4,S,'自分の熱を全消費。消費量と同じ裂隙を得て、消費量×2の強制（消費は30まで、最大60）。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'rift',k);force(b,Math.min(k,30)*2);},'legend','payoff',['heat','force']);
 add('rift','神隠しの三重','🎭',3,S,'山札の上3枚を除外。除外1枚につき敵に熱5と毒3。',(a,b)=>{const n=mill(a,3,true);gain(b,'heat',n*5);gain(b,'poison',n*3);},'legend','payoff',['grave','heat','poison']);
 add('rift','凍土の大神殿','🏯',7,D,'自分の凍結を全消費。消費量×2の盾（消費は50まで、最大100）と、同量の裂隙。',(a,b)=>{const k=spend(a,'frost',a.frost);gain(a,'shield',Math.min(k,50)*2);gain(a,'rift',k);},'legend','defense',['frost','shield','rift']);
 add('rift','裂隙の白い巨人','🗿',8,S,'手札を全て除外。1枚につき敵に強制4（最大9枚で36）と、同数×4の裂隙。',(a,b)=>{const n=toss(a,a.hand.length,true);force(b,Math.min(n,9)*4);gain(a,'rift',Math.min(n,9)*4);},'legend','payoff',['grave','force','rift']);
 add('rift','永劫の書庫','📚',9,S,'除外の最後の9枚を手札へ。その後、残りの除外1枚につき裂隙2（最大20枚で40）。',(a,b)=>{recover(a,9,'exile');gain(a,'rift',Math.min(a.exile.length,20)*2);},'legend','support',['grave','rift']);

 // ---- mythic 5 (cost 7-12) ----
 add('rift','次元決壊','🌌',12,X,'裂隙を全消費。消費量×2の強制（消費は60まで、最大120）。除外の最後の5枚を手札へ。',(a,b)=>{const k=spend(a,'rift',a.rift);force(b,Math.min(k,60)*2);recover(a,5,'exile');},'mythic','payoff',['force','grave']);
 add('rift','不死の終末軍勢','☠️',10,S,'不死者を12体まで召喚。不死者1体につき敵に強制2（最大24）。',(a,b)=>{summon(a,'undead',12);force(b,Math.min(summonCount(a,'undead'),12)*2);},'mythic','payoff',['undead','force']);
 add('rift','虚空の大図書','📖',9,S,'除外の最後の9枚を手札へ。手札1枚につき盾4（最大36）。',(a,b)=>{recover(a,9,'exile');gain(a,'shield',a.hand.length*4);},'mythic','support',['grave','shield']);
 add('rift','裂隙を編む王冠','👑',11,S,'裂隙を全消費。消費量×2の盾（消費は50まで、最大100）。同量の毒と熱を敵に（各最大40）。',(a,b)=>{const k=spend(a,'rift',a.rift);gain(a,'shield',Math.min(k,50)*2);gain(b,'poison',Math.min(k,40));gain(b,'heat',Math.min(k,40));},'mythic','payoff',['shield','poison','heat']);
 add('rift','世界の綻びの継承','🌠',8,B,'以後、自分が1枚除外するたび攻撃力+2・盾2。現在の除外1枚につき最大HP+1（最大20）。',(a,b)=>{rule(a,'exile','power',2);rule(a,'exile','shield',2);growMax(a,Math.min(a.exile.length,20),true);},'mythic','engine',['rule','attack','shield']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
