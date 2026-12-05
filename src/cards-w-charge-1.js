/* 百花繚乱篇 cards-w-charge-1: 100 cards, theme 'charge' (蓄電).
 * 焦点: 序盤〜中盤を回す軽量カードと一体型。蓄電してその場で放電・ダメージ・ドロー・盾へ変換する。
 * 構成: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. 半数以上が1枚で完結する一体型。
 * 使用関数: gain, spend, hit, draw, heal, shield(gain), growMax, payLife, summon. 再帰なし。
 * 可変値はすべて spend の上限 / Math.min で打ち切り、説明文に上限を書く。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('charge','静電ショック','⚡',0,A,'蓄電1を得る。蓄電を最大5消費し、消費1につき2ダメージ。',(a,b)=>{gain(a,'charge',1);hit(a,b,2*spend(a,'charge',5));},'normal','payoff',['charge','attack']);
 add('charge','豆電の火花','💡',0,S,'蓄電2を得る。盾2。',(a,b)=>{gain(a,'charge',2);gain(a,'shield',2);},'normal','setup',['charge','shield']);
 add('charge','残留電気','🔌',0,S,'蓄電1を得る。1枚引く。',(a,b)=>{gain(a,'charge',1);draw(a,1);},'normal','engine',['charge','draw']);
 add('charge','低電圧の打撃','👊',0,A,'2ダメージ。蓄電1を得る。',(a,b)=>{hit(a,b,2);gain(a,'charge',1);},'normal','setup',['charge','attack']);
 add('charge','放電の手袋','🧤',1,A,'蓄電を最大3消費し、消費1につき3ダメージ。',(a,b)=>{hit(a,b,3*spend(a,'charge',3));},'normal','payoff',['charge','attack']);
 add('charge','絶縁のマント','🧥',1,D,'盾4。蓄電1を得る。',(a,b)=>{gain(a,'shield',4);gain(a,'charge',1);},'normal','defense',['charge','shield']);
 add('charge','乾電池の一振り','🔋',1,A,'4ダメージ。蓄電を最大2消費し、消費1につき3ダメージを加える。',(a,b)=>{hit(a,b,4+3*spend(a,'charge',2));},'normal','payoff',['charge','attack']);
 add('charge','予備の回路','🧩',1,S,'蓄電2を得る。HP2回復。',(a,b)=>{gain(a,'charge',2);heal(a,2);},'normal','setup',['charge','heal']);
 add('charge','誘導コイル','🧲',2,A,'3ダメージ。自分の蓄電1につき+1ダメージ（最大4、消費しない）。',(a,b)=>{hit(a,b,3+Math.min(4,a.charge));},'normal','setup',['charge','attack']);
 add('charge','漏電の帯','🎗️',2,D,'蓄電を最大4消費し、消費1につき盾2。',(a,b)=>{gain(a,'shield',2*spend(a,'charge',4));},'normal','defense',['charge','shield']);
 add('charge','充電の祈り','🙏',2,S,'蓄電を最大6消費し、消費1につきHP1回復。',(a,b)=>{heal(a,spend(a,'charge',6));},'normal','payoff',['charge','heal']);
 add('charge','電位の押し付け','🪫',2,S,'蓄電2を得る。敵の盾を2剥ぐ。',(a,b)=>{gain(a,'charge',2);spend(b,'shield',2);},'normal','setup',['charge','shield']);
 add('charge','導体の切っ先','🗡️',2,A,'3ダメージ。蓄電を最大3消費し、消費1につき2ダメージを加える。',(a,b)=>{hit(a,b,3+2*spend(a,'charge',3));},'normal','payoff',['charge','attack']);
 add('charge','盾の発電床','🛡️',2,D,'盾を最大4消費し、消費1につき蓄電1を得る。',(a,b)=>{gain(a,'charge',spend(a,'shield',4));},'normal','engine',['charge','shield']);
 add('charge','奪電の手','🫳',3,S,'敵の蓄電を最大3奪い、自分の蓄電に加える。',(a,b)=>{gain(a,'charge',spend(b,'charge',3));},'normal','setup',['charge','steal']);
 add('charge','過充電の握り','✊',2,A,'蓄電2を得る。蓄電を最大8消費し、消費3につき1ダメージ（切り捨て）。',(a,b)=>{gain(a,'charge',2);hit(a,b,Math.floor(spend(a,'charge',8)/3));},'normal','payoff',['charge','attack']);
 add('charge','放電の列車','🚃',2,S,'蓄電を最大3消費し、消費1につき1枚引く。',(a,b)=>{draw(a,spend(a,'charge',3));},'normal','engine',['charge','draw']);
 add('charge','蓄電池の箱','📦',1,D,'蓄電2を得る。盾3。',(a,b)=>{gain(a,'charge',2);gain(a,'shield',3);},'normal','defense',['charge','shield']);
 add('charge','感電の釘','📌',2,A,'3ダメージ。敵の蓄電1につき+1ダメージ（最大4、消費しない）。',(a,b)=>{hit(a,b,3+Math.min(4,b.charge));},'normal','setup',['charge','attack']);
 add('charge','充電式の壁','🧱',3,D,'蓄電を最大4消費し、消費1につき盾2。その後、蓄電2を得る。',(a,b)=>{gain(a,'shield',2*spend(a,'charge',4));gain(a,'charge',2);},'normal','defense',['charge','shield']);
 add('charge','配線の再結線','🪢',1,X,'蓄電を最大3消費し、消費1につき最大HP+1。',(a,b)=>{growMax(a,spend(a,'charge',3));},'normal','payoff',['charge','hp']);
 add('charge','手袋の帯電','🥊',1,D,'盾3。自分の蓄電が2以上なら1枚引く。',(a,b)=>{gain(a,'shield',3);if(a.charge>=2)draw(a,1);},'normal','defense',['charge','draw']);
 add('charge','仮想の電圧','🧮',1,S,'蓄電を最大2消費し、消費1につき魔力1を得る。',(a,b)=>{gain(a,'energy',spend(a,'charge',2));},'normal','support',['charge','energy']);
 add('charge','電光の一閃','⚡',3,A,'蓄電2を得る。4ダメージ。蓄電を最大3消費し、消費1につき2ダメージを加える。',(a,b)=>{gain(a,'charge',2);hit(a,b,4+2*spend(a,'charge',3));},'normal','payoff',['charge','attack']);
 add('charge','導電の舞','🩰',2,S,'蓄電1を得る。自分の盾1につき蓄電1を追加（最大3）。',(a,b)=>{gain(a,'charge',1+Math.min(3,a.shield));},'normal','setup',['charge','shield']);
 add('charge','雷雲の種','☁️',3,S,'蓄電3を得る。敵に2ダメージ。',(a,b)=>{gain(a,'charge',3);hit(a,b,2);},'normal','setup',['charge','attack']);
 add('charge','電池の鞘','🧰',0,X,'蓄電1を得る。自分の蓄電が4以上ならHP3回復。',(a,b)=>{gain(a,'charge',1);if(a.charge>=4)heal(a,3);},'normal','support',['charge','heal']);
 add('charge','雷紋の盾撃','🔰',3,A,'盾を最大3消費し、消費1につき2ダメージ。蓄電1を得る。',(a,b)=>{hit(a,b,2*spend(a,'shield',3));gain(a,'charge',1);},'normal','payoff',['charge','shield','attack']);

 // ---- rare 27 (cost 0-4) ----
 add('charge','放電の連鎖','⛓️',2,A,'蓄電を最大4消費し、消費1につき2ダメージ。消費が3以上なら1枚引く。',(a,b)=>{const k=spend(a,'charge',4);hit(a,b,2*k);if(k>=3)draw(a,1);},'rare','payoff',['charge','attack','draw']);
 add('charge','雷紋の護符','📿',2,D,'蓄電3を得て、盾5。蓄電が5以上なら盾をさらに5得る。',(a,b)=>{gain(a,'charge',3);gain(a,'shield',a.charge>=5?10:5);},'rare','defense',['charge','shield']);
 add('charge','蓄電槽の傾け','🫗',2,S,'蓄電を最大5消費し、消費1につき敵に1ダメージと自分の盾1。',(a,b)=>{const k=spend(a,'charge',5);hit(a,b,k);gain(a,'shield',k);},'rare','payoff',['charge','attack','shield']);
 add('charge','二段放電','⚡',3,A,'蓄電2を得る。蓄電を最大4消費し、消費1につき2ダメージ。さらに2ダメージ。',(a,b)=>{gain(a,'charge',2);hit(a,b,2+2*spend(a,'charge',4));},'rare','payoff',['charge','attack']);
 add('charge','循環する電流','🔁',2,S,'蓄電を最大3消費し、消費1につき盾2。消費が0なら蓄電2を得る。',(a,b)=>{const k=spend(a,'charge',3);gain(a,'shield',2*k);if(!k)gain(a,'charge',2);},'rare','support',['charge','shield']);
 add('charge','蓄電の鎧','🥋',1,D,'盾2。自分の蓄電1につき盾1を得る（最大6、消費しない）。',(a,b)=>{gain(a,'shield',2+Math.min(6,a.charge));},'rare','defense',['charge','shield']);
 add('charge','電池の一撃','🔥',3,A,'3ダメージ。蓄電を最大8消費し、消費1につき1ダメージを加える。',(a,b)=>{hit(a,b,3+spend(a,'charge',8));},'rare','payoff',['charge','attack']);
 add('charge','ショートサーキット','🧨',1,A,'自分のHPを2払う（1残る）。蓄電を最大3消費し、消費1につき2ダメージ。',(a,b)=>{payLife(a,2);hit(a,b,2*spend(a,'charge',3));},'rare','payoff',['charge','attack','life']);
 add('charge','魔力の再充填','🔄',2,S,'魔力を最大2消費し、消費1につき蓄電2を得る。',(a,b)=>{gain(a,'charge',2*spend(a,'energy',2));},'rare','engine',['charge','energy']);
 add('charge','放電の交換','🔀',2,S,'蓄電を最大4消費し、消費1につき敵の盾を2剥ぐ。',(a,b)=>{spend(b,'shield',2*spend(a,'charge',4));},'rare','payoff',['charge','shield']);
 add('charge','コンデンサの抱擁','🫂',0,S,'蓄電2を得る。自分の蓄電が4以上なら1枚引く。',(a,b)=>{gain(a,'charge',2);if(a.charge>=4)draw(a,1);},'rare','engine',['charge','draw']);
 add('charge','雷撃の杭','📍',2,A,'4ダメージ。蓄電を最大5消費し、消費1につき1ダメージを加える。',(a,b)=>{hit(a,b,4+spend(a,'charge',5));},'rare','payoff',['charge','attack']);
 add('charge','逆流の栓','🚰',3,D,'敵の蓄電を最大4消費し、消費1につき盾1。消費が1以上なら自分の蓄電1を得る。',(a,b)=>{const k=spend(b,'charge',4);gain(a,'shield',k);if(k)gain(a,'charge',1);},'rare','defense',['charge','shield','steal']);
 add('charge','蓄電ゲージ','📊',1,X,'蓄電2を得る。蓄電が6以上なら最大HP+2。',(a,b)=>{gain(a,'charge',2);if(a.charge>=6)growMax(a,2);},'rare','setup',['charge','hp']);
 add('charge','蓄電の応急処置','🩹',1,S,'蓄電を最大3消費し、消費1につきHP2回復。',(a,b)=>{heal(a,2*spend(a,'charge',3));},'rare','payoff',['charge','heal']);
 add('charge','誘電体の結界','🧿',3,D,'蓄電を最大5消費し、消費1につき盾3。さらにHP1回復。',(a,b)=>{gain(a,'shield',3*spend(a,'charge',5));heal(a,1);},'rare','defense',['charge','shield','heal']);
 add('charge','感電の連打','👊',2,A,'蓄電1を得る。2ダメージを2回。',(a,b)=>{gain(a,'charge',1);hit(a,b,2);hit(a,b,2);},'rare','setup',['charge','attack']);
 add('charge','大電流の宣告','📣',4,S,'蓄電を最大4消費し、消費1につき敵に2ダメージ。さらに1枚引く。',(a,b)=>{hit(a,b,2*spend(a,'charge',4));draw(a,1);},'rare','engine',['charge','attack','draw']);
 add('charge','充電の法令','📜',2,S,'蓄電2を得る。自分の盾の半分（切り捨て）だけ蓄電を追加で得る。',(a,b)=>{gain(a,'charge',2+Math.floor(a.shield/2));},'rare','setup',['charge','shield']);
 add('charge','雷紋の吸収','🌀',3,A,'敵の盾を最大6剥ぐ。剥いだ分だけ蓄電を得る。',(a,b)=>{const k=spend(b,'shield',6);gain(a,'charge',k);},'rare','payoff',['charge','shield','steal']);
 add('charge','高圧の吊り橋','🌉',2,S,'蓄電を最大4消費し、消費1につき魔力1と盾1を得る。',(a,b)=>{const k=spend(a,'charge',4);gain(a,'energy',k);gain(a,'shield',k);},'rare','support',['charge','energy','shield']);
 add('charge','残量警告','⚠️',0,A,'自分の蓄電が3以上なら蓄電3を消費して6ダメージ。それ以外は1ダメージ。',(a,b)=>{if(a.charge>=3){spend(a,'charge',3);hit(a,b,6);}else hit(a,b,1);},'rare','payoff',['charge','attack']);
 add('charge','雷光の二重奏','🎶',4,A,'蓄電を最大3消費し、消費1につき3ダメージ。消費した数と同じだけ盾を得る。',(a,b)=>{const k=spend(a,'charge',3);hit(a,b,3*k);gain(a,'shield',k);},'rare','payoff',['charge','attack','shield']);
 add('charge','静電の絵画','🖼️',1,D,'盾2。1枚引く。蓄電1を得る。',(a,b)=>{gain(a,'shield',2);draw(a,1);gain(a,'charge',1);},'rare','engine',['charge','draw','shield']);
 add('charge','放電の余白','🫧',2,S,'蓄電を最大6消費し、消費2につき1枚引く（切り捨て）。',(a,b)=>{draw(a,Math.floor(spend(a,'charge',6)/2));},'rare','engine',['charge','draw']);
 add('charge','爆ぜる電球','💥',3,A,'蓄電を最大4消費し、消費1につき2ダメージ。その後、自分のHPを1払う（1残る）。',(a,b)=>{hit(a,b,2*spend(a,'charge',4));payLife(a,1);},'rare','payoff',['charge','attack','life']);
 add('charge','回路の骨格','🦴',4,X,'蓄電4を得る。最大HP+1。',(a,b)=>{gain(a,'charge',4);growMax(a,1);},'rare','setup',['charge','hp']);

 // ---- epic 22 (cost 1-6) ----
 add('charge','雷撃の結晶','💎',1,A,'蓄電2を得る。自分の蓄電1につき2ダメージ（最大8、消費しない）。',(a,b)=>{gain(a,'charge',2);hit(a,b,Math.min(8,a.charge)*2);},'epic','setup',['charge','attack']);
 add('charge','蓄電炉','🔥',3,S,'蓄電を最大8消費し、消費1につきHP2回復。その後、蓄電3を得る。',(a,b)=>{heal(a,2*spend(a,'charge',8));gain(a,'charge',3);},'epic','payoff',['charge','heal']);
 add('charge','双極の雷','⚡',4,A,'蓄電を最大5消費し、消費1につき3ダメージ。敵の盾を5剥ぐ。',(a,b)=>{const k=spend(a,'charge',5);spend(b,'shield',5);hit(a,b,3*k);},'epic','payoff',['charge','attack','shield']);
 add('charge','電子の輪舞','💃',2,S,'蓄電2を得る。1枚引く。蓄電が6以上ならさらに1枚引く。',(a,b)=>{gain(a,'charge',2);draw(a,1);if(a.charge>=6)draw(a,1);},'epic','engine',['charge','draw']);
 add('charge','放電の天秤','⚖️',3,D,'蓄電を最大6消費し、消費1につき盾2。消費が3以上なら敵に5ダメージ。',(a,b)=>{const k=spend(a,'charge',6);gain(a,'shield',2*k);if(k>=3)hit(a,b,5);},'epic','defense',['charge','shield','attack']);
 add('charge','充電の鉱脈','⛏️',2,S,'盾を最大5消費し、消費1につき蓄電2を得る。',(a,b)=>{gain(a,'charge',2*spend(a,'shield',5));},'epic','engine',['charge','shield']);
 add('charge','雷槌の唸り','🔨',5,A,'自分のHPを4払う（1残る）。蓄電を最大4消費し、消費1につき8ダメージ（最大32）。',(a,b)=>{payLife(a,4);hit(a,b,8*spend(a,'charge',4));},'epic','payoff',['charge','attack','life']);
 add('charge','蓄電の殻','🐚',2,D,'盾6。蓄電を最大3消費し、消費1につき盾2を追加。',(a,b)=>{gain(a,'shield',6+2*spend(a,'charge',3));},'epic','defense',['charge','shield']);
 add('charge','雷光の鍛冶','⚒️',3,X,'蓄電を最大5消費し、消費1につき最大HP+1とHP1回復。',(a,b)=>{const k=spend(a,'charge',5);growMax(a,k);heal(a,k);},'epic','payoff',['charge','hp','heal']);
 add('charge','低音の反響','🔊',1,S,'敵の盾を2剥ぐ。蓄電1を得る。1枚引く。',(a,b)=>{spend(b,'shield',2);gain(a,'charge',1);draw(a,1);},'epic','engine',['charge','shield','draw']);
 add('charge','電磁ジャンプ','🦘',2,A,'蓄電を最大3消費し、消費1につき2ダメージ。自分に盾3。',(a,b)=>{hit(a,b,2*spend(a,'charge',3));gain(a,'shield',3);},'epic','payoff',['charge','attack','shield']);
 add('charge','サージの帯','🧣',4,D,'盾4。蓄電を最大4消費し、消費1につき敵に1ダメージ。',(a,b)=>{gain(a,'shield',4);hit(a,b,spend(a,'charge',4));},'epic','defense',['charge','shield','attack']);
 add('charge','放電の交響曲','🎼',4,S,'蓄電を最大6消費し、消費2につき1枚引く。消費1につきHP1回復。',(a,b)=>{const k=spend(a,'charge',6);draw(a,Math.floor(k/2));heal(a,k);},'epic','payoff',['charge','draw','heal']);
 add('charge','盾崩しの電流','⚡',2,A,'敵の盾を全て剥ぎ、剥いだ盾1につき1ダメージ（最大10）。',(a,b)=>{const s=spend(b,'shield',999);hit(a,b,Math.min(10,s));},'epic','payoff',['charge','shield','attack']);
 add('charge','過電圧の糸','🧵',3,S,'蓄電3を得る。蓄電が8以上なら敵に8ダメージ。',(a,b)=>{gain(a,'charge',3);if(a.charge>=8)hit(a,b,8);},'epic','setup',['charge','attack']);
 add('charge','電磁場の簒奪','🌐',5,S,'敵の蓄電を最大8奪い、奪った数と同じだけ自分の蓄電と盾を得る。',(a,b)=>{const k=spend(b,'charge',8);gain(a,'charge',k);gain(a,'shield',k);},'epic','payoff',['charge','steal','shield']);
 add('charge','吸電の羽根','🪶',1,A,'蓄電を最大3消費し、消費1につき1ダメージ。与えた分だけHP回復。',(a,b)=>{const k=spend(a,'charge',3);hit(a,b,k);heal(a,k);},'epic','payoff',['charge','attack','heal']);
 add('charge','充電の交渉','🤝',4,A,'敵の蓄電を最大5消費し、消費1につき4ダメージ。',(a,b)=>{hit(a,b,4*spend(b,'charge',5));},'epic','payoff',['charge','steal','attack']);
 add('charge','大気の放電','🌪️',6,A,'蓄電を最大10消費し、消費1につき4ダメージ（最大40）。その後、1枚引く。',(a,b)=>{hit(a,b,4*spend(a,'charge',10));draw(a,1);},'epic','payoff',['charge','attack','draw']);
 add('charge','雷鳴の遺跡','🏛️',3,D,'蓄電4を得る。盾6。蓄電が10以上なら盾をさらに10得る。',(a,b)=>{gain(a,'charge',4);gain(a,'shield',6+(a.charge>=10?10:0));},'epic','defense',['charge','shield']);
 add('charge','電源の逆転','🔌',2,S,'自分と敵の蓄電を入れ替える。',(a,b)=>{const x=spend(a,'charge',999),y=spend(b,'charge',999);gain(a,'charge',y);gain(b,'charge',x);},'epic','support',['charge','steal']);
 add('charge','蓄電王の宣言','👑',6,S,'蓄電を最大12消費し、消費1につき盾2と敵に1ダメージ。',(a,b)=>{const k=spend(a,'charge',12);gain(a,'shield',2*k);hit(a,b,k);},'epic','payoff',['charge','shield','attack']);

 // ---- legend (UR) 18 (cost 3-9) ----
 add('charge','百雷の目覚め','⚡',3,A,'蓄電を最大6消費し、消費1につき3ダメージ。6消費したなら敵の盾を全て剥ぐ。',(a,b)=>{const k=spend(a,'charge',6);hit(a,b,3*k);if(k>=6)spend(b,'shield',999);},'legend','payoff',['charge','attack','shield']);
 add('charge','幽閉された雷','🕯️',4,S,'敵の蓄電を最大8奪い、奪った1につき自分の盾2と蓄電1を得る。',(a,b)=>{const k=spend(b,'charge',8);gain(a,'shield',2*k);gain(a,'charge',k);},'legend','payoff',['charge','steal','shield']);
 add('charge','雷神の心臓','💗',5,X,'蓄電を最大10消費し、消費1につきHP2回復と最大HP+1。',(a,b)=>{const k=spend(a,'charge',10);heal(a,2*k);growMax(a,k);},'legend','payoff',['charge','heal','hp']);
 add('charge','稲妻の宴','🎉',4,S,'蓄電を最大8消費し、消費2につき1枚引く。消費1につき敵に1ダメージ。',(a,b)=>{const k=spend(a,'charge',8);draw(a,Math.floor(k/2));hit(a,b,k);},'legend','engine',['charge','draw','attack']);
 add('charge','嵐雲の盾','🌩️',4,D,'盾10。蓄電を最大8消費し、消費1につき盾3。',(a,b)=>{gain(a,'shield',10+3*spend(a,'charge',8));},'legend','defense',['charge','shield']);
 add('charge','蓄電の饗宴','🍽️',5,S,'蓄電を最大15消費し、消費1につき魔力1と盾1。',(a,b)=>{const k=spend(a,'charge',15);gain(a,'energy',k);gain(a,'shield',k);},'legend','payoff',['charge','energy','shield']);
 add('charge','雷蛇の牙','🐍',6,A,'蓄電を最大8消費し、消費1につき4ダメージ（最大32）。敵の蓄電を最大4消費し、消費1につき2ダメージ。',(a,b)=>{hit(a,b,4*spend(a,'charge',8));hit(a,b,2*spend(b,'charge',4));},'legend','payoff',['charge','attack','steal']);
 add('charge','放電王の一閃','⚔️',5,A,'蓄電を最大12消費し、消費1につき3ダメージ（最大36）。',(a,b)=>{hit(a,b,3*spend(a,'charge',12));},'legend','payoff',['charge','attack']);
 add('charge','再起の電流','♻️',6,S,'蓄電を最大6消費し、消費1につきHP3回復。その後、1枚引く。',(a,b)=>{heal(a,3*spend(a,'charge',6));draw(a,1);},'legend','engine',['charge','heal','draw']);
 add('charge','雷殻の護り','🐢',4,D,'盾8。自分の蓄電1につき盾1（最大10）。その後、蓄電を最大5消費する。',(a,b)=>{gain(a,'shield',8+Math.min(10,a.charge));spend(a,'charge',5);},'legend','defense',['charge','shield']);
 add('charge','電光の大聖堂','⛪',7,X,'蓄電を最大10消費し、消費1につき敵の盾を2剥ぎ、自分の盾1を得る。',(a,b)=>{const k=spend(a,'charge',10);spend(b,'shield',2*k);gain(a,'shield',k);},'legend','payoff',['charge','shield']);
 add('charge','過負荷の吸命','🩸',4,A,'自分のHPを3払う（1残る）。蓄電を最大6消費し、消費1につき5ダメージ。',(a,b)=>{payLife(a,3);hit(a,b,5*spend(a,'charge',6));},'legend','payoff',['charge','attack','life']);
 add('charge','三相の雷撃','🔱',5,A,'蓄電を最大9消費し、消費3につき9ダメージ（最大27）。',(a,b)=>{const k=spend(a,'charge',9);hit(a,b,9*Math.floor(k/3));},'legend','payoff',['charge','attack']);
 add('charge','蓄電の報い','💰',3,S,'自分の蓄電を最大5消費し、消費1につき敵の蓄電を1増やす。1枚引く。',(a,b)=>{const k=spend(a,'charge',5);gain(b,'charge',k);draw(a,1);},'legend','setup',['charge','draw']);
 add('charge','電離の法則','⚛️',7,S,'敵の蓄電を最大10消費し、消費1につき敵に3ダメージ。自分の蓄電1を得る。',(a,b)=>{const k=spend(b,'charge',10);hit(a,b,3*k);gain(a,'charge',1);},'legend','payoff',['charge','attack','steal']);
 add('charge','雷紋の執行','⚖️',6,A,'敵の盾を全て剥ぐ。蓄電を最大8消費し、消費1につき4ダメージ。',(a,b)=>{spend(b,'shield',999);hit(a,b,4*spend(a,'charge',8));},'legend','payoff',['charge','shield','attack']);
 add('charge','千の電極','🧷',8,S,'蓄電を最大12消費し、消費1につき魔力1を得る。1枚引く。',(a,b)=>{gain(a,'energy',spend(a,'charge',12));draw(a,1);},'legend','engine',['charge','energy','draw']);
 add('charge','伝導する運命','🌠',9,A,'蓄電5を得る。その後、蓄電を最大15消費し、消費1につき5ダメージ（最大75）。',(a,b)=>{gain(a,'charge',5);hit(a,b,5*spend(a,'charge',15));},'legend','payoff',['charge','attack']);

 // ---- mythic (LR) 5 (cost 8-12): 切り札・降臨 ----
 add('charge','天雷の終焉','⚡',12,A,'蓄電を最大6消費し、消費1につき12ダメージ（最大72）。敵の盾を全て剥ぐ。',(a,b)=>{spend(b,'shield',999);hit(a,b,12*spend(a,'charge',6));},'mythic','payoff',['charge','attack','shield']);
 add('charge','蓄電の大聖堂','⛪',9,X,'蓄電を最大10消費し、消費1につきHP4回復（最大40）と最大HP+1（最大10）。',(a,b)=>{const k=spend(a,'charge',10);heal(a,4*k);growMax(a,Math.min(10,k));},'mythic','payoff',['charge','heal','hp']);
 add('charge','百雷の召喚','📯',10,S,'蓄電を最大8消費し、消費1につき幻獣1体を召喚。その後、1枚引く。',(a,b)=>{summon(a,'beast',spend(a,'charge',8));draw(a,1);},'mythic','engine',['charge','summon','draw']);
 add('charge','雷帝の降臨','👑',11,A,'蓄電3を得る。蓄電を最大9消費し、消費1につき10ダメージ（最大90）。敵の盾を全て剥ぐ。',(a,b)=>{gain(a,'charge',3);spend(b,'shield',999);hit(a,b,10*spend(a,'charge',9));},'mythic','payoff',['charge','attack','shield']);
 add('charge','燃え尽きる永遠電池','🌟',8,S,'蓄電を最大20消費し、消費1につき敵に2ダメージと自分の盾1。',(a,b)=>{const k=spend(a,'charge',20);hit(a,b,2*k);gain(a,'shield',k);},'mythic','payoff',['charge','attack','shield']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
