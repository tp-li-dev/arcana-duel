/* 百花繚乱篇 cards-w-charge-3: 100 cards, theme 'charge' (蓄電), edition 'wave'.
 * 焦点: 終盤の切り札・降臨・召喚と大技（全蓄電の大放電、機械兵・雷竜の召喚、過負荷）。
 * 構成: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5。
 * 使用は CONTRACT.md の関数のみ（gain, spend, hit, force, heal, summon, sacrifice, summonCount, payLife,
 * growMax, draw, recover, mana, rule, 状態 charge/heat/frost/shield/armor/focus/power/reflect/debt/omen/minions）。
 * 可変値は必ず Math.min で上限を設け、説明文に上限を書く。固定ダメージは1枚あたり最大150。
 * 数値は草案。最終調整は PM が行う。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal (28): 0–3 cost, 準備と小さな放電 ----
 add('charge','火花の蓄え','✨',0,S,'蓄電2を得る。',(a)=>{gain(a,'charge',2);},'normal','setup',['charge']);
 add('charge','静かな雷雲','☁️',1,S,'蓄電3を得る。自分に熱1。',(a)=>{gain(a,'charge',3);gain(a,'heat',1);},'normal','setup',['charge','heat']);
 add('charge','手提げの放電','🔦',1,A,'蓄電を最大4消費し、消費量×2の攻撃（最大8）。',(a,b)=>{hit(a,b,spend(a,'charge',4)*2);},'normal','payoff',['charge','attack']);
 add('charge','小銭の充電','🪙',1,B,'魔力1。蓄電2。',(a)=>{mana(a,1);gain(a,'charge',2);},'normal','setup',['energy','charge']);
 add('charge','絶縁の布','🧣',1,D,'盾5。蓄電1。',(a)=>{gain(a,'shield',5);gain(a,'charge',1);},'normal','defense',['shield','charge']);
 add('charge','雨後の避雷針','📡',2,D,'盾6。自分の蓄電が3以上なら盾をさらに4。',(a)=>{gain(a,'shield',6);if(a.charge>=3)gain(a,'shield',4);},'normal','defense',['shield','charge']);
 add('charge','乾電池の一撃','🔋',2,A,'蓄電を最大5消費し、消費量の攻撃（最大5）。',(a,b)=>{hit(a,b,spend(a,'charge',5));},'normal','payoff',['charge','attack']);
 add('charge','電圧の見張り','📟',2,X,'蓄電4を得る。自分に借金2。',(a)=>{gain(a,'charge',4);gain(a,'debt',2);},'normal','setup',['charge','debt']);
 add('charge','充電器の回収','🧰',2,S,'捨て札を1枚手札へ戻す。蓄電2。',(a)=>{recover(a,1,'discard');gain(a,'charge',2);},'normal','support',['charge','draw']);
 add('charge','痺れ茶','🍵',1,S,'自分に凍結2。蓄電4。',(a)=>{gain(a,'frost',2);gain(a,'charge',4);},'normal','setup',['charge','frost']);
 add('charge','盾の鋳直し','🔨',2,B,'盾を最大4消費し、消費量と同じ蓄電。',(a)=>{gain(a,'charge',spend(a,'shield',4));},'normal','support',['shield','charge']);
 add('charge','コイルの巻き直し','🌀',3,S,'蓄電を最大6消費し、消費量÷2（切り捨て）の盾とHP回復。',(a)=>{const k=Math.floor(spend(a,'charge',6)/2);gain(a,'shield',k);heal(a,k);},'normal','defense',['charge','shield','heal']);
 add('charge','電解の作業台','⚗️',0,X,'自分の熱を1消費する。熱があれば蓄電2、なければ蓄電1。',(a)=>{gain(a,'charge',spend(a,'heat',1)?2:1);},'normal','setup',['heat','charge']);
 add('charge','磁気ネックレス','📿',1,D,'蓄電2。装甲2。',(a)=>{gain(a,'charge',2);gain(a,'armor',2);},'normal','defense',['armor','charge']);
 add('charge','スパーク線','〰️',2,A,'2ダメージ＋自分の蓄電1につき1追加（追加は最大4、合計最大6）。',(a,b)=>{hit(a,b,2+Math.min(a.charge,4));},'normal','payoff',['charge','attack']);
 add('charge','通電の宣誓','📜',3,S,'蓄電8を得る。自分に熱2。',(a)=>{gain(a,'charge',8);gain(a,'heat',2);},'normal','setup',['charge','heat']);
 add('charge','配電の休憩','☕',0,S,'蓄電1を得て、1枚引く。',(a)=>{gain(a,'charge',1);draw(a,1);},'normal','support',['charge','draw']);
 add('charge','充電器の貸し出し','🤝',1,S,'敵の蓄電を最大3奪い、自分の蓄電にする。',(a,b)=>{gain(a,'charge',spend(b,'charge',3));},'normal','payoff',['charge']);
 add('charge','電池の握力','✊',2,B,'蓄電を最大2消費し、消費量×2の集中を得る。',(a)=>{gain(a,'focus',spend(a,'charge',2)*2);},'normal','support',['charge','focus']);
 add('charge','鉄の避雷塔','🗼',3,D,'盾9。蓄電を最大1消費し、消費量×3の盾を追加。',(a)=>{gain(a,'shield',9);gain(a,'shield',spend(a,'charge',1)*3);},'normal','defense',['shield','charge']);
 add('charge','ふくらむ電極','🫧',1,S,'最大HP+4（回復はしない）。蓄電1。',(a)=>{growMax(a,4,false);gain(a,'charge',1);},'normal','setup',['maxhp','charge']);
 add('charge','バッテリーの帯','🎗️',2,B,'蓄電4。装甲1。',(a)=>{gain(a,'charge',4);gain(a,'armor',1);},'normal','setup',['charge','armor']);
 add('charge','冷えたコンデンサ','🧊',1,D,'凍結を最大2消費し、同量の蓄電。盾3。',(a)=>{gain(a,'charge',spend(a,'frost',2));gain(a,'shield',3);},'normal','defense',['frost','charge','shield']);
 add('charge','雷鳴の号令','🥁',3,S,'機械兵1体を召喚。蓄電3。',(a)=>{summon(a,'machine',1);gain(a,'charge',3);},'normal','setup',['summon','charge']);
 add('charge','電線のスパイク','📍',2,A,'蓄電を最大3消費し、消費量×2の固定ダメージ（最大6）。',(a,b)=>{force(b,spend(a,'charge',3)*2);},'normal','payoff',['charge','force']);
 add('charge','ヒートシンク','🌡️',0,D,'熱を最大3消費し、同量の盾。',(a)=>{gain(a,'shield',spend(a,'heat',3));},'normal','defense',['heat','shield']);
 add('charge','空の筒','🥫',1,S,'蓄電をすべて消費し、消費量÷2（切り捨て）の魔力。',(a)=>{mana(a,Math.floor(spend(a,'charge',999)/2));},'normal','support',['charge','energy']);
 add('charge','雨粒の給電','🌧️',3,B,'装甲3。蓄電を最大4消費し、同量の盾。',(a)=>{gain(a,'armor',3);gain(a,'shield',spend(a,'charge',4));},'normal','defense',['charge','shield','armor']);

 // ---- rare (27): 0–4 cost, 閾値と連鎖 ----
 add('charge','過負荷の針','📌',3,A,'蓄電が6以上なら6消費し、自分に強制2ダメージ、敵に12の攻撃。足りなければ蓄電2を得る。',(a,b)=>{if(a.charge>=6){spend(a,'charge',6);force(a,2);hit(a,b,12);}else gain(a,'charge',2);},'rare','payoff',['charge','overload','attack']);
 add('charge','静電の帯','🎀',1,D,'蓄電を最大4消費し、消費量×3の盾（最大12）。',(a)=>{gain(a,'shield',spend(a,'charge',4)*3);},'rare','defense',['charge','shield']);
 add('charge','逆流の回路','🔁',2,S,'敵の熱を最大5消費し、同量を自分の熱に得る。自分に蓄電2。',(a,b)=>{gain(a,'heat',spend(b,'heat',5));gain(a,'charge',2);},'rare','engine',['heat','charge']);
 add('charge','連鎖放電','⛓️',3,A,'蓄電を最大6消費し、消費量の攻撃（最大6）と同量の盾。',(a,b)=>{const k=spend(a,'charge',6);hit(a,b,k);gain(a,'shield',k);},'rare','payoff',['charge','attack','shield']);
 add('charge','電池の宝箱','🧳',2,S,'蓄電5を得る。1枚引く。',(a)=>{gain(a,'charge',5);draw(a,1);},'rare','setup',['charge','draw']);
 add('charge','発電機の心臓','💗',3,B,'以後、自分のターン終了時に蓄電2。',(a)=>{rule(a,'end','charge',2);},'rare','engine',['charge','rule']);
 add('charge','雷竜の卵','🥚',4,S,'竜1体を召喚。蓄電6。',(a)=>{summon(a,'dragon',1);gain(a,'charge',6);},'rare','setup',['summon','charge']);
 add('charge','盾の見習い','🧚',1,D,'精霊1体を召喚。盾4。',(a)=>{summon(a,'spirit',1);gain(a,'shield',4);},'rare','defense',['summon','shield']);
 add('charge','電磁の鎖','🔗',2,D,'敵の盾を最大6消費し、同量の盾を得る。',(a,b)=>{gain(a,'shield',spend(b,'shield',6));},'rare','defense',['shield']);
 add('charge','放熱の舵','🧭',1,B,'熱を最大4消費し、同量の蓄電。',(a)=>{gain(a,'charge',spend(a,'heat',4));},'rare','engine',['heat','charge']);
 add('charge','充電の残響','🔊',2,X,'手札を1枚捨てる（手札がなければ捨てない）。蓄電4。',(a)=>{toss(a,1);gain(a,'charge',4);},'rare','engine',['charge','discard']);
 add('charge','凍てつく電極','🥶',2,S,'自分に凍結3。蓄電6。',(a)=>{gain(a,'frost',3);gain(a,'charge',6);},'rare','setup',['frost','charge']);
 add('charge','蓄電の鎧・改','🦺',3,D,'蓄電1につき盾2（蓄電は最大10分まで数え、最大20）。消費はしない。',(a)=>{gain(a,'shield',Math.min(a.charge,10)*2);},'rare','defense',['charge','shield']);
 add('charge','雷撃の矢','🏹',2,A,'自分の蓄電1につき2ダメージ（蓄電は最大5分まで数え、最大10）。消費はしない。',(a,b)=>{hit(a,b,Math.min(a.charge,5)*2);},'rare','payoff',['charge','attack']);
 add('charge','不安定な充電','🌪️',1,S,'蓄電2を得る。自分に熱2。',(a)=>{gain(a,'charge',2);gain(a,'heat',2);},'rare','setup',['charge','heat']);
 add('charge','余剰の放電','💥',4,A,'蓄電が10を超える分（最大20）を消費し、消費量×3の攻撃（最大60）。',(a,b)=>{const over=Math.min(Math.max(0,a.charge-10),20);hit(a,b,spend(a,'charge',over)*3);},'rare','payoff',['charge','overload','attack']);
 add('charge','機械の盾壁','🧱',3,D,'機械兵を2体召喚。機械兵1体につき盾3（最大12体で36）。',(a)=>{summon(a,'machine',2);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*3);},'rare','defense',['summon','shield']);
 add('charge','眷属の充電','🪫',2,S,'眷属を1体消費し、蓄電5を得る。',(a)=>{gain(a,'charge',spend(a,'minions',1)*5);},'rare','payoff',['summon','charge']);
 add('charge','悪魔の増幅器','👿',3,B,'負債を最大6消費し、同量の蓄電。消費量÷2（切り捨て）の攻撃力。',(a)=>{const k=spend(a,'debt',6);gain(a,'charge',k);gain(a,'power',Math.floor(k/2));},'rare','engine',['debt','charge','power']);
 add('charge','静まる雷雲','🌫️',4,D,'蓄電をすべて消費し、消費量の盾（最大40）と消費量÷4（切り捨て）のHP回復（最大10）。',(a)=>{const k=spend(a,'charge',999);gain(a,'shield',Math.min(k,40));heal(a,Math.min(Math.floor(k/4),10));},'rare','defense',['charge','shield','heal']);
 add('charge','集電の鎌','⚔️',3,A,'蓄電を最大8消費。その量だけ敵の盾を削り、残りを攻撃（最大8）。',(a,b)=>{const k=spend(a,'charge',8);const cut=spend(b,'shield',k);hit(a,b,k-cut);},'rare','payoff',['charge','shield','attack']);
 add('charge','雷の挨拶','👋',0,S,'敵に固定2ダメージ。蓄電1。',(a,b)=>{force(b,2);gain(a,'charge',1);},'rare','setup',['charge','force']);
 add('charge','過電圧の配給','🚰',2,S,'蓄電を最大4消費し、同量の魔力。',(a)=>{mana(a,spend(a,'charge',4));},'rare','support',['charge','energy']);
 add('charge','壊れた発電機','🛠️',1,X,'自分に熱2。自分の熱1につき蓄電1（熱は最大4分）。',(a)=>{gain(a,'heat',2);gain(a,'charge',Math.min(a.heat,4));},'rare','setup',['heat','charge']);
 add('charge','機械兵の一撃','🦾',3,A,'機械兵を最大6体消費し、消費数×4の攻撃（最大24）。',(a,b)=>{const n=Math.min(summonCount(a,'machine'),6);hit(a,b,sacrifice(a,n,'machine')*4);},'rare','payoff',['summon','attack']);
 add('charge','蓄電池の心','🫀',3,B,'最大HP+10（回復はしない）。蓄電5。',(a)=>{growMax(a,10,false);gain(a,'charge',5);},'rare','setup',['maxhp','charge']);
 add('charge','放電の見積もり','🧮',2,X,'敵の蓄電を最大20消費し、消費量×2の固定ダメージ（最大40）。',(a,b)=>{force(b,spend(b,'charge',20)*2);},'rare','payoff',['charge','force']);

 // ---- epic (22): 1–6 cost, 大きな召喚と放電 ----
 add('charge','雷霆の号令','⛈️',5,S,'機械兵を4体召喚し、蓄電10を得る。',(a)=>{summon(a,'machine',4);gain(a,'charge',10);},'epic','setup',['summon','charge']);
 add('charge','過負荷の連鎖','🌋',4,A,'蓄電を最大10消費し、消費量×3の攻撃（最大30）。自分に消費量÷3（切り捨て）の強制ダメージ。',(a,b)=>{const k=spend(a,'charge',10);hit(a,b,k*3);force(a,Math.floor(k/3));},'epic','payoff',['charge','overload','attack']);
 add('charge','充電の王冠','🎖️',6,B,'蓄電を最大20消費し、消費量だけ最大HPを増やす（回復はしない）。消費量の半分（切り捨て）の盾。',(a)=>{const k=spend(a,'charge',20);growMax(a,k,false);gain(a,'shield',Math.floor(k/2));},'epic','payoff',['charge','maxhp','shield']);
 add('charge','竜雷の招き','🦎',5,S,'竜を3体召喚。蓄電を最大40消費し、消費量×2の固定ダメージ（最大80）。',(a,b)=>{summon(a,'dragon',3);force(b,spend(a,'charge',40)*2);},'epic','payoff',['summon','charge','force']);
 add('charge','大放電','🌟',6,A,'蓄電を最大30消費し、消費量×3の貫通攻撃（最大90）。',(a,b)=>{hit(a,b,spend(a,'charge',30)*3,true);},'epic','payoff',['charge','pierce','attack']);
 add('charge','鉄の大工廠','🏭',5,D,'機械兵を5体召喚。機械兵1体につき装甲2（最大12体で24）。',(a)=>{summon(a,'machine',5);gain(a,'armor',Math.min(summonCount(a,'machine'),12)*2);},'epic','defense',['summon','armor']);
 add('charge','蓄電の反転','🔄',3,S,'蓄電と熱を入れ替える（各最大30）。',(a)=>{const c=spend(a,'charge',30),h=spend(a,'heat',30);gain(a,'charge',h);gain(a,'heat',c);},'epic','engine',['charge','heat']);
 add('charge','雷雲の守護','🏰',4,D,'蓄電1につき盾2（蓄電は最大20分まで数え、最大40）。その後、蓄電を5消費する。',(a)=>{gain(a,'shield',Math.min(a.charge,20)*2);spend(a,'charge',5);},'epic','defense',['charge','shield']);
 add('charge','眷属からの充電','🔆',3,S,'眷属を最大4体消費し、1体につき蓄電4。',(a)=>{gain(a,'charge',spend(a,'minions',4)*4);},'epic','payoff',['summon','charge']);
 add('charge','凍てつく大放電','❄️',4,A,'自分の凍結を最大9消費し、消費量×4の攻撃（最大36）。',(a,b)=>{hit(a,b,spend(a,'frost',9)*4);},'epic','payoff',['frost','attack']);
 add('charge','不死の充電炉','🏚️',4,S,'不死者を4体召喚。不死者1体につき蓄電2（最大12体で24）。',(a)=>{summon(a,'undead',4);gain(a,'charge',Math.min(summonCount(a,'undead'),12)*2);},'epic','payoff',['summon','charge']);
 add('charge','雷神の引き金','🔫',5,A,'蓄電が15以上なら15消費して50の固定ダメージ。足りなければ蓄電1につき2の攻撃（最大30）。',(a,b)=>{if(a.charge>=15){spend(a,'charge',15);force(b,50);}else hit(a,b,Math.min(a.charge,15)*2);},'epic','payoff',['charge','force','attack']);
 add('charge','高圧の心臓','🩻',3,B,'以後、自分のターン開始時に蓄電4。自分に熱2。',(a)=>{rule(a,'start','charge',4);gain(a,'heat',2);},'epic','engine',['charge','rule','heat']);
 add('charge','反応炉の暴走','☢️',5,X,'自分のHPを最大10払い、払った量×2の蓄電を得る。',(a)=>{const p=payLife(a,10);gain(a,'charge',p*2);},'epic','engine',['charge','lifecost']);
 add('charge','竜鱗の蓄電池','🐉',4,D,'竜1体を召喚。装甲4。盾10。蓄電4。',(a)=>{summon(a,'dragon',1);gain(a,'armor',4);gain(a,'shield',10);gain(a,'charge',4);},'epic','defense',['summon','armor','charge']);
 add('charge','獣と電流','🦌',2,S,'幻獣を3体召喚。蓄電3。',(a)=>{summon(a,'beast',3);gain(a,'charge',3);},'epic','setup',['summon','charge']);
 add('charge','墓の充電','⚰️',3,S,'捨て札を最大2枚手札へ戻す。戻した枚数×3の蓄電。',(a)=>{gain(a,'charge',recover(a,2,'discard')*3);},'epic','payoff',['charge','draw']);
 add('charge','燃焼する蓄電','🔥',3,A,'蓄電を最大10消費し、消費量の攻撃（最大10）。その半分（切り捨て）の熱を自分に得る。',(a,b)=>{const k=spend(a,'charge',10);hit(a,b,k);gain(a,'heat',Math.floor(k/2));},'epic','payoff',['charge','heat','attack']);
 add('charge','雷竜の宝物庫','🗝️',6,S,'竜を2体召喚。蓄電15を得る。2枚引く。',(a)=>{summon(a,'dragon',2);gain(a,'charge',15);draw(a,2);},'epic','setup',['summon','charge','draw']);
 add('charge','電圧の断頭','🪓',6,A,'敵の盾をすべて消費し、自分の蓄電をすべて消費。その合計（最大120）の固定ダメージ。',(a,b)=>{const s=spend(b,'shield',999);const k=spend(a,'charge',999);force(b,Math.min(s+k,120));},'epic','payoff',['charge','shield','force']);
 add('charge','機械の過給','🏗️',4,B,'機械兵を最大6体消費し、1体につき蓄電3と盾2。',(a)=>{const k=sacrifice(a,Math.min(summonCount(a,'machine'),6),'machine');gain(a,'charge',k*3);gain(a,'shield',k*2);},'epic','engine',['summon','charge','shield']);
 add('charge','放電の大鐘','🔔',2,S,'敵に蓄電3を与え、自分は蓄電6を得る。',(a,b)=>{gain(b,'charge',3);gain(a,'charge',6);},'epic','setup',['charge']);

 // ---- legend (18): 3–9 cost, 大技と切り札 ----
 add('charge','雷鳴の大号令','🎺',7,S,'機械兵を3体、竜を2体召喚。蓄電12を得る。',(a)=>{summon(a,'machine',3);summon(a,'dragon',2);gain(a,'charge',12);},'legend','payoff',['summon','charge']);
 add('charge','全蓄電の大放電','🌠',8,A,'蓄電を最大30消費し、消費量×4の攻撃（最大120）。',(a,b)=>{hit(a,b,spend(a,'charge',30)*4);},'legend','payoff',['charge','attack']);
 add('charge','過負荷の巨塔','🏯',6,D,'蓄電が10以上なら10消費して盾40。足りなければ盾10。',(a)=>{const ok=a.charge>=10;if(ok)spend(a,'charge',10);gain(a,'shield',ok?40:10);},'legend','defense',['charge','overload','shield']);
 add('charge','雷竜降臨','🌄',9,S,'竜を5体召喚。蓄電を最大50消費し、消費量×2の固定ダメージ（最大100）。',(a,b)=>{summon(a,'dragon',5);force(b,spend(a,'charge',50)*2);},'legend','payoff',['summon','charge','force']);
 add('charge','機械兵の大行進','🤖',8,S,'機械兵を5体召喚。盾20。蓄電5。',(a)=>{summon(a,'machine',5);gain(a,'shield',20);gain(a,'charge',5);},'legend','payoff',['summon','shield','charge']);
 add('charge','充電の不死王','👑',7,S,'不死者を5体召喚。蓄電を最大20消費し、消費量だけHP回復。',(a)=>{summon(a,'undead',5);heal(a,spend(a,'charge',20));},'legend','payoff',['summon','heal','charge']);
 add('charge','大放電の残響','🌀',5,A,'蓄電を最大20消費し、消費量の攻撃（最大20）。消費量÷4（切り捨て）の攻撃力を得る。',(a,b)=>{const k=spend(a,'charge',20);hit(a,b,k);gain(a,'power',Math.floor(k/4));},'legend','payoff',['charge','power','attack']);
 add('charge','竜の殲滅陣','🕳️',9,A,'竜を最大12体消費し、消費数×8の固定ダメージ（最大96）。',(a,b)=>{const n=Math.min(summonCount(a,'dragon'),12);force(b,sacrifice(a,n,'dragon')*8);},'legend','payoff',['summon','force']);
 add('charge','過電流の心臓','💠',6,B,'最大HP+30（回復はしない）。以後、自分のターン終了時に蓄電5。',(a)=>{growMax(a,30,false);rule(a,'end','charge',5);},'legend','engine',['maxhp','charge','rule']);
 add('charge','雷光の全壊','💫',7,A,'敵の盾をすべて消費し、自分の蓄電を最大40消費。消費量の貫通攻撃（最大40）。',(a,b)=>{spend(b,'shield',999);hit(a,b,spend(a,'charge',40),true);},'legend','payoff',['charge','pierce','attack']);
 add('charge','蓄電の絶頂','🎆',8,S,'蓄電を最大30消費し、消費量×3の盾（最大90）と、消費量÷4（切り捨て）のHP回復。',(a)=>{const k=spend(a,'charge',30);gain(a,'shield',k*3);heal(a,Math.floor(k/4));},'legend','defense',['charge','shield','heal']);
 add('charge','機械王の反射','🛸',6,D,'機械兵を全て消費し、1体につき反射5と盾5（最大12体）。',(a)=>{const k=sacrifice(a,Math.min(summonCount(a,'machine'),12),'machine');gain(a,'reflect',k*5);gain(a,'shield',k*5);},'legend','defense',['summon','reflect','shield']);
 add('charge','雷撃の総攻撃','🗡️',9,A,'蓄電を最大30消費し、消費量の攻撃（最大30）。眷属を1体消費するごとにさらに5ダメージ（眷属は最大12体）。',(a,b)=>{const k=spend(a,'charge',30);const m=sacrifice(a,12);hit(a,b,k+m*5);},'legend','payoff',['charge','summon','attack']);
 add('charge','奈落の過充電','🌚',5,X,'自分に強制10ダメージ。蓄電10と予兆2を得る。',(a)=>{force(a,10);gain(a,'charge',10);gain(a,'omen',2);},'legend','engine',['charge','omen','lifecost']);
 add('charge','竜の蓄電ワイヤー','🧵',5,S,'竜を2体召喚。自分の竜1体につき蓄電3（竜は最大12体で36）。',(a)=>{summon(a,'dragon',2);gain(a,'charge',Math.min(summonCount(a,'dragon'),12)*3);},'legend','payoff',['summon','charge']);
 add('charge','過電圧の天秤','🎚️',5,S,'自分と敵の蓄電を入れ替える（各最大30）。',(a,b)=>{const x=spend(a,'charge',30),y=spend(b,'charge',30);gain(a,'charge',y);gain(b,'charge',x);},'legend','engine',['charge']);
 add('charge','雷の審判','🌐',9,S,'敵の盾をすべて消費し、消費量と同じ蓄電を得る。消費量の固定ダメージ（最大60）。',(a,b)=>{const s=spend(b,'shield',999);gain(a,'charge',s);force(b,Math.min(s,60));},'legend','payoff',['shield','charge','force']);
 add('charge','閃光の大核','🌞',8,A,'蓄電を最大40消費し、消費量×2の攻撃（最大80）。自分に熱4。',(a,b)=>{hit(a,b,spend(a,'charge',40)*2);gain(a,'heat',4);},'legend','payoff',['charge','heat','attack']);

 // ---- mythic (5): 7–12 cost, 降臨の切り札 ----
 add('charge','天雷降臨','🌈',12,S,'機械兵と竜を各5体召喚。蓄電を最大30消費し、消費量×5の固定ダメージ（最大150）。',(a,b)=>{summon(a,'machine',5);summon(a,'dragon',5);force(b,spend(a,'charge',30)*5);},'mythic','payoff',['summon','charge','force']);
 add('charge','神鳴りの機械城','🏰',10,D,'機械兵を5体召喚。機械兵1体につき盾10（最大12体で120）。蓄電を最大20消費し、消費量×2の盾（最大40）。',(a)=>{summon(a,'machine',5);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*10);gain(a,'shield',spend(a,'charge',20)*2);},'mythic','payoff',['summon','shield','charge']);
 add('charge','雷竜王の大放電','🐲',11,A,'竜を5体召喚。蓄電を最大25消費し、消費量×4の貫通攻撃（最大100）。',(a,b)=>{summon(a,'dragon',5);hit(a,b,spend(a,'charge',25)*4,true);},'mythic','payoff',['summon','charge','pierce']);
 add('charge','過負荷の終焉','💣',9,A,'蓄電を最大30消費し、消費量×3の固定ダメージ（最大90）。自分に消費量÷5（切り捨て）の強制ダメージ。',(a,b)=>{const k=spend(a,'charge',30);force(b,k*3);force(a,Math.floor(k/5));},'mythic','payoff',['charge','overload','force']);
 add('charge','万雷の大号令','🎇',8,S,'精霊・幻獣・不死者・機械兵・竜を各2体召喚（計10体）。蓄電20を得る。2枚引く。',(a)=>{for(const r of ['spirit','beast','undead','machine','dragon'])summon(a,r,2);gain(a,'charge',20);draw(a,2);},'mythic','payoff',['summon','charge','draw']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
