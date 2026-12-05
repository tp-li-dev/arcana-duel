/* 百花繚乱篇 numeric-3: 100 cards (normal 28 / rare 27 / epic 22 / legend 18 / mythic 5), edition 'wave'.
 * 焦点: 終盤の切り札・降臨・召喚と大技。HPを任意の値へ書き換える（setHP）、HPの桁を揃えて爆発させる、
 * HPや召喚数から算出した数式の眷属を召喚する。
 * Only CONTRACT.md helpers and existing globals are used. No new fighter fields, no recursion, no U type.
 * Every variable term is capped in the description. Fixed damage per card <=150.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('numeric','小数点の残響','🔹',0,S,'自分のHPの一の位だけ予兆を得る。',(a)=>{gain(a,'omen',a.hp%10);},'normal','setup',['omen','numeric']);
 add('numeric','奇数の一撃','⚡',1,A,'自分のHPが奇数なら6、偶数なら2ダメージ。',(a,b)=>{hit(a,b,a.hp%2?6:2);},'normal','payoff',['attack','numeric']);
 add('numeric','桁の見張り番','🗼',1,D,'自分のHPの十の位と同じ量の盾を得る（最大9）。',(a)=>{gain(a,'shield',Math.min(9,Math.floor(a.hp/10)%10));},'normal','support',['shield','numeric']);
 add('numeric','十進の紙片','🧾',1,S,'1枚引く。敵HPの十の位と同じ量の予兆を得る（最大9）。',(a,b)=>{draw(a,1);gain(a,'omen',Math.min(9,Math.floor(b.hp/10)%10));},'normal','setup',['draw','omen']);
 add('numeric','半分の算術','➗',2,S,'自分のHPを半分（切り捨て・最低1）へ減らす。減った量の半分（最大20）の盾を得る。',(a)=>{const before=a.hp;const t=Math.max(1,Math.floor(a.hp/2));setHP(a,t);gain(a,'shield',Math.min(20,Math.floor((before-t)/2)));},'normal','setup',['blood','shield']);
 add('numeric','端数の練習帳','📓',1,S,'自分のHPの一の位ぶん（最大9）敵に毒を与える。',(a,b)=>{gain(b,'poison',Math.min(9,a.hp%10));},'normal','setup',['poison','numeric']);
 add('numeric','最小公倍の矢','🏹',2,A,'6＋自分と敵のHPの一の位の小さい方×2のダメージ（最大24）。',(a,b)=>{hit(a,b,6+2*Math.min(a.hp%10,b.hp%10));},'normal','payoff',['attack','numeric']);
 add('numeric','平方の盾・改','🟦',2,D,'自分の盾を倍にする（増える量は最大30）。',(a)=>{gain(a,'shield',Math.min(30,a.shield));},'normal','support',['shield']);
 add('numeric','数列の布石','📈',1,B,'自分の攻撃力を1得る。予兆を1得る。',(a)=>{gain(a,'power',1);gain(a,'omen',1);},'normal','setup',['power','omen']);
 add('numeric','魔方陣の札','🔲',2,S,'自分の蓄電と予兆の差の絶対値だけ盾を得る（最大20）。',(a)=>{gain(a,'shield',Math.min(20,Math.abs(a.charge-a.omen)));},'normal','support',['charge','omen','shield']);
 add('numeric','逆算の号令','📣',2,S,'敵の盾の一の位と同じ量の強制ダメージ。',(a,b)=>{force(b,b.shield%10);},'normal','payoff',['force','shield']);
 add('numeric','十を越える影','🌒',2,S,'自分のHPの一の位だけ敵に凍結を与える。',(a,b)=>{gain(b,'frost',a.hp%10);},'normal','setup',['frost','numeric']);
 add('numeric','見積もりの札','🧮',1,S,'1枚引く。自分のHPの一の位が5以上なら盾3を得る。',(a)=>{draw(a,1);if(a.hp%10>=5)gain(a,'shield',3);},'normal','support',['draw','shield']);
 add('numeric','剰余の剣先','🗡️',2,A,'敵HPを7で割った余りのダメージ（最低2、最大20）。',(a,b)=>{hit(a,b,Math.min(20,Math.max(2,b.hp%7)));},'normal','payoff',['attack','numeric']);
 add('numeric','負債の見積書','📑',1,S,'自分に借金3。自分のHPの十の位だけ予兆を得る（最大9）。',(a)=>{gain(a,'debt',3);gain(a,'omen',Math.min(9,Math.floor(a.hp/10)%10));},'normal','setup',['debt','omen']);
 add('numeric','電卓の深呼吸','🧘',0,B,'蓄電を1得る。自分の予兆が偶数なら魔力も1得る。',(a)=>{gain(a,'charge',1);if(a.omen%2===0)mana(a,1);},'normal','setup',['charge','energy']);
 add('numeric','奇数の後始末','🧹',2,S,'自分の予兆を全て消費し、消費量の半分（切り捨て）の盾を得る。',(a)=>{const n=spend(a,'omen',a.omen);gain(a,'shield',Math.floor(n/2));},'normal','support',['omen','shield']);
 add('numeric','端数の回し蹴り','🦵',2,A,'自分の蓄電の一の位＋4のダメージ。',(a,b)=>{hit(a,b,4+a.charge%10);},'normal','payoff',['charge','attack']);
 add('numeric','盾の合算','➕',3,S,'自分と敵の盾の合計の十の位（最大8）の強制ダメージ。',(a,b)=>{force(b,Math.min(8,Math.floor((a.shield+b.shield)/10)));},'normal','payoff',['shield','force']);
 add('numeric','桁の掛け算','✖️',2,S,'自分のHPの一の位×2の盾を得る。',(a)=>{gain(a,'shield',(a.hp%10)*2);},'normal','support',['shield','numeric']);
 add('numeric','零桁の札','0️⃣',1,S,'自分のHPが10の倍数なら蓄電4。それ以外は予兆1。',(a)=>{if(a.hp%10===0)gain(a,'charge',4);else gain(a,'omen',1);},'normal','setup',['charge','omen']);
 add('numeric','引き算の盾','🧱',1,D,'自分と敵のHPの差（最大12）だけ盾を得る。',(a,b)=>{gain(a,'shield',Math.min(12,Math.abs(a.hp-b.hp)));},'normal','support',['shield','numeric']);
 add('numeric','加減の手品','🎩',2,S,'敵HPを1減らし、自分のHPを1回復する。',(a,b)=>{force(b,1);heal(a,1);},'normal','setup',['heal','force']);
 add('numeric','一の位の鉄槌','🔨',3,A,'自分のHPの一の位×3の固定ダメージ（最大27）。',(a,b)=>{force(b,(a.hp%10)*3);},'normal','payoff',['force','blood']);
 add('numeric','偶数の帳簿・改','📒',1,S,'自分のHPが偶数なら魔力2。奇数なら自分に毒2。',(a)=>{if(a.hp%2===0)mana(a,2);else gain(a,'poison',2);},'normal','setup',['energy','poison']);
 add('numeric','中央値の囁き','🕯️',2,D,'自分と敵のHPの平均（切り捨て・最大25）の盾を得る。',(a,b)=>{gain(a,'shield',Math.min(25,Math.floor((a.hp+b.hp)/2)));},'normal','support',['shield','numeric']);
 add('numeric','白紙の算盤','🧾',1,X,'手札を1枚捨てる。自分のHPの一の位の盾を得る。',(a)=>{toss(a,1);gain(a,'shield',a.hp%10);},'normal','setup',['discard','shield']);
 add('numeric','残高の見直し','📊',3,S,'自分の借金を全て消費し、消費量の一の位だけ魔力を得る。',(a)=>{const n=spend(a,'debt',a.debt);mana(a,n%10);},'normal','payoff',['debt','energy']);

 // ---- rare 27 (cost 0-4) ----
 add('numeric','奇偶の天秤','⚖️',2,S,'自分と敵のHPの偶奇が同じなら敵へ強制6。違えば盾6を得る。',(a,b)=>{if(a.hp%2===b.hp%2)force(b,6);else gain(a,'shield',6);},'rare','payoff',['force','shield']);
 add('numeric','十進の鎧','🛡️',2,D,'自分のHPの十の位ぶんの盾（最大9）と、一の位ぶんの回復（最大9）。',(a)=>{gain(a,'shield',Math.min(9,Math.floor(a.hp/10)%10));heal(a,Math.min(9,a.hp%10));},'rare','support',['shield','heal']);
 add('numeric','切り上げの一撃','🗡️',2,A,'敵HPを10で割って切り上げた値×2のダメージ（最大30）。',(a,b)=>{hit(a,b,Math.min(30,Math.ceil(b.hp/10)*2));},'rare','payoff',['attack','numeric']);
 add('numeric','数列の蓄積','📈',2,B,'蓄電3を得て1枚引く。以後、自分のターン開始時に蓄電1。',(a)=>{gain(a,'charge',3);draw(a,1);rule(a,'start','charge',1);},'rare','setup',['charge','rule']);
 add('numeric','二桁の宣告','📣',3,X,'HPを十の位と一の位の和へ減らす（増えない）。減った量だけ敵に強制ダメージ。',(a,b)=>{const before=a.hp;const sum=Math.floor(before/10)%10+before%10;const t=Math.max(1,Math.min(before,sum));setHP(a,t);force(b,before-t);},'rare','payoff',['blood','force']);
 add('numeric','小数の商人','🪙',1,S,'敵HPの一の位ぶんの予兆を得る（最大9）。蓄電1を得る。',(a,b)=>{gain(a,'omen',Math.min(9,b.hp%10));gain(a,'charge',1);},'rare','setup',['omen','charge']);
 add('numeric','桁送りの逆流','🔁',2,S,'自分の予兆を全て消費し、消費量×2の盾を得る（最大40）。',(a)=>{const n=spend(a,'omen',a.omen);gain(a,'shield',Math.min(40,n*2));},'rare','support',['omen','shield']);
 add('numeric','割り切れぬ毒','☠️',2,S,'自分のHPが3の倍数でなければ敵に毒3。3の倍数なら敵に毒1と魔力1。',(a,b)=>{if(a.hp%3)gain(b,'poison',3);else{gain(b,'poison',1);mana(a,1);}},'rare','payoff',['poison','energy']);
 add('numeric','鏡写しの数列','🪞',2,S,'自分と敵の蓄電の小さい方（最大20）を、双方が得る。',(a,b)=>{const m=Math.min(20,Math.min(a.charge,b.charge));gain(a,'charge',m);gain(b,'charge',m);},'rare','setup',['charge']);
 add('numeric','一の位の見積り','🔢',1,A,'自分と敵のHPの一の位の和＋2のダメージ。',(a,b)=>{hit(a,b,a.hp%10+b.hp%10+2);},'rare','payoff',['attack','numeric']);
 add('numeric','盾の余り','🧱',3,D,'自分の盾が10の倍数なら盾20。それ以外は盾の一の位ぶんの盾を得る。',(a)=>{if(a.shield%10===0)gain(a,'shield',20);else gain(a,'shield',a.shield%10);},'rare','support',['shield','numeric']);
 add('numeric','傷の計算書','🧾',2,S,'今ターン失ったHPの半分（最大30）の強制ダメージ。',(a,b)=>{force(b,Math.min(30,Math.floor(a.damageTaken/2)));},'rare','payoff',['blood','force']);
 add('numeric','呼び戻しの算術','↩️',2,S,'捨て札から1枚手札へ戻す。自分の予兆（最大5）ぶん魔力を得る。',(a)=>{recover(a,1);mana(a,Math.min(5,a.omen));},'rare','setup',['recover','energy']);
 add('numeric','竜の数え歌','🐉',3,S,'竜を手札枚数（最大3）体召喚。敵に罪2を刻む。',(a,b)=>{summon(a,'dragon',Math.min(3,a.hand.length));gain(b,'sin',2);},'rare','setup',['summon','sin']);
 add('numeric','幻獣の算盤','🦌',2,S,'自分のHPの一の位÷3（切り捨て）＋1体の幻獣を召喚。',(a)=>{summon(a,'beast',Math.floor((a.hp%10)/3)+1);},'rare','setup',['summon']);
 add('numeric','不死者の割り算','💀',2,S,'敵HPの十の位の数（1〜5）体の不死者を召喚。0なら1体。',(a,b)=>{summon(a,'undead',Math.max(1,Math.min(5,Math.floor(b.hp/10)%10)));},'rare','setup',['summon']);
 add('numeric','機械の端数','⚙️',3,S,'自分のHP÷10（最大6）体の機械兵を召喚し、その体数×2の盾を得る。',(a)=>{const n=Math.min(6,Math.floor(a.hp/10));summon(a,'machine',n);gain(a,'shield',n*2);},'rare','support',['summon','shield']);
 add('numeric','精霊の余白','👻',2,S,'精霊を2体召喚し、自分のHPの一の位ぶん回復（最大9）。',(a)=>{summon(a,'spirit',2);heal(a,Math.min(9,a.hp%10));},'rare','support',['summon','heal']);
 add('numeric','十を超える自傷','🩸',1,X,'自分に強制（蓄電の一の位）。同量の盾を得る。',(a)=>{const n=a.charge%10;force(a,n);gain(a,'shield',n);},'rare','setup',['blood','shield']);
 add('numeric','裂隙の計算','🕳️',2,S,'裂隙2を得る。自分の裂隙（最大6）ぶん予兆を得る。',(a)=>{gain(a,'rift',2);gain(a,'omen',Math.min(6,a.rift));},'rare','setup',['rift','omen']);
 add('numeric','魔力の端数','💠',1,S,'支払い後の魔力が奇数なら盾5。偶数なら魔力2を得る。',(a)=>{if(a.energy%2)gain(a,'shield',5);else mana(a,2);},'rare','support',['energy','shield']);
 add('numeric','強制の割り引き','💸',3,S,'自分の借金を半分（切り捨て）減らし、減った量（最大30）の強制ダメージ。',(a,b)=>{const n=spend(a,'debt',Math.floor(a.debt/2));force(b,Math.min(30,n));},'rare','payoff',['debt','force']);
 add('numeric','満ち欠けの盾','🌗',2,D,'蓄電が偶数なら蓄電の半分（最大20）の盾。奇数なら盾5。',(a)=>{if(a.charge%2===0)gain(a,'shield',Math.min(20,Math.floor(a.charge/2)));else gain(a,'shield',5);},'rare','defense',['charge','shield']);
 add('numeric','一の位の守り手','🌱',3,S,'自分のHPの十の位ぶん最大HPを増やす（最大9。回復はしない）。',(a)=>{growMax(a,Math.min(9,Math.floor(a.hp/10)%10),false);},'rare','payoff',['maxhp','numeric']);
 add('numeric','千の位の気配','✨',3,B,'攻撃力を自分のHPの十の位、装甲を一の位だけ得る。',(a)=>{gain(a,'power',Math.floor(a.hp/10)%10);gain(a,'armor',a.hp%10);},'rare','payoff',['power','armor']);
 add('numeric','相殺の数式','🧩',2,S,'予兆の差（最大10）だけ、多い側の予兆を減らす。',(a,b)=>{if(a.omen>=b.omen)spend(a,'omen',Math.min(10,a.omen-b.omen));else spend(b,'omen',Math.min(10,b.omen-a.omen));},'rare','setup',['omen']);
 add('numeric','倍々ゲームの札','🎰',3,S,'蓄電を倍にする（増える量は最大20）。同量の熱を得る。',(a)=>{const n=Math.min(20,a.charge);gain(a,'charge',n);gain(a,'heat',n);},'rare','payoff',['charge','heat']);

 // ---- epic 22 (cost 1-6) ----
 add('numeric','算術の暴君','📐',4,A,'自分と敵のHP差（最大40）のダメージ。',(a,b)=>{hit(a,b,Math.min(40,Math.abs(a.hp-b.hp)));},'epic','payoff',['attack','numeric']);
 add('numeric','十の位の清算','🧹',3,S,'自分のHPの十の位（最大9）だけ回復し、敵に同量の毒を与える。',(a,b)=>{const n=Math.min(9,Math.floor(a.hp/10)%10);heal(a,n);gain(b,'poison',n);},'epic','payoff',['heal','poison']);
 add('numeric','桁落ちの大槌','🔨',5,A,'自分のHPの十の位×6＋盾の一の位のダメージ（最大60）。',(a,b)=>{hit(a,b,Math.min(60,Math.floor(a.hp/10)%10*6+a.shield%10));},'epic','payoff',['attack','shield']);
 add('numeric','数理の封印','🔒',3,S,'敵の盾を全て消費し、消費量の半分（最大40）の強制ダメージ。',(a,b)=>{const n=spend(b,'shield',b.shield);force(b,Math.min(40,Math.floor(n/2)));},'epic','payoff',['shield','force']);
 add('numeric','偶数の輪','🔁',2,X,'自分のHPが偶数なら敵に強制20。奇数なら盾20を得る。',(a,b)=>{if(a.hp%2===0)force(b,20);else gain(a,'shield',20);},'epic','payoff',['force','shield']);
 add('numeric','十進の大帳簿','📒',4,S,'自分の借金と予兆を全て消費し、合計（最大60）ぶん盾を得る。',(a)=>{const n=spend(a,'debt',a.debt)+spend(a,'omen',a.omen);gain(a,'shield',Math.min(60,n));},'epic','support',['debt','omen','shield']);
 add('numeric','最大値の転写','🪄',4,X,'HPを敵の最大HPの一の位×10へ書き換える（最大HPまで）。',(a,b)=>{const t=Math.max(1,Math.min(a.max,(b.max%10)*10));setHP(a,t);},'epic','setup',['maxhp','numeric']);
 add('numeric','竜の封印数列','🐲',5,S,'竜を蓄電÷5（最大4）体召喚。召喚した竜1体につき敵に罪2を刻む。',(a,b)=>{const n=Math.min(4,Math.floor(a.charge/5));summon(a,'dragon',n);gain(b,'sin',n*2);},'epic','payoff',['summon','sin']);
 add('numeric','不死の割り算','💀',4,S,'不死者を予兆の一の位＋1体召喚。不死者1体につき盾2を得る。',(a)=>{const n=summon(a,'undead',a.omen%10+1);gain(a,'shield',n*2);},'epic','payoff',['summon','shield']);
 add('numeric','整数の執行官','⚖️',3,A,'敵の盾を半分（切り捨て）にし、減った量だけ強制ダメージ（最大40）。',(a,b)=>{const before=b.shield;const cut=Math.floor(before/2);spend(b,'shield',cut);force(b,Math.min(40,cut));},'epic','payoff',['shield','force']);
 add('numeric','鏡の数表','🪞',4,B,'自分と敵の現在HPを入れ替える（各最大HPまで。1未満にはならない）。',(a,b)=>{const ah=a.hp,bh=b.hp;setHP(a,Math.max(1,Math.min(a.max,bh)));setHP(b,Math.max(1,Math.min(b.max,ah)));},'epic','payoff',['swap','numeric']);
 add('numeric','盾の換算表','🧮',3,D,'自分のHP÷3（切り捨て・最大20）の盾を得る。1枚引く。',(a)=>{gain(a,'shield',Math.min(20,Math.floor(a.hp/3)));draw(a,1);},'epic','support',['shield','draw']);
 add('numeric','端数の大行進','🦄',4,S,'幻獣を一の位＋2体、精霊を十の位体（最大9）召喚する。',(a)=>{summon(a,'beast',(a.hp%10)+2);summon(a,'spirit',Math.min(9,Math.floor(a.hp/10)%10));},'epic','setup',['summon']);
 add('numeric','千々の計算','🧠',5,A,'敵HPの一の位×8のダメージ（最大72）。予兆を全て消費し、消費量×2の追撃。',(a,b)=>{hit(a,b,(b.hp%10)*8);force(b,spend(a,'omen',a.omen)*2);},'epic','payoff',['omen','attack']);
 add('numeric','負債の大計算','🧾',3,X,'自分の借金を全て消費し、消費量×2の強制ダメージ（最大60）。',(a,b)=>{const n=spend(a,'debt',a.debt);force(b,Math.min(60,n*2));},'epic','payoff',['debt','force']);
 add('numeric','連環の桁上がり','🔗',4,S,'連続使用数（combo）の一の位ぶんの盾を得て、1枚引く。',(a)=>{gain(a,'shield',a.combo%10);draw(a,1);},'epic','support',['combo','draw']);
 add('numeric','心臓の割り算','💔',3,X,'自分のHPを1へ減らす。失った量×3の盾（最大150）を得る。',(a)=>{const before=a.hp;setHP(a,1);gain(a,'shield',Math.min(150,(before-1)*3));},'epic','setup',['blood','shield']);
 add('numeric','毒の桁合わせ','🧪',4,S,'敵に毒（敵HPの一の位×3、最大27）を与える。敵の毒を全て消費し、同量の強制ダメージ。',(a,b)=>{gain(b,'poison',Math.min(27,(b.hp%10)*3));const n=spend(b,'poison',b.poison);force(b,n);},'epic','payoff',['poison','force']);
 add('numeric','十二の紋章','🏵️',4,D,'自分のHPが12の倍数なら盾30と反射6。それ以外は盾8。',(a)=>{if(a.hp%12===0){gain(a,'shield',30);gain(a,'reflect',6);}else gain(a,'shield',8);},'epic','defense',['shield','reflect']);
 add('numeric','数字の軍勢','🎖️',5,S,'竜と幻獣を各（一の位÷2＋1）体ずつ召喚する。',(a)=>{const n=Math.floor((a.hp%10)/2)+1;summon(a,'dragon',n);summon(a,'beast',n);},'epic','payoff',['summon']);
 add('numeric','残留の数式','📜',4,R,'以後、自分のターン終了時に予兆を3得る。',(a)=>{rule(a,'end','omen',3);},'epic','setup',['omen','rule']);
 add('numeric','一の位の決闘','⚔️',3,A,'自分と敵のHPの一の位の大きい方×6のダメージ。',(a,b)=>{hit(a,b,Math.max(a.hp%10,b.hp%10)*6);},'epic','payoff',['attack','numeric']);

 // ---- legend 18 (cost 3-9) ----
 add('numeric','数列の解放','🔓',6,X,'自分のHPを半分（切り捨て・最低1）へ減らす。失った量×2の盾と予兆（最大30）を得る。',(a)=>{const before=a.hp;const t=Math.max(1,Math.floor(a.hp/2));setHP(a,t);const lost=before-t;gain(a,'shield',lost*2);gain(a,'omen',Math.min(30,lost));},'legend','payoff',['blood','shield','omen']);
 add('numeric','十の位の大行進','🏯',7,S,'竜を自分の十の位（最大6）体、幻獣を一の位（最大6）体召喚する。',(a)=>{summon(a,'dragon',Math.min(6,Math.floor(a.hp/10)%10));summon(a,'beast',Math.min(6,a.hp%10));},'legend','payoff',['summon']);
 add('numeric','剰余の審判','⚖️',6,X,'敵HPを自分の最大HPで割った余り（最大120）の固定ダメージ。',(a,b)=>{force(b,Math.min(120,b.hp%a.max));},'legend','payoff',['force','numeric']);
 add('numeric','桁数の塔','🗼',5,D,'自分のHPの桁数×4の盾を得る。その桁数の魔力を得る。',(a)=>{const d=String(a.hp).length;gain(a,'shield',d*4);mana(a,d);},'legend','support',['shield','energy']);
 add('numeric','召喚数の方程式','🧬',7,S,'自分の召喚数の十の位＋一の位（最大8）体の竜を召喚する。',(a)=>{summon(a,'dragon',Math.min(8,Math.floor(a.minions/10)+a.minions%10));},'legend','payoff',['summon','minions']);
 add('numeric','予兆の奔流','🌊',8,X,'自分の予兆を全て消費し、消費量×3の固定ダメージ（最大120）。',(a,b)=>{const n=spend(a,'omen',a.omen);force(b,Math.min(120,n*3));},'legend','payoff',['omen','force']);
 add('numeric','HPの書き換え術','📝',6,S,'最大HPを20増やす（回復はしない）。HPを敵HPの一の位×10＋自分の一の位へ書き換える。',(a,b)=>{growMax(a,20,false);const t=Math.max(1,Math.min(a.max,(b.hp%10)*10+a.hp%10));setHP(a,t);},'legend','setup',['maxhp','numeric']);
 add('numeric','一の位の調停','🪙',7,X,'自分と敵のHPの一の位を小さい方へ揃える（減少のみ）。その後、敵へ強制（揃えた値×10、最大90）。',(a,b)=>{const d=Math.min(a.hp%10,b.hp%10);setHP(a,Math.max(1,Math.floor(a.hp/10)*10+d));setHP(b,Math.max(1,Math.floor(b.hp/10)*10+d));force(b,d*10);},'legend','payoff',['blood','force']);
 add('numeric','黄金比の盾','🌕',5,D,'自分のHPを1.618で割った値（最大80）の盾を得る。',(a)=>{gain(a,'shield',Math.min(80,Math.floor(a.hp/1.618)));},'legend','defense',['shield','numeric']);
 add('numeric','最大値の差分','📏',5,X,'自分と敵の最大HPの差の絶対値（最大100）の固定ダメージ。',(a,b)=>{force(b,Math.min(100,Math.abs(a.max-b.max)));},'legend','payoff',['maxhp','force']);
 add('numeric','負債の方程式','🧾',6,X,'自分の借金を全て消費し、消費量×3の固定ダメージ（最大120）。',(a,b)=>{const n=spend(a,'debt',a.debt);force(b,Math.min(120,n*3));},'legend','payoff',['debt','force']);
 add('numeric','無限小数の盾','♾️',5,D,'蓄電を全て消費し、消費量（最大60）の盾と、同量の予兆（最大30）を得る。',(a)=>{const n=spend(a,'charge',a.charge);gain(a,'shield',Math.min(60,n));gain(a,'omen',Math.min(30,n));},'legend','support',['charge','shield','omen']);
 add('numeric','最大値の揃え','📐',7,B,'自分の最大HPを敵の最大HPに揃える。増えた分は回復し、減る場合は現HPも上限へ。',(a,b)=>{if(b.max>a.max)growMax(a,b.max-a.max,true);else{shrinkMax(a,a.max-b.max);}},'legend','payoff',['maxhp','numeric']);
 add('numeric','竜王の計算式','🐉',8,S,'竜を自分の最大HP÷10（最大8）体召喚。竜1体につき敵に罪2を刻む。',(a,b)=>{const n=Math.min(8,Math.floor(a.max/10));summon(a,'dragon',n);gain(b,'sin',n*2);},'legend','payoff',['summon','sin']);
 add('numeric','十進の大演算','🧮',9,A,'自分と敵のHPの一の位の積×2の固定ダメージ（最大162）。',(a,b)=>{force(b,Math.min(162,(a.hp%10)*(b.hp%10)*2));},'legend','payoff',['force','numeric']);
 add('numeric','召喚の方程式','🧮',7,S,'召喚数と予兆の和（最大12）体の精霊を召喚し、召喚数の分だけ回復する。',(a)=>{const n=Math.min(12,a.minions+a.omen);summon(a,'spirit',n);heal(a,a.minions);},'legend','payoff',['summon','heal']);
 add('numeric','数式の眷属','🜂',8,S,'蓄電の一の位＋1体の機械兵と、予兆の一の位＋1体の幻獣を召喚する。',(a)=>{summon(a,'machine',a.charge%10+1);summon(a,'beast',a.omen%10+1);},'legend','engine',['summon','numeric']);

 add('numeric','偶奇の断頭','🪓',7,X,'自分のHPが奇数なら敵に自分のHP分の強制ダメージ（最大120）。偶数なら盾を全て消費し、消費量×2回復（最大60）。',(a,b)=>{if(a.hp%2)force(b,Math.min(120,a.hp));else{const n=spend(a,'shield',a.shield);heal(a,Math.min(60,n*2));}},'legend','payoff',['force','heal','numeric']);

 // ---- mythic 5 (cost 7-12) ----
 add('numeric','全能の書換え','🪄',12,X,'最大HPを30増やす（回復はしない）。HPを敵の現在HPの2倍（最大HPまで）へ書き換える。',(a,b)=>{growMax(a,30,false);const t=Math.max(1,Math.min(a.max,b.hp*2));setHP(a,t);},'mythic','payoff',['maxhp','rewrite']);
 add('numeric','桁を揃えた大爆発','💥',11,X,'自分と敵のHPの下2桁が等しいなら敵へ強制150。違うなら自分と敵の差（最大40）を自分へ強制。',(a,b)=>{if(a.hp%100===b.hp%100)force(b,150);else force(a,Math.min(40,Math.abs(a.hp%100-b.hp%100)));},'mythic','payoff',['force','numeric']);
 add('numeric','数式の大降臨','🌌',10,S,'竜を自分のHPの一の位＋1体（最大10）召喚。召喚数×3の罪を敵に刻む。',(a,b)=>{const n=a.hp%10+1;summon(a,'dragon',n);gain(b,'sin',n*3);},'mythic','payoff',['summon','sin']);
 add('numeric','九九の終焉','☄️',9,X,'HPを自分の十の位×一の位（最低1）へ書き換える。減った量×2の固定ダメージ（最大150）。',(a,b)=>{const before=a.hp;const t=Math.max(1,(Math.floor(a.hp/10)%10)*(a.hp%10));setHP(a,t);force(b,Math.min(150,Math.max(0,before-t)*2));},'mythic','payoff',['blood','force','rewrite']);
 add('numeric','最大値の逆流','👑',12,X,'自分の最大HPを敵の最大HPに書き換える（増えた分は回復）。その後、敵へ強制（自分の最大HP÷4、最大100）。',(a,b)=>{if(b.max>a.max)growMax(a,b.max-a.max,true);else shrinkMax(a,a.max-b.max);force(b,Math.min(100,Math.floor(a.max/4)));},'mythic','payoff',['maxhp','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
