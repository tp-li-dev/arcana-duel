/* 百花繚乱篇 cards-w-shield-2: 100 cards, theme 'shield', edition 'wave'.
 * 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し。
 *  盾 → 攻撃力 / 毒 / 熱 / 凍結 / 弱体 / 最大HP / 軽減% / 反射 / 装甲 / HP回復
 *  他資源 → 盾（毒・熱・借金・凍結・HP）、装甲・軽減の複合、盾の強奪と剥ぎ
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5.
 * Only CONTRACT.md helpers (gain, spend, hit, heal, growMax, payLife, force, rule, mana, rand).
 * No new fighter fields, no recursion. Every variable term is capped with Math.min or a fixed cap.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('shield','薄氷の構え','🧊',0,D,'盾2。すでに盾があったなら攻撃+2。',a=>{const had=a.shield>0;gain(a,'shield',2);if(had)gain(a,'power',2);},'normal','setup',['shield','power']);
 add('shield','盾突き','🛡️',0,A,'盾を最大2消費し、消費1につき与ダメ+2。基礎3ダメージ。',(a,b)=>{hit(a,b,3+spend(a,'shield',2)*2);},'normal','setup',['shield','attack']);
 add('shield','守りの火種','🔥',1,D,'盾4。自分に熱1。',(a)=>{gain(a,'shield',4);gain(a,'heat',1);},'normal','setup',['shield','heat']);
 add('shield','盾の盃','🏆',1,S,'盾を最大6消費し、その半分（切り捨て）だけHPを回復。',a=>{heal(a,Math.floor(spend(a,'shield',6)/2));},'normal','payoff',['shield','heal']);
 add('shield','毒盛りの壁','☠️',1,D,'盾5。敵に毒1。',(a,b)=>{gain(a,'shield',5);gain(b,'poison',1);},'normal','setup',['shield','poison']);
 add('shield','石の守り','🪨',2,D,'盾4。装甲2（毎ターン開始時の盾の基礎になる）。',a=>{gain(a,'shield',4);gain(a,'armor',2);},'normal','setup',['shield','armor']);
 add('shield','とげの返礼','🌵',1,S,'盾2。反射3。',a=>{gain(a,'shield',2);gain(a,'reflect',3);},'normal','support',['shield','reflect']);
 add('shield','帷子の訓練','🥋',2,D,'盾3。軽減10%。',a=>{gain(a,'shield',3);gain(a,'resist',10);},'normal','support',['shield','resist']);
 add('shield','密約の質','🤫',0,S,'盾2。敵に借金2。',(a,b)=>{gain(a,'shield',2);gain(b,'debt',2);},'normal','setup',['shield','debt']);
 add('shield','薄衣の突き','🗡️',1,A,'盾を1消費してもよい。消費したなら与ダメ+3。基礎2ダメージ。',(a,b)=>{const s=spend(a,'shield',1);hit(a,b,2+s*3);},'normal','setup',['shield','attack']);
 add('shield','盾の割れ目・改','🪟',1,A,'敵の盾を最大4剥ぐ。剥いだ分だけ与ダメ+1。基礎2ダメージ。',(a,b)=>{const c=spend(b,'shield',4);hit(a,b,2+c);},'normal','payoff',['shield','attack']);
 add('shield','鉄壁の一歩','👣',2,R,'盾5。次ターン開始時に盾3。',(a)=>{gain(a,'shield',5);rule(a,'start','shield',3);},'normal','setup',['shield','rule']);
 add('shield','灰の盾','⚱️',0,D,'自分の毒を最大2消費し、1につき盾2。',a=>{gain(a,'shield',spend(a,'poison',2)*2);},'normal','payoff',['shield','poison']);
 add('shield','借金の盾・真','🧾',1,D,'自分に借金2。盾7。',a=>{gain(a,'debt',2);gain(a,'shield',7);},'normal','setup',['shield','debt']);
 add('shield','熱の鎧','♨️',1,D,'自分の熱を最大4消費し、1につき盾2。',a=>{gain(a,'shield',spend(a,'heat',4)*2);},'normal','payoff',['shield','heat']);
 add('shield','盾の略奪','🪝',2,S,'敵の盾を最大4奪い、その分を自分の盾に加える。',(a,b)=>{gain(a,'shield',spend(b,'shield',4));},'normal','payoff',['shield']);
 add('shield','盾の威嚇','🎭',1,A,'自分の盾が残っているなら与ダメ+5。基礎6ダメージ。',(a,b)=>{hit(a,b,6+(a.shield>0?5:0));},'normal','payoff',['shield','attack']);
 add('shield','装甲の拳','🥊',2,A,'装甲を最大3消費し、1につき与ダメ+2。基礎2ダメージ。',(a,b)=>{hit(a,b,2+spend(a,'armor',3)*2);},'normal','payoff',['armor','attack']);
 add('shield','盾の号令','📯',1,B,'盾を最大3消費し、1につき攻撃+1。',a=>{gain(a,'power',spend(a,'shield',3));},'normal','setup',['shield','power']);
 add('shield','薄紙の反撃','📄',0,S,'反射2。盾1。',a=>{gain(a,'reflect',2);gain(a,'shield',1);},'normal','support',['shield','reflect']);
 add('shield','ひび割れた壁','🧱',1,D,'盾6。自分に脆弱1。',a=>{gain(a,'shield',6);gain(a,'vuln',1);},'normal','setup',['shield','vuln']);
 add('shield','軽減の聖句','📿',1,S,'軽減5%。魔力1を支払えたなら盾3。',a=>{gain(a,'resist',5);if(a.energy>=1){mana(a,-1);gain(a,'shield',3);}},'normal','support',['resist','energy']);
 add('shield','石の咆哮','🗿',3,A,'盾を最大8消費し、消費分だけ与ダメ+。基礎4ダメージ。',(a,b)=>{hit(a,b,4+spend(a,'shield',8));},'normal','payoff',['shield','attack']);
 add('shield','誓いの石','💎',2,D,'盾3。自分の盾が10以上なら盾+5。',a=>{gain(a,'shield',3);if(a.shield>=10)gain(a,'shield',5);},'normal','payoff',['shield']);
 add('shield','凍て土の盾','🌱',2,D,'自分に凍結2。盾9。',a=>{gain(a,'frost',2);gain(a,'shield',9);},'normal','setup',['shield','frost']);
 add('shield','盾の偽装','🎭',1,S,'敵に弱体1。盾3。',(a,b)=>{gain(b,'weak',1);gain(a,'shield',3);},'normal','support',['shield','weak']);
 add('shield','上限の防壁','🏯',3,D,'盾8。盾が最大HPの4分の1以上なら軽減15%。',a=>{gain(a,'shield',8);if(a.shield*4>=a.max)gain(a,'resist',15);},'normal','defense',['shield','resist']);
 add('shield','小さな賭け','🎲',0,S,'盾4（50%）か盾1（50%）。',a=>{gain(a,'shield',rand()<0.5?4:1);},'normal','setup',['shield','random']);

 // ---- rare 27 (cost 0-4) ----
 add('shield','盾の転写・改','🔁',1,S,'盾を最大5消費し、同数の毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'shield',5));},'rare','setup',['shield','poison']);
 add('shield','盾砕き','🔨',2,A,'盾を全て消費し、消費量の半分（最大12）を与ダメに加える。基礎3ダメージ。',(a,b)=>{hit(a,b,3+Math.min(12,Math.floor(spend(a,'shield',999)/2)));},'rare','payoff',['shield','attack']);
 add('shield','熱への換装','♨️',2,S,'盾を最大8消費し、同数の熱を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'shield',8));},'rare','setup',['shield','heat']);
 add('shield','最大HPの鎧','🏰',3,S,'盾を最大10消費し、その半分の最大HPを増やす（同量回復）。',a=>{growMax(a,Math.floor(spend(a,'shield',10)/2));},'rare','payoff',['shield','max']);
 add('shield','軽減への翻訳','📜',2,S,'盾を最大10消費し、1につき軽減1%（最大15%）。',a=>{gain(a,'resist',Math.min(15,spend(a,'shield',10)));},'rare','payoff',['shield','resist']);
 add('shield','装甲の誓約','⚜️',2,D,'装甲3。盾3。',a=>{gain(a,'armor',3);gain(a,'shield',3);},'rare','setup',['armor','shield']);
 add('shield','盾の炉心','🔥',3,D,'盾6。自分に熱2。盾が10以上なら攻撃+3。',a=>{gain(a,'shield',6);gain(a,'heat',2);if(a.shield>=10)gain(a,'power',3);},'rare','setup',['shield','heat','power']);
 add('shield','眠れる城壁','🏯',1,R,'毎ターン開始時に盾3。',a=>{rule(a,'start','shield',3);},'rare','engine',['shield','rule']);
 add('shield','盾剥ぎの一閃','⚔️',2,A,'敵の盾を全て剥ぎ、剥いだ盾の3分の1（最大12）を与ダメに。基礎4ダメージ。',(a,b)=>{hit(a,b,4+Math.min(12,Math.floor(spend(b,'shield',999)/3)));},'rare','payoff',['shield','attack']);
 add('shield','毒を盾へ','🧴',1,S,'自分の毒を最大4消費し、同数の盾を得る。',a=>{gain(a,'shield',spend(a,'poison',4));},'rare','payoff',['shield','poison']);
 add('shield','借金の盾返し・改','💰',2,S,'自分の借金を最大6減らし、同数の盾を得る。',a=>{gain(a,'shield',spend(a,'debt',6));},'rare','payoff',['shield','debt']);
 add('shield','反射の鏡','🪞',2,D,'盾5。反射を自分の盾の4分の1（最大6）得る。',a=>{gain(a,'shield',5);gain(a,'reflect',Math.min(6,Math.floor(a.shield/4)));},'rare','setup',['shield','reflect']);
 add('shield','盾の号砲','📣',2,A,'盾を最大5消費し、同量の攻撃力を得てから3ダメージ。',(a,b)=>{gain(a,'power',spend(a,'shield',5));hit(a,b,3);},'rare','payoff',['shield','power']);
 add('shield','かばう壁','🧱',1,D,'盾3。次ターン開始時に盾2。',a=>{gain(a,'shield',3);rule(a,'start','shield',2);},'rare','setup',['shield','rule']);
 add('shield','霜の結晶盾','❄️',2,D,'自分の凍結を最大5消費し、1につき盾2（最大10）。',a=>{gain(a,'shield',Math.min(10,spend(a,'frost',5)*2));},'rare','payoff',['shield','frost']);
 add('shield','絶壁の反撃','⛰️',2,D,'盾7。盾が最大HPの半分以上なら反射4。',a=>{gain(a,'shield',7);if(a.shield*2>=a.max)gain(a,'reflect',4);},'rare','setup',['shield','reflect']);
 add('shield','盾の横取り','🪄',3,S,'敵の盾を最大6奪い、同量の盾を得る。奪った量の半分の攻撃+。',(a,b)=>{const s=spend(b,'shield',6);gain(a,'shield',s);gain(a,'power',Math.floor(s/2));},'rare','payoff',['shield','power']);
 add('shield','装甲の反転','🔄',3,D,'盾を最大5消費し、同量の装甲を得る。',a=>{gain(a,'armor',spend(a,'shield',5));},'rare','payoff',['shield','armor']);
 add('shield','熱の軽減','🌡️',2,S,'自分の熱を最大3消費し、同量の軽減%（最大10%）を得る。',a=>{gain(a,'resist',Math.min(10,spend(a,'heat',3)));},'rare','payoff',['heat','resist']);
 add('shield','凍える壁','🧊',1,D,'盾4。敵に凍結1。',(a,b)=>{gain(a,'shield',4);gain(b,'frost',1);},'rare','setup',['shield','frost']);
 add('shield','鉄の番人','🤖',3,D,'盾5。装甲1。敵の盾が残っているなら敵に弱体1。',(a,b)=>{gain(a,'shield',5);gain(a,'armor',1);if(b.shield>0)gain(b,'weak',1);},'rare','defense',['shield','armor','weak']);
 add('shield','盾返しの一打','↩️',2,A,'盾を最大4消費し、その量だけ敵の盾を剥ぐ。3ダメージ。',(a,b)=>{const s=spend(a,'shield',4);spend(b,'shield',s);hit(a,b,3);},'rare','setup',['shield','attack']);
 add('shield','脈打つ盾','💓',3,S,'盾を最大6消費し、消費量と同数の反射を得る。',a=>{gain(a,'reflect',spend(a,'shield',6));},'rare','setup',['shield','reflect']);
 add('shield','血の盾の供物','🕯️',1,S,'HPを2支払い、盾5を得る。',a=>{payLife(a,2);gain(a,'shield',5);},'rare','setup',['shield','hp']);
 add('shield','天の盾','☁️',4,D,'盾12。自分の盾が20以上なら攻撃+6。',a=>{gain(a,'shield',12);if(a.shield>=20)gain(a,'power',6);},'rare','payoff',['shield','power']);
 add('shield','守勢の号令','🎺',1,B,'盾2。ターン開始時に攻撃+2。',a=>{gain(a,'shield',2);rule(a,'start','power',2);},'rare','setup',['shield','power','rule']);
 add('shield','盾の刃・改','🗡️',1,A,'盾があれば盾1を消費して2ダメ＋消費分。盾がなければ4ダメ。',(a,b)=>{if(a.shield>0){hit(a,b,2+spend(a,'shield',1));}else{hit(a,b,4);}},'rare','setup',['shield','attack']);

 // ---- epic 22 (cost 1-6) ----
 add('shield','反転する城壁','🏰',3,D,'盾を最大10消費し、同量の攻撃+。盾6。',a=>{gain(a,'power',spend(a,'shield',10));gain(a,'shield',6);},'epic','payoff',['shield','power']);
 add('shield','熱の盾炎','🔥',2,S,'盾を最大8消費し、4につき敵に熱1（最大2）。',(a,b)=>{gain(b,'heat',Math.min(2,Math.floor(spend(a,'shield',8)/4)));},'epic','payoff',['shield','heat']);
 add('shield','装甲の聖域','🕍',4,D,'装甲4。盾8。残りの盾が装甲以上なら軽減20%。',a=>{gain(a,'armor',4);gain(a,'shield',8);if(a.shield>=a.armor)gain(a,'resist',20);},'epic','defense',['armor','resist']);
 add('shield','盾の心臓・改','💗',3,S,'盾を最大12消費し、3につき回復1（最大8）。',a=>{heal(a,Math.min(8,Math.floor(spend(a,'shield',12)/3)));},'epic','payoff',['shield','heal']);
 add('shield','断罪の盾','⚖️',2,A,'敵の盾を全て剥ぎ、剥いだ量（最大12）を毒に変えて敵へ。2ダメージ。',(a,b)=>{hit(a,b,2);gain(b,'poison',Math.min(12,spend(b,'shield',999)));},'epic','payoff',['shield','poison']);
 add('shield','反射の蓄積','🔮',3,D,'盾5。反射を自分の盾の3分の1（最大12）得る。',a=>{gain(a,'shield',5);gain(a,'reflect',Math.min(12,Math.floor(a.shield/3)));},'epic','setup',['shield','reflect']);
 add('shield','軽減の鎧貫き','🛡️',3,A,'敵の軽減%を半分（切り捨て）剥ぎ、貫通4ダメージ。',(a,b)=>{spend(b,'resist',Math.floor(b.resist/2));hit(a,b,4,true);},'epic','setup',['resist','pierce']);
 add('shield','盾の蒸留','⚗️',2,S,'盾を最大6消費し、その半分の毒を敵に与える。',(a,b)=>{gain(b,'poison',Math.floor(spend(a,'shield',6)/2));},'epic','payoff',['shield','poison']);
 add('shield','鋼の誓約','⛓️',4,D,'装甲2。盾を最大6消費し、同量の軽減%（最大12%）を得る。',a=>{gain(a,'armor',2);gain(a,'resist',Math.min(12,spend(a,'shield',6)));},'epic','payoff',['armor','resist']);
 add('shield','灼けつく殻','🐚',3,D,'盾8。自分に熱1。敵に熱2。',(a,b)=>{gain(a,'shield',8);gain(a,'heat',1);gain(b,'heat',2);},'epic','setup',['shield','heat']);
 add('shield','借金の堅壁','🧱',4,D,'自分に借金6。盾14。',a=>{gain(a,'debt',6);gain(a,'shield',14);},'epic','setup',['shield','debt']);
 add('shield','盾食らいの斬撃','⚔️',3,A,'敵の盾を全て消費し、消費量（最大12）を与ダメに加える。基礎4ダメージ。',(a,b)=>{const s=spend(b,'shield',999);hit(a,b,4+Math.min(12,s));},'epic','payoff',['shield','attack']);
 add('shield','守護の大槌','🔨',5,A,'盾を最大15消費し、消費量を与ダメに加える（最大15）。盾0なら基礎3、あれば基礎5。',(a,b)=>{const s=spend(a,'shield',15);hit(a,b,(s>0?5:3)+s);},'epic','payoff',['shield','attack']);
 add('shield','盾の潮流','🌊',3,S,'盾を最大10消費し、その半分（切り捨て）の凍結を敵に与える。',(a,b)=>{gain(b,'frost',Math.floor(spend(a,'shield',10)/2));},'epic','payoff',['shield','frost']);
 add('shield','盾の聖域化','🏔️',5,S,'盾を最大20消費し、その4分の1（最大5）の最大HPを増やす。',a=>{growMax(a,Math.min(5,Math.floor(spend(a,'shield',20)/4)));},'epic','payoff',['shield','max']);
 add('shield','軽減の盾壁','🏯',3,D,'軽減10%。盾が最大HPの3分の1以上なら軽減をさらに10%。',a=>{gain(a,'resist',10);if(a.shield*3>=a.max)gain(a,'resist',10);},'epic','defense',['resist']);
 add('shield','盾の転生','🔄',2,X,'盾を全て消費し、その半分（最大20）の盾を次ターン開始時に得る。',a=>{rule(a,'start','shield',Math.min(20,Math.floor(spend(a,'shield',999)/2)));},'epic','engine',['shield','rule']);
 add('shield','守りの爆弾','💣',2,D,'盾5。自分に爆弾1。敵に毒2。',(a,b)=>{gain(a,'shield',5);gain(a,'bomb',1);gain(b,'poison',2);},'epic','setup',['shield','bomb','poison']);
 add('shield','拒絶の眼','👁️',3,S,'盾を最大6消費し、その半分（最大3）の弱体を敵に与える。',(a,b)=>{gain(b,'weak',Math.min(3,Math.floor(spend(a,'shield',6)/2)));},'epic','payoff',['shield','weak']);
 add('shield','盾の聖歌・改','🎶',4,S,'盾を最大12消費し、その半分の攻撃+と同量の回復。',a=>{const s=spend(a,'shield',12);gain(a,'power',Math.floor(s/2));heal(a,Math.floor(s/2));},'epic','payoff',['shield','power','heal']);
 add('shield','盾の破城槌','🪓',4,A,'敵の盾を全て剥ぎ、剥いだ量の半分（最大15）を与ダメに。基礎4ダメージ。',(a,b)=>{hit(a,b,4+Math.min(15,Math.floor(spend(b,'shield',999)/2)));},'epic','payoff',['shield','attack']);
 add('shield','凍り付く盾','❄️',2,D,'敵の凍結を最大3消費し、1につき盾3。',(a,b)=>{gain(a,'shield',spend(b,'frost',3)*3);},'epic','payoff',['shield','frost']);

 // ---- legend 18 (cost 3-9) ----
 add('shield','不滅の城砦','🏰',5,D,'盾12。装甲2。盾が20以上なら次ターン開始時に盾10。',a=>{gain(a,'shield',12);gain(a,'armor',2);if(a.shield>=20)rule(a,'start','shield',10);},'legend','engine',['shield','armor','rule']);
 add('shield','熱血の鉄壁','🔥',4,D,'盾10。自分に熱2。自分の熱が4以上なら攻撃+6。',a=>{gain(a,'shield',10);gain(a,'heat',2);if(a.heat>=4)gain(a,'power',6);},'legend','payoff',['shield','heat','power']);
 add('shield','盾の大海嘯','🌊',6,A,'盾を最大20消費し、消費量を与ダメに加える。基礎4ダメージ。',(a,b)=>{hit(a,b,4+spend(a,'shield',20));},'legend','payoff',['shield','attack']);
 add('shield','反射の大盾','🪞',5,D,'盾10。反射を自分の盾の半分（最大16）得る。',a=>{gain(a,'shield',10);gain(a,'reflect',Math.min(16,Math.floor(a.shield/2)));},'legend','payoff',['shield','reflect']);
 add('shield','盾を割る王','👑',6,A,'敵の盾を全て剥ぎ、剥いだ量（最大30）を与ダメに加える。基礎5ダメージ。',(a,b)=>{hit(a,b,5+Math.min(30,spend(b,'shield',999)));},'legend','payoff',['shield','attack']);
 add('shield','防壁の号砲','📯',4,B,'盾を最大12消費し、同量の攻撃+。次ターン開始時に攻撃+3。',a=>{gain(a,'power',spend(a,'shield',12));rule(a,'start','power',3);},'legend','engine',['shield','power','rule']);
 add('shield','軽減の大鎧','🛡️',5,D,'軽減20%。盾10。装甲3。',a=>{gain(a,'resist',20);gain(a,'shield',10);gain(a,'armor',3);},'legend','defense',['resist','armor']);
 add('shield','永続する盾撃ち','⚔️',7,A,'装甲を最大8消費し、消費量の2倍（最大16）を与ダメに加える。基礎4ダメージ。',(a,b)=>{hit(a,b,4+Math.min(16,spend(a,'armor',8)*2));},'legend','payoff',['armor','attack']);
 add('shield','熱を盾へ','🌋',3,S,'自分の熱を最大8消費し、同量の盾を得る（最大8）。',a=>{gain(a,'shield',Math.min(8,spend(a,'heat',8)));},'legend','payoff',['heat','shield']);
 add('shield','盾の結晶化','💎',5,S,'盾を最大15消費し、その3分の1（最大8）の最大HPを増やす。',a=>{growMax(a,Math.min(8,Math.floor(spend(a,'shield',15)/3)));},'legend','payoff',['shield','max']);
 add('shield','毒の盾','🧪',4,D,'自分の毒を最大6消費し、同量の盾。さらに盾5。敵に毒2。',(a,b)=>{gain(a,'shield',5+spend(a,'poison',6));gain(b,'poison',2);},'legend','payoff',['shield','poison']);
 add('shield','借金の大城','🏯',6,D,'自分に借金8。盾20。盾が20以上なら敵に借金5。',(a,b)=>{gain(a,'debt',8);gain(a,'shield',20);if(a.shield>=20)gain(b,'debt',5);},'legend','engine',['shield','debt']);
 add('shield','盾の凍結刃','❄️',5,A,'敵の盾を最大10剥ぎ、その半分（最大5）の凍結を与える。剥いだ量を与ダメ+6。',(a,b)=>{const s=spend(b,'shield',10);gain(b,'frost',Math.min(5,Math.floor(s/2)));hit(a,b,6+s);},'legend','payoff',['shield','frost','attack']);
 add('shield','盾の贖罪','🕊️',4,S,'自分の借金を最大8消費し、同量の盾。さらにその半分のHPを回復。',a=>{const d=spend(a,'debt',8);gain(a,'shield',d);heal(a,Math.floor(d/2));},'legend','payoff',['shield','debt','heal']);
 add('shield','結界の大号令','📣',6,R,'毎ターン開始時に盾6と攻撃+2。',a=>{rule(a,'start','shield',6);rule(a,'start','power',2);},'legend','engine',['shield','power','rule']);
 add('shield','盾の巨神','🗿',7,D,'盾20。装甲4。反射6。',a=>{gain(a,'shield',20);gain(a,'armor',4);gain(a,'reflect',6);},'legend','defense',['shield','armor','reflect']);
 add('shield','鉄血の盾撃','⚡',3,A,'盾を最大6消費し、消費量を与ダメに加える。基礎3ダメージ。自分に熱1。',(a,b)=>{hit(a,b,3+spend(a,'shield',6));gain(a,'heat',1);},'legend','setup',['shield','heat','attack']);
 add('shield','装甲の大鍛造','⚒️',8,D,'装甲6。盾を最大10消費し、同量の装甲を得る。',a=>{gain(a,'armor',6);gain(a,'armor',spend(a,'shield',10));},'legend','payoff',['armor','shield']);

 // ---- mythic 5 (cost 7-12): 降臨 ----
 add('shield','鉄壁の終焉','🌅',8,A,'盾を全て消費し、その半分（最大60）＋基礎10の与ダメ。自分の最大HPを5増やす。',(a,b)=>{const s=spend(a,'shield',999);hit(a,b,10+Math.min(60,Math.floor(s/2)));growMax(a,5);},'mythic','payoff',['shield','attack','max']);
 add('shield','不落の大要塞','🏯',10,D,'盾30。装甲10。反射15。自分の最大HPを10増やす。',a=>{gain(a,'shield',30);gain(a,'armor',10);gain(a,'reflect',15);growMax(a,10);},'mythic','engine',['shield','armor','reflect','max']);
 add('shield','神盾の炉','🔥',9,S,'盾を最大30消費し、その3分の1（最大10）の最大HPを増やす。敵に熱を消費量の5分の1（最大6）与える。',(a,b)=>{const s=spend(a,'shield',30);growMax(a,Math.min(10,Math.floor(s/3)));gain(b,'heat',Math.min(6,Math.floor(s/5)));},'mythic','payoff',['shield','max','heat']);
 add('shield','天界の盾命','☀️',12,X,'盾を全て消費し、消費量の4倍の強制ダメージ（最大120）。',(a,b)=>{force(b,Math.min(120,spend(a,'shield',999)*4));},'mythic','payoff',['shield','force']);
 add('shield','王冠の城塞','👑',11,R,'毎ターン開始時に盾10と装甲1。盾が30以上なら攻撃+8。',a=>{rule(a,'start','shield',10);gain(a,'armor',1);if(a.shield>=30)gain(a,'power',8);},'mythic','engine',['shield','armor','rule']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
