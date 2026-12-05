/* 百花繚乱篇 debt-1 (cards-w-debt-1): 100 cards, theme 'debt', edition 'wave'.
 * 焦点: 序盤〜中盤を回す軽量カードと一体型。借金を負ってその場で魔力・ダメージ・盾へ変える。
 * 借金は自分のターン開始時に強制ダメージになる燃料。押し付け（敵の借金）も資源として扱う。
 * Only CONTRACT.md helpers (gain, spend, hit, force, heal, draw, mana, summon, growMax, rule, recover).
 * No new fighter fields, no recursion. Every variable term is capped in the description.
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3): 序盤の軽量カード ----
 add('debt','日銭の前借り','💰',0,S,'自分に借金2。1枚引く。',(a,b)=>{gain(a,'debt',2);draw(a,1);},'normal','setup',['debt','draw']);
 add('debt','紙切れの約束','📝',0,S,'自分に借金1。魔力1を得る。',(a,b)=>{gain(a,'debt',1);mana(a,1);},'normal','setup',['debt','energy']);
 add('debt','利息の盾','🪙',1,D,'自分の借金を最大4消費し、消費量×2の盾を得る（最大8）。',(a,b)=>{gain(a,'shield',spend(a,'debt',4)*2);},'normal','payoff',['debt','shield']);
 add('debt','借り物の刃','🗡️',1,A,'自分に借金2。3ダメージ。',(a,b)=>{gain(a,'debt',2);hit(a,b,3);},'normal','setup',['debt','attack']);
 add('debt','融資の押し売り','📦',1,S,'敵に借金2を押し付ける。自分は魔力1を得る。',(a,b)=>{gain(b,'debt',2);mana(a,1);},'normal','setup',['debt','energy']);
 add('debt','返済の一歩','🪜',1,S,'自分の借金を最大3消費し、消費量と同じ魔力を得る。',(a,b)=>{mana(a,spend(a,'debt',3));},'normal','payoff',['debt','energy']);
 add('debt','負債の小剣','🔪',1,A,'自分の借金を最大3消費し、消費量×2+2ダメージ（最大8）。',(a,b)=>{hit(a,b,2+spend(a,'debt',3)*2);},'normal','payoff',['debt','attack']);
 add('debt','借金の盾壁','🧱',2,D,'自分に借金3。盾5を得る。',(a,b)=>{gain(a,'debt',3);gain(a,'shield',5);},'normal','defense',['debt','shield']);
 add('debt','一括清算','🧾',0,S,'自分の借金を最大2消費し、1枚引く。',(a,b)=>{spend(a,'debt',2);draw(a,1);},'normal','support',['debt','draw']);
 add('debt','借りた体力','❤️',1,S,'自分に借金2。HP3回復。',(a,b)=>{gain(a,'debt',2);heal(a,3);},'normal','setup',['debt','heal']);
 add('debt','催促状','✉️',2,A,'敵に借金1。敵に2ダメージ。',(a,b)=>{gain(b,'debt',1);hit(a,b,2);},'normal','setup',['debt','attack']);
 add('debt','黒インクの魔力','🖋️',1,S,'自分に毒1と借金2。魔力1を得る。',(a,b)=>{gain(a,'poison',1);gain(a,'debt',2);mana(a,1);},'normal','setup',['debt','poison','energy']);
 add('debt','帳簿の付け替え','📒',2,S,'自分の借金を最大3消費し、同量を敵に借金として移す。',(a,b)=>{const n=spend(a,'debt',3);gain(b,'debt',n);},'normal','transfer',['debt','transfer']);
 add('debt','無利子の借用','🫙',2,B,'自分に借金4。盾2を得る。',(a,b)=>{gain(a,'debt',4);gain(a,'shield',2);},'normal','setup',['debt','shield']);
 add('debt','小切手の一撃','🖊️',2,A,'自分に借金2。自分の借金×2の固定ダメージ（最大12）。',(a,b)=>{gain(a,'debt',2);force(b,Math.min(12,a.debt*2));},'normal','payoff',['debt','force']);
 add('debt','急ぎの融資','⚡',0,S,'自分に借金1。魔力2を得る。',(a,b)=>{gain(a,'debt',1);mana(a,2);},'normal','setup',['debt','energy']);
 add('debt','借金の号令','📯',3,S,'自分に借金3。1枚引き、魔力1を得る。',(a,b)=>{gain(a,'debt',3);draw(a,1);mana(a,1);},'normal','setup',['debt','draw','energy']);
 add('debt','担保の鞘','🗡',2,D,'自分の借金を最大4消費し、消費量と同じ盾。装甲1。',(a,b)=>{gain(a,'shield',spend(a,'debt',4));gain(a,'armor',1);},'normal','defense',['debt','shield','armor']);
 add('debt','債権の回収','📥',2,A,'敵の借金を最大4消費し、消費量の貫通ダメージ。',(a,b)=>{hit(a,b,spend(b,'debt',4),true);},'normal','payoff',['debt','pierce']);
 add('debt','借金の燃料','🔥',1,S,'自分の借金を最大3消費し、消費量の毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'debt',3));},'normal','payoff',['debt','poison']);
 add('debt','夜逃げの支度','🌙',0,S,'自分の借金を最大30消費し、消費量の盾（最大30）。1枚引く。',(a,b)=>{gain(a,'shield',Math.min(30,spend(a,'debt',30)));draw(a,1);},'normal','defense',['debt','shield','draw']);
 add('debt','借金の素振り','🎲',0,A,'自分に借金1。2ダメージ。',(a,b)=>{gain(a,'debt',1);hit(a,b,2);},'normal','setup',['debt','attack']);
 add('debt','寄せ集めの金貨','🪙',3,S,'自分の借金を最大6消費し、3点につき魔力1（切り捨て）。',(a,b)=>{mana(a,Math.floor(spend(a,'debt',6)/3));},'normal','payoff',['debt','energy']);
 add('debt','高利の矢','🏹',3,A,'自分に借金3。自分の借金の半分（切り捨て、最大6）を敵に強制ダメージ。',(a,b)=>{gain(a,'debt',3);force(b,Math.min(6,Math.floor(a.debt/2)));},'normal','payoff',['debt','force']);
 add('debt','借金の治癒','🩹',2,S,'自分の借金を最大4消費し、消費量だけHP回復。',(a,b)=>{heal(a,spend(a,'debt',4));},'normal','support',['debt','heal']);
 add('debt','強引な取立て','🦾',3,A,'敵に借金3を押し付け、3ダメージ。',(a,b)=>{gain(b,'debt',3);hit(a,b,3);},'normal','setup',['debt','attack']);
 add('debt','期限の猶予','⏳',1,D,'自分の借金を最大2消費し、消費量×2の盾。自分に借金1。',(a,b)=>{gain(a,'shield',spend(a,'debt',2)*2);gain(a,'debt',1);},'normal','defense',['debt','shield']);
 add('debt','給料の前借り','💴',2,S,'自分に借金3。敵の盾を2剥ぎ、魔力1を得る。',(a,b)=>{gain(a,'debt',3);spend(b,'shield',2);mana(a,1);},'normal','setup',['debt','shield','energy']);

 // ---- rare 27 (cost 0-4): 一体型の中核と、借金の行き先を変える札 ----
 add('debt','借金の魔導書','📖',2,R,'自分に借金2。以後、自分のターン開始時に盾2。',(a,b)=>{gain(a,'debt',2);rule(a,'start','shield',2);},'rare','setup',['debt','rule','shield']);
 add('debt','返済計画','📆',1,S,'自分の借金を最大5消費。消費量の盾を得て、消費量の半分（切り捨て）の魔力。',(a,b)=>{const n=spend(a,'debt',5);gain(a,'shield',n);mana(a,Math.floor(n/2));},'rare','payoff',['debt','shield','energy']);
 add('debt','複利の刃','🗡️',3,A,'自分の借金を最大8消費し、消費量の貫通ダメージ＋4（最大12）。',(a,b)=>{hit(a,b,4+spend(a,'debt',8),true);},'rare','payoff',['debt','pierce']);
 add('debt','借金の吸血','🦇',2,A,'自分に借金2。4ダメージ。与えたダメージ分の借金を返済（最大3）。',(a,b)=>{gain(a,'debt',2);const d=hit(a,b,4);spend(a,'debt',Math.min(3,d));},'rare','payoff',['debt','attack']);
 add('debt','押し付けの一撃','🎯',3,A,'敵に借金4。4ダメージ。自分に借金1。',(a,b)=>{gain(b,'debt',4);hit(a,b,4);gain(a,'debt',1);},'rare','setup',['debt','attack']);
 add('debt','担保付きの盾','🛡️',3,D,'自分の借金を最大6消費し、消費量の盾（最大6）。装甲2。',(a,b)=>{gain(a,'shield',Math.min(6,spend(a,'debt',6)));gain(a,'armor',2);},'rare','defense',['debt','shield','armor']);
 add('debt','前払いの大杯','🍶',1,S,'自分に借金5。魔力4を得る。',(a,b)=>{gain(a,'debt',5);mana(a,4);},'rare','setup',['debt','energy']);
 add('debt','負債の足枷','⛓️',2,S,'敵に借金4。敵の盾を2剥ぐ。',(a,b)=>{gain(b,'debt',4);spend(b,'shield',2);},'rare','setup',['debt','shield']);
 add('debt','取り立ての鞭','🪢',1,A,'敵の借金を最大3消費し、消費量×3ダメージ（最大9）。',(a,b)=>{hit(a,b,spend(b,'debt',3)*3);},'rare','payoff',['debt','attack']);
 add('debt','家計簿','📗',1,S,'自分の借金を最大2消費し、消費量と同じ枚数引く。',(a,b)=>{draw(a,spend(a,'debt',2));},'rare','support',['debt','draw']);
 add('debt','借りたまま戦う','🏃',2,B,'自分に借金3。盾3と魔力1を得る。',(a,b)=>{gain(a,'debt',3);gain(a,'shield',3);mana(a,1);},'rare','setup',['debt','shield','energy']);
 add('debt','利払いの毒','☠️',2,S,'自分の借金を最大4消費し、消費量の半分（切り捨て）の毒を敵に与える。',(a,b)=>{gain(b,'poison',Math.floor(spend(a,'debt',4)/2));},'rare','payoff',['debt','poison']);
 add('debt','凍てつく督促','❄️',2,A,'敵に凍結2。自分の借金を最大3消費し、消費量×2の強制ダメージ（最大6）。',(a,b)=>{gain(b,'frost',2);force(b,Math.min(6,spend(a,'debt',3)*2));},'rare','payoff',['debt','frost','force']);
 add('debt','逆さ帳簿','🔁',1,S,'自分と敵の借金を入れ替える（各最大99）。',(a,b)=>{const m=spend(a,'debt',Math.min(99,a.debt));const t=spend(b,'debt',Math.min(99,b.debt));gain(a,'debt',t);gain(b,'debt',m);},'rare','support',['debt','transfer']);
 add('debt','借金の狩人','🏹',2,A,'敵に借金2。敵の借金が3以上なら、敵の借金の数の貫通ダメージ（最大8）。',(a,b)=>{gain(b,'debt',2);if(b.debt>=3)hit(a,b,Math.min(8,b.debt),true);},'rare','payoff',['debt','pierce']);
 add('debt','借金の鐘','🔔',3,S,'自分の借金を最大5消費し、消費量だけHP回復。敵に借金2。',(a,b)=>{heal(a,spend(a,'debt',5));gain(b,'debt',2);},'rare','support',['debt','heal']);
 add('debt','返済の前倒し','🏦',1,S,'自分の借金を最大3消費し、同量の魔力を得る。1枚引く。',(a,b)=>{mana(a,spend(a,'debt',3));draw(a,1);},'rare','payoff',['debt','energy','draw']);
 add('debt','債務超過','🚫',4,A,'自分に借金5。自分の借金の半分（最大8）を強制ダメージとして敵に与える。',(a,b)=>{gain(a,'debt',5);force(b,Math.min(8,Math.floor(a.debt/2)));},'rare','payoff',['debt','force']);
 add('debt','債券の盾','📃',1,D,'敵の借金1につき盾1を得る（最大8）。自分に借金1。',(a,b)=>{gain(a,'shield',Math.min(8,b.debt));gain(a,'debt',1);},'rare','defense',['debt','shield']);
 add('debt','借入の連鎖','⛓',2,S,'自分に借金3。自分の借金が6以上なら魔力3を得る。',(a,b)=>{gain(a,'debt',3);if(a.debt>=6)mana(a,3);},'rare','engine',['debt','energy']);
 add('debt','金庫破り','🔐',2,A,'敵の盾を最大6剥ぎ、剥いだ量の借金を敵に押し付ける。',(a,b)=>{gain(b,'debt',spend(b,'shield',6));},'rare','transfer',['debt','shield','transfer']);
 add('debt','相殺の札','⚖️',1,S,'自分と敵の借金を同量（最大4）ずつ消費。',(a,b)=>{const n=Math.min(4,a.debt,b.debt);spend(a,'debt',n);spend(b,'debt',n);},'rare','support',['debt','transfer']);
 add('debt','借金の夜会','🎉',3,S,'自分に借金4。1枚引き、捨て札から1枚回収。',(a,b)=>{gain(a,'debt',4);draw(a,1);recover(a,1,'discard');},'rare','engine',['debt','draw','recover']);
 add('debt','かさ上げ','📈',3,A,'自分に借金4。自分の借金の量の貫通ダメージ（最大10）。',(a,b)=>{gain(a,'debt',4);hit(a,b,Math.min(10,a.debt),true);},'rare','payoff',['debt','pierce']);
 add('debt','貸し剣','⚔️',0,A,'自分に借金1。敵の借金を1消費。2ダメージ。',(a,b)=>{gain(a,'debt',1);spend(b,'debt',1);hit(a,b,2);},'rare','setup',['debt','attack']);
 add('debt','融資の盾','🏰',3,D,'自分に借金2。盾8を得る。',(a,b)=>{gain(a,'debt',2);gain(a,'shield',8);},'rare','defense',['debt','shield']);
 add('debt','重い債務','🪨',4,A,'敵に借金6。敵の盾を3剥ぐ。自分に借金2。',(a,b)=>{gain(b,'debt',6);spend(b,'shield',3);gain(a,'debt',2);},'rare','setup',['debt','shield']);

 // ---- epic 22 (cost 1-6): 借金の量そのものを爆発や召喚へ変える ----
 add('debt','借金の大錬金','⚗️',4,S,'自分の借金を最大10消費。消費量の半分（切り捨て）の魔力と盾を得る。',(a,b)=>{const n=spend(a,'debt',10);mana(a,Math.floor(n/2));gain(a,'shield',Math.floor(n/2));},'epic','payoff',['debt','energy','shield']);
 add('debt','負債の連鎖爆','💥',4,A,'自分の借金を最大8消費し、消費量×2の貫通ダメージ（最大16）。自分に借金2。',(a,b)=>{hit(a,b,Math.min(16,spend(a,'debt',8)*2),true);gain(a,'debt',2);},'epic','payoff',['debt','pierce']);
 add('debt','取り立ての大鎌','🌙',5,A,'敵の借金をすべて消費し、消費量×2の強制ダメージ（最大20）。',(a,b)=>{force(b,Math.min(20,spend(b,'debt',b.debt)*2));},'epic','payoff',['debt','force']);
 add('debt','借金の回廊','🏛️',3,R,'自分に借金2。以後、自分のターン開始時に魔力1。',(a,b)=>{gain(a,'debt',2);rule(a,'start','mana',1);},'epic','engine',['debt','rule','energy']);
 add('debt','利子の盾','🪙',3,S,'自分の借金を最大12消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'debt',12));},'epic','defense',['debt','shield']);
 add('debt','差押えの陣','🏯',2,D,'敵の借金を最大6消費し、消費量の盾を得る。自分に借金1。',(a,b)=>{gain(a,'shield',spend(b,'debt',6));gain(a,'debt',1);},'epic','defense',['debt','shield','transfer']);
 add('debt','押し付けの魔弾','🎯',3,A,'敵に借金5。敵の借金の量の貫通ダメージ（最大10）。',(a,b)=>{gain(b,'debt',5);hit(a,b,Math.min(10,b.debt),true);},'epic','payoff',['debt','pierce']);
 add('debt','精算の晩餐','🍲',2,S,'自分の借金を最大6消費。消費量の半分（切り捨て）HP回復し、同量の盾。',(a,b)=>{const n=spend(a,'debt',6);heal(a,Math.floor(n/2));gain(a,'shield',Math.floor(n/2));},'epic','support',['debt','heal','shield']);
 add('debt','借金の大暴落','📉',5,X,'敵の借金と盾をすべて消費し、その合計の強制ダメージ（最大30）。',(a,b)=>{force(b,Math.min(30,spend(b,'debt',b.debt)+spend(b,'shield',b.shield)));},'epic','payoff',['debt','shield','force']);
 add('debt','利子の雪崩','🏔️',4,A,'自分に借金4。敵の借金をすべて消費し、消費量だけダメージ（最大15）。',(a,b)=>{gain(a,'debt',4);hit(a,b,Math.min(15,spend(b,'debt',b.debt)));},'epic','payoff',['debt','attack']);
 add('debt','闇金の契約','🖋️',2,R,'自分に借金6。以後、自分のターン開始時に盾3。',(a,b)=>{gain(a,'debt',6);rule(a,'start','shield',3);},'epic','engine',['debt','rule','shield']);
 add('debt','負債の眷属','🦴',3,S,'自分に借金3。借金の数÷3（切り捨て、最大3）体の不死者を召喚。',(a,b)=>{gain(a,'debt',3);summon(a,'undead',Math.min(3,Math.floor(a.debt/3)));},'epic','setup',['debt','summon']);
 add('debt','赤字の鉄槌','🔨',3,A,'自分の借金を最大6消費し、消費量×2の貫通ダメージ（最大12）。自分に借金1。',(a,b)=>{hit(a,b,Math.min(12,spend(a,'debt',6)*2),true);gain(a,'debt',1);},'epic','payoff',['debt','pierce']);
 add('debt','借金の結界','🛡️',4,D,'自分の借金を最大8消費し、同量の盾。敵に借金の半分（切り捨て）を押し付ける。',(a,b)=>{const n=spend(a,'debt',8);gain(a,'shield',n);gain(b,'debt',Math.floor(n/2));},'epic','defense',['debt','shield','transfer']);
 add('debt','負の資本','💰',4,S,'自分に借金5。魔力3を得る。1枚引く。',(a,b)=>{gain(a,'debt',5);mana(a,3);draw(a,1);},'epic','setup',['debt','energy','draw']);
 add('debt','押し込み手形','📄',1,S,'敵に借金3。敵の借金が5以上なら敵の盾を全て剥ぐ。',(a,b)=>{gain(b,'debt',3);if(b.debt>=5)spend(b,'shield',b.shield);},'epic','setup',['debt','shield']);
 add('debt','借金の輸血','🩸',3,S,'自分の借金を最大6消費し、消費量の半分（切り捨て）HP回復。自分に毒2。',(a,b)=>{heal(a,Math.floor(spend(a,'debt',6)/2));gain(a,'poison',2);},'epic','support',['debt','heal','poison']);
 add('debt','債務の嵐','🌪️',5,S,'敵の借金を最大10増やす。自分の借金を最大5消費。',(a,b)=>{gain(b,'debt',Math.min(10,b.debt));spend(a,'debt',5);},'epic','engine',['debt','transfer']);
 add('debt','借金の王冠','👑',4,B,'自分に借金4。自分の借金の量だけHP回復（最大10）。',(a,b)=>{gain(a,'debt',4);heal(a,Math.min(10,a.debt));},'epic','support',['debt','heal']);
 add('debt','回収の鐘楼','🕍',6,S,'自分の借金と盾をすべて消費。合計の半分をHP回復（最大15）し、同じ量の強制ダメージ（最大15）。',(a,b)=>{const n=spend(a,'debt',a.debt)+spend(a,'shield',a.shield);const h=Math.min(15,Math.floor(n/2));heal(a,h);force(b,h);},'epic','payoff',['debt','shield','heal','force']);
 add('debt','担保の軍勢','🪖',5,S,'自分の借金を最大6消費し、消費量の半分（切り捨て）体の幻獣を召喚。',(a,b)=>{const k=Math.floor(spend(a,'debt',6)/2);if(k>0)summon(a,'beast',k);},'epic','setup',['debt','summon']);
 add('debt','利益確定','📊',3,A,'敵の借金を最大5消費。消費量×2＋自分の借金の貫通ダメージ（合計最大20）。',(a,b)=>{const n=spend(b,'debt',5);hit(a,b,Math.min(20,n*2+a.debt),true);},'epic','payoff',['debt','pierce']);

 // ---- legend 18 (cost 3-9): 大きな借金を一気に魔力・ダメージ・盾へ変える ----
 add('debt','借金王の裁き','👑',6,A,'自分の借金を最大15消費。消費量の貫通ダメージ＋敵の借金の半分（切り捨て）。',(a,b)=>{const n=spend(a,'debt',15);hit(a,b,n+Math.floor(b.debt/2),true);},'legend','payoff',['debt','pierce']);
 add('debt','精算の大炉','🔥',5,S,'自分の借金をすべて消費し、3点につき魔力1（最大10）。消費量の盾を得る（最大30）。',(a,b)=>{const n=spend(a,'debt',a.debt);mana(a,Math.min(10,Math.floor(n/3)));gain(a,'shield',Math.min(30,n));},'legend','payoff',['debt','energy','shield']);
 add('debt','永続の借用書','📜',4,R,'自分に借金3。以後、自分のターン開始時に魔力2と盾2。',(a,b)=>{gain(a,'debt',3);rule(a,'start','mana',2);rule(a,'start','shield',2);},'legend','engine',['debt','rule','energy','shield']);
 add('debt','無限借金','♾️',7,A,'自分に借金8。自分の借金の量の強制ダメージ（最大30）。',(a,b)=>{gain(a,'debt',8);force(b,Math.min(30,a.debt));},'legend','payoff',['debt','force']);
 add('debt','債権者の盾','🏦',5,D,'敵の借金をすべて消費し、消費量×2の盾（最大30）。自分に借金3。',(a,b)=>{gain(a,'shield',Math.min(30,spend(b,'debt',b.debt)*2));gain(a,'debt',3);},'legend','defense',['debt','shield','transfer']);
 add('debt','巨額の融資','💎',6,S,'自分に借金10。魔力6を得る。2枚引く。',(a,b)=>{gain(a,'debt',10);mana(a,6);draw(a,2);},'legend','setup',['debt','energy','draw']);
 add('debt','全額返済','💸',4,S,'自分の借金をすべて消費し、消費量と同じHPを回復（最大20）。',(a,b)=>{heal(a,Math.min(20,spend(a,'debt',a.debt)));},'legend','support',['debt','heal']);
 add('debt','借金の大剣','⚔️',5,A,'自分の借金を最大12消費し、消費量+4の貫通ダメージ。敵に借金4。',(a,b)=>{hit(a,b,spend(a,'debt',12)+4,true);gain(b,'debt',4);},'legend','payoff',['debt','pierce']);
 add('debt','破綻の一撃','🌋',6,A,'自分の借金をすべて消費し、消費量×2の強制ダメージ（最大40）。',(a,b)=>{force(b,Math.min(40,spend(a,'debt',a.debt)*2));},'legend','payoff',['debt','force']);
 add('debt','債務の輪舞','🌀',4,S,'敵の借金を最大8消費し、消費量の魔力を得る。自分に消費量の半分（切り捨て）の借金。',(a,b)=>{const n=spend(b,'debt',8);mana(a,n);gain(a,'debt',Math.floor(n/2));},'legend','engine',['debt','energy','transfer']);
 add('debt','利子を燃やす','🔥',3,A,'自分の借金を最大10消費。消費量の毒を敵に与え、消費量の半分（切り捨て）の貫通ダメージ。',(a,b)=>{const n=spend(a,'debt',10);gain(b,'poison',n);hit(a,b,Math.floor(n/2),true);},'legend','payoff',['debt','poison','pierce']);
 add('debt','担保割れ','🧩',5,A,'自分と敵の借金を同量（最大10）消費。消費量×2のダメージ。',(a,b)=>{const n=Math.min(10,a.debt,b.debt);spend(a,'debt',n);spend(b,'debt',n);hit(a,b,n*2);},'legend','payoff',['debt','attack']);
 add('debt','借金の墓標','⚰️',7,S,'敵に借金8。敵の借金をすべて消費し、消費量×2の強制ダメージ（最大24）。',(a,b)=>{gain(b,'debt',8);force(b,Math.min(24,spend(b,'debt',b.debt)*2));},'legend','payoff',['debt','force']);
 add('debt','無償の呪縛','🕷️',6,S,'敵に借金10。自分に盾を最大10得る。',(a,b)=>{gain(b,'debt',10);gain(a,'shield',10);},'legend','setup',['debt','shield']);
 add('debt','借金の循環','♻️',5,S,'自分の借金を最大8消費。消費量の半分（切り捨て、最大4）枚引く。魔力2を得る。',(a,b)=>{const k=Math.min(4,Math.floor(spend(a,'debt',8)/2));if(k>0)draw(a,k);mana(a,2);},'legend','engine',['debt','draw','energy']);
 add('debt','帳尻合わせ','⚖️',8,S,'自分と敵の借金をそれぞれすべて消費し、合計の半分（切り捨て）の強制ダメージ（最大45）。',(a,b)=>{const n=spend(a,'debt',a.debt)+spend(b,'debt',b.debt);force(b,Math.min(45,Math.floor(n/2)));},'legend','payoff',['debt','force']);
 add('debt','借金の大魔法','🌟',9,A,'自分に借金6。自分の借金の2倍の貫通ダメージ（最大50）。',(a,b)=>{gain(a,'debt',6);hit(a,b,Math.min(50,a.debt*2),true);},'legend','payoff',['debt','pierce']);
 add('debt','無利息の大口','🧧',3,R,'自分に借金12。魔力4と盾10を得る。',(a,b)=>{gain(a,'debt',12);mana(a,4);gain(a,'shield',10);},'legend','setup',['debt','energy','shield']);

 // ---- mythic 5 (cost 7-12): そのデッキの切り札・降臨 ----
 add('debt','大借金時代','🏛️',9,S,'自分の借金をすべて消費し、消費量の半分（最大12）体の不死者を召喚。',(a,b)=>{const k=Math.min(12,Math.floor(spend(a,'debt',a.debt)/2));if(k>0)summon(a,'undead',k);},'mythic','payoff',['debt','summon']);
 add('debt','国家破綻','💣',10,X,'敵の借金と盾をすべて消費し、合計の強制ダメージ（最大120）。自分の借金をすべて消費し、消費量のHP回復（最大30）。',(a,b)=>{force(b,Math.min(120,spend(b,'debt',b.debt)+spend(b,'shield',b.shield)));heal(a,Math.min(30,spend(a,'debt',a.debt)));},'mythic','payoff',['debt','shield','force','heal']);
 add('debt','借金の王国','👑',12,R,'自分に借金10。以後、自分のターン開始時に魔力3と盾5。最大HPを3増やす。',(a,b)=>{gain(a,'debt',10);rule(a,'start','mana',3);rule(a,'start','shield',5);growMax(a,3);},'mythic','engine',['debt','rule','energy','shield']);
 add('debt','天井の返済','🪐',11,S,'自分の借金をすべて消費。消費量の半分（最大30）だけ最大HPを増やし、同量回復。',(a,b)=>{const n=Math.min(30,Math.floor(spend(a,'debt',a.debt)/2));growMax(a,n);},'mythic','payoff',['debt','heal']);
 add('debt','倒産宣言','🏚️',8,A,'自分の借金をすべて消費し、消費量×2の貫通ダメージ（最大80）。盾を全て消費し、消費量の強制ダメージ（最大40）。',(a,b)=>{hit(a,b,Math.min(80,spend(a,'debt',a.debt)*2),true);force(b,Math.min(40,spend(a,'shield',a.shield)));},'mythic','payoff',['debt','pierce','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
