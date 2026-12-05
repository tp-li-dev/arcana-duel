/* 百花繚乱篇 cards-w-charge-2: 100 cards (theme charge, edition 'wave').
 * 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し（蓄電を魔力/熱/盾/予兆/毒/負債に変換、放電のタイミング制御）。
 * 構成: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5.
 * Only CONTRACT.md helpers (gain, spend, hit, force, heal, summon, draw, mana, rule). No recursion, no new fields.
 * Every variable term is capped in the description. Fixed damage per card stays <=120.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('charge','蓄電の小瓶','🧴',0,S,'蓄電2を得る。魔力1を得る。',(a)=>{gain(a,'charge',2);mana(a,1);},'normal','setup',['energy']);
 add('charge','火花の受け皿','🥄',1,B,'蓄電3を得る。自分に熱1。',(a)=>{gain(a,'charge',3);gain(a,'heat',1);},'normal','setup',['heat']);
 add('charge','霜を蓄える','🧊',1,D,'自分に凍結2と蓄電2を得て、盾4。',(a)=>{gain(a,'frost',2);gain(a,'charge',2);gain(a,'shield',4);},'normal','setup',['frost','shield']);
 add('charge','予兆の導線','〰️',1,S,'蓄電を最大2消費し、消費量の2倍の予兆を得る。',(a)=>{gain(a,'omen',spend(a,'charge',2)*2);},'normal','support',['omen']);
 add('charge','火花の一閃','⚡',1,A,'蓄電を最大2消費し、消費量×3＋2ダメージ。',(a,b)=>{hit(a,b,2+spend(a,'charge',2)*3);},'normal','payoff',['attack']);
 add('charge','熱の変換器','♨️',2,S,'自分の熱を最大4消費し、消費量の蓄電を得る。',(a)=>{gain(a,'charge',spend(a,'heat',4));},'normal','support',['heat']);
 add('charge','魔力の充電','🔋',0,B,'魔力を最大2消費し、消費量×2の蓄電を得る。',(a)=>{const n=Math.min(2,a.energy);mana(a,-n);gain(a,'charge',n*2);},'normal','setup',['energy']);
 add('charge','盾の帯電','🛡️',2,D,'盾を最大6消費し、消費量の半分（切り捨て）の蓄電を得る。',(a)=>{gain(a,'charge',Math.floor(spend(a,'shield',6)/2));},'normal','support',['shield']);
 add('charge','静電の囁き','🕸️',1,S,'蓄電を最大3消費し、消費量と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'charge',3));},'normal','setup',['poison']);
 add('charge','負荷の分配','⚖️',1,S,'蓄電3を得て、自分に負債1。',(a)=>{gain(a,'charge',3);gain(a,'debt',1);},'normal','setup',['debt']);
 add('charge','充電の呼吸','🌬️',0,S,'蓄電1を得て、1枚引く。',(a)=>{gain(a,'charge',1);draw(a,1);},'normal','setup',['draw']);
 add('charge','漏れ出た電気','💧',1,S,'蓄電を最大3消費し、消費量の2倍HP回復。',(a)=>{heal(a,spend(a,'charge',3)*2);},'normal','support',['heal']);
 add('charge','絶縁の結界','🧱',2,D,'自分の蓄電を最大4消費し、消費量×2の盾。',(a)=>{gain(a,'shield',spend(a,'charge',4)*2);},'normal','support',['shield']);
 add('charge','電位差の罠','🪤',2,S,'敵の蓄電を最大4消費し、消費量の蓄電を自分に得る。',(a,b)=>{gain(a,'charge',spend(b,'charge',4));},'normal','payoff',['charge']);
 add('charge','凍てつく放電','❄️',2,A,'蓄電を最大3消費し、消費量×2＋敵の凍結（最大6）のダメージ。',(a,b)=>{const n=spend(a,'charge',3);hit(a,b,n*2+Math.min(6,b.frost));},'normal','payoff',['frost','attack']);
 add('charge','熱電の鞭','🔥',2,A,'自分の熱を最大4消費し、消費量×2＋3ダメージ。',(a,b)=>{hit(a,b,3+spend(a,'heat',4)*2);},'normal','payoff',['heat','attack']);
 add('charge','予告された雷','⏳',2,S,'以後、ターン開始時に蓄電2。',(a)=>{rule(a,'start','charge',2);},'normal','setup',['rule']);
 add('charge','雷の見張り','🌙',2,S,'以後、ターン終了時に蓄電1。',(a)=>{rule(a,'end','charge',1);},'normal','setup',['rule']);
 add('charge','蓄電交換所','🏪',1,S,'蓄電を最大2消費し、消費量だけ魔力を得る。',(a)=>{mana(a,spend(a,'charge',2));},'normal','support',['energy']);
 add('charge','盾の放電','🌀',2,D,'盾3。蓄電を最大3消費し、消費量だけ敵の盾を剥ぐ。',(a,b)=>{gain(a,'shield',3);spend(b,'shield',spend(a,'charge',3));},'normal','payoff',['shield']);
 add('charge','電光の召喚','📡',2,S,'蓄電2を得て、精霊1体を召喚。',(a)=>{gain(a,'charge',2);summon(a,'spirit',1);},'normal','setup',['summon']);
 add('charge','前借りの電池','🔌',1,S,'蓄電4を得て、自分に負債2。',(a)=>{gain(a,'charge',4);gain(a,'debt',2);},'normal','setup',['debt']);
 add('charge','過充電の警告','⚠️',3,S,'蓄電6を得て、自分に熱2。',(a)=>{gain(a,'charge',6);gain(a,'heat',2);},'normal','setup',['heat']);
 add('charge','火花の盾','🔰',3,D,'蓄電を最大4消費し、消費量＋2の盾を得る。',(a)=>{gain(a,'shield',spend(a,'charge',4)+2);},'normal','support',['shield']);
 add('charge','雷雨の小瓶','🧪',3,A,'蓄電を最大5消費し、消費量×2ダメージ。自分に毒1。',(a,b)=>{hit(a,b,spend(a,'charge',5)*2);gain(a,'poison',1);},'normal','payoff',['poison','attack']);
 add('charge','霧の電気','🌫️',1,S,'自分の凍結を最大3消費し、消費量の蓄電を得る。',(a)=>{gain(a,'charge',spend(a,'frost',3));},'normal','support',['frost']);
 add('charge','感電の矢','🏹',1,A,'敵に毒2。蓄電を最大2消費し、消費量×2ダメージ。',(a,b)=>{gain(b,'poison',2);hit(a,b,spend(a,'charge',2)*2);},'normal','payoff',['poison','attack']);
 add('charge','負の雷光','🌑',2,S,'自分の負債を最大3消費し、消費量の蓄電を得る。',(a)=>{gain(a,'charge',spend(a,'debt',3));},'normal','support',['debt']);

 // ---- rare 27 (cost 0-4) ----
 add('charge','魔力の予告状','📜',2,S,'以後、ターン開始時に魔力2。',(a)=>{rule(a,'start','mana',2);},'rare','setup',['energy','rule']);
 add('charge','時限の放電','⏱️',2,S,'以後、ターン終了時に敵へ強制2ダメージ。',(a,b)=>{rule(a,'end','force',2,'enemy');},'rare','payoff',['rule','force']);
 add('charge','雷の遅延','🕰️',3,S,'以後、ターン終了時に蓄電2。自分に熱1。',(a)=>{rule(a,'end','charge',2);gain(a,'heat',1);},'rare','setup',['rule','heat']);
 add('charge','絶縁の守り','🧤',2,D,'自分の凍結を最大4消費し、消費量の盾と同量の蓄電を得る。',(a)=>{const n=spend(a,'frost',4);gain(a,'shield',n);gain(a,'charge',n);},'rare','support',['frost','shield']);
 add('charge','予兆の充電','🔮',2,S,'予兆を最大4消費し、消費量の蓄電を得る。',(a)=>{gain(a,'charge',spend(a,'omen',4));},'rare','support',['omen']);
 add('charge','予兆の雷撃','⚡',2,A,'予兆を最大5消費し、消費量×3ダメージ。蓄電2を得る。',(a,b)=>{hit(a,b,spend(a,'omen',5)*3);gain(a,'charge',2);},'rare','payoff',['omen','attack']);
 add('charge','電熱の押し付け','♨️',1,S,'蓄電を最大4消費し、消費量の熱を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'charge',4));},'rare','setup',['heat']);
 add('charge','押し付けの電池','🔋',2,S,'蓄電3を得て、敵に負債2。',(a,b)=>{gain(a,'charge',3);gain(b,'debt',2);},'rare','setup',['debt']);
 add('charge','魔力の放流','💠',3,S,'蓄電を最大6消費し、消費量の魔力を得て1枚引く。',(a)=>{mana(a,spend(a,'charge',6));draw(a,1);},'rare','payoff',['energy','draw']);
 add('charge','盾の逆流・改','🌊',2,D,'自分の盾を最大5消費し、消費量の強制ダメージを敵に与える。',(a,b)=>{force(b,spend(a,'shield',5));},'rare','payoff',['shield','force']);
 add('charge','熱の預金','🏦',2,S,'自分の熱を最大5消費し、消費量と同量の蓄電と盾を得る。',(a)=>{const n=spend(a,'heat',5);gain(a,'charge',n);gain(a,'shield',n);},'rare','support',['heat','shield']);
 add('charge','過電の鎖','⛓️',3,A,'蓄電を最大8消費し、消費量×3/2（切り捨て）ダメージ。',(a,b)=>{hit(a,b,Math.floor(spend(a,'charge',8)*3/2));},'rare','payoff',['attack']);
 add('charge','稲光の代償','🩸',1,S,'自分のHPを2支払う（1未満にはならない）。支払った量×2の蓄電を得る。',(a)=>{gain(a,'charge',payLife(a,2)*2);},'rare','support',['lifecost','charge']);
 add('charge','摩擦の再来','🧵',2,S,'以後、カードを使うたび蓄電1。',(a)=>{rule(a,'card','charge',1);},'rare','setup',['rule']);
 add('charge','敵の蓄電を抜く','🕳️',3,S,'敵の蓄電を最大6消費し、消費量×2の強制ダメージ。',(a,b)=>{force(b,spend(b,'charge',6)*2);},'rare','payoff',['force']);
 add('charge','充電の一息','☕',2,S,'蓄電を最大6消費し、消費量の半分（切り捨て）の盾を得る。',(a)=>{gain(a,'shield',Math.floor(spend(a,'charge',6)/2));},'rare','support',['shield']);
 add('charge','幻獣と電流','🐎',3,S,'幻獣1体を召喚。蓄電3を得る。',(a)=>{summon(a,'beast',1);gain(a,'charge',3);},'rare','setup',['summon']);
 add('charge','充電する亡霊','👻',2,S,'不死者1体を召喚。蓄電2を得る。',(a)=>{summon(a,'undead',1);gain(a,'charge',2);},'rare','setup',['summon']);
 add('charge','竜の帯電','🐲',4,S,'竜1体を召喚。蓄電を最大6消費し、消費量の盾を得る。',(a)=>{summon(a,'dragon',1);gain(a,'shield',spend(a,'charge',6));},'rare','payoff',['summon','shield']);
 add('charge','凍てつく蓄電池','🧊',3,D,'蓄電4を得て、自分に凍結4。',(a)=>{gain(a,'charge',4);gain(a,'frost',4);},'rare','setup',['frost']);
 add('charge','溶断の放電','🔥',2,A,'自分の熱を最大3消費し、消費量×2＋蓄電を最大2消費して×2のダメージ。',(a,b)=>{const h=spend(a,'heat',3);const c=spend(a,'charge',2);hit(a,b,h*2+c*2);},'rare','payoff',['heat','charge','attack']);
 add('charge','毒の吸電','☣️',2,S,'敵の毒を最大3消費し、消費量の蓄電を得る。',(a,b)=>{gain(a,'charge',spend(b,'poison',3));},'rare','support',['poison']);
 add('charge','熱の逆流・真','🌡️',2,S,'敵の熱を最大4消費し、消費量の蓄電を自分に得る。',(a,b)=>{gain(a,'charge',spend(b,'heat',4));},'rare','payoff',['heat']);
 add('charge','盾の残光','🌟',2,D,'以後、ターン終了時に盾2。',(a)=>{rule(a,'end','shield',2);},'rare','setup',['rule','shield']);
 add('charge','落雷の計略','🎯',3,A,'敵の盾を最大8消費し、消費量の貫通ダメージ。',(a,b)=>{hit(a,b,spend(b,'shield',8),true);},'rare','payoff',['shield','pierce']);
 add('charge','共振する豆電球','💡',1,S,'蓄電2を得る。自分の熱を1消費し、消費量だけ蓄電を得る。',(a)=>{gain(a,'charge',2);gain(a,'charge',spend(a,'heat',1));},'rare','setup',['heat']);
 add('charge','雷の交換契約','📝',3,S,'蓄電を最大5消費し、消費量の魔力と同量の盾を得る。',(a)=>{const n=spend(a,'charge',5);mana(a,n);gain(a,'shield',n);},'rare','support',['energy','shield']);

 // ---- epic 22 (cost 1-6) ----
 add('charge','蓄電炉の起動','🏭',4,S,'以後、ターン開始時に蓄電4。自分に熱2。',(a)=>{rule(a,'start','charge',4);gain(a,'heat',2);},'epic','setup',['rule','heat']);
 add('charge','電流の螺旋','🌀',3,D,'蓄電を全消費（最大12）し、消費量の半分（切り捨て）の盾。',(a)=>{gain(a,'shield',Math.floor(spend(a,'charge',12)/2));},'epic','support',['shield']);
 add('charge','放電の黎明','🌅',4,A,'蓄電を最大10消費し、消費量×3ダメージ（最大30）。',(a,b)=>{hit(a,b,spend(a,'charge',10)*3);},'epic','payoff',['attack']);
 add('charge','予兆の共鳴','🔗',4,S,'予兆を最大6消費し、消費量だけ蓄電と魔力を得る。',(a)=>{const n=spend(a,'omen',6);gain(a,'charge',n);mana(a,n);},'epic','support',['omen','energy']);
 add('charge','熱の雷雲','⛈️',4,A,'自分の熱を最大8消費し、消費量×2ダメージ。消費量だけ蓄電を得る。',(a,b)=>{const n=spend(a,'heat',8);hit(a,b,n*2);gain(a,'charge',n);},'epic','payoff',['heat','attack']);
 add('charge','凍結の充電器','❄️',3,S,'自分の凍結を最大6消費し、消費量×2の蓄電を得る。',(a)=>{gain(a,'charge',spend(a,'frost',6)*2);},'epic','support',['frost']);
 add('charge','盾の放電塔','🗼',4,D,'盾を最大10消費し、消費量の強制ダメージ。自分に蓄電3。',(a,b)=>{force(b,spend(a,'shield',10));gain(a,'charge',3);},'epic','payoff',['shield','force']);
 add('charge','時限の雷鳴','⏳',5,S,'以後、ターン終了時に敵へ強制4。蓄電4を得る。',(a,b)=>{rule(a,'end','force',4,'enemy');gain(a,'charge',4);},'epic','payoff',['rule','force']);
 add('charge','負債の放電','💳',3,A,'自分の負債を最大6消費し、消費量×2＋4ダメージ。',(a,b)=>{hit(a,b,4+spend(a,'debt',6)*2);},'epic','payoff',['debt','attack']);
 add('charge','魔力の大回路','⚡',3,S,'魔力を最大4消費し、消費量の蓄電と同量の盾を得る。',(a)=>{const n=Math.min(4,a.energy);mana(a,-n);gain(a,'charge',n);gain(a,'shield',n);},'epic','support',['energy','shield']);
 add('charge','敵の電池を奪う','🔋',4,S,'敵の蓄電を最大20消費し、同量を自分の蓄電に得る。消費量の半分の1ダメージ。',(a,b)=>{const n=spend(b,'charge',20);gain(a,'charge',n);hit(a,b,Math.floor(n/2));},'epic','payoff',['charge']);
 add('charge','過負荷の判決','⚖️',5,A,'蓄電を最大8消費し、消費量×2ダメージ。敵に毒（消費量）。',(a,b)=>{const n=spend(a,'charge',8);hit(a,b,n*2);gain(b,'poison',n);},'epic','payoff',['poison','attack']);
 add('charge','雷の墓標','🪦',4,S,'不死者2体を召喚。蓄電を最大4消費し、消費量だけ敵に負債。',(a,b)=>{summon(a,'undead',2);gain(b,'debt',spend(a,'charge',4));},'epic','setup',['summon','debt']);
 add('charge','充電する竜脈','🌋',5,S,'以後、ターン開始時に蓄電3。竜1体を召喚。',(a)=>{rule(a,'start','charge',3);summon(a,'dragon',1);},'epic','setup',['rule','summon']);
 add('charge','電磁の審問','🧲',4,S,'敵の盾を最大6消費し、消費量の蓄電を得る。',(a,b)=>{gain(a,'charge',spend(b,'shield',6));},'epic','support',['shield']);
 add('charge','雷と炎の誓い','🔥',4,B,'熱3を得る。以後、ターン終了時に蓄電3。',(a)=>{gain(a,'heat',3);rule(a,'end','charge',3);},'epic','setup',['heat','rule']);
 add('charge','一度きりの放電','⚡',5,A,'蓄電を全消費（最大30）し、消費量の貫通ダメージ。',(a,b)=>{hit(a,b,spend(a,'charge',30),true);},'epic','payoff',['pierce','attack']);
 add('charge','予兆の雷鳴','🎆',3,S,'予兆2を得る。以後、ターン開始時に予兆1。',(a)=>{gain(a,'omen',2);rule(a,'start','omen',1);},'epic','setup',['omen','rule']);
 add('charge','蓄電の護符','📿',3,D,'蓄電を最大6消費し、消費量×3/2（切り捨て）の盾を得る。',(a)=>{gain(a,'shield',Math.floor(spend(a,'charge',6)*3/2));},'epic','support',['shield']);
 add('charge','敵に流す電流','📡',2,A,'蓄電を最大4消費し、消費量×2ダメージ。敵に凍結2。',(a,b)=>{hit(a,b,spend(a,'charge',4)*2);gain(b,'frost',2);},'epic','payoff',['frost','attack']);
 add('charge','同調する雷光','🌟',6,S,'蓄電を最大12消費し、消費量の魔力と同量の盾を得る。',(a)=>{const n=spend(a,'charge',12);mana(a,n);gain(a,'shield',n);},'epic','payoff',['energy','shield']);
 add('charge','凍える残光','🌙',2,S,'蓄電を最大4消費し、消費量だけ敵に凍結を与える。',(a,b)=>{gain(b,'frost',spend(a,'charge',4));},'epic','setup',['frost']);

 // ---- legend 18 (cost 3-9) ----
 add('charge','蓄電の大聖堂・改','⛪',6,S,'蓄電を最大15消費し、消費量×2のHP回復（最大30）。',(a)=>{heal(a,Math.min(30,spend(a,'charge',15)*2));},'legend','payoff',['heal']);
 add('charge','雷霆の変換炉','🏭',7,S,'蓄電を最大10、予兆を最大10消費し、消費量合計×2の盾（最大40）。',(a)=>{const n=spend(a,'charge',10)+spend(a,'omen',10);gain(a,'shield',Math.min(40,n*2));},'legend','payoff',['omen','shield']);
 add('charge','時の電磁場','⏳',5,S,'以後、ターン開始時と終了時に蓄電2。',(a)=>{rule(a,'start','charge',2);rule(a,'end','charge',2);},'legend','setup',['rule']);
 add('charge','放電の号砲','🔫',6,A,'蓄電を最大20消費し、消費量×3ダメージ（最大60）。',(a,b)=>{hit(a,b,spend(a,'charge',20)*3);},'legend','payoff',['attack']);
 add('charge','魔力と電流の皇帝','👑',8,S,'魔力を最大10消費し、消費量×3の蓄電を得る。',(a)=>{const n=Math.min(10,a.energy);mana(a,-n);gain(a,'charge',n*3);},'legend','payoff',['energy']);
 add('charge','敵の毒を電流に','🐍',5,S,'敵の毒を最大10消費し、消費量×2の蓄電を得る。',(a,b)=>{gain(a,'charge',spend(b,'poison',10)*2);},'legend','payoff',['poison']);
 add('charge','竜の大放電','🐲',9,X,'竜2体を召喚。蓄電を最大20消費し、消費量×2の強制ダメージ（最大40）。',(a,b)=>{summon(a,'dragon',2);force(b,spend(a,'charge',20)*2);},'legend','payoff',['summon','force']);
 add('charge','凍結を電流に','❄️',4,S,'自分の凍結を最大30消費し、消費量×2の蓄電を得る（最大60）。',(a)=>{gain(a,'charge',spend(a,'frost',30)*2);},'legend','support',['frost']);
 add('charge','負の電池','🖤',5,S,'自分の負債を最大10消費し、消費量の蓄電を得る。消費量と同量の負債を敵に与える。',(a,b)=>{const n=spend(a,'debt',10);gain(a,'charge',n);gain(b,'debt',n);},'legend','payoff',['debt']);
 add('charge','予兆の雷雲','☁️',6,A,'予兆を最大10消費し、消費量×3ダメージ（最大30）。消費量の蓄電を得る。',(a,b)=>{const n=spend(a,'omen',10);hit(a,b,n*3);gain(a,'charge',n);},'legend','payoff',['omen','attack']);
 add('charge','雷撃の螺旋','🌀',4,A,'蓄電を最大6消費し、消費量×4ダメージ（最大24）。',(a,b)=>{hit(a,b,spend(a,'charge',6)*4);},'legend','payoff',['attack']);
 add('charge','充電池の聖域','🏯',7,D,'盾を最大20消費し、消費量の蓄電を得る。',(a)=>{gain(a,'charge',spend(a,'shield',20));},'legend','support',['shield']);
 add('charge','魂の放電','👻',6,A,'自分のHPを5支払う（1未満にはならない）。支払った量×3ダメージ（最大45）。',(a,b)=>{hit(a,b,Math.min(45,payLife(a,5)*3));},'legend','payoff',['lifecost','attack']);
 add('charge','溶ける蓄電器','🫠',5,B,'熱を最大8消費し、消費量×2の蓄電を得る。',(a)=>{gain(a,'charge',spend(a,'heat',8)*2);},'legend','support',['heat']);
 add('charge','雷神の審判','⚖️',8,X,'敵の罪を全て消費（最大30）し、消費量×2の強制ダメージ。自分の蓄電を最大10消費し、消費量の盾。',(a,b)=>{force(b,spend(b,'sin',30)*2);gain(a,'shield',spend(a,'charge',10));},'legend','payoff',['sin','force','shield']);
 add('charge','充電の終幕','🎭',9,S,'蓄電を全消費（最大40）し、消費量の半分のHP回復と同量の盾。',(a)=>{const n=spend(a,'charge',40);heal(a,Math.floor(n/2));gain(a,'shield',n);},'legend','payoff',['heal','shield']);
 add('charge','過去の電圧','⌛',4,S,'自分の蓄電を最大10消費し、同量の熱を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'charge',10));},'legend','setup',['heat']);
 add('charge','鉛の蓄電','⬛',3,D,'自分の負債を最大6消費し、消費量×2の盾。自分に蓄電3。',(a)=>{gain(a,'shield',spend(a,'debt',6)*2);gain(a,'charge',3);},'legend','support',['debt','shield']);

 // ---- mythic 5 (cost 7-12, LR-grade climax) ----
 add('charge','雷王降臨','⚡',10,X,'蓄電を最大40消費し、消費量×3の貫通ダメージ（最大120）。',(a,b)=>{hit(a,b,Math.min(120,spend(a,'charge',40)*3),true);},'mythic','payoff',['pierce']);
 add('charge','全電流の解放','🌩️',9,X,'蓄電・熱・予兆をそれぞれ最大20消費し、消費合計×2の強制ダメージ（最大120）。',(a,b)=>{const n=spend(a,'charge',20)+spend(a,'heat',20)+spend(a,'omen',20);force(b,Math.min(120,n*2));},'mythic','payoff',['heat','omen','force']);
 add('charge','蓄電炉の大詠唱','🕯️',11,S,'蓄電30を得る。以後、ターン開始時に蓄電5。',(a)=>{gain(a,'charge',30);rule(a,'start','charge',5);},'mythic','setup',['rule']);
 add('charge','雷と魔力の大循環','🌀',8,S,'魔力と蓄電をそれぞれ最大10消費し、消費量の合計と同量のHP回復（最大20）と盾。',(a)=>{const n=Math.min(10,a.energy);mana(a,-n);const c=spend(a,'charge',10);const t=n+c;heal(a,Math.min(20,t));gain(a,'shield',t);},'mythic','payoff',['energy','heal','shield']);
 add('charge','竜王の雷槌','🐉',12,X,'竜3体を召喚。蓄電を最大30消費し、消費量×2の強制ダメージ（最大60）。敵の盾を全て消費。',(a,b)=>{summon(a,'dragon',3);force(b,Math.min(60,spend(a,'charge',30)*2));spend(b,'shield',b.shield);},'mythic','payoff',['summon','force','shield']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
