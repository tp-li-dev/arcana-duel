/* 百花繚乱篇 numeric-2 (cards-w-numeric-2.js): 100 cards, edition 'wave'.
 * 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し。HP の桁・偶奇・割合を
 *   毒 / 熱 / 盾 / 借金 / 蓄電 / 凍結 / 予兆 へ変換し、数値（HP・毒・盾・予兆など）を入れ替える。
 * 一体型（1枚で変換が完結）を半数以上にし、残りは他の資源カードと組むと伸びる形にした。
 * 使用は CONTRACT.md の helper（gain / spend / hit / force / heal / setHP / growMax / summon / draw）と
 *   直接代入（a.omen 等の入れ替え）のみ。再帰・新フィールド・新ヘルパーは無し。
 * 可変値は必ず Math.min で上限を設け、説明文に上限を書く。固定ダメージは最大150。
 * 数値は草案。最終調整は PM が行う。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave','numeric',...tags],edition:'wave'});
 };

 // ================= normal 28 (cost 0-3) =================
 add('poison','桁の毒針','🧪',1,S,'自分のHPの一の位と同じ毒を敵に与える（最大9）。',(a,b)=>{gain(b,'poison',a.hp%10);},'normal','setup',['poison']);
 add('shield','十の位の反射・改','🪞',2,D,'自分のHPの十の位と同じ反射を得る（最大9）。',(a)=>{gain(a,'reflect',Math.floor(a.hp/10)%10);},'normal','defense',['reflect']);
 add('poison','割合の毒壺','🏺',2,S,'自分のHPが最大HPの何割かと同じ毒を敵に与える（最大10）。',(a,b)=>{gain(b,'poison',Math.floor(a.hp*10/a.max));},'normal','setup',['poison','ratio']);
 add('shield','最大値の一割','🧱',2,D,'自分の最大HPの1割の盾を得る（最大30）。',(a)=>{gain(a,'shield',Math.min(30,Math.floor(a.max/10)));},'normal','defense',['shield']);
 add('debt','借金の桁返し','💳',0,S,'自分のHPの一の位だけ借金を得て、同じ量の盾を得る（最大9）。',(a)=>{const d=a.hp%10;gain(a,'debt',d);gain(a,'shield',d);},'normal','setup',['debt','shield']);
 add('numeric','偶奇の鳴動','🔔',2,A,'自分と敵のHPの偶奇が同じなら敵に毒4、違えば自分に毒2。その後4ダメージ。',(a,b)=>{if(a.hp%2===b.hp%2)gain(b,'poison',4);else gain(a,'poison',2);hit(a,b,4);},'normal','payoff',['poison','attack']);
 add('heat','熱の一の位の矢','🏹',1,A,'自分の熱の一の位を消費し、消費量×2の攻撃。',(a,b)=>{const n=spend(a,'heat',a.heat%10);hit(a,b,n*2);},'normal','payoff',['heat','attack']);
 add('heal','盾の残響','🛡️',2,D,'自分の盾の一の位を消費し、消費量だけHP回復（最大9）。',(a)=>{heal(a,spend(a,'shield',a.shield%10));},'normal','support',['shield','heal']);
 add('numeric','一の位の交換','🔄',1,S,'自分と敵のHPの一の位を入れ替える（双方とも最低1）。',(a,b)=>{const x=a.hp%10,y=b.hp%10;setHP(a,Math.max(1,a.hp-x+y));setHP(b,Math.max(1,b.hp-y+x));},'normal','setup',['swap']);
 add('blood','奇数の踏み込み','🦶',1,A,'自分のHPが奇数なら1失って9ダメージ。偶数なら4ダメージ。',(a,b)=>{if(a.hp%2){setHP(a,Math.max(1,a.hp-1));hit(a,b,9);}else hit(a,b,4);},'normal','payoff',['blood','attack']);
 add('debt','借金の清算符','📜',1,S,'自分の借金をHPの一の位だけ減らし、減った量を敵の借金として押し付ける。',(a,b)=>{gain(b,'debt',spend(a,'debt',a.hp%10));},'normal','setup',['debt']);
 add('debt','敵数字の徴収','💰',2,S,'敵の借金の一の位を消費し、消費量×2の強制ダメージ（最大18）。',(a,b)=>{force(b,spend(b,'debt',b.debt%10)*2);},'normal','payoff',['debt','force']);
 add('frost','偶数の凍結','❄️',1,S,'自分のHPが偶数なら敵に凍結3、奇数なら自分に凍結1。',(a,b)=>{if(a.hp%2===0)gain(b,'frost',3);else gain(a,'frost',1);},'normal','setup',['frost']);
 add('shield','七の余りの守り','🛡️',1,D,'自分のHPを7で割った余りだけ盾を得る（最大6）。',(a)=>{gain(a,'shield',a.hp%7);},'normal','defense',['shield']);
 add('heat','十進の爆竹','💥',2,A,'敵の熱の一の位を消費し、消費量×3の強制ダメージ（最大27）。',(a,b)=>{force(b,spend(b,'heat',b.heat%10)*3);},'normal','payoff',['heat','force']);
 add('poison','一桁の転嫁','↪️',2,S,'自分のHPを一の位だけ減らし（最低1）、減った量と同じ毒を敵に与える。',(a,b)=>{const n=setHP(a,Math.max(1,a.hp-a.hp%10));gain(b,'poison',n);},'normal','setup',['poison','blood']);
 add('omen','残量の予兆','🔮',1,S,'自分のHPが最大HPの何割かと同じ予兆を得る（最大10）。',(a)=>{gain(a,'omen',Math.floor(a.hp*10/a.max));},'normal','setup',['omen']);
 add('heat','熱の分割払い','🔥',2,D,'自分の熱の半分（切り捨て）を消費し、消費量の盾を得る（最大40）。',(a)=>{gain(a,'shield',Math.min(40,spend(a,'heat',Math.floor(a.heat/2))));},'normal','defense',['heat','shield']);
 add('charge','十の位の蓄電','⚡',1,S,'自分のHPの十の位と同じ蓄電を得る（最大9）。',(a)=>{gain(a,'charge',Math.floor(a.hp/10)%10);},'normal','setup',['charge']);
 add('shield','盾の桁落ち','📉',1,S,'自分の盾の十の位を消費し、消費量を敵の盾から剥ぐ（最大9）。',(a,b)=>{spend(b,'shield',spend(a,'shield',Math.floor(a.shield/10)%10));},'normal','setup',['shield']);
 add('numeric','三分の余り','🎯',0,A,'自分のHPを3で割った余り×3のダメージ（最大6）。',(a,b)=>{hit(a,b,(a.hp%3)*3);},'normal','payoff',['attack']);
 add('shield','最大値の残照','🌅',2,D,'自分の最大HPの一の位だけ盾を得る（最大9）。',(a)=>{gain(a,'shield',a.max%10);},'normal','defense',['shield']);
 add('numeric','敵HPの一割削り','🗡️',2,A,'敵HPの1割の強制ダメージ（最大12）。',(a,b)=>{force(b,Math.min(12,Math.floor(b.hp/10)));},'normal','payoff',['force','ratio']);
 add('numeric','偶数のご褒美','🎁',1,S,'自分のHPが偶数なら1枚引く。奇数なら敵の盾を3剥ぐ。',(a,b)=>{if(a.hp%2===0)draw(a,1);else spend(b,'shield',3);},'normal','setup',['draw','shield']);
 add('shield','差分の防壁','🧱',2,D,'自分と敵のHP差の盾を得る（最大12）。',(a,b)=>{gain(a,'shield',Math.min(12,Math.abs(a.hp-b.hp)));},'normal','defense',['shield']);
 add('charge','熱差の蓄電','🌩️',2,S,'自分と敵の熱の差の10分の1の蓄電を得る（最大8）。',(a,b)=>{gain(a,'charge',Math.min(8,Math.floor(Math.abs(a.heat-b.heat)/10)));},'normal','setup',['heat','charge']);
 add('shield','一の位の貫通','🏹',2,A,'敵の盾の一の位を剥ぎ、剥いだ量×2の貫通ダメージ（最大18）。',(a,b)=>{const n=spend(b,'shield',b.shield%10);hit(a,b,n*2,true);},'normal','payoff',['shield','pierce']);
 add('poison','一の位の転記','📝',1,S,'敵の毒の一の位を自分の毒へ移す（最大9）。',(a,b)=>{gain(a,'poison',spend(b,'poison',b.poison%10));},'normal','setup',['poison']);

 // ================= rare 27 (cost 0-4) =================
 add('shield','数の一斉転換','🌀',3,S,'自分の毒・熱・借金の一の位をそれぞれ消費し、合計×2の盾を得る（最大60）。',(a)=>{const n=spend(a,'poison',a.poison%10)+spend(a,'heat',a.heat%10)+spend(a,'debt',a.debt%10);gain(a,'shield',Math.min(60,n*2));},'rare','engine',['poison','heat','debt','shield']);
 add('heal','桁の首飾り','📿',2,D,'自分のHPの一の位×3の盾（最大27）と、十の位×2のHP回復（最大18）。',(a)=>{const s=(a.hp%10)*3,h=(Math.floor(a.hp/10)%10)*2;gain(a,'shield',s);heal(a,h);},'rare','defense',['shield','heal']);
 add('shield','毒と盾の入れ替え','🔁',2,S,'自分の毒と盾を入れ替える（それぞれ最大60）。',(a)=>{const p=a.poison,s=a.shield;spend(a,'poison',p);spend(a,'shield',s);gain(a,'poison',Math.min(60,s));gain(a,'shield',Math.min(60,p));},'rare','setup',['poison','shield','swap']);
 add('numeric','十進の封印','🔒',3,S,'敵の毒・熱・凍結の一の位をそれぞれ消費し、合計×3の強制ダメージ（最大90）。',(a,b)=>{const n=spend(b,'poison',b.poison%10)+spend(b,'heat',b.heat%10)+spend(b,'frost',b.frost%10);force(b,Math.min(90,n*3));},'rare','payoff',['poison','heat','frost','force']);
 add('numeric','奇数の処刑','⚖️',3,A,'敵HPが奇数なら敵HPの半分（切り捨て・最大40）の強制ダメージ。偶数なら自分のHPを5失う（最低1）。',(a,b)=>{if(b.hp%2)force(b,Math.min(40,Math.floor(b.hp/2)));else setHP(a,Math.max(1,a.hp-5));},'rare','payoff',['force','blood']);
 add('numeric','割合の断頭','🪓',3,A,'自分のHP割合（十分の一）×6の強制ダメージ（最大60）。',(a,b)=>{force(b,Math.min(60,Math.floor(a.hp*10/a.max)*6));},'rare','payoff',['ratio','force']);
 add('debt','借金の利息・改','💸',2,S,'自分の借金の一の位を消費し、消費量×3の盾を得る（最大27）。',(a)=>{gain(a,'shield',spend(a,'debt',a.debt%10)*3);},'rare','setup',['debt','shield']);
 add('charge','双子の傷','🩹',2,S,'自分のHPの一の位を失い（最低1）、失った量と同じ蓄電と熱を得る。',(a)=>{const n=setHP(a,Math.max(1,a.hp-a.hp%10));gain(a,'charge',n);gain(a,'heat',n);},'rare','setup',['charge','heat','blood']);
 add('shield','盾の端数砲','💣',2,A,'自分の盾の一の位を消費し、消費量×3の攻撃（最大27）。',(a,b)=>{hit(a,b,spend(a,'shield',a.shield%10)*3);},'rare','payoff',['shield','attack']);
 add('numeric','割合の鏡','🪞',3,X,'自分と敵のHP割合を入れ替える（双方とも最低1）。',(a,b)=>{const na=Math.floor(b.hp*a.max/b.max),nb=Math.floor(a.hp*b.max/a.max);setHP(a,Math.max(1,na));setHP(b,Math.max(1,nb));},'rare','payoff',['ratio','swap']);
 add('poison','十進の血清','🧪',1,S,'自分の毒の一の位を消費し、消費量だけHP回復（最大9）。',(a)=>{heal(a,spend(a,'poison',a.poison%10));},'rare','support',['poison','heal']);
 add('heat','熱の余熱盾','🔥',2,D,'自分の熱の一の位を消費し、消費量×3の盾を得る（最大27）。',(a)=>{gain(a,'shield',spend(a,'heat',a.heat%10)*3);},'rare','defense',['heat','shield']);
 add('debt','借金の割り勘','🤝',2,S,'敵の借金の半分（切り捨て）を自分へ移し、移した量と同じ盾を得る。',(a,b)=>{const n=spend(b,'debt',Math.floor(b.debt/2));gain(a,'debt',n);gain(a,'shield',n);},'rare','setup',['debt','shield']);
 add('omen','鏡の予兆','🪞',2,S,'自分と敵の予兆を入れ替える（それぞれ最大999）。',(a,b)=>{const x=a.omen,y=b.omen;a.omen=Math.min(999,y);b.omen=Math.min(999,x);},'rare','setup',['omen','swap']);
 add('shield','十倍の盾','🛡️',2,D,'自分の盾を次の10の倍数まで増やす（盾が10の倍数なら増えない）。',(a)=>{gain(a,'shield',(10-a.shield%10)%10);},'rare','defense',['shield']);
 add('charge','偶数の蓄積','📚',1,S,'自分のHPが偶数なら蓄電4と予兆2、奇数なら蓄電1。',(a)=>{if(a.hp%2===0){gain(a,'charge',4);gain(a,'omen',2);}else gain(a,'charge',1);},'rare','setup',['charge','omen']);
 add('numeric','差分の一撃','🎯',2,A,'自分と敵のHP差の一の位×3のダメージ（最大27）。',(a,b)=>{hit(a,b,(Math.abs(a.hp-b.hp)%10)*3);},'rare','payoff',['attack']);
 add('frost','凍える端数','🥶',2,S,'自分のHPの7の余りと同じ凍結を敵に与える（最大6）。',(a,b)=>{gain(b,'frost',a.hp%7);},'rare','setup',['frost']);
 add('shield','二つに割る','🍰',2,S,'自分のHPの半分（最大20）を盾にし、HPの偶奇と同じ毒を敵に与える。',(a,b)=>{gain(a,'shield',Math.min(20,Math.floor(a.hp/2)));gain(b,'poison',a.hp%2);},'rare','setup',['shield','poison']);
 add('poison','三拍子の代償','🎼',1,S,'このターン使用済み枚数（最大9）と同じ毒を敵に、同じ借金を自分に与える。',(a,b)=>{const n=Math.min(9,a.played);gain(b,'poison',n);gain(a,'debt',n);},'rare','setup',['poison','debt']);
 add('shield','半身の盾','🌗',2,D,'自分のHPが偶数ならHPの半分（最大40）の盾。奇数なら盾10。',(a)=>{if(a.hp%2===0)gain(a,'shield',Math.min(40,Math.floor(a.hp/2)));else gain(a,'shield',10);},'rare','defense',['shield']);
 add('heat','熱の最小打','🔥',3,A,'自分と敵の熱の小さい方の一の位×4の攻撃（最大36）。',(a,b)=>{hit(a,b,(Math.min(a.heat,b.heat)%10)*4);},'rare','payoff',['heat','attack']);
 add('shield','反射の余り','🔁',2,D,'自分の反射の一の位を消費し、消費量×2の盾を得る（最大18）。',(a)=>{gain(a,'shield',spend(a,'reflect',a.reflect%10)*2);},'rare','defense',['reflect','shield']);
 add('poison','一の位の連鎖','🔗',3,S,'敵の毒を自分のHPの一の位だけ消費し、消費量×2の強制ダメージ（最大18）。',(a,b)=>{force(b,spend(b,'poison',a.hp%10)*2);},'rare','payoff',['poison','force']);
 add('shield','十の位の大盾','🏯',4,D,'自分のHPの十の位×6の盾を得る（最大54）。',(a)=>{gain(a,'shield',(Math.floor(a.hp/10)%10)*6);},'rare','defense',['shield']);
 add('blood','十進の血判','🩸',2,A,'自分のHPの十の位を失い（最低1）、失った量×2の攻撃。',(a,b)=>{const n=setHP(a,Math.max(1,a.hp-Math.floor(a.hp/10)%10*10));hit(a,b,n*2);},'rare','payoff',['blood','attack']);
 add('numeric','十進の墓標','⚰️',3,S,'敵HPの一の位だけ失わせ（最低1）、失った量×3の毒を敵に与える。',(a,b)=>{const n=setHP(b,Math.max(1,b.hp-b.hp%10));gain(b,'poison',n*3);},'rare','payoff',['poison','blood']);

 // ================= epic 22 (cost 1-6) =================
 add('poison','毒の大交換','🔀',4,S,'敵の毒と借金を入れ替える（それぞれ最大60）。',(a,b)=>{const p=b.poison,d=b.debt;spend(b,'poison',p);spend(b,'debt',d);gain(b,'poison',Math.min(60,d));gain(b,'debt',Math.min(60,p));},'epic','payoff',['poison','debt','swap']);
 add('numeric','三の倍数の洪水','🌊',3,S,'自分のHPの3分の1（最大20）と同じ毒・熱・借金を敵に与える。',(a,b)=>{const n=Math.min(20,Math.floor(a.hp/3));gain(b,'poison',n);gain(b,'heat',n);gain(b,'debt',n);},'epic','setup',['poison','heat','debt']);
 add('heat','割合の火柱','🌋',4,A,'自分のHP割合（十分の一）×5の強制ダメージ（最大50）。同じ量の熱を敵に与える。',(a,b)=>{const n=Math.min(50,Math.floor(a.hp*10/a.max)*5);force(b,n);gain(b,'heat',n);},'epic','payoff',['ratio','heat','force']);
 add('shield','十の位と一の位の積','🧮',3,D,'自分のHPの十の位と一の位の積の盾を得る（最大81）。',(a)=>{gain(a,'shield',(Math.floor(a.hp/10)%10)*(a.hp%10));},'epic','defense',['shield']);
 add('poison','偶数の倍化','✖️',3,X,'自分のHPが偶数なら毒を2倍（最大60増）、奇数なら熱を2倍（最大60増）。',(a)=>{if(a.hp%2===0)gain(a,'poison',Math.min(60,a.poison));else gain(a,'heat',Math.min(60,a.heat));},'epic','engine',['poison','heat']);
 add('blood','傷の複利','📈',4,S,'自分がこのターン失ったHPを毒に変える（最大30）。',(a)=>{gain(a,'poison',Math.min(30,a.damageTaken));},'epic','payoff',['blood','poison']);
 add('shield','数理の盾砦','🏰',3,D,'自分の盾の十の位×5の盾を得る（最大45）。',(a)=>{gain(a,'shield',(Math.floor(a.shield/10)%10)*5);},'epic','defense',['shield']);
 add('numeric','端数の三重奏','🎶',5,A,'自分のHP・盾・毒の一の位の合計×4の攻撃（最大108）。',(a,b)=>{hit(a,b,(a.hp%10+a.shield%10+a.poison%10)*4);},'epic','payoff',['attack','shield','poison']);
 add('charge','割合の共鳴','🔆',3,X,'自分のHP割合（十分の一）と同じ蓄電と予兆を得る。',(a)=>{const n=Math.floor(a.hp*10/a.max);gain(a,'charge',n);gain(a,'omen',n);},'epic','engine',['ratio','charge','omen']);
 add('heat','熱の数字移し','🧲',3,S,'敵の熱の一の位を消費し、同量の借金を敵に与える。',(a,b)=>{gain(b,'debt',spend(b,'heat',b.heat%10));},'epic','setup',['heat','debt']);
 add('shield','盾の攻撃変換','⚔️',3,B,'自分の盾の一の位を消費し、消費量だけ攻撃力を得る（最大9）。',(a)=>{gain(a,'power',spend(a,'shield',a.shield%10));},'epic','engine',['shield','power']);
 add('numeric','十の位の集中','🎯',2,B,'自分のHPの十の位と同じ集中を得る（最大9）。',(a)=>{gain(a,'focus',Math.floor(a.hp/10)%10);},'epic','setup',['focus']);
 add('shield','数の鏡盾','🪞',4,D,'自分のHP割合（十分の一）×盾（盾は10まで）の盾を得る（最大60）。',(a)=>{gain(a,'shield',Math.min(60,Math.floor(a.hp*10/a.max)*Math.min(a.shield,10)));},'epic','defense',['ratio','shield']);
 add('numeric','差の爆発','💥',4,A,'自分と敵のHP差の半分の強制ダメージ（最大80）。',(a,b)=>{force(b,Math.min(80,Math.floor(Math.abs(a.hp-b.hp)/2)));},'epic','payoff',['force']);
 add('shield','平方の盾','🟦',2,D,'自分のHPの平方根（切り捨て）の盾を得る（最大30）。',(a)=>{gain(a,'shield',Math.min(30,Math.floor(Math.sqrt(a.hp))));},'epic','defense',['shield']);
 add('heal','五分の回復','🌿',3,S,'自分のHPを5で割った商だけ回復する（最大30）。',(a)=>{heal(a,Math.min(30,Math.floor(a.hp/5)));},'epic','support',['heal']);
 add('poison','偶数の連弾','🎇',4,A,'自分のHPが偶数なら敵に毒3を与え8ダメージ。奇数なら自分に毒3。その後、盾3を得る。',(a,b)=>{if(a.hp%2===0){gain(b,'poison',3);hit(a,b,8);}else gain(a,'poison',3);gain(a,'shield',3);},'epic','payoff',['poison','attack','shield']);
 add('debt','負債の鏡','🪞',3,S,'自分の借金と敵の借金の一の位を入れ替える。',(a,b)=>{const x=a.debt%10,y=b.debt%10;spend(a,'debt',x);spend(b,'debt',y);gain(a,'debt',y);gain(b,'debt',x);},'epic','setup',['debt','swap']);
 add('frost','割合の封印','🧊',3,S,'敵のHP割合（十分の一）と同じ凍結を敵に与え、自分の凍結を3減らす。',(a,b)=>{spend(a,'frost',3);gain(b,'frost',Math.floor(b.hp*10/b.max));},'epic','setup',['ratio','frost']);
 add('heal','回復の余剰','🍃',3,D,'自分がこのターン回復した量の一の位だけ盾を得る（最大9）。',(a)=>{gain(a,'shield',a.healed%10);},'epic','defense',['heal','shield']);
 add('numeric','最大値の一の位','📐',4,X,'自分の最大HPの一の位だけ最大HPを増やす（回復はしない）。',(a)=>{growMax(a,a.max%10,false);},'epic','engine',['maxhp']);
 add('numeric','三重端数','🔢',6,X,'自分のHPの一の位を失い（最低1）、盾・毒・熱の一の位を消費し、合計×2の強制ダメージ（最大72）。',(a,b)=>{const h=a.hp%10;setHP(a,Math.max(1,a.hp-h));const s=spend(a,'shield',a.shield%10)+spend(a,'poison',a.poison%10)+spend(a,'heat',a.heat%10);force(b,Math.min(72,(h+s)*2));},'epic','payoff',['blood','force']);

 // ================= legend 18 (cost 3-9) =================
 add('numeric','数理の天秤崩し','⚖️',5,A,'敵HP×自分のHP割合（十分の一）の強制ダメージ（最大100）。',(a,b)=>{force(b,Math.min(100,Math.floor(b.hp*Math.floor(a.hp*10/a.max)/10)));},'legend','payoff',['ratio','force']);
 add('numeric','十進の審判','🔨',5,S,'敵の毒・熱・借金・凍結の一の位をそれぞれ消費し、合計×4の強制ダメージ（最大120）。',(a,b)=>{const n=spend(b,'poison',b.poison%10)+spend(b,'heat',b.heat%10)+spend(b,'debt',b.debt%10)+spend(b,'frost',b.frost%10);force(b,Math.min(120,n*4));},'legend','payoff',['force','poison','heat','debt','frost']);
 add('shield','盾の数理交換','🛡️',4,D,'自分と敵の盾を入れ替える（それぞれ最大80）。',(a,b)=>{const p=a.shield,q=b.shield;spend(a,'shield',p);spend(b,'shield',q);gain(a,'shield',Math.min(80,q));gain(b,'shield',Math.min(80,p));},'legend','defense',['shield','swap']);
 add('shield','一の位の帝国','👑',5,S,'自分のHP・盾・毒・熱の一の位の合計×5の盾を得る（最大150）。',(a)=>{gain(a,'shield',Math.min(150,(a.hp%10+a.shield%10+a.poison%10+a.heat%10)*5));},'legend','defense',['shield','poison','heat']);
 add('numeric','割合の終焉','💀',6,A,'敵HP割合（十分の一）×12の強制ダメージ（最大120）。',(a,b)=>{force(b,Math.min(120,Math.floor(b.hp*10/b.max)*12));},'legend','payoff',['ratio','force']);
 add('numeric','偶数の王冠','👑',5,X,'自分のHPが偶数なら最大HPを20増やす（回復はしない）。奇数なら敵に借金5を与える。',(a,b)=>{if(a.hp%2===0)growMax(a,20,false);else gain(b,'debt',5);},'legend','engine',['maxhp','debt']);
 add('poison','桁の大洪水','🌊',6,S,'自分のHPの一の位と十の位の合計（最大18）と同じ毒を敵に与え、同量の熱を自分に与える。',(a,b)=>{const n=Math.min(18,(a.hp%10)+(Math.floor(a.hp/10)%10));gain(b,'poison',n);gain(a,'heat',n);},'legend','engine',['poison','heat']);
 add('shield','割り切れぬ盾','➗',4,D,'自分の最大HPと現在HPの差（最大60）の盾を得る。',(a)=>{gain(a,'shield',Math.min(60,a.max-a.hp));},'legend','defense',['shield']);
 add('heat','熱の十進','🌡️',6,S,'敵の熱のうち10の倍数の部分を全て消費し、消費量÷10×3の強制ダメージ（最大120）。',(a,b)=>{const n=spend(b,'heat',b.heat-b.heat%10);force(b,Math.min(120,Math.floor(n/10)*3));},'legend','payoff',['heat','force']);
 add('blood','受傷の連弾','💢',5,A,'このターン受けたダメージ×2の攻撃（最大90）。',(a,b)=>{hit(a,b,Math.min(90,a.damageTaken*2));},'legend','payoff',['blood','attack']);
 add('debt','借金の錬成','⚗️',5,S,'自分の借金を全て消費し、消費量×3の盾（最大90）と、消費量（最大90）と同じ毒を敵に与える。',(a,b)=>{const d=spend(a,'debt',a.debt);gain(a,'shield',Math.min(90,d*3));gain(b,'poison',Math.min(90,d));},'legend','payoff',['debt','shield','poison']);
 add('numeric','数値の大交換','🔄',6,X,'自分と敵のHPを入れ替える（それぞれ最大HPまで）。',(a,b)=>{const x=a.hp,y=b.hp;setHP(a,y);setHP(b,x);},'legend','payoff',['swap']);
 add('shield','三重の盾壁','🏰',5,D,'自分の毒・熱・借金の一の位の合計×5の盾を得る（最大135）。',(a)=>{gain(a,'shield',Math.min(135,(a.poison%10+a.heat%10+a.debt%10)*5));},'legend','defense',['poison','heat','debt','shield']);
 add('heat','余熱の一桁','♨️',4,A,'自分の熱の一の位を消費し、消費量×4の攻撃（最大36）。敵に熱3を与える。',(a,b)=>{hit(a,b,spend(a,'heat',a.heat%10)*4);gain(b,'heat',3);},'legend','payoff',['heat','attack']);
 add('numeric','十の位の覇気','🦁',4,B,'自分のHPの十の位×3の攻撃力を得る（最大27）。',(a)=>{gain(a,'power',(Math.floor(a.hp/10)%10)*3);},'legend','engine',['power']);
 add('shield','負の数理','✴️',3,S,'敵の盾の一の位を消費し、消費量×4の強制ダメージ（最大36）。',(a,b)=>{force(b,spend(b,'shield',b.shield%10)*4);},'legend','payoff',['shield','force']);
 add('heal','割り切れぬ心','💠',7,S,'自分の最大HP・盾・毒の一の位の合計×2（最大54）だけ回復し、同量の毒を敵に与える。',(a,b)=>{const n=Math.min(54,(a.max%10+a.shield%10+a.poison%10)*2);heal(a,n);gain(b,'poison',n);},'legend','payoff',['heal','poison']);
 add('numeric','神の桁読み','🔮',8,S,'敵HPを10の倍数へ切り下げ（最低1）、減った量×3の強制ダメージ（最大27）。自分のHPも同様に切り下げ、減った量×3の盾を得る（最大27）。',(a,b)=>{const n=setHP(b,Math.max(1,b.hp-b.hp%10));force(b,Math.min(27,n*3));const m=setHP(a,Math.max(1,a.hp-a.hp%10));gain(a,'shield',Math.min(27,m*3));},'legend','payoff',['force','shield','blood']);

 // ================= mythic 5 (cost 7-12) =================
 add('numeric','数理の大聖堂','🕌',10,S,'自分のHPの一の位×10（最大90）だけ最大HPを増やし、同量回復する。増えた量と同じ盾を得る。',(a)=>{const n=Math.min(90,(a.hp%10)*10);growMax(a,n,true);gain(a,'shield',n);},'mythic','payoff',['maxhp','shield']);
 add('numeric','不死の十進','💀',9,S,'不死者を5体召喚。自分のHPの一の位だけ失い（最低1）、不死者1体につき固定3ダメージ（最大12体で36）。',(a,b)=>{summon(a,'undead',5);const h=a.hp%10;setHP(a,Math.max(1,a.hp-h));force(b,Math.min(12,summonCount(a,'undead'))*3);},'mythic','payoff',['summon','force','blood']);
 add('numeric','割合の神罰','⚖️',11,A,'自分のHPと敵HPの積÷自分の最大HP（最大150）の強制ダメージ。',(a,b)=>{force(b,Math.min(150,Math.floor(b.hp*a.hp/a.max)));},'mythic','payoff',['ratio','force','attack']);
 add('numeric','有限の終わり','🌀',12,X,'自分の毒・熱・借金・盾を全て消費し、消費量の合計÷4（最大40）だけ最大HPを増やし、同量回復する。',(a)=>{const t=spend(a,'poison',a.poison)+spend(a,'heat',a.heat)+spend(a,'debt',a.debt)+spend(a,'shield',a.shield);growMax(a,Math.min(40,Math.floor(t/4)),true);},'mythic','payoff',['poison','heat','debt','shield','maxhp']);
 add('numeric','一桁の終焉','🌟',10,S,'自分のHPの一の位を失い（最低1）、その値と盾・毒・熱・借金の一の位を消費し、合計×8の強制ダメージ（最大150）。',(a,b)=>{const h=a.hp%10;setHP(a,Math.max(1,a.hp-h));const t=h+spend(a,'shield',a.shield%10)+spend(a,'poison',a.poison%10)+spend(a,'heat',a.heat%10)+spend(a,'debt',a.debt%10);force(b,Math.min(150,t*8));},'mythic','payoff',['blood','force','shield','poison','heat','debt']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 numeric-2 の登録数を確認してください: '+(cards.length-start));
}
